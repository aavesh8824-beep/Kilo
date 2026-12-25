import pytest
from fastapi import HTTPException

from app.routers.bonuses import (
    build_proposal_pdf_bytes,
    mask_secret,
    sanitize_whatsapp_phone,
)


def test_build_proposal_pdf_bytes_valid_structure():
    pdf = build_proposal_pdf_bytes(
        client_name="Sarah Lee",
        company_name="Apex Dental",
        plan_name="Premium",
        agent_limit=7,
        price_monthly=2999.0,
        promo_monthly=2399.2,
        price_annual=35000.0,
        billing_cycle="monthly",
        website_url="https://apexdental.example",
        notes="Priority rollout requested.",
        checkout_url="https://growthai.example/billing?plan=premium&cycle=monthly",
    )
    assert pdf.startswith(b"%PDF-1.4")
    assert b"%%EOF" in pdf
    assert b"Apex Dental" in pdf
    assert b"$2,399.20/mo USD" in pdf
    assert b"4 FREE Bonuses Included" in pdf


def test_sanitize_whatsapp_phone():
    assert sanitize_whatsapp_phone("+1 (415) 555-0199") == "14155550199"
    assert sanitize_whatsapp_phone("+971 50 123 4567") == "971501234567"
    with pytest.raises(HTTPException):
        sanitize_whatsapp_phone("123")


def test_mask_secret():
    assert mask_secret("") == ""
    assert mask_secret("ab") == "••••"
    assert mask_secret("sk_live_9876543210") == "••••3210"
