from typing import Optional
from urllib.parse import urlencode

import httpx

from app.config import settings
from app.integrations.base import BaseIntegration, IntegrationResult


class GoogleOAuthIntegration(BaseIntegration):
    provider = "google_oauth"
    TOKEN_URL = "https://oauth2.googleapis.com/token"
    USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo"

    def is_configured(self) -> bool:
        return bool(
            settings.GOOGLE_CLIENT_ID
            and settings.GOOGLE_CLIENT_SECRET
            and settings.GOOGLE_REDIRECT_URI
        )

    def get_authorization_url(self, state: Optional[str] = None) -> str:
        if not self.is_configured():
            return ""
        params = {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            "response_type": "code",
            "scope": "openid email profile https://www.googleapis.com/auth/calendar.events",
            "access_type": "offline",
            "prompt": "consent",
        }
        if state:
            params["state"] = state
        return f"https://accounts.google.com/o/oauth2/v2/auth?{urlencode(params)}"

    async def exchange_code(self, code: str) -> IntegrationResult:
        if not self.is_configured():
            return IntegrationResult(success=False, error="NOT_CONFIGURED")
        if not code or not code.strip():
            return IntegrationResult(success=False, error="INVALID_CODE")

        payload = {
            "code": code.strip(),
            "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            "grant_type": "authorization_code",
        }
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.post(self.TOKEN_URL, data=payload)
            if not response.is_success:
                return IntegrationResult(
                    success=False,
                    error=f"GOOGLE_TOKEN_EXCHANGE_FAILED:{response.status_code}",
                )
            data = response.json()
            return IntegrationResult(success=True, data=data)
        except Exception as exc:
            return IntegrationResult(success=False, error=str(exc))

    async def get_user_info(self, access_token: str) -> IntegrationResult:
        if not self.is_configured():
            return IntegrationResult(success=False, error="NOT_CONFIGURED")
        if not access_token or not access_token.strip():
            return IntegrationResult(success=False, error="INVALID_ACCESS_TOKEN")

        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.get(
                    self.USERINFO_URL,
                    headers={"Authorization": f"Bearer {access_token.strip()}"},
                )
            if not response.is_success:
                return IntegrationResult(
                    success=False,
                    error=f"GOOGLE_USERINFO_FAILED:{response.status_code}",
                )
            return IntegrationResult(success=True, data=response.json())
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
