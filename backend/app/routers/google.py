from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.integrations.google import GoogleOAuthIntegration
from app.models import Integration
from app.models.user import User
from app.services.audit_service import AuditService

router = APIRouter()


class GmailSendRequest(BaseModel):
    to: EmailStr
    subject: str = Field(..., min_length=1, max_length=255)
    body: str = Field(..., min_length=1)
    html: Optional[str] = None


def _utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


async def send_via_tenant_gmail(
    db: AsyncSession,
    org_id: str,
    to: str,
    subject: str,
    body: str,
    html: Optional[str] = None,
) -> tuple[bool, dict]:
    result = await db.execute(
        select(Integration).where(
            Integration.org_id == org_id,
            Integration.provider == "google_oauth",
            Integration.status == "active",
        )
    )
    row = result.scalar_one_or_none()
    if row is None or not isinstance(row.config, dict):
        return False, {"error": "GMAIL_NOT_CONNECTED"}

    cfg = dict(row.config)
    access_token = str(cfg.get("access_token") or "").strip()
    refresh_token = str(cfg.get("refresh_token") or "").strip()
    sender_email = str(cfg.get("email") or "").strip() or None

    if not access_token and not refresh_token:
        return False, {"error": "GMAIL_NOT_CONNECTED"}

    google = GoogleOAuthIntegration()
    send_res = await google.send_gmail_message(
        access_token=access_token,
        to=to,
        subject=subject,
        body=body,
        html=html,
        sender=sender_email,
    )

    if (
        not send_res.success
        and refresh_token
        and send_res.error
        and send_res.error.startswith("GMAIL_SEND_FAILED:401")
    ):
        refreshed = await google.refresh_access_token(refresh_token)
        if refreshed.success and refreshed.data and refreshed.data.get("access_token"):
            access_token = refreshed.data["access_token"]
            cfg["access_token"] = access_token
            row.config = cfg
            row.updated_at = _utc_now()
            await db.commit()
            send_res = await google.send_gmail_message(
                access_token=access_token,
                to=to,
                subject=subject,
                body=body,
                html=html,
                sender=sender_email,
            )

    if not send_res.success:
        return False, {"error": send_res.error or "GMAIL_SEND_FAILED"}

    return True, {
        "provider": "gmail_oauth",
        "from": sender_email,
        "message_id": (send_res.data or {}).get("id"),
    }


@router.get("/login")
async def google_login(state: Optional[str] = None):
    google = GoogleOAuthIntegration()
    if not google.is_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google OAuth is not configured",
        )
    return {"auth_url": google.get_authorization_url(state=state)}


@router.get("/status")
async def google_status(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    result = await db.execute(
        select(Integration).where(
            Integration.org_id == current_user.org_id,
            Integration.provider == "google_oauth",
            Integration.status == "active",
        )
    )
    row = result.scalar_one_or_none()
    if row is None or not isinstance(row.config, dict):
        return {"connected": False, "email": None}

    return {
        "connected": bool(row.config.get("access_token") or row.config.get("refresh_token")),
        "email": row.config.get("email"),
    }


@router.get("/callback")
async def google_callback(
    code: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    google = GoogleOAuthIntegration()
    result = await google.exchange_code(code)
    if not result.success or not result.data:
        status_code = (
            status.HTTP_503_SERVICE_UNAVAILABLE
            if result.error == "NOT_CONFIGURED"
            else status.HTTP_502_BAD_GATEWAY
        )
        raise HTTPException(
            status_code=status_code,
            detail=result.error or "Google token exchange failed",
        )

    tokens = result.data
    access_token = tokens.get("access_token", "")
    refresh_token = tokens.get("refresh_token", "")
    user_email: Optional[str] = None

    if access_token:
        info = await google.get_user_info(access_token)
        if info.success and info.data:
            user_email = info.data.get("email")

    existing_res = await db.execute(
        select(Integration).where(
            Integration.org_id == current_user.org_id,
            Integration.provider == "google_oauth",
        )
    )
    row = existing_res.scalar_one_or_none()
    cfg = {
        "email": user_email,
        "access_token": access_token,
        "refresh_token": refresh_token or (
            row.config.get("refresh_token", "") if row and isinstance(row.config, dict) else ""
        ),
    }

    if row is None:
        row = Integration(
            org_id=current_user.org_id,
            provider="google_oauth",
            config=cfg,
            status="active",
        )
        db.add(row)
        await db.flush()
    else:
        row.config = cfg
        row.status = "active"
        row.updated_at = _utc_now()

    await AuditService.record(
        db=db,
        org_id=current_user.org_id,
        user_id=current_user.id,
        action="CONNECT_GOOGLE_GMAIL",
        entity_type="integration",
        entity_id=row.id,
        changes={"email": user_email},
    )
    await db.commit()

    from app.config import settings

    frontend_origin = settings.cors_origins_list[0] if settings.cors_origins_list else "http://127.0.0.1:3000"
    if "127.0.0.1" in settings.GOOGLE_REDIRECT_URI:
        frontend_origin = "http://127.0.0.1:3000"
    return RedirectResponse(url=f"{frontend_origin.rstrip('/')}/settings?gmail=connected", status_code=302)


@router.post("/send-email")
async def send_gmail(
    payload: GmailSendRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    ok, data = await send_via_tenant_gmail(
        db=db,
        org_id=current_user.org_id,
        to=str(payload.to),
        subject=payload.subject,
        body=payload.body,
        html=payload.html,
    )
    if not ok:
        error = data.get("error", "GMAIL_SEND_FAILED")
        code = (
            status.HTTP_400_BAD_REQUEST
            if error == "GMAIL_NOT_CONNECTED"
            else status.HTTP_502_BAD_GATEWAY
        )
        raise HTTPException(status_code=code, detail=error)

    await AuditService.record(
        db=db,
        org_id=current_user.org_id,
        user_id=current_user.id,
        action="SEND_GMAIL",
        entity_type="email",
        entity_id=data.get("message_id"),
        changes={"to": str(payload.to), "subject": payload.subject[:120]},
    )
    await db.commit()
    return {"success": True, **data}


@router.delete("/disconnect")
async def google_disconnect(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    result = await db.execute(
        select(Integration).where(
            Integration.org_id == current_user.org_id,
            Integration.provider == "google_oauth",
        )
    )
    row = result.scalar_one_or_none()
    if row is not None:
        row.config = {}
        row.status = "inactive"
        row.updated_at = _utc_now()
        await db.commit()

    return {"success": True, "connected": False}
