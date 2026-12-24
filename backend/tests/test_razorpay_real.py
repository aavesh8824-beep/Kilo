import hashlib
import hmac

import pytest

from app.config import settings
from app.integrations.razorpay import RazorpayIntegration


def test_razorpay_not_configured(monkeypatch):
    monkeypatch.setattr(settings, "RAZORPAY_KEY_ID", "")
    monkeypatch.setattr(settings, "RAZORPAY_KEY_SECRET", "")
    assert RazorpayIntegration().is_configured() is False


@pytest.mark.asyncio
async def test_razorpay_rejects_non_usd_currency(monkeypatch):
    monkeypatch.setattr(settings, "RAZORPAY_KEY_ID", "rzp_test_id")
    monkeypatch.setattr(settings, "RAZORPAY_KEY_SECRET", "rzp_test_secret")

    result = await RazorpayIntegration().create_order(49.0, currency="INR")
    assert result.success is False
    assert result.error == "ONLY_USD_SUPPORTED"


@pytest.mark.asyncio
async def test_razorpay_create_order_usd_success(monkeypatch):
    monkeypatch.setattr(settings, "RAZORPAY_KEY_ID", "rzp_test_id")
    monkeypatch.setattr(settings, "RAZORPAY_KEY_SECRET", "rzp_test_secret")

    class FakeResponse:
        status_code = 200
        is_success = True

        def json(self):
            return {"id": "order_usd_123", "amount": 4900, "currency": "USD"}

    class FakeClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, exc_type, exc, tb):
            return False

        async def post(self, url, auth, json):
            assert url == "https://api.razorpay.com/v1/orders"
            assert auth == ("rzp_test_id", "rzp_test_secret")
            assert json["amount"] == 4900
            assert json["currency"] == "USD"
            return FakeResponse()

    monkeypatch.setattr("app.integrations.razorpay.httpx.AsyncClient", FakeClient)

    result = await RazorpayIntegration().create_order(49.0, currency="USD")
    assert result.success is True
    assert result.data["id"] == "order_usd_123"


def test_razorpay_signature_verification(monkeypatch):
    monkeypatch.setattr(settings, "RAZORPAY_KEY_ID", "rzp_test_id")
    monkeypatch.setattr(settings, "RAZORPAY_KEY_SECRET", "top_secret")

    sig = hmac.new(
        b"top_secret",
        b"order_123|pay_456",
        hashlib.sha256,
    ).hexdigest()

    rzp = RazorpayIntegration()
    assert rzp.verify_payment_signature("order_123", "pay_456", sig) is True
    assert rzp.verify_payment_signature("order_123", "pay_456", "bad") is False


def test_razorpay_webhook_signature(monkeypatch):
    monkeypatch.setattr(settings, "RAZORPAY_WEBHOOK_SECRET", "whsec_test")
    body = b'{"event":"payment.captured"}'
    sig = hmac.new(b"whsec_test", body, hashlib.sha256).hexdigest()

    rzp = RazorpayIntegration()
    assert rzp.verify_webhook_signature(body, sig) is True
    assert rzp.verify_webhook_signature(body, "invalid") is False
