import pytest
from fastapi import HTTPException

from app.models.user import User
from app.routers.owner_ai import (
    _recommend_plan_from_prompt,
    _require_owner,
)


def test_recommend_plan_from_prompt_variants():
    plan_std, agents_std = _recommend_plan_from_prompt("I need CRM leads and emails for my clinic")
    assert plan_std == "standard"
    assert "AI Sales" in agents_std

    plan_prem, agents_prem = _recommend_plan_from_prompt("Need 24/7 voice phone calls and WhatsApp support")
    assert plan_prem == "premium"
    assert "AI Voice" in agents_prem

    plan_auto, agents_auto = _recommend_plan_from_prompt("Automate everything autonomously with white label")
    assert plan_auto == "autonomous"
    assert "AI Orchestrator" in agents_auto


def test_require_owner_blocks_non_owners():
    owner = User(role="owner")
    assert _require_owner(owner) is owner

    member = User(role="viewer")
    with pytest.raises(HTTPException) as exc:
        _require_owner(member)
    assert exc.value.status_code == 403
