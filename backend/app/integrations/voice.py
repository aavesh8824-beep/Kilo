import base64
from typing import Optional

import httpx

from app.config import settings
from app.integrations.base import BaseIntegration, IntegrationResult


class VoiceIntegration(BaseIntegration):
    provider = "voice"

    def is_configured(self) -> bool:
        return bool(settings.VOICE_API_KEY)

    def _base_url(self) -> str:
        return settings.VOICE_API_BASE_URL.rstrip("/")

    def _headers(self) -> dict:
        return {"Authorization": f"Bearer {settings.VOICE_API_KEY}"}

    async def transcribe(
        self,
        audio: bytes,
        filename: str = "audio.wav",
        content_type: str = "audio/wav",
        language: Optional[str] = None,
    ) -> IntegrationResult:
        if not self.is_configured():
            return IntegrationResult(success=False, error="NOT_CONFIGURED")
        if not audio:
            return IntegrationResult(success=False, error="EMPTY_AUDIO")

        data = {"model": settings.VOICE_STT_MODEL}
        if language:
            data["language"] = language

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(
                    f"{self._base_url()}/audio/transcriptions",
                    headers=self._headers(),
                    data=data,
                    files={"file": (filename, audio, content_type)},
                )
            if not response.is_success:
                return IntegrationResult(
                    success=False,
                    error=f"VOICE_TRANSCRIBE_FAILED:{response.status_code}",
                )
            return IntegrationResult(success=True, data=response.json())
        except Exception as exc:
            return IntegrationResult(success=False, error=str(exc))

    async def synthesize(
        self,
        text: str,
        voice: Optional[str] = None,
        response_format: str = "mp3",
    ) -> IntegrationResult:
        if not self.is_configured():
            return IntegrationResult(success=False, error="NOT_CONFIGURED")
        if not isinstance(text, str) or not text.strip():
            return IntegrationResult(success=False, error="EMPTY_TEXT")

        payload = {
            "model": settings.VOICE_TTS_MODEL,
            "voice": voice or settings.VOICE_TTS_VOICE,
            "input": text.strip(),
            "response_format": response_format,
        }
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(
                    f"{self._base_url()}/audio/speech",
                    headers={
                        **self._headers(),
                        "Content-Type": "application/json",
                    },
                    json=payload,
                )
            if not response.is_success:
                return IntegrationResult(
                    success=False,
                    error=f"VOICE_SYNTHESIZE_FAILED:{response.status_code}",
                )
            return IntegrationResult(
                success=True,
                data={
                    "audio_base64": base64.b64encode(response.content).decode("ascii"),
                    "format": response_format,
                    "voice": payload["voice"],
                },
            )
        except Exception as exc:
            return IntegrationResult(success=False, error=str(exc))

    async def connect(self) -> IntegrationResult:
        return IntegrationResult(
            success=self.is_configured(),
            error=None if self.is_configured() else "NOT_CONFIGURED",
        )

    async def health_check(self) -> IntegrationResult:
        if not self.is_configured():
            return IntegrationResult(success=False, error="NOT_CONFIGURED")
        return IntegrationResult(success=True, data={"provider": self.provider})
