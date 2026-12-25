from unittest.mock import AsyncMock

import pytest

from app.ai.gateway import AIGateway
from app.config import settings


@pytest.mark.asyncio
async def test_ai_gateway_uses_fallback_when_primary_errors(monkeypatch):
    monkeypatch.setattr(settings, "AI_PROVIDER", "mock")
    monkeypatch.setattr(settings, "AI_FALLBACK_BASE_URL", "https://openrouter.ai/api/v1")
    monkeypatch.setattr(settings, "AI_FALLBACK_API_KEY", "sk-fallback")
    monkeypatch.setattr(settings, "AI_FALLBACK_MODEL", "meta-llama/llama-3.1-8b-instruct:free")

    gw = AIGateway()
    gw.provider.generate = AsyncMock(return_value={"error": "rate_limit_429"})

    fake_fallback = type("FakeFallback", (), {})()
    fake_fallback.generate = AsyncMock(
        return_value={
            "text": "Fallback response",
            "model": "meta-llama/llama-3.1-8b-instruct:free",
            "tokens_used": 12,
            "finish_reason": "stop",
        }
    )
    gw._fallback_provider = lambda: fake_fallback

    result = await gw.generate("Hello")
    assert result["text"] == "Fallback response"
    assert result["provider"] == "fallback"
