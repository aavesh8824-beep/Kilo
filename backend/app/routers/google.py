import base64
import hashlib
import hmac
import json
import re
import secrets
import time
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import (
    ACCESS_TOKEN_COOKIE,
    get_current_active_user,
)
from app.auth.utils import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
)
from app.config import settings
from app.database import get_db
from app.integrations.google import GoogleOAuthIntegration
from app.models import AuthSession, Integration
from app.models.organization import Organization
from app.models.user import User
from app.routers.auth import (
    _set_auth_cookies,
    hash_refresh_token,
    refresh_expiry,
)
from app.services.audit_service import AuditService

router = APIRouter()

ALLOWED_PLANS = {"standard", "premium", "enterprise", "autonomous", "membership"}
OAUTH_STATE_TTL_SECONDS = 600


class GmailSendRequest(BaseModel):
    to: EmailStr
    subject: str = Field(..., min_length=1, max_length=255)
    body: str = Field(..., min_length=1)
    html: Optional[str] = None


def _utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _frontend_origin() -> str:
    if "127.0.0.1" in settings.GOOGLE_REDIRECT_URI:
        return "http://127.0.0.1:3000"
    if settings.cors_origins_list:
        for origin in settings.cors_origins_list:
            if origin.startswith("https://"):
                return origin.rstrip("/")
        for origin in settings.cors_origins_list:
            if "127.0.0.1" not in origin and "localhost" not in origin:
                return origin.rstrip("/")
        return settings.cors_origins_list[0].rstrip("/")
    return "http://127.0.0.1:3000"


def _sign_oauth_state(payload: dict) -> str:
    body = dict(payload)
    body["exp"] = int(time.time()) + OAUTH_STATE_TTL_SECONDS
    body["nonce"] = secrets.token_urlsafe(8)
    encoded = base64.urlsafe_b64encode(
        json.dumps(body, separators=(",", ":")).encode("utf-8")
    ).decode("ascii").rstrip("=")
    sig = hmac.new(
        settings.AUTH_SECRET.encode("utf-8"),
        encoded.encode("ascii"),
        hashlib.sha256,
    ).hexdigest()
    return f"{encoded}.{sig}"


def _verify_oauth_state(state: Optional[str]) -> Optional[dict]:
    if not state or "." not in state:
        return None
    try:
        encoded, sig = state.rsplit(".", 1)
        expected = hmac.new(
            settings.AUTH_SECRET.encode("utf-8"),
            encoded.encode("ascii"),
            hashlib.sha256,
        ).hexdigest()
        if not hmac.compare_digest(sig, expected):
            return None
        padded = encoded + "=" * (-len(encoded) % 4)
        data = json.loads(base64.urlsafe_b64decode(padded.encode("ascii")).decode("utf-8"))
        if not isinstance(data, dict) or int(data.get("exp", 0)) < int(time.time()):
            return None
        return data
    except Exception:
        return None


def _make_org_slug(label: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", label.lower()).strip("-")[:36] or "workspace"
    return f"{base}-{secrets.token_hex(3)}"


async def _upsert_google_integration(
    db: AsyncSession,
    org_id: str,
    user_email: Optional[str],
    access_token: str,
    refresh_token: str,
) -> Integration:
    existing_res = await db.execute(
        select(Integration).where(
            Integration.org_id == org_id,
            Integration.provider == "google_oauth",
        )
    )
    row = existing_res.scalar_one_or_none()
    cfg = {
        "email": user_email,
        "access_token": access_token,
        "refresh_token": refresh_token
        or (
            row.config.get("refresh_token", "")
            if row and isinstance(row.config, dict)
            else ""
        ),
    }
    if row is None:
        row = Integration(
            org_id=org_id,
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
    return row


async def _resolve_user_from_request(request: Request, db: AsyncSession) -> Optional[User]:
    token = request.cookies.get(ACCESS_TOKEN_COOKIE)
    if not token:
        auth = request.headers.get("Authorization") or ""
        if auth.lower().startswith("bearer "):
            token = auth.split(" ", 1)[1].strip()
    if not token:
        return None
    payload = decode_token(token, expected_type="access")
    if not payload:
        return None
    user_id = payload.get("sub")
    if not user_id:
        return None
    res = await db.execute(select(User).where(User.id == user_id))
    user = res.scalar_one_or_none()
    if not user or not user.is_active:
        return None
    return user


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


@router.get("/signin")
async def google_signin_url(plan: Optional[str] = None):
    """Public Continue-with-Google URL using ONLY basic non-restricted scopes (openid email profile)."""
    google = GoogleOAuthIntegration()
    if not google.is_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google OAuth is not configured",
        )
    safe_plan = plan.strip().lower() if plan and plan.strip().lower() in ALLOWED_PLANS else "standard"
    state = _sign_oauth_state({"mode": "signin", "plan": safe_plan})
    return {"auth_url": google.get_authorization_url(state=state, include_gmail=False)}


@router.get("/login")
async def google_login(state: Optional[str] = None):
    """Connect-Gmail OAuth URL (used by logged-in users in Settings)."""
    google = GoogleOAuthIntegration()
    if not google.is_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google OAuth is not configured",
        )
    effective_state = state or _sign_oauth_state({"mode": "connect"})
    return {"auth_url": google.get_authorization_url(state=effective_state)}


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
    request: Request,
    code: str,
    state: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    google = GoogleOAuthIntegration()
    verified_state = _verify_oauth_state(state)
    mode = (verified_state or {}).get("mode", "connect")
    origin = _frontend_origin()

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
    user_info: dict = {}

    if access_token:
        info = await google.get_user_info(access_token)
        if info.success and info.data:
            user_info = info.data

    user_email = str(user_info.get("email") or "").strip().lower() or None
    full_name = str(user_info.get("name") or "").strip() or (
        user_email.split("@")[0] if user_email else "GrowthAI User"
    )
    email_verified = bool(user_info.get("email_verified", False))

    # Mode 1: Public "Continue with Google" sign-in / sign-up
    if mode == "signin":
        if not user_email or not email_verified:
            return RedirectResponse(
                url=f"{origin}/login?error=google_unverified",
                status_code=302,
            )

        existing_user_res = await db.execute(select(User).where(User.email == user_email))
        user = existing_user_res.scalar_one_or_none()

        if user is None:
            org = Organization(
                name=f"{full_name}'s Workspace",
                slug=_make_org_slug(full_name or user_email.split("@")[0]),
                plan="starter",
            )
            db.add(org)
            await db.flush()
            user = User(
                email=user_email,
                hashed_password=hash_password(secrets.token_urlsafe(32)),
                full_name=full_name,
                role="owner",
                org_id=org.id,
            )
            db.add(user)
            await db.flush()
        else:
            if not user.is_active:
                return RedirectResponse(url=f"{origin}/login?error=inactive_user", status_code=302)
            org_res = await db.execute(select(Organization).where(Organization.id == user.org_id))
            org = org_res.scalar_one_or_none()
            if not org or not org.is_active:
                return RedirectResponse(url=f"{origin}/login?error=inactive_org", status_code=302)

        granted_scope = str(tokens.get("scope") or "")
        if "gmail.send" in granted_scope:
            row = await _upsert_google_integration(
                db=db,
                org_id=user.org_id,
                user_email=user_email,
                access_token=access_token,
                refresh_token=refresh_token,
            )
            audit_entity_id = row.id
        else:
            audit_entity_id = user.id

        rt = create_refresh_token(data={"sub": user.id, "org_id": user.org_id})
        rt_payload = decode_token(rt, expected_type="refresh")
        if not rt_payload or not rt_payload.get("jti"):
            raise HTTPException(status_code=500, detail="Failed to create session")

        session_id = rt_payload["jti"]
        at = create_access_token(
            data={"sub": user.id, "org_id": user.org_id, "sid": session_id}
        )
        db.add(
            AuthSession(
                id=session_id,
                user_id=user.id,
                token_hash=hash_refresh_token(rt),
                expires_at=refresh_expiry(),
            )
        )
        user.last_login = _utc_now()

        await AuditService.record(
            db=db,
            org_id=user.org_id,
            user_id=user.id,
            action="GOOGLE_SIGNIN",
            entity_type="user",
            entity_id=audit_entity_id,
            changes={"email": user_email},
        )
        await db.commit()

        safe_plan = str((verified_state or {}).get("plan") or "standard")
        if safe_plan not in ALLOWED_PLANS:
            safe_plan = "standard"
        redirect_resp = RedirectResponse(
            url=f"{origin}/dashboard?welcome=google&plan={safe_plan}",
            status_code=302,
        )
        _set_auth_cookies(redirect_resp, at, rt)
        return redirect_resp

    # Mode 2: Logged-in user connecting Gmail from /settings
    current_user = await _resolve_user_from_request(request, db)
    if current_user is None:
        return RedirectResponse(url=f"{origin}/login?error=session_required", status_code=302)

    row = await _upsert_google_integration(
        db=db,
        org_id=current_user.org_id,
        user_email=user_email,
        access_token=access_token,
        refresh_token=refresh_token,
    )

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

    return RedirectResponse(url=f"{origin}/settings?gmail=connected", status_code=302)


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
