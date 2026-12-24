import pytest

from app.config import settings
from app.integrations.calendar import CalendarIntegration
from app.integrations.google import GoogleOAuthIntegration
from app.integrations.voice import VoiceIntegration


class _FakeResponse:
    def __init__(self, payload=None, content=b"", status_code=200):
        self._payload = payload or {}
        self.content = content
        self.status_code = status_code
        self.is_success = 200 <= status_code < 300

    def json(self):
        return self._payload


@pytest.mark.asyncio
async def test_google_oauth_exchange_code_success(monkeypatch):
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "cid")
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_SECRET", "csecret")
    monkeypatch.setattr(settings, "GOOGLE_REDIRECT_URI", "https://app.example.com/cb")

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return False

        async def post(self, url, data):
            assert url == GoogleOAuthIntegration.TOKEN_URL
            assert data["code"] == "auth-code"
            return _FakeResponse({"access_token": "tok-123"})

    monkeypatch.setattr("app.integrations.google.httpx.AsyncClient", FakeClient)

    result = await GoogleOAuthIntegration().exchange_code("auth-code")
    assert result.success is True
    assert result.data == {"access_token": "tok-123"}


@pytest.mark.asyncio
async def test_calendar_create_event_success(monkeypatch):
    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return False

        async def post(self, url, headers, json):
            assert "/calendars/primary/events" in url
            assert headers["Authorization"] == "Bearer cal-tok"
            assert json["summary"] == "Demo call"
            return _FakeResponse({"id": "evt-1", "summary": "Demo call"})

    monkeypatch.setattr("app.integrations.calendar.httpx.AsyncClient", FakeClient)

    result = await CalendarIntegration(access_token="cal-tok").create_event(
        {"summary": "Demo call"}
    )
    assert result.success is True
    assert result.data["id"] == "evt-1"


@pytest.mark.asyncio
async def test_voice_transcribe_and_synthesize(monkeypatch):
    monkeypatch.setattr(settings, "VOICE_API_KEY", "voice-key")

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return False

        async def post(self, url, headers, **kwargs):
            assert headers["Authorization"] == "Bearer voice-key"
            if url.endswith("/audio/transcriptions"):
                return _FakeResponse({"text": "hello growthai"})
            if url.endswith("/audio/speech"):
                return _FakeResponse(content=b"ID3fakemp3")
            raise AssertionError(f"Unexpected URL: {url}")

    monkeypatch.setattr("app.integrations.voice.httpx.AsyncClient", FakeClient)

    voice = VoiceIntegration()
    stt = await voice.transcribe(b"RIFFfakewav")
    assert stt.success is True
    assert stt.data["text"] == "hello growthai"

    tts = await voice.synthesize("Welcome to GrowthAI")
    assert tts.success is True
    assert tts.data["format"] == "mp3"
    assert tts.data["audio_base64"]
