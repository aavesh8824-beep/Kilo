import re
from datetime import datetime, timezone
from typing import Literal, Optional
from urllib.parse import quote

from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.config import settings
from app.database import get_db
from app.models import Appointment, Customer, Deal, Integration, Lead, Task, Workflow
from app.models.user import User
from app.routers.google import send_via_tenant_gmail
from app.services.audit_service import AuditService
from app.services.pricing import (
    PROMO_DISCOUNT_RATE,
    PROMO_MONTHS,
    get_plan,
    get_promo_monthly_price,
)

router = APIRouter()

ByoVoiceProvider = Literal["browser_only", "twilio", "telnyx", "plivo", "vobiz"]


class ProposalRequest(BaseModel):
    client_name: str = Field(..., min_length=1, max_length=120)
    company_name: str = Field(..., min_length=1, max_length=150)
    client_email: Optional[EmailStr] = None
    website_url: Optional[str] = Field(default=None, max_length=255)
    plan_id: Literal["standard", "premium", "enterprise", "autonomous"] = "standard"
    billing_cycle: Literal["monthly", "annual"] = "monthly"
    notes: Optional[str] = Field(default=None, max_length=600)
    send_gmail: bool = False


class WhatsAppLinkRequest(BaseModel):
    phone: str = Field(..., min_length=5, max_length=32)
    client_name: str = Field(..., min_length=1, max_length=120)
    plan_id: Literal["standard", "premium", "enterprise", "autonomous"] = "standard"
    billing_cycle: Literal["monthly", "annual"] = "monthly"
    custom_note: Optional[str] = Field(default=None, max_length=300)


class ByoVoiceConfigRequest(BaseModel):
    provider: ByoVoiceProvider = "browser_only"
    phone_number: Optional[str] = Field(default=None, max_length=40)
    account_sid: Optional[str] = Field(default=None, max_length=120)
    api_token: Optional[str] = Field(default=None, max_length=255)


def _utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _frontend_base_url() -> str:
    if settings.cors_origins_list:
        for origin in settings.cors_origins_list:
            if "127.0.0.1" not in origin and "localhost" not in origin:
                return origin.rstrip("/")
        return settings.cors_origins_list[0].rstrip("/")
    return "http://127.0.0.1:3000"


def _pdf_escape(text: str) -> str:
    safe = text.encode("latin-1", "replace").decode("latin-1")
    return safe.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def _wrap_text(text: str, max_chars: int = 76) -> list[str]:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        candidate = f"{cur} {w}".strip()
        if len(candidate) <= max_chars:
            cur = candidate
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines or [""]


def build_proposal_pdf_bytes(
    *,
    client_name: str,
    company_name: str,
    plan_name: str,
    agent_limit: int,
    price_monthly: float,
    promo_monthly: float,
    price_annual: float,
    billing_cycle: str,
    website_url: Optional[str],
    notes: Optional[str],
    checkout_url: str,
) -> bytes:
    """Pure-Python valid PDF 1.4 generator with zero external dependencies."""
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    lines: list[tuple[str, int, str]] = [
        ("F2", 22, "GrowthAI - Autonomous AI Workforce"),
        ("F1", 11, f"Custom USD Proposal  |  Date: {today}"),
        ("F1", 10, "----------------------------------------------------------------------------"),
        ("F2", 14, f"Prepared For: {client_name} ({company_name})"),
    ]
    if website_url:
        lines.append(("F1", 10, f"Website Audited: {website_url}"))
    lines.extend(
        [
            ("F1", 10, ""),
            ("F2", 13, f"Recommended Plan: {plan_name} ({agent_limit} AI Agents)"),
            ("F1", 11, f"Billing Cycle Selected: {billing_cycle.upper()} (Strictly USD)"),
            (
                "F1",
                11,
                f"Launch Promo (First {PROMO_MONTHS} Months, {int(PROMO_DISCOUNT_RATE * 100)}% Off): ${promo_monthly:,.2f}/mo USD",
            ),
            ("F1", 11, f"Regular Monthly Rate: ${price_monthly:,.2f}/mo USD"),
            ("F1", 11, f"Annual USD Lock-In: ${price_annual:,.2f}/yr USD"),
            ("F1", 10, ""),
            ("F2", 12, "4 FREE Bonuses Included in Every Plan ($0 Extra API Cost):"),
            ("F1", 10, "  1. Auto Proposal PDF Builder & Gmail OAuth Delivery"),
            ("F1", 10, "  2. WhatsApp Follow-Up + Direct USD Payment Link Generator"),
            ("F1", 10, "  3. Daily Owner Morning Brief (Live CRM + Revenue Snapshot)"),
            ("F1", 10, "  4. Unlimited Browser Voice Calls + Optional BYO Phone Key"),
            ("F1", 10, ""),
            ("F2", 12, "Core Platform Highlights:"),
            ("F1", 10, "  - Your own Gmail OAuth sending (500-2,000 emails/day free per user)"),
            ("F1", 10, "  - 10 global languages (English default, Arabic RTL, French, Russian, etc.)"),
            ("F1", 10, "  - Installable mobile & desktop PWA app with Google 1-Click Sign-In"),
            ("F1", 10, "  - Browser IndexedDB chat privacy + HTTP-only session security"),
        ]
    )
    if notes and notes.strip():
        lines.append(("F1", 10, ""))
        lines.append(("F2", 11, "Custom Notes:"))
        for chunk in _wrap_text(notes.strip(), 78)[:8]:
            lines.append(("F1", 10, f"  {chunk}"))

    lines.extend(
        [
            ("F1", 10, ""),
            ("F1", 10, "----------------------------------------------------------------------------"),
            ("F2", 11, "Start Your Workspace / USD Checkout:"),
            ("F1", 10, checkout_url),
        ]
    )

    stream_ops: list[str] = [
        # Deep violet header bar
        "0.22 0.08 0.44 rg 36 740 540 36 re f",
        "1 1 1 rg BT /F2 12 Tf 48 754 Td (GROWTHAI  |  USD PROPOSAL) Tj ET",
        "0.09 0.06 0.16 rg",
    ]
    y = 708
    for font_key, size, text in lines:
        if y < 56:
            break
        escaped = _pdf_escape(text)
        stream_ops.append(f"BT /{font_key} {size} Tf 48 {y} Td ({escaped}) Tj ET")
        y -= max(size + 7, 16)

    stream_bytes = "\n".join(stream_ops).encode("latin-1", "replace")

    objects = [
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
        b"/Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
        b"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
        b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
        f"6 0 obj\n<< /Length {len(stream_bytes)} >>\nstream\n".encode("ascii")
        + stream_bytes
        + b"\nendstream\nendobj\n",
    ]

    pdf = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    offsets = [0]
    for obj in objects:
        offsets.append(len(pdf))
        pdf.extend(obj)
    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(offsets)}\n".encode("ascii"))
    pdf.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        pdf.extend(f"{off:010d} 00000 n \n".encode("ascii"))
    pdf.extend(
        f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode(
            "ascii"
        )
    )
    return bytes(pdf)


def sanitize_whatsapp_phone(raw_phone: str) -> str:
    digits = re.sub(r"\D+", "", raw_phone or "")
    if len(digits) < 7 or len(digits) > 15:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide a valid phone number with country code (7-15 digits).",
        )
    return digits


def mask_secret(secret: str) -> str:
    clean = (secret or "").strip()
    if not clean:
        return ""
    if len(clean) <= 4:
        return "••••"
    return f"••••{clean[-4:]}"


@router.post("/proposal")
async def generate_proposal(
    payload: ProposalRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    plan = get_plan(payload.plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    promo_monthly = get_promo_monthly_price(payload.plan_id) or plan["price_monthly"]
    checkout_url = f"{_frontend_base_url()}/billing?plan={payload.plan_id}&cycle={payload.billing_cycle}"

    if payload.send_gmail:
        if not payload.client_email:
            raise HTTPException(
                status_code=400,
                detail="client_email is required when send_gmail is true",
            )
        subject = f"GrowthAI USD Proposal for {payload.company_name} ({plan['name']} Plan)"
        body = (
            f"Hi {payload.client_name},\n\n"
            f"Here is your custom GrowthAI proposal for {payload.company_name}.\n\n"
            f"Recommended Plan: {plan['name']} ({plan['agent_limit']} AI Agents)\n"
            f"Launch Promo (First {PROMO_MONTHS} mo, 20% off): ${promo_monthly:,.2f}/mo USD\n"
            f"Regular Monthly: ${plan['price_monthly']:,.2f}/mo USD\n"
            f"Annual Lock-In: ${plan['price_annual']:,.2f}/yr USD\n\n"
            "4 FREE Bonuses Included:\n"
            "- Auto Proposal PDF Builder\n"
            "- WhatsApp Follow-Up + Direct USD Payment Link\n"
            "- Daily Owner Morning Brief\n"
            "- Unlimited Browser Voice + Optional BYO Phone Calling\n\n"
            f"Start / USD Checkout: {checkout_url}\n\n"
            + (f"Notes: {payload.notes.strip()}\n\n" if payload.notes else "")
            + f"Best,\n{current_user.full_name}"
        )
        ok, data = await send_via_tenant_gmail(
            db=db,
            org_id=current_user.org_id,
            to=str(payload.client_email),
            subject=subject,
            body=body,
        )
        if not ok:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST
                if data.get("error") == "GMAIL_NOT_CONNECTED"
                else status.HTTP_502_BAD_GATEWAY,
                detail=data.get("error", "GMAIL_SEND_FAILED"),
            )
        await AuditService.record(
            db=db,
            org_id=current_user.org_id,
            user_id=current_user.id,
            action="SEND_PROPOSAL_EMAIL",
            entity_type="proposal",
            entity_id=data.get("message_id"),
            changes={"to": str(payload.client_email), "plan": payload.plan_id},
        )
        await db.commit()
        return {"success": True, "sent_via": "gmail_oauth", "checkout_url": checkout_url}

    pdf_bytes = build_proposal_pdf_bytes(
        client_name=payload.client_name,
        company_name=payload.company_name,
        plan_name=plan["name"],
        agent_limit=plan["agent_limit"],
        price_monthly=plan["price_monthly"],
        promo_monthly=promo_monthly,
        price_annual=plan["price_annual"],
        billing_cycle=payload.billing_cycle,
        website_url=payload.website_url,
        notes=payload.notes,
        checkout_url=checkout_url,
    )
    slug = re.sub(r"[^a-z0-9]+", "-", payload.company_name.lower()).strip("-")[:32] or "client"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="growthai-proposal-{slug}.pdf"'},
    )


@router.post("/whatsapp-link")
async def generate_whatsapp_followup_link(
    payload: WhatsAppLinkRequest,
    current_user: User = Depends(get_current_active_user),
):
    """Generates a 1-click wa.me follow-up + USD payment link (zero API/webhook required)."""
    digits = sanitize_whatsapp_phone(payload.phone)
    plan = get_plan(payload.plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    promo_monthly = get_promo_monthly_price(payload.plan_id) or plan["price_monthly"]
    checkout_url = f"{_frontend_base_url()}/billing?plan={payload.plan_id}&cycle={payload.billing_cycle}"

    price_line = (
        f"${promo_monthly:,.2f}/mo USD (20% off first {PROMO_MONTHS} mo, then ${plan['price_monthly']:,.2f}/mo)"
        if payload.billing_cycle == "monthly"
        else f"${plan['price_annual']:,.2f}/yr USD"
    )
    message = (
        f"Hi {payload.client_name}! Here is your GrowthAI {plan['name']} plan "
        f"({plan['agent_limit']} AI Agents): {price_line}.\n"
        f"Includes 4 FREE bonuses: Auto Proposal PDF, WhatsApp Payment Link, Daily Morning Brief & Unlimited Browser Voice.\n"
        + (f"{payload.custom_note.strip()}\n" if payload.custom_note else "")
        + f"Direct USD Checkout: {checkout_url}"
    )
    encoded_msg = quote(message, safe="")
    wa_url = f"https://web.whatsapp.com/send?phone={digits}&text={encoded_msg}"
    wa_desktop_url = f"whatsapp://send?phone={digits}&text={encoded_msg}"
    return {
        "wa_url": wa_url,
        "wa_desktop_url": wa_desktop_url,
        "checkout_url": checkout_url,
        "message": message,
        "mode": "whatsapp_direct_zero_api",
    }


async def _collect_morning_brief(db: AsyncSession, org_id: str) -> dict:
    leads_count = (await db.execute(select(func.count(Lead.id)).where(Lead.org_id == org_id))).scalar() or 0
    customers_count = (
        await db.execute(select(func.count(Customer.id)).where(Customer.org_id == org_id))
    ).scalar() or 0
    deals_count = (await db.execute(select(func.count(Deal.id)).where(Deal.org_id == org_id))).scalar() or 0
    pipeline_value = (
        await db.execute(select(func.coalesce(func.sum(Deal.value), 0)).where(Deal.org_id == org_id))
    ).scalar() or 0
    open_tasks = (
        await db.execute(
            select(func.count(Task.id)).where(Task.org_id == org_id, Task.status == "pending")
        )
    ).scalar() or 0
    upcoming_appts = (
        await db.execute(
            select(func.count(Appointment.id)).where(
                Appointment.org_id == org_id, Appointment.status == "scheduled"
            )
        )
    ).scalar() or 0
    workflows_count = (
        await db.execute(select(func.count(Workflow.id)).where(Workflow.org_id == org_id))
    ).scalar() or 0

    date_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    summary_lines = [
        f"GrowthAI Daily Owner Morning Brief ({date_str})",
        f"- Total Leads: {int(leads_count)} | Customers: {int(customers_count)}",
        f"- Active Deals: {int(deals_count)} | Pipeline Value: ${float(pipeline_value):,.2f} USD",
        f"- Pending Tasks: {int(open_tasks)} | Scheduled Calls: {int(upcoming_appts)}",
        f"- Active Workflows: {int(workflows_count)} | Email: Your Gmail OAuth",
    ]
    return {
        "date": date_str,
        "total_leads": int(leads_count),
        "total_customers": int(customers_count),
        "total_deals": int(deals_count),
        "pipeline_value_usd": float(pipeline_value),
        "pending_tasks": int(open_tasks),
        "scheduled_appointments": int(upcoming_appts),
        "workflows": int(workflows_count),
        "summary_text": "\n".join(summary_lines),
    }


@router.get("/morning-brief/preview")
async def morning_brief_preview(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    return await _collect_morning_brief(db, current_user.org_id)


@router.post("/morning-brief/send")
async def morning_brief_send(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    brief = await _collect_morning_brief(db, current_user.org_id)
    ok, data = await send_via_tenant_gmail(
        db=db,
        org_id=current_user.org_id,
        to=current_user.email,
        subject=f"GrowthAI Morning Brief — {brief['date']}",
        body=brief["summary_text"] + "\n\nOpen Dashboard: " + f"{_frontend_base_url()}/dashboard",
    )
    if not ok:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST
            if data.get("error") == "GMAIL_NOT_CONNECTED"
            else status.HTTP_502_BAD_GATEWAY,
            detail=data.get("error", "GMAIL_SEND_FAILED"),
        )
    return {"success": True, "sent_to": current_user.email, **brief}


@router.get("/byo-voice")
async def get_byo_voice_config(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    result = await db.execute(
        select(Integration).where(
            Integration.org_id == current_user.org_id,
            Integration.provider == "byo_voice",
        )
    )
    row = result.scalar_one_or_none()
    if row is None or not isinstance(row.config, dict):
        return {
            "provider": "browser_only",
            "phone_number": "",
            "account_sid": "",
            "token_configured": False,
            "token_masked": "",
            "shared_limit_risk": False,
        }
    cfg = row.config
    return {
        "provider": cfg.get("provider", "browser_only"),
        "phone_number": cfg.get("phone_number", ""),
        "account_sid": cfg.get("account_sid", ""),
        "token_configured": bool(cfg.get("api_token")),
        "token_masked": mask_secret(str(cfg.get("api_token") or "")),
        "shared_limit_risk": False,
    }


@router.put("/byo-voice")
async def save_byo_voice_config(
    payload: ByoVoiceConfigRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    result = await db.execute(
        select(Integration).where(
            Integration.org_id == current_user.org_id,
            Integration.provider == "byo_voice",
        )
    )
    row = result.scalar_one_or_none()
    prev_cfg = dict(row.config) if row and isinstance(row.config, dict) else {}

    cfg = {
        "provider": payload.provider,
        "phone_number": (payload.phone_number or "").strip(),
        "account_sid": (payload.account_sid or "").strip(),
        "api_token": (payload.api_token or "").strip() or str(prev_cfg.get("api_token") or ""),
    }
    if payload.provider == "browser_only":
        cfg["api_token"] = ""

    if row is None:
        row = Integration(
            org_id=current_user.org_id,
            provider="byo_voice",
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
        action="UPDATE_BYO_VOICE",
        entity_type="integration",
        entity_id=row.id,
        changes={"provider": payload.provider, "phone_number": cfg["phone_number"]},
    )
    await db.commit()

    return {
        "success": True,
        "provider": cfg["provider"],
        "phone_number": cfg["phone_number"],
        "account_sid": cfg["account_sid"],
        "token_configured": bool(cfg["api_token"]),
        "token_masked": mask_secret(cfg["api_token"]),
    }


@router.delete("/byo-voice")
async def delete_byo_voice_config(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    result = await db.execute(
        select(Integration).where(
            Integration.org_id == current_user.org_id,
            Integration.provider == "byo_voice",
        )
    )
    row = result.scalar_one_or_none()
    if row is not None:
        row.config = {"provider": "browser_only"}
        row.status = "inactive"
        row.updated_at = _utc_now()
        await db.commit()
    return {"success": True, "provider": "browser_only"}
