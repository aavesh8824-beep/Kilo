import re
from datetime import datetime, timezone
from typing import Optional
from urllib.parse import quote

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import func, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.gateway import ai_gateway
from app.auth.dependencies import get_current_active_user
from app.config import settings
from app.database import get_db
from app.integrations.gateway import gateway as integration_gateway
from app.models import Deal, Integration, Lead, Organization, Payment, User, Workflow
from app.routers.auth import is_platform_owner
from app.routers.google import send_via_tenant_gmail
from app.services.website_analyzer import WebsiteAnalyzer

router = APIRouter()


class OwnerAlertConfig(BaseModel):
    whatsapp_number: str = Field(..., min_length=7, max_length=32)


class SelfAuditRequest(BaseModel):
    send_gmail: bool = False


class AutopilotSetupRequest(BaseModel):
    business_prompt: str = Field(..., min_length=8, max_length=800)
    website_url: Optional[str] = Field(default=None, max_length=255)


def _require_owner(user: User) -> User:
    if not is_platform_owner(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Platform owner access required",
        )
    return user


def _clean_digits(raw: str) -> str:
    return re.sub(r"\D+", "", raw or "")


def _utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


PLAN_DISPLAY_NAMES: dict[str, str] = {
    "micro": "Mini Starter",
    "small": "Small Biz",
    "growth_sb": "Growth Lite",
    "standard": "Standard",
    "premium": "Premium",
    "enterprise": "Enterprise",
    "autonomous": "Autonomous",
}

PLAN_INCLUDED_AGENTS: dict[str, int] = {
    "micro": 1,
    "small": 2,
    "growth_sb": 3,
    "standard": 5,
    "premium": 7,
    "enterprise": 10,
    "autonomous": 20,
}


def _recommend_plan_from_prompt(prompt: str) -> tuple[str, list[str]]:
    p = prompt.lower()
    # Check Small Business / local / solo intent first when no enterprise scale keywords are present
    big_intent = any(
        k in p for k in ["agency", "enterprise", "multi-team", "multi team", "white label", "whitelabel", "20 agents", "all agents", "autonomous", "ai ceo", "full workforce"]
    )
    small_intent = any(
        k in p for k in ["clinic", "salon", "shop", "store", "local", "solo", "small", "dentist", "cafe", "bakery", "coaching", "tuition", "1 agent", "2 agents", "3 agents", "mini", "starter"]
    )

    if any(re.search(rf"\b{re.escape(k)}\b", p) for k in ["everything", "autonomous", "all agents", "full workforce", "white label", "ai ceo", "20 agents"]):
        return "autonomous", [
            "AI CEO",
            "AI Orchestrator",
            "AI Sales",
            "AI Voice",
            "AI Email",
            "AI WhatsApp",
            "AI Lead Intelligence",
            "AI CRM",
        ]

    if small_intent and not big_intent:
        if any(k in p for k in ["1 agent", "solo", "just reply", "basic", "mini"]):
            return "micro", ["AI Support"]
        if any(k in p for k in ["marketing", "promo", "follow-up", "follow up", "scan", "proposal", "3 agents", "ecommerce", "e-commerce", "store"]):
            picked: list[str] = []
            if any(k in p for k in ["whatsapp", "wa"]):
                picked.append("AI WhatsApp")
            if any(k in p for k in ["email", "gmail", "mail"]):
                picked.append("AI Email")
            if any(k in p for k in ["marketing", "promo", "campaign", "cart"]):
                picked.append("AI Marketing")
            for fallback in ["AI Sales", "AI Follow-up", "AI Email"]:
                if fallback not in picked:
                    picked.append(fallback)
            return "growth_sb", picked[:3]
        if any(k in p for k in ["dental", "clinic", "salon", "dentist"]):
            return "small", ["AI Sales", "AI WhatsApp"]
        return "small", ["AI Sales", "AI WhatsApp"]

    agents = ["AI Lead Intelligence", "AI Sales", "AI Email", "AI CRM"]
    plan = "standard"
    if any(k in p for k in ["voice", "call", "phone", "whatsapp", "24/7", "support", "reception", "ecommerce", "e-commerce", "store"]):
        agents.extend(["AI Voice", "AI WhatsApp", "AI Appointment"])
        plan = "premium"
    if any(k in p for k in ["agency", "team", "enterprise", "multi", "scale", "marketing", "review"]):
        agents.extend(["AI Marketing", "AI Follow-up", "AI Review Manager", "AI Analytics"])
        plan = "enterprise"
    # deduplicate preserving order
    seen = set()
    unique = []
    for a in agents:
        if a not in seen:
            seen.add(a)
            unique.append(a)
    return plan, unique[:8]


@router.get("/owner/status")
async def owner_status(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    _require_owner(current_user)
    res = await db.execute(
        select(Integration).where(
            Integration.org_id == current_user.org_id,
            Integration.provider == "owner_alerts",
        )
    )
    row = res.scalar_one_or_none()
    wa = ""
    if row and isinstance(row.config, dict):
        wa = str(row.config.get("whatsapp_number") or "")
    return {
        "is_owner": True,
        "owner_free_access": True,
        "plan_override": "autonomous_free_lifetime",
        "agent_limit": 20,
        "whatsapp_number": wa,
        "email": current_user.email,
    }


@router.put("/owner/alerts")
async def save_owner_alerts(
    payload: OwnerAlertConfig,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    _require_owner(current_user)
    digits = _clean_digits(payload.whatsapp_number)
    if len(digits) < 7 or len(digits) > 15:
        raise HTTPException(
            status_code=400,
            detail="Enter a valid WhatsApp number with country code (7-15 digits).",
        )
    res = await db.execute(
        select(Integration).where(
            Integration.org_id == current_user.org_id,
            Integration.provider == "owner_alerts",
        )
    )
    row = res.scalar_one_or_none()
    cfg = {"whatsapp_number": digits}
    if row is None:
        row = Integration(
            org_id=current_user.org_id,
            provider="owner_alerts",
            config=cfg,
            status="active",
        )
        db.add(row)
    else:
        row.config = cfg
        row.status = "active"
        row.updated_at = _utc_now()
    await db.commit()
    return {"success": True, "whatsapp_number": digits}


@router.post("/owner/self-audit")
async def run_owner_self_audit(
    payload: SelfAuditRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Real live platform audit strictly for owner (free lifetime AI ops assistant)."""
    _require_owner(current_user)

    # 1. Live platform stats across database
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

    # 2. Check weak spots / unconfigured systems honestly
    weak_spots: list[str] = []
    if not db_ok:
        weak_spots.append("CRITICAL: Database connection failed.")

    configured_map: dict[str, bool] = {}
    for name, integ in integration_gateway._integrations.items():
        configured_map[name] = bool(integ.is_configured())

    if not configured_map.get("paypal"):
        weak_spots.append("PayPal USD is not configured yet.")
    if not configured_map.get("razorpay"):
        weak_spots.append("Razorpay USD keys pending (optional until e-PAN/account ready).")
    if not configured_map.get("whatsapp"):
        weak_spots.append("WhatsApp Cloud API pending (using free 1-click wa.me links meanwhile).")
    if not settings.GOOGLE_CLIENT_ID:
        weak_spots.append("Google OAuth Client ID missing.")
    if "127.0.0.1" in (settings.GOOGLE_REDIRECT_URI or ""):
        weak_spots.append("Google redirect URI is still local (127.0.0.1) — update after public deploy.")
    if settings.APP_ENV.lower() not in {"production", "prod"}:
        weak_spots.append("App is running in development mode — deploy live to accept public traffic.")
    if leads == 0:
        weak_spots.append("0 leads captured yet — run website scan & outreach campaign to bring first clients.")

    ai_status = "healthy"
    try:
        h = await ai_gateway.health_check()
        ai_status = str(h.get("status") or "unknown")
    except Exception:
        ai_status = "unavailable"
        weak_spots.append("AI gateway health check failed — verify OpenRouter/Groq keys.")

    date_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    lines = [
        f"RevPilot Owner Self-Audit ({date_str})",
        f"Stats: {orgs} orgs | {users} users | {leads} leads | {deals} deals | {workflows} workflows | ${paid_usd:,.2f} USD paid",
        f"Health: DB={'OK' if db_ok else 'FAIL'} | AI={ai_status} | Free Owner Access=ACTIVE",
        "",
        "Weak Spots / Next Improvements:",
    ]
    if weak_spots:
        for i, item in enumerate(weak_spots, 1):
            lines.append(f"{i}. {item}")
    else:
        lines.append("All core checks look strong today!")

    report_text = "\n".join(lines)

    # Fetch saved owner WhatsApp number
    wa_res = await db.execute(
        select(Integration).where(
            Integration.org_id == current_user.org_id,
            Integration.provider == "owner_alerts",
        )
    )
    wa_row = wa_res.scalar_one_or_none()
    wa_digits = (
        str(wa_row.config.get("whatsapp_number") or "")
        if wa_row and isinstance(wa_row.config, dict)
        else ""
    )
    encoded_msg = quote(report_text, safe="")
    whatsapp_url = (
        f"https://web.whatsapp.com/send?phone={wa_digits}&text={encoded_msg}"
        if wa_digits
        else f"https://web.whatsapp.com/send?text={encoded_msg}"
    )
    whatsapp_desktop_url = (
        f"whatsapp://send?phone={wa_digits}&text={encoded_msg}"
        if wa_digits
        else f"whatsapp://send?text={encoded_msg}"
    )

    gmail_sent = False
    if payload.send_gmail:
        ok, _ = await send_via_tenant_gmail(
            db=db,
            org_id=current_user.org_id,
            to=current_user.email,
            subject=f"RevPilot Owner Audit — {date_str[:10]}",
            body=report_text,
        )
        gmail_sent = ok

    return {
        "generated_at": date_str,
        "owner_free_access": True,
        "stats": {
            "organizations": orgs,
            "users": users,
            "leads": leads,
            "deals": deals,
            "workflows": workflows,
            "paid_revenue_usd": paid_usd,
        },
        "health": {"database": db_ok, "ai_gateway": ai_status, "integrations": configured_map},
        "weak_spots": weak_spots,
        "report_text": report_text,
        "whatsapp_number": wa_digits,
        "whatsapp_url": whatsapp_url,
        "whatsapp_desktop_url": whatsapp_desktop_url,
        "gmail_sent": gmail_sent,
    }


@router.post("/agents/autopilot-setup")
async def autopilot_setup(payload: AutopilotSetupRequest):
    """Single-prompt onboarding: takes business goal + optional website URL and builds a real launch plan."""
    clean_prompt = payload.business_prompt.strip()
    recommended_plan, agents = _recommend_plan_from_prompt(clean_prompt)

    website_summary = None
    if payload.website_url and payload.website_url.strip():
        try:
            analysis = await WebsiteAnalyzer().analyze(payload.website_url.strip())
            deep_audit = analysis.get("deep_audit") or {}
            website_summary = {
                "business_name": analysis.get("business_name") or "",
                "page_count": analysis.get("page_count", 0),
                "deep_audit_score": deep_audit.get("overall_score"),
                "opportunities": (analysis.get("opportunities") or [])[:3],
                "bottlenecks": (analysis.get("bottlenecks") or [])[:3],
            }
        except Exception:
            website_summary = {"note": "Could not scan URL automatically — continue with prompt plan."}

    if len(clean_prompt) > 78:
        trimmed_prompt = clean_prompt[:78].rsplit(" ", 1)[0].rstrip(" ,.;:-") + "..."
    else:
        trimmed_prompt = clean_prompt

    workflows = [
        f'Capture inbound leads for "{trimmed_prompt}" and score automatically.',
        "Send personalized outreach from your own Gmail OAuth (respects Gmail safe limits).",
        "Follow up with 1-click WhatsApp USD payment link and book meetings on Calendar.",
    ]

    display_name = PLAN_DISPLAY_NAMES.get(recommended_plan, recommended_plan.replace("_", " ").title())
    included_count = PLAN_INCLUDED_AGENTS.get(recommended_plan, len(agents))
    if recommended_plan == "autonomous" and included_count > len(agents):
        action_label = f"Launch {display_name} ({included_count} Agents Included) →"
    else:
        action_label = f"Launch {display_name} ({len(agents)} AI {'Agent' if len(agents) == 1 else 'Agents'}) →"

    return {
        "recommended_plan": recommended_plan,
        "selected_agents": agents,
        "workflows": workflows,
        "website_summary": website_summary,
        "next_action_url": f"/signup?plan={recommended_plan}",
        "next_action_label": action_label,
        "free_bonuses_included": [
            "Auto Proposal PDF Builder",
            "WhatsApp + USD Payment Link",
            "Daily Owner Morning Brief",
            "Unlimited Browser Voice + Optional BYO Phone",
        ],
    }
