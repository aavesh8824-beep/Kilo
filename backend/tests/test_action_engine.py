import pytest
from unittest.mock import AsyncMock, patch

from app.services.action_service import ActionEngine, ActionStatus


def test_action_plan_creation():
    plan = {"action": "create_lead", "params": {"name": "John Doe", "email": "john@example.com"}}
    assert plan["action"] == "create_lead"


@pytest.mark.asyncio
async def test_action_execution_requires_trusted_org_context():
    engine = ActionEngine()
    plan = {"action": "send_email", "params": {"to": "test@example.com", "subject": "Hello"}}
    result = await engine.execute_plan(plan, {})
    assert result["status"] == ActionStatus.OUTCOME.value
    assert result["result"]["success"] is False
    assert result["result"]["status"] == "invalid_execution_context"


@pytest.mark.asyncio
async def test_action_execution_runs_tool_and_verifies_outcome():
    engine = ActionEngine()
    plan = {
        "action": "send_email",
        "params": {
            "to": "test@example.com",
            "subject": "Hello",
            "body": "Real execution",
            "org_id": "attacker-org",
        },
    }
    context = {
        "org_id": "org-1",
        "user_id": "user-1",
        "agent_id": "ai-email",
        "permissions": ["send_email"],
    }

    fake_execute = AsyncMock(return_value={"success": True, "status": "executed", "tool": "email"})
    fake_persist = AsyncMock(return_value="outcome-1")

    with patch("app.services.action_service.tool_registry.execute", fake_execute), patch.object(
        ActionEngine, "_persist_outcome", fake_persist
    ):
        result = await engine.execute_plan(plan, context)

    assert result["status"] == ActionStatus.OUTCOME.value
    assert result["verified"] is True
    assert result["outcome_id"] == "outcome-1"
    assert result["result"]["success"] is True

    called_kwargs = fake_execute.await_args.kwargs
    assert called_kwargs["agent_id"] == "ai-email"
    assert called_kwargs["tool"] == "email"
    assert "org_id" not in called_kwargs["params"]
    assert called_kwargs["context"]["org_id"] == "org-1"


@pytest.mark.asyncio
async def test_action_execution_rejects_unregistered_action():
    engine = ActionEngine()
    result = await engine.execute_plan(
        {"action": "drop_database", "params": {}},
        {"org_id": "org-1", "agent_id": "ai-email", "permissions": ["send_email"]},
    )
    assert result["status"] == ActionStatus.OUTCOME.value
    assert result["result"]["success"] is False
    assert result["result"]["status"] == "tool_not_registered"


def test_action_engine_status_enum():
    assert ActionStatus.AI_DECISION.value == "AI_DECISION"
    assert ActionStatus.OUTCOME.value == "OUTCOME"
