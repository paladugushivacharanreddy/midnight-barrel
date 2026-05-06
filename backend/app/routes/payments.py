from flask import Blueprint, Response, jsonify, request

from ..extensions import db
from ..models import Order, Payment
from ..services.audit import write_audit
from ..services.notification_service import create_notification
from ..services.payment_service import create_razorpay_order, invoice_url
from ..utils.decorators import token_claims, user_required
from ..utils.validation import ValidationError, parse_money, payload

payments_bp = Blueprint("payments", __name__)


@payments_bp.post("/payments/create")
@user_required
def create_payment():
    _, user_id = token_claims()
    data = payload(request)
    order = None
    try:
        amount = parse_money(data.get("amount"), "amount")
        order_id = data.get("order_id")
        if order_id:
            order = Order.query.filter_by(id=order_id, user_id=user_id).first()
            if not order:
                return jsonify({"message": "Order not found"}), 404
            amount = parse_money(order.total, "amount")

        payment, provider_payload = create_razorpay_order(
            user_id=user_id,
            amount=amount,
            currency=data.get("currency") or "INR",
            order_id=order.id if order else None,
        )
        db.session.add(payment)
        db.session.flush()
        payment.invoice_url = invoice_url(payment)
        write_audit("create", "payment", payment.id, actor_role="user", actor_id=user_id)
        db.session.commit()
        return jsonify({"payment": payment.to_dict(), "razorpay": provider_payload}), 201
    except ValidationError as exc:
        return jsonify({"message": str(exc)}), 400


@payments_bp.post("/payments/success")
@user_required
def payment_success():
    _, user_id = token_claims()
    data = payload(request)
    payment = Payment.query.filter_by(id=data.get("payment_id"), user_id=user_id).first()
    if not payment:
        return jsonify({"message": "Payment not found"}), 404

    payment.status = "paid"
    payment.provider_payment_id = data.get("provider_payment_id") or payment.provider_payment_id
    payment.method = data.get("method") or "razorpay"
    if payment.order:
        payment.order.payment_status = "paid"
    create_notification(user_id, "Payment successful", f"Receipt {payment.receipt_number} is ready.", "payment")
    write_audit("success", "payment", payment.id, actor_role="user", actor_id=user_id)
    db.session.commit()
    return jsonify({"payment": payment.to_dict(), "message": "Payment captured"})


@payments_bp.post("/payments/failure")
@user_required
def payment_failure():
    _, user_id = token_claims()
    data = payload(request)
    payment = Payment.query.filter_by(id=data.get("payment_id"), user_id=user_id).first()
    if not payment:
        return jsonify({"message": "Payment not found"}), 404
    payment.status = "failed"
    payment.failure_reason = data.get("failure_reason") or "Payment gateway rejected the transaction"
    if payment.order:
        payment.order.payment_status = "failed"
    write_audit("failure", "payment", payment.id, actor_role="user", actor_id=user_id)
    db.session.commit()
    return jsonify({"payment": payment.to_dict(), "message": "Payment marked failed"})


@payments_bp.get("/payments/history")
@user_required
def payment_history():
    _, user_id = token_claims()
    payments = Payment.query.filter_by(user_id=user_id).order_by(Payment.created_at.desc()).all()
    return jsonify({"payments": [payment.to_dict() for payment in payments]})


@payments_bp.get("/payments/<int:payment_id>/invoice")
@user_required
def invoice(payment_id):
    _, user_id = token_claims()
    payment = Payment.query.filter_by(id=payment_id, user_id=user_id).first()
    if not payment:
        return jsonify({"message": "Payment not found"}), 404
    order_lines = ""
    if payment.order:
        order_lines = "\n".join(
            f"{item.quantity} x {item.drink.name} - {item.line_total}" for item in payment.order.items
        )
    text = (
        "MIDNIGHT BARREL INVOICE\n"
        f"Receipt: {payment.receipt_number}\n"
        f"Status: {payment.status}\n"
        f"Amount: {payment.currency} {payment.amount}\n"
        f"Order: {payment.order_id or 'Standalone'}\n\n"
        f"{order_lines}\n"
    )
    return Response(text, mimetype="text/plain", headers={"Content-Disposition": f"inline; filename={payment.receipt_number}.txt"})

