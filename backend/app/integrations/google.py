import base64
from email.message import EmailMessage
from typing import Optional
from urllib.parse import urlencode

import httpx

from app.config import settings
from app.integrations.base import BaseIntegration, IntegrationResult


class GoogleOAuthIntegration(BaseIntegration):
    provider = "google_oauth"
    TOKEN_URL = "https://oauth2.googleapis.com/token"
    USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo"
    GMAIL_SEND_URL = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send"

    def is_configured(self) -> bool:
        return bool(
            settings.GOOGLE_CLIENT_ID
            and settings.GOOGLE_CLIENT_SECRET
            and settings.GOOGLE_REDIRECT_URI
        )

    def get_authorization_url(
        self,
        state: Optional[str] = None,
        include_gmail: bool = True,
    ) -> str:
        if not self.is_configured():
            return ""
        scope = (
            "openid email profile "
            "https://www.googleapis.com/auth/gmail.send "
            "https://www.googleapis.com/auth/calendar.events"
            if include_gmail
            else "openid email profile"
        )
        params = {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            "response_type": "code",
            "scope": scope,
            "prompt": "select_account",
        }
        if include_gmail:
            params["access_type"] = "offline"
            params["prompt"] = "consent"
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
            return IntegrationResult(success=True, data=response.json())
        except Exception as exc:
            return IntegrationResult(success=False, error=str(exc))

    async def refresh_access_token(self, refresh_token: str) -> IntegrationResult:
        if not self.is_configured():
            return IntegrationResult(success=False, error="NOT_CONFIGURED")
        if not refresh_token or not refresh_token.strip():
            return IntegrationResult(success=False, error="INVALID_REFRESH_TOKEN")

        payload = {
            "refresh_token": refresh_token.strip(),
            "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "grant_type": "refresh_token",
        }
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.post(self.TOKEN_URL, data=payload)
            if not response.is_success:
                return IntegrationResult(
                    success=False,
                    error=f"GOOGLE_TOKEN_REFRESH_FAILED:{response.status_code}",
                )
            return IntegrationResult(success=True, data=response.json())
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

    async def send_gmail_message(
        self,
        access_token: str,
        to: str,
        subject: str,
        body: str,
        html: Optional[str] = None,
        sender: Optional[str] = None,
    ) -> IntegrationResult:
        if not access_token or not access_token.strip():
            return IntegrationResult(success=False, error="INVALID_ACCESS_TOKEN")
        if not to or not subject or not body:
            return IntegrationResult(success=False, error="INVALID_EMAIL_PARAMETERS")

        msg = EmailMessage()
        if sender:
            msg["From"] = sender
        msg["To"] = to.strip()
        msg["Subject"] = subject.strip()
        msg.set_content(body)
        if html:
            msg.add_alternative(html, subtype="html")

        raw = base64.urlsafe_b64encode(msg.as_bytes()).decode("ascii")
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.post(
                    self.GMAIL_SEND_URL,
                    headers={
                        "Authorization": f"Bearer {access_token.strip()}",
                        "Content-Type": "application/json",
                    },
                    json={"raw": raw},
                )
            if not response.is_success:
                return IntegrationResult(
                    success=False,
                    error=f"GMAIL_SEND_FAILED:{response.status_code}",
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
