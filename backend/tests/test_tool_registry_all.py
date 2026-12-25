import pytest

from app.agents.contracts import AGENT_CONTRACTS
from app.agents.tool_registry import tool_registry


def test_all_contract_tools_are_registered():
    required_tools = set()
    for contract in AGENT_CONTRACTS.values():
        required_tools.update(contract.allowed_tools)

    missing = sorted(t for t in required_tools if not tool_registry.has_tool(t))
    assert missing == [], f"Unregistered tools: {missing}"


@pytest.mark.asyncio
async def test_agents_tool_returns_all_20_agents_with_org_context():
    result = await tool_registry.execute(
        agent_id="ai-agent-architect",
        tool="agents",
        params={},
        permissions=["read_all"],
        context={"org_id": "org-1"},
    )
    assert result["success"] is True
    assert result["count"] == 20


@pytest.mark.asyncio
async def test_new_tools_fail_closed_without_org_id():
    for tool_name in ("analytics", "leads", "deals", "reports", "database", "agents", "whatsapp", "voice"):
        handler = tool_registry._tools[tool_name]
        result = await handler({})
        assert result["success"] is False
        assert result["status"] == "invalid_execution_context"
