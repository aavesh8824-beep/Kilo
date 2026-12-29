from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime


class PaymentCreate(BaseModel):
    subscription_id: Optional[str] = None
    amount: float = Field(..., gt=0)
    currency: str = "USD"
    paypal_order_id: Optional[str] = None
    paypal_capture_id: Optional[str] = None


class PaymentResponse(BaseModel):
    id: str
    org_id: str
    subscription_id: Optional[str] = None
    amount: float
    currency: str
    status: str
    paypal_order_id: Optional[str] = None
    paypal_capture_id: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class PayPalOrderCreateRequest(BaseModel):
    plan: str = Field(..., min_length=1)
    billing_cycle: str = Field(default="monthly")


class PayPalOrderResponse(BaseModel):
    order_id: str
    status: str
    links: list[Dict[str, str]]
    approve_url: Optional[str] = None
    amount_usd: Optional[float] = None


class PayPalCaptureResponse(BaseModel):
    capture_id: str
    status: str
    amount: float
    currency: str
