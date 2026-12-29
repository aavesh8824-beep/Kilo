from typing import Final


PRICING: Final[dict[str, dict]] = {
    # --- Small Business Plans (short pricing & scoped AI access) ---
    "micro": {
        "id": "micro",
        "name": "Mini Starter",
        "segment": "small_business",
        "price_monthly": 99.0,
        "price_annual": 999.0,
        "agent_limit": 1,
        "ai_access": "basic",
        "features": [
            "1 AI Agent (Lead / Reply)",
            "Basic CRM (up to 250 leads)",
            "Gmail Auto-Message",
            "Email Support",
        ],
    },
    "small": {
        "id": "small",
        "name": "Small Biz",
        "segment": "small_business",
        "price_monthly": 299.0,
        "price_annual": 2999.0,
        "agent_limit": 2,
        "ai_access": "starter",
        "features": [
            "2 AI Agents (Sales + Email)",
            "CRM (up to 1,000 leads)",
            "Auto-Message & Payment Date Reminders",
            "1-Click WhatsApp Links",
        ],
    },
    "growth_sb": {
        "id": "growth_sb",
        "name": "Growth Lite",
        "segment": "small_business",
        "price_monthly": 599.0,
        "price_annual": 5999.0,
        "agent_limit": 3,
        "ai_access": "lite",
        "features": [
            "3 AI Agents (Sales + Email + Follow-Up)",
            "Website Scan + Auto Proposal PDF",
            "Payment Date Reminders + WhatsApp Links",
            "Standard Support",
        ],
    },
    # --- Big Business / Enterprise Plans (full workforce & autonomy) ---
    "standard": {
        "id": "standard",
        "name": "Standard",
        "segment": "big_business",
        "price_monthly": 1999.0,
        "price_annual": 25000.0,
        "agent_limit": 4,
        "ai_access": "full",
        "features": [
            "4 AI Agents",
            "CRM",
            "Email",
            "Basic Support",
        ],
    },
    "premium": {
        "id": "premium",
        "name": "Premium",
        "segment": "big_business",
        "price_monthly": 2999.0,
        "price_annual": 35000.0,
        "agent_limit": 7,
        "ai_access": "full",
        "features": [
            "7 AI Agents",
            "CRM",
            "Email",
            "WhatsApp",
            "Priority Support",
        ],
    },
    "enterprise": {
        "id": "enterprise",
        "name": "Enterprise",
        "segment": "big_business",
        "price_monthly": 3999.0,
        "price_annual": 45000.0,
        "agent_limit": 13,
        "ai_access": "enterprise",
        "features": [
            "13 AI Agents",
            "Full Workforce",
            "Dedicated Support",
            "Custom Integrations",
        ],
    },
    "autonomous": {
        "id": "autonomous",
        "name": "Autonomous",
        "segment": "big_business",
        "price_monthly": 5999.0,
        "price_annual": 59999.0,
        "agent_limit": 20,
        "ai_access": "unlimited",
        "features": [
            "All 20 Agents",
            "Full Autonomy",
            "White Label",
            "Dedicated Infrastructure",
        ],
    },
}


PROMO_DISCOUNT_RATE: Final[float] = 0.20
PROMO_MONTHS: Final[int] = 2


def get_promo_monthly_price(plan_id: str) -> float | None:
    price = get_price(plan_id, "monthly")
    if price is None:
        return None
    return round(price * (1.0 - PROMO_DISCOUNT_RATE), 2)


def get_checkout_price(
    plan_id: str,
    billing_cycle: str,
    completed_monthly_payments: int = 0,
) -> float | None:
    """Return exact USD checkout amount matching the UI (20% off first 2 monthly payments)."""
    if billing_cycle == "monthly" and completed_monthly_payments < PROMO_MONTHS:
        return get_promo_monthly_price(plan_id)
    return get_price(plan_id, billing_cycle)


def get_plan(plan_id: str) -> dict | None:
    return PRICING.get(plan_id)


def get_price(plan_id: str, billing_cycle: str) -> float | None:
    plan = get_plan(plan_id)
    if not plan:
        return None

    if billing_cycle == "monthly":
        return plan["price_monthly"]

    if billing_cycle == "annual":
        return plan["price_annual"]

    return None
