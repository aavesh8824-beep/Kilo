from decimal import Decimal
import json

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.config import settings
from app.database import get_db
from app.integrations.razorpay import RazorpayIntegration
from app.models import Payment
from app.models.user import User
from app.routers.paypal import _activate_subscription
from app.services.audit_service import AuditService
from app.services.pricing import get_checkout_price, get_plan

router = APIRouter()


class RazorpayOrderCreateRequest(BaseModel):
    plan: str = Field(..., min_length=1)
    billing_cycle: str = Field(default="monthly")


class RazorpayVerifyRequest(BaseModel):
    razorpay_order_id: str = Field(..., min_length=1)
    razorpay_payment_id: str = Field(..., min_length=1)
    razorpay_signature: str = Field(..., min_length=1)


@router.get("/status")
async def razorpay_status():
    integration = RazorpayIntegration()
    return {
        "configured": integration.is_configured(),
        "currency": "USD",
        "key_id": settings.RAZORPAY_KEY_ID.strip() if integration.is_configured() else None,
    }


@router.post("/orders")
async def create_razorpay_order(
    payload: RazorpayOrderCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    if payload.billing_cycle not in {"monthly", "annual"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="billing_cycle must be monthly or annual",
        )

    plan_data = get_plan(payload.plan)
    if not plan_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid plan",
        )

    count_result = await db.execute(
        select(func.count(Payment.id)).where(
            Payment.org_id == current_user.org_id,
            Payment.status == "completed",
            Payment.billing_cycle == "monthly",
        )
    )
    completed_monthly = int(count_result.scalar() or 0)

    price = get_checkout_price(
        payload.plan,
        payload.billing_cycle,
        completed_monthly_payments=completed_monthly,
    )
    if price is None or price <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid plan price",
        )

    amount = Decimal(str(price)).quantize(Decimal("0.01"))
    integration = RazorpayIntegration()
    if not integration.is_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Razorpay USD checkout is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.",
        )

    result = await integration.create_order(
        amount_usd=amount,
        currency="USD",
        receipt=f"{current_user.org_id[:20]}-{payload.plan[:10]}",
        notes={
            "org_id": current_user.org_id,
            "plan": payload.plan,
            "billing_cycle": payload.billing_cycle,
        },
    )
    if not result.success or not result.data:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=result.error or "Failed to create Razorpay order",
        )

    order_id = result.data["id"]
    payment = Payment(
        org_id=current_user.org_id,
        amount=amount,
        currency="USD",
        status="pending",
        plan=payload.plan,
        billing_cycle=payload.billing_cycle,
        paypal_order_id=f"rzp_{order_id}",
    )
    db.add(payment)
    await db.flush()

    await AuditService.record(
        db=db,
        org_id=current_user.org_id,
        user_id=current_user.id,
        action="CREATE_PAYMENT_ORDER",
        entity_type="payment",
        entity_id=payment.id,
        changes={
            "provider": "razorpay",
            "order_id": order_id,
            "plan": payload.plan,
            "billing_cycle": payload.billing_cycle,
            "amount_usd": float(amount),
            "currency": "USD",
        },
    )
    await db.commit()

    return {
        "order_id": order_id,
        "amount_cents": result.data.get("amount"),
        "currency": "USD",
        "key_id": settings.RAZORPAY_KEY_ID.strip(),
        "plan": payload.plan,
        "billing_cycle": payload.billing_cycle,
    }


@router.post("/verify")
async def verify_razorpay_payment(
    payload: RazorpayVerifyRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    integration = RazorpayIntegration()
    if not integration.is_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Razorpay is not configured",
        )

    if not integration.verify_payment_signature(
        order_id=payload.razorpay_order_id,
        payment_id=payload.razorpay_payment_id,
        signature=payload.razorpay_signature,
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid Razorpay payment signature",
        )

    result = await db.execute(
        select(Payment).where(
            Payment.org_id == current_user.org_id,
            Payment.paypal_order_id == f"rzp_{payload.razorpay_order_id}",
        )
    )
    payment = result.scalar_one_or_none()
    if payment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment order not found",
        )

    if payment.status != "completed":
        payment.status = "completed"
        payment.paypal_capture_id = f"rzp_{payload.razorpay_payment_id}"
        subscription = await _activate_subscription(db=db, payment=payment)
        await AuditService.record(
            db=db,
            org_id=current_user.org_id,
            user_id=current_user.id,
            action="VERIFY_PAYMENT",
            entity_type="payment",
            entity_id=payment.id,
            changes={
                "provider": "razorpay",
                "payment_id": payload.razorpay_payment_id,
                "subscription_id": subscription.id,
            },
        )
        await db.commit()

    return {
        "success": True,
        "status": "completed",
        "plan": payment.plan,
        "currency": "USD",
    }


@router.post("/webhook")
async def razorpay_webhook(request: Request):
    body = await request.body()
    signature = request.headers.get("X-Razorpay-Signature")
    integration = RazorpayIntegration()

    if not integration.verify_webhook_signature(body=body, signature=signature):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Razorpay webhook signature",
        )

    try:
        event = json.loads(body.decode("utf-8"))
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid JSON webhook payload",
        ) from exc

    return {
        "received": True,
        "event": event.get("event", "unknown"),
    }
