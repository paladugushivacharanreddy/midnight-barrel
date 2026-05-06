from datetime import datetime
from uuid import uuid4

from flask import current_app

from ..models import Payment


def create_razorpay_order(user_id, amount, currency="INR", order_id=None):
    receipt = f"MB-{datetime.utcnow().strftime('%Y%m%d')}-{uuid4().hex[:8].upper()}"
    provider_order_id = f"order_demo_{uuid4().hex[:18]}"

    payment = Payment(
        user_id=user_id,
        order_id=order_id,
        amount=amount,
        currency=currency,
        provider="razorpay",
        provider_order_id=provider_order_id,
        receipt_number=receipt,
        status="created",
    )

    key_id = current_app.config.get("RAZORPAY_KEY_ID")
    return payment, {
        "provider": "razorpay",
        "key_id": key_id,
        "order_id": provider_order_id,
        "amount": int(float(amount) * 100),
        "currency": currency,
        "receipt": receipt,
        "demo_mode": not bool(key_id),
    }


def invoice_url(payment):
    return f"/api/payments/{payment.id}/invoice"

