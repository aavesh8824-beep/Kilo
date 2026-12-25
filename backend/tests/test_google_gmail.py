import pytest

from app.config import settings
from app.integrations.google import GoogleOAuthIntegration


def test_google_auth_url_includes_gmail_send_scope(monkeypatch):
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "cid-test")
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_SECRET", "sec-test")
    monkeypatch.setattr(settings, "GOOGLE_REDIRECT_URI", "https://app.example.com/api/google/callback")

    url = GoogleOAuthIntegration().get_authorization_url()
    assert "gmail.send" in url
    assert "calendar.events" in url
    assert "access_type=offline" in url

    basic_url = GoogleOAuthIntegration().get_authorization_url(include_gmail=False)
    assert "openid" in basic_url
    assert "email" in basic_url
    assert "gmail.send" not in basic_url
    assert "calendar.events" not in basic_url


@pytest.mark.asyncio
async def test_send_gmail_message_posts_base64url_rfc2822(monkeypatch):
    class FakeResponse:
        status_code = 200
        is_success = True

        def json(self):
            return {"id": "gmail-msg-1"}

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return False

        async def post(self, url, headers, json):
            assert url == GoogleOAuthIntegration.GMAIL_SEND_URL
            assert headers["Authorization"] == "Bearer ya29.test"
            assert isinstance(json["raw"], str) and len(json["raw"]) > 10
            return FakeResponse()

    monkeypatch.setattr("app.integrations.google.httpx.AsyncClient", FakeClient)

    result = await GoogleOAuthIntegration().send_gmail_message(
        access_token="ya29.test",
        to="client@example.com",
        subject="GrowthAI Proposal",
        body="Hello from Gmail OAuth!",
        sender="owner@example.com",
    )
    assert result.success is True
    assert result.data == {"id": "gmail-msg-1"}


@pytest.mark.asyncio
async def test_refresh_access_token_success(monkeypatch):
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "cid-test")
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_SECRET", "sec-test")
    monkeypatch.setattr(settings, "GOOGLE_REDIRECT_URI", "https://app.example.com/api/google/callback")

    class FakeResponse:
        status_code = 200
        is_success = True

        def json(self):
            return {"access_token": "ya29.refreshed"}

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return False

        async def post(self, url, data):
            assert url == GoogleOAuthIntegration.TOKEN_URL
            assert data["grant_type"] == "refresh_token"
            assert data["refresh_token"] == "1//refresh"
            return FakeResponse()

    monkeypatch.setattr("app.integrations.google.httpx.AsyncClient", FakeClient)

    result = await GoogleOAuthIntegration().refresh_access_token("1//refresh")
    assert result.success is True
    assert result.data["access_token"] == "ya29.refreshed"


def test_google_oauth_state_signing_and_tamper_rejection():
    from app.routers.google import _sign_oauth_state, _verify_oauth_state

    token = _sign_oauth_state({"mode": "signin", "plan": "premium"})
    decoded = _verify_oauth_state(token)
    assert decoded is not None
    assert decoded["mode"] == "signin"
    assert decoded["plan"] == "premium"

    assert _verify_oauth_state(token + "x") is None
    assert _verify_oauth_state("invalid-state") is None
