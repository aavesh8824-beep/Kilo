from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from app.services.pricing import PRICING, get_plan, get_price

# Deterministic priority order used when enforcing plan agent_limit caps
AGENT_TIER_ORDER: List[str] = [
    "ai-sales",
    "ai-email",
    "ai-followup",
    "ai-lead-intelligence",
    "ai-crm",
    "ai-whatsapp",
    "ai-appointment",
    "ai-support",
    "ai-receptionist",
    "ai-voice",
    "ai-marketing-agent",
    "ai-analytics",
    "ai-workflow",
    "ai-business-analyst",
    "ai-growth-strategist",
    "ai-revenue-optimizer",
    "ai-review-manager",
    "ai-agent-architect",
    "ai-autonomous-orchestrator",
    "ai-ceo",
]


class BillingService:
    PLANS = PRICING

    @classmethod
    def get_plan(cls, plan_id: str) -> Optional[Dict[str, Any]]:
        return get_plan(plan_id)

    @classmethod
    def get_price(cls, plan_id: str, billing_cycle: str) -> Optional[float]:
        return get_price(plan_id, billing_cycle)

    @classmethod
    def can_deploy_agent(cls, plan_id: str, current_count: int) -> bool:
        plan = cls.get_plan(plan_id)
        if not plan:
            return False
        return current_count < plan["agent_limit"]

    @classmethod
    def is_subscription_active(
        cls,
        subscription: Any,
        now: Optional[datetime] = None,
    ) -> bool:
        if subscription is None:
            return False
        if getattr(subscription, "status", None) != "active":
            return False
        period_end = getattr(subscription, "current_period_end", None)
        if period_end is None:
            return True
        ref_now = now or datetime.now(timezone.utc).replace(tzinfo=None)
        if period_end.tzinfo is not None:
            period_end = period_end.astimezone(timezone.utc).replace(tzinfo=None)
        return period_end >= ref_now

    @classmethod
    def get_allowed_agent_ids(cls, plan_id: str) -> List[str]:
        plan = cls.get_plan(plan_id)
        if not plan:
            return []
        limit = int(plan.get("agent_limit", 0))
        return AGENT_TIER_ORDER[:limit]

    @classmethod
    def list_plans(cls) -> List[Dict[str, Any]]:
        return list(PRICING.values())
