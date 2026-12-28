"""Standalone daily self-audit & owner alert script.

Run manually or via daily 6:00 PM IST cron (Render Cron Job / GitHub Actions):
    python -m app.scripts.owner_daily_audit

Strictly uses tenant DB data + configured owner Gmail OAuth (and optional
WhatsApp Cloud API when WHATSAPP_ACCESS_TOKEN + WHATSAPP_PHONE_NUMBER_ID are set).
"""

import asyncio
import os
import sys
from datetime import datetime, timezone
from urllib.parse import quote

import httpx
from sqlalchemy import func, select, text

from app.ai.gateway import ai_gateway
from app.config import settings
from app.database import async_session_factory
from app.integrations.gateway import gateway as integration_gateway
from app.models import Deal, Integration, Lead, Organization, Payment, User, Workflow
from app.routers.google import send_via_tenant_gmail

FRONTEND_URL = os.getenv("PUBLIC_FRONTEND_URL", "https://growthai.pages.dev").rstrip("/")
BACKEND_HEALTH_URL = os.getenv(
    "PUBLIC_BACKEND_HEALTH_URL",
    "https://growthai-backend-49mp.onrender.com/api/health/health/detailed",
)


async def _send_whatsapp_cloud_text(to_digits: str, message: str) -> bool:
    token = getattr(settings, "WHATSAPP_ACCESS_TOKEN", "")
    phone_id = getattr(settings, "WHATSAPP_PHONE_NUMBER_ID", "")
    if not token or not phone_id or not to_digits:
        return False
    url = f"https://graph.facebook.com/v20.0/{phone_id}/messages"
    payload = {
        "messaging_product": "whatsapp",
        "to": to_digits,
        "type": "text",
        "text": {"body": message[:4000]},
    }
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.post(
                url,
                headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
                json=payload,
            )
        return res.is_success
    except Exception:
        return False


async def _probe_public_urls() -> tuple[str, str]:
    frontend_status = "DOWN"
    backend_status = "DOWN"
    async with httpx.AsyncClient(timeout=15.0, follow_redirects=True) as client:
        try:
            rf = await client.get(FRONTEND_URL)
            frontend_status = f"OK ({rf.status_code})" if rf.status_code == 200 else f"WARN ({rf.status_code})"
        except Exception:
            frontend_status = "ERR"
        try:
            rb = await client.get(BACKEND_HEALTH_URL)
            backend_status = f"OK ({rb.status_code})" if rb.status_code == 200 else f"WARN ({rb.status_code})"
        except Exception:
            backend_status = "ERR"
    return frontend_status, backend_status


async def run_daily_owner_audit() -> dict:
    frontend_status, backend_status = await _probe_public_urls()

    async with async_session_factory() as db:
        owner = None
        owner_email = (settings.OWNER_EMAIL or "").strip().lower()
        if owner_email:
            owner = (
                await db.execute(select(User).where(func.lower(User.email) == owner_email))
            ).scalar_one_or_none()
        if owner is None:
            owner = (
                await db.execute(select(User).where(User.role == "superadmin"))
            ).scalars().first()
        if owner is None:
            return {
                "ok": False,
                "error": "PLATFORM_OWNER_NOT_FOUND",
                "frontend_status": frontend_status,
                "backend_status": backend_status,
            }

        try:
            await db.execute(text("SELECT 1"))
            db_ok = True
        except Exception:
            db_ok = False

        orgs = int((await db.execute(select(func.count(Organization.id)))).scalar() or 0)
        users = int((await db.execute(select(func.count(User.id)))).scalar() or 0)
        leads = int((await db.execute(select(func.count(Lead.id)))).scalar() or 0)
        deals = int((await db.execute(select(func.count(Deal.id)))).scalar() or 0)
        workflows = int((await db.execute(select(func.count(Workflow.id)))).scalar() or 0)
        paid_usd = float(
            (
                await db.execute(
                    select(func.coalesce(func.sum(Payment.amount), 0)).where(
                        Payment.status.in_(["completed", "paid", "succeeded"])
                    )
                )
            ).scalar()
            or 0
        )

        weak_spots: list[str] = []
        if not db_ok:
            weak_spots.append("CRITICAL: Database connection failed.")
        if not frontend_status.startswith("OK"):
            weak_spots.append(f"CRITICAL: Frontend check returned {frontend_status}.")
        if not backend_status.startswith("OK"):
            weak_spots.append(f"CRITICAL: Backend check returned {backend_status}.")
        for name in ("paypal", "razorpay", "whatsapp"):
            integ = integration_gateway._integrations.get(name)
            if not integ or not integ.is_configured():
                weak_spots.append(f"{name.title()} integration pending key.")
        paypal_base = (settings.PAYPAL_BASE_URL or "").lower()
        if "sandbox" in paypal_base:
            weak_spots.append("PayPal is in Sandbox mode (switch to Live when ready).")
        if "127.0.0.1" in (settings.GOOGLE_REDIRECT_URI or ""):
            weak_spots.append("Google redirect URI is still local (update after live deploy).")
        if leads == 0:
            weak_spots.append("0 leads yet — start outreach campaign.")

        try:
            ai_status = str((await ai_gateway.health_check()).get("status") or "unknown")
        except Exception:
            ai_status = "unavailable"
            weak_spots.append("AI gateway check failed.")

        ts = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
        lines = [
            f"GrowthAI Daily AI Ops Report ({ts})",
            f"Uptime: Frontend={frontend_status} | Backend={backend_status} | DB={'OK' if db_ok else 'FAIL'} | AI={ai_status}",
            f"Stats: Orgs={orgs} | Users={users} | Leads={leads} | Deals={deals} | Workflows={workflows} | Paid=${paid_usd:,.2f} USD",
            "Action Items:",
        ]
        lines.extend([f"{i}. {w}" for i, w in enumerate(weak_spots, 1)] or ["All systems strong!"])
        report = "\n".join(lines)

        wa_row = (
            await db.execute(
                select(Integration).where(
                    Integration.org_id == owner.org_id,
                    Integration.provider == "owner_alerts",
                )
            )
        ).scalar_one_or_none()
        wa_digits = (
            str(wa_row.config.get("whatsapp_number") or "")
            if wa_row and isinstance(wa_row.config, dict)
            else ""
        )

        wa_sent = await _send_whatsapp_cloud_text(wa_digits, report)
        gmail_ok, _ = await send_via_tenant_gmail(
            db=db,
            org_id=owner.org_id,
            to=owner.email,
            subject=f"GrowthAI Daily AI Ops Report — {ts[:10]}",
            body=report,
        )
        encoded = quote(report, safe="")
        wa_link = f"https://web.whatsapp.com/send?phone={wa_digits}&text={encoded}" if wa_digits else ""
        wa_desktop_link = f"whatsapp://send?phone={wa_digits}&text={encoded}" if wa_digits else ""
        return {
            "ok": True,
            "owner_email": owner.email,
            "whatsapp_number": wa_digits,
            "whatsapp_cloud_sent": wa_sent,
            "gmail_sent": gmail_ok,
            "whatsapp_link": wa_link,
            "whatsapp_desktop_link": wa_desktop_link,
            "frontend_status": frontend_status,
            "backend_status": backend_status,
            "report": report,
        }


if __name__ == "__main__":
    result = asyncio.run(run_daily_owner_audit())
    print(f"OK={result.get('ok')} WA_CLOUD={result.get('whatsapp_cloud_sent')} GMAIL={result.get('gmail_sent')}")
    if not result.get("ok"):
        print(f"ERROR={result.get('error')} FRONTEND={result.get('frontend_status')} BACKEND={result.get('backend_status')}")
        sys.exit(1)
    if result.get("report"):
        print(result["report"])
    if result.get("whatsapp_link"):
        print(f"WA_LINK={result['whatsapp_link']}")
