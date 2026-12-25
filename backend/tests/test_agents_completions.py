from unittest.mock import AsyncMock, patch

from fastapi import FastAPI
import pytest
from httpx import ASGITransport, AsyncClient

from app.auth.dependencies import get_current_active_user
from app.models.user import User
from app.routers.agents import router as agents_router


def _fake_user() -> User:
    return User(
        id="user-1",
        email="user@example.com",
        hashed_password="hashed",
        full_name="Test User",
        role="admin",
        org_id="org-1",
        is_active=True,
    )


def _make_test_app() -> FastAPI:
    test_app = FastAPI()
    test_app.include_router(agents_router, prefix="/api/agents")
    test_app.dependency_overrides[get_current_active_user] = _fake_user
    return test_app


@pytest.mark.asyncio
async def test_completions_uses_model_router_and_injects_trusted_context():
    test_app = _make_test_app()
    fake_complete = AsyncMock(
        return_value={
            "text": "Real AI answer",
            "model": "qwen2.5-7b",
            "tokens_used": 42,
            "finish_reason": "stop",
            "provider": "vllm",
        }
    )

    with patch("app.routers.agents.ModelRouter.complete", fake_complete):
        async with AsyncClient(
            transport=ASGITransport(app=test_app),
            base_url="http://test",
        ) as client:
            response = await client.post(
                "/api/agents/completions",
                json={
                    "prompt": "Qualify this lead",
                    "context": {"org_id": "spoofed-org", "lead_name": "Ravi"},
                },
            )

    assert response.status_code == 200
    body = response.json()
    assert body["text"] == "Real AI answer"
    assert body["model"] == "qwen2.5-7b"
    assert body["tokens_used"] == 42

    kwargs = fake_complete.await_args.kwargs
    assert kwargs["context"]["org_id"] == "org-1"
    assert kwargs["context"]["user_id"] == "user-1"
    assert kwargs["context"]["lead_name"] == "Ravi"


@pytest.mark.asyncio
async def test_completions_returns_502_on_provider_error():
    test_app = _make_test_app()
    fake_complete = AsyncMock(
        return_value={"error": "vllm_connection_error", "provider": "vllm"}
    )

    with patch("app.routers.agents.ModelRouter.complete", fake_complete):
        async with AsyncClient(
            transport=ASGITransport(app=test_app),
            base_url="http://test",
        ) as client:
            response = await client.post(
                "/api/agents/completions",
                json={"prompt": "Hello"},
            )

    assert response.status_code == 502


@pytest.mark.asyncio
async def test_completions_streams_sse_chunks():
    test_app = _make_test_app()

    async def fake_stream(**kwargs):
        yield "Hello "
        yield "world"

    with patch("app.routers.agents.ai_gateway.stream", side_effect=fake_stream):
        async with AsyncClient(
            transport=ASGITransport(app=test_app),
            base_url="http://test",
        ) as client:
            response = await client.post(
                "/api/agents/completions",
                json={"prompt": "Say hi", "stream": True},
            )

    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/event-stream")
    assert '"chunk": "Hello "' in response.text
    assert '"chunk": "world"' in response.text
    assert '"done": true' in response.text
