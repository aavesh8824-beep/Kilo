import hashlib
import hmac
from decimal import Decimal
from typing import Any

import httpx

from app.config import settings
from app.integrations.base import BaseIntegration, IntegrationResult


class RazorpayIntegration(BaseIntegration):
    provider = "razorpay"
    BASE_URL = "https://api.razorpay.com/v1"

    def is_configured(self) -> bool:
        return bool(
            settings.RAZORPAY_KEY_ID.strip()
            and settings.RAZORPAY_KEY_SECRET.strip()
        )

    def _auth(self) -> tuple[str, str]:
        return (
            settings.RAZORPAY_KEY_ID.strip(),
            settings.RAZORPAY_KEY_SECRET.strip(),
        )

    async def create_order(
        self,
        amount_usd: float | Decimal,
        currency: str = "USD",
        receipt: str | None = None,
        notes: dict[str, Any] | None = None,
    ) -> IntegrationResult:
        if not self.is_configured():
            return IntegrationResult(success=False, error="NOT_CONFIGURED")

        normalized_currency = currency.strip().upper()
        if normalized_currency != "USD":
            return IntegrationResult(
                success=False,
                error="ONLY_USD_SUPPORTED",
            )

        amount_cents = int(
            (Decimal(str(amount_usd)).quantize(Decimal("0.01")) * 100)
        )
        if amount_cents <= 0:
            return IntegrationResult(success=False, error="INVALID_AMOUNT")

        payload: dict[str, Any] = {
            "amount": amount_cents,
            "currency": normalized_currency,
        }
        if receipt:
            payload["receipt"] = receipt[:40]
        if notes:
            payload["notes"] = notes

        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                response = await client.post(
                    f"{self.BASE_URL}/orders",
                    auth=self._auth(),
                    json=payload,
                )
            if not response.is_success:
                return IntegrationResult(
                    success=False,
                    error=f"RAZORPAY_ORDER_FAILED:{response.status_code}",
                )
            return IntegrationResult(success=True, data=response.json())
        except httpx.RequestError as exc:
            return IntegrationResult(success=False, error=str(exc))

    def verify_payment_signature(
        self,
        order_id: str,
        payment_id: str,
        signature: str,
    ) -> bool:
        if not self.is_configured() or not order_id or not payment_id or not signature:
            return False

        message = f"{order_id}|{payment_id}".encode("utf-8")
        expected = hmac.new(
            settings.RAZORPAY_KEY_SECRET.strip().encode("utf-8"),
            message,
            hashlib.sha256,
        ).hexdigest()
        return hmac.compare_digest(expected, signature.strip())

    def verify_webhook_signature(
        self,
        body: bytes,
        signature: str | None,
    ) -> bool:
        secret = settings.RAZORPAY_WEBHOOK_SECRET.strip()
        if not secret or not signature:
            return False

        expected = hmac.new(
            secret.encode("utf-8"),
            body,
            hashlib.sha256,
        ).hexdigest()
        return hmac.compare_digest(expected, signature.strip())

    async def connect(self) -> IntegrationResult:
        return IntegrationResult(
            success=self.is_configured(),
            error=None if self.is_configured() else "NOT_CONFIGURED",
        )

    async def health_check(self) -> IntegrationResult:
        if not self.is_configured():
            return IntegrationResult(success=False, error="NOT_CONFIGURED")
        return IntegrationResult(success=True, data={"currency": "USD"})
