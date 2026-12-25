from typing import Any, Dict, Optional

import httpx

from app.config import settings
from app.integrations.base import BaseIntegration, IntegrationResult


class CalendarIntegration(BaseIntegration):
    provider = "google_calendar"
    BASE_URL = "https://www.googleapis.com/calendar/v3"

    def __init__(
        self,
        access_token: Optional[str] = None,
        calendar_id: Optional[str] = None,
    ):
        self._access_token = access_token
        self._calendar_id = calendar_id

    @property
    def access_token(self) -> str:
        return (self._access_token or settings.GOOGLE_CALENDAR_ACCESS_TOKEN or "").strip()

    @property
    def calendar_id(self) -> str:
        return (self._calendar_id or settings.GOOGLE_CALENDAR_ID or "primary").strip()

    def is_configured(self) -> bool:
        return bool(self.access_token)

    async def create_event(self, event: Dict[str, Any]) -> IntegrationResult:
        if not self.is_configured():
            return IntegrationResult(success=False, error="NOT_CONFIGURED")
        if not isinstance(event, dict) or not event.get("summary"):
            return IntegrationResult(success=False, error="INVALID_EVENT")

        url = f"{self.BASE_URL}/calendars/{self.calendar_id}/events"
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.post(
                    url,
                    headers={
                        "Authorization": f"Bearer {self.access_token}",
                        "Content-Type": "application/json",
                    },
                    json=event,
                )
            if not response.is_success:
                return IntegrationResult(
                    success=False,
                    error=f"GOOGLE_CALENDAR_CREATE_FAILED:{response.status_code}",
                )
            return IntegrationResult(success=True, data=response.json())
        except Exception as exc:
            return IntegrationResult(success=False, error=str(exc))

    async def list_events(self, max_results: int = 20) -> IntegrationResult:
        if not self.is_configured():
            return IntegrationResult(success=False, error="NOT_CONFIGURED")

        url = f"{self.BASE_URL}/calendars/{self.calendar_id}/events"
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.get(
                    url,
                    headers={"Authorization": f"Bearer {self.access_token}"},
                    params={"maxResults": max(1, min(max_results, 100)), "singleEvents": "true"},
                )
            if not response.is_success:
                return IntegrationResult(
                    success=False,
                    error=f"GOOGLE_CALENDAR_LIST_FAILED:{response.status_code}",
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
        url = f"{self.BASE_URL}/calendars/{self.calendar_id}"
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(
                    url,
                    headers={"Authorization": f"Bearer {self.access_token}"},
                )
            if not response.is_success:
                return IntegrationResult(
                    success=False,
                    error=f"GOOGLE_CALENDAR_HEALTH_FAILED:{response.status_code}",
                )
            return IntegrationResult(success=True, data={"calendar_id": self.calendar_id})
        except Exception as exc:
            return IntegrationResult(success=False, error=str(exc))
