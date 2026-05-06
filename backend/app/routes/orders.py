from decimal import Decimal

from flask import Blueprint, jsonify, request

from ..extensions import db
from ..models import BarTable, Drink, Inventory, LoyaltyPoint, Order, OrderItem
from ..services.notification_service import create_notification
from ..utils.decorators import token_claims, user_required

orders_bp = Blueprint("orders", __name__)


@orders_bp.get("/orders")
@user_required
def order_history():
    _, user_id = token_claims()
    orders = Order.query.filter_by(user_id=user_id).order_by(Order.created_at.desc()).all()
    return jsonify({"orders": [order.to_dict() for order in orders]})


@orders_bp.get("/orders/<int:order_id>")
@user_required
def order_details(order_id):
    _, user_id = token_claims()
    order = Order.query.filter_by(id=order_id, user_id=user_id).first()
    if not order:
        return jsonify({"message": "Order not found"}), 404
    return jsonify({"order": order.to_dict()})


@orders_bp.post("/orders")
@user_required
def place_order():
    _, user_id = token_claims()
    data = request.get_json(silent=True) or {}
    requested_items = data.get("items") or []
    if not isinstance(requested_items, list) or not requested_items:
        return jsonify({"message": "Cart items are required"}), 400

    prepared_items = []
    subtotal = Decimal("0.00")
    for item in requested_items:
        drink_id = item.get("drink_id")
        quantity = int(item.get("quantity") or 1)
        if quantity < 1:
            return jsonify({"message": "Quantity must be at least 1"}), 400
        drink = db.session.get(Drink, drink_id)
        if not drink or not drink.is_available:
            return jsonify({"message": f"Drink {drink_id} is unavailable"}), 400
        inventory = Inventory.query.filter_by(drink_id=drink_id).first()
        if inventory and inventory.quantity < quantity:
            return jsonify({"message": f"Only {inventory.quantity} servings of {drink.name} remain"}), 400

        line_total = Decimal(str(drink.price)) * quantity
        prepared_items.append((drink, inventory, quantity, line_total))
        subtotal += line_total

    tax = (subtotal * Decimal("0.08")).quantize(Decimal("0.01"))
    service_fee = (subtotal * Decimal("0.05")).quantize(Decimal("0.01"))
    total = subtotal + tax + service_fee

    table = None
    table_token = data.get("table_token")
    if table_token:
        table = BarTable.query.filter_by(qr_token=table_token, is_active=True).first()
        if not table:
            return jsonify({"message": "Invalid table QR code"}), 400

    order = Order(
        user_id=user_id,
        table_id=table.id if table else None,
        status="received",
        payment_status="pending",
        subtotal=subtotal,
        tax=tax,
        service_fee=service_fee,
        total=total,
    )
    db.session.add(order)
    db.session.flush()

    for drink, inventory, quantity, line_total in prepared_items:
        db.session.add(
            OrderItem(
                order_id=order.id,
                drink_id=drink.id,
                quantity=quantity,
                unit_price=drink.price,
                line_total=line_total,
            )
        )
        if inventory:
            inventory.quantity -= quantity
            if inventory.quantity <= 0:
                drink.is_available = False

    earned_points = int(total)
    db.session.add(
        LoyaltyPoint(
            user_id=user_id,
            points=earned_points,
            reason=f"Order #{order.id} reward",
            reference_type="order",
            reference_id=order.id,
        )
    )
    create_notification(user_id, "Order received", f"Order #{order.id} is now in the bar queue.", "order")
    db.session.commit()
    return jsonify({"order": order.to_dict(), "message": "Order placed successfully"}), 201
