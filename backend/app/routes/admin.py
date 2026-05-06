from datetime import datetime

from flask import Blueprint, jsonify, request
from sqlalchemy import func

from ..extensions import db
from ..models import BarTable, Booking, Category, Coupon, Drink, Inventory, Notification, Order, Payment, User, ingredients_to_text
from ..services.notification_service import create_broadcast, create_notification
from ..utils.decorators import admin_required

admin_bp = Blueprint("admin", __name__)


def _slugify(value):
    return "-".join((value or "").strip().lower().split())


def _category_from_payload(data):
    category_id = data.get("category_id")
    category_name = (data.get("category") or "").strip()
    if category_id:
        return db.session.get(Category, category_id)
    if category_name:
        category = Category.query.filter(func.lower(Category.name) == category_name.lower()).first()
        if not category:
            category = Category(name=category_name, slug=_slugify(category_name), description=f"{category_name} selections")
            db.session.add(category)
            db.session.flush()
        return category
    return None


def _apply_drink_payload(drink, data):
    category = _category_from_payload(data)
    if category:
        drink.category_id = category.id
    for field in [
        "name",
        "description",
        "image_url",
        "serving_style",
        "origin_history",
    ]:
        if field in data:
            setattr(drink, field, data[field])
    if "ingredients" in data:
        drink.ingredients = ingredients_to_text(data["ingredients"])
    for field in ["alcohol_percentage", "price", "rating"]:
        if field in data:
            setattr(drink, field, data[field])
    for field in ["calories"]:
        if field in data:
            setattr(drink, field, int(data[field] or 0))
    for field in ["is_available", "featured", "trending"]:
        if field in data:
            setattr(drink, field, bool(data[field]))


@admin_bp.get("/summary")
@admin_required
def admin_summary():
    revenue = db.session.query(func.coalesce(func.sum(Order.total), 0)).filter(Order.status != "cancelled").scalar()
    return jsonify(
        {
            "users": User.query.count(),
            "drinks": Drink.query.count(),
            "orders": Order.query.count(),
            "revenue": float(revenue or 0),
            "low_stock": Inventory.query.filter(Inventory.quantity <= Inventory.reorder_level).count(),
            "bookings": Booking.query.count(),
            "pending_bookings": Booking.query.filter_by(status="pending").count(),
            "payments": Payment.query.count(),
        }
    )


@admin_bp.get("/drinks")
@admin_required
def admin_drinks():
    drinks = Drink.query.order_by(Drink.updated_at.desc(), Drink.name).all()
    categories = Category.query.order_by(Category.name).all()
    return jsonify(
        {
            "drinks": [drink.to_dict() for drink in drinks],
            "categories": [category.to_dict() for category in categories],
        }
    )


@admin_bp.post("/drinks")
@admin_required
def create_drink():
    data = request.get_json(silent=True) or {}
    required = ["name", "description", "price", "category"]
    if any(not data.get(field) for field in required):
        return jsonify({"message": "Name, category, description, and price are required"}), 400

    drink = Drink()
    _apply_drink_payload(drink, data)
    db.session.add(drink)
    db.session.flush()
    inventory = Inventory(
        drink_id=drink.id,
        quantity=int(data.get("stock_quantity") or 0),
        unit=data.get("unit") or "servings",
        reorder_level=int(data.get("reorder_level") or 10),
    )
    db.session.add(inventory)
    db.session.commit()
    return jsonify({"drink": drink.to_dict(), "message": "Drink created"}), 201


@admin_bp.put("/drinks/<int:drink_id>")
@admin_required
def update_drink(drink_id):
    drink = db.session.get(Drink, drink_id)
    if not drink:
        return jsonify({"message": "Drink not found"}), 404
    data = request.get_json(silent=True) or {}
    _apply_drink_payload(drink, data)
    if "stock_quantity" in data:
        if not drink.inventory:
            drink.inventory = Inventory(quantity=0)
        drink.inventory.quantity = int(data["stock_quantity"] or 0)
        drink.inventory.last_restocked = datetime.utcnow()
    if "reorder_level" in data and drink.inventory:
        drink.inventory.reorder_level = int(data["reorder_level"] or 0)
    db.session.commit()
    return jsonify({"drink": drink.to_dict(), "message": "Drink updated"})


@admin_bp.delete("/drinks/<int:drink_id>")
@admin_required
def delete_drink(drink_id):
    drink = db.session.get(Drink, drink_id)
    if not drink:
        return jsonify({"message": "Drink not found"}), 404
    if drink.order_items:
        drink.is_available = False
        db.session.commit()
        return jsonify({"message": "Drink has order history, so it was archived instead of deleted"})
    db.session.delete(drink)
    db.session.commit()
    return jsonify({"message": "Drink deleted"})


@admin_bp.get("/orders")
@admin_required
def admin_orders():
    orders = Order.query.order_by(Order.created_at.desc()).all()
    return jsonify({"orders": [order.to_dict() for order in orders]})


@admin_bp.patch("/orders/<int:order_id>/status")
@admin_required
def update_order_status(order_id):
    order = db.session.get(Order, order_id)
    if not order:
        return jsonify({"message": "Order not found"}), 404
    status = (request.get_json(silent=True) or {}).get("status")
    if status not in {"received", "preparing", "ready", "served", "completed", "cancelled"}:
        return jsonify({"message": "Invalid status"}), 400
    order.status = status
    db.session.commit()
    return jsonify({"order": order.to_dict(), "message": "Order status updated"})


@admin_bp.get("/users")
@admin_required
def admin_users():
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify({"users": [user.to_dict() for user in users]})


@admin_bp.get("/inventory")
@admin_required
def inventory():
    rows = Inventory.query.join(Drink).order_by(Inventory.quantity.asc(), Drink.name).all()
    return jsonify({"inventory": [item.to_dict() for item in rows]})


@admin_bp.put("/inventory/<int:inventory_id>")
@admin_required
def update_inventory(inventory_id):
    item = db.session.get(Inventory, inventory_id)
    if not item:
        return jsonify({"message": "Inventory item not found"}), 404
    data = request.get_json(silent=True) or {}
    item.quantity = int(data.get("quantity", item.quantity))
    item.reorder_level = int(data.get("reorder_level", item.reorder_level))
    item.unit = data.get("unit") or item.unit
    item.last_restocked = datetime.utcnow()
    if item.drink:
        item.drink.is_available = item.quantity > 0
    db.session.commit()
    return jsonify({"inventory": item.to_dict(), "message": "Inventory updated"})


@admin_bp.get("/bookings")
@admin_required
def admin_bookings():
    rows = Booking.query.order_by(Booking.created_at.desc()).all()
    return jsonify({"bookings": [booking.to_dict() for booking in rows]})


@admin_bp.patch("/bookings/<int:booking_id>/status")
@admin_required
def update_booking_status(booking_id):
    booking = db.session.get(Booking, booking_id)
    if not booking:
        return jsonify({"message": "Booking not found"}), 404
    data = request.get_json(silent=True) or {}
    status = data.get("status")
    if status not in {"pending", "approved", "seated", "completed", "cancelled"}:
        return jsonify({"message": "Invalid booking status"}), 400
    booking.status = status
    booking.admin_note = data.get("admin_note") or booking.admin_note
    if booking.user_id:
        create_notification(booking.user_id, "Booking updated", f"Your booking is now {status}.", "booking")
    db.session.commit()
    return jsonify({"booking": booking.to_dict(), "message": "Booking updated"})


@admin_bp.get("/payments")
@admin_required
def admin_payments():
    rows = Payment.query.order_by(Payment.created_at.desc()).all()
    return jsonify({"payments": [payment.to_dict() for payment in rows]})


@admin_bp.get("/coupons")
@admin_required
def admin_coupons():
    rows = Coupon.query.order_by(Coupon.created_at.desc()).all()
    return jsonify({"coupons": [coupon.to_dict() for coupon in rows]})


@admin_bp.post("/coupons")
@admin_required
def create_coupon():
    data = request.get_json(silent=True) or {}
    code = (data.get("code") or "").strip().upper()
    if not code or not data.get("discount_value"):
        return jsonify({"message": "Code and discount value are required"}), 400
    coupon = Coupon(
        code=code,
        description=data.get("description"),
        discount_type=data.get("discount_type") or "percent",
        discount_value=data.get("discount_value"),
        min_order_amount=data.get("min_order_amount") or 0,
        max_redemptions=data.get("max_redemptions") or 100,
        is_active=bool(data.get("is_active", True)),
    )
    db.session.add(coupon)
    db.session.commit()
    return jsonify({"coupon": coupon.to_dict(), "message": "Coupon created"}), 201


@admin_bp.get("/tables")
@admin_required
def admin_tables():
    rows = BarTable.query.order_by(BarTable.zone, BarTable.table_number).all()
    return jsonify({"tables": [table.to_dict() for table in rows]})


@admin_bp.post("/tables")
@admin_required
def create_table():
    data = request.get_json(silent=True) or {}
    if not data.get("table_number"):
        return jsonify({"message": "Table number is required"}), 400
    import secrets

    table = BarTable(
        table_number=data["table_number"],
        zone=data.get("zone") or "Main Lounge",
        seats=int(data.get("seats") or 2),
        qr_token=data.get("qr_token") or secrets.token_urlsafe(18),
        is_active=bool(data.get("is_active", True)),
    )
    db.session.add(table)
    db.session.commit()
    return jsonify({"table": table.to_dict(), "message": "Table created"}), 201


@admin_bp.post("/notifications/broadcast")
@admin_required
def broadcast_notification():
    data = request.get_json(silent=True) or {}
    if not data.get("title") or not data.get("message"):
        return jsonify({"message": "Title and message are required"}), 400
    notification = create_broadcast(data["title"], data["message"], data.get("type") or "broadcast")
    db.session.commit()
    return jsonify({"notification": notification.to_dict(), "message": "Broadcast sent"}), 201
