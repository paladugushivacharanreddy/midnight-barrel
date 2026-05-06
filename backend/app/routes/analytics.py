from collections import defaultdict

from flask import Blueprint, jsonify
from sqlalchemy import func

from ..extensions import db
from ..models import Booking, Category, Drink, Inventory, Order, OrderItem, Payment, User
from ..utils.decorators import admin_required

analytics_bp = Blueprint("analytics", __name__)


@analytics_bp.get("/summary")
@admin_required
def analytics_summary():
    revenue = db.session.query(func.coalesce(func.sum(Order.total), 0)).filter(Order.status != "cancelled").scalar()
    order_count = Order.query.count()
    user_count = User.query.count()

    most_ordered = (
        db.session.query(Drink.name, func.sum(OrderItem.quantity).label("quantity"))
        .join(OrderItem, OrderItem.drink_id == Drink.id)
        .group_by(Drink.id, Drink.name)
        .order_by(func.sum(OrderItem.quantity).desc())
        .limit(8)
        .all()
    )
    revenue_by_day = (
        db.session.query(func.date(Order.created_at).label("day"), func.sum(Order.total).label("revenue"))
        .filter(Order.status != "cancelled")
        .group_by(func.date(Order.created_at))
        .order_by(func.date(Order.created_at))
        .limit(14)
        .all()
    )
    status_counts = db.session.query(Order.status, func.count(Order.id)).group_by(Order.status).all()
    category_mix = (
        db.session.query(Category.name, func.count(Drink.id))
        .join(Drink, Drink.category_id == Category.id)
        .group_by(Category.id, Category.name)
        .order_by(func.count(Drink.id).desc())
        .all()
    )
    customer_activity = (
        db.session.query(User.name, func.count(Order.id).label("orders"))
        .join(Order, Order.user_id == User.id)
        .group_by(User.id, User.name)
        .order_by(func.count(Order.id).desc())
        .limit(8)
        .all()
    )
    report_orders = Order.query.filter(Order.status != "cancelled").all()
    peak_hour_counts = defaultdict(int)
    weekly_totals = defaultdict(float)
    monthly_totals = defaultdict(float)
    for order in report_orders:
        if not order.created_at:
            continue
        peak_hour_counts[order.created_at.hour] += 1
        weekly_totals[order.created_at.strftime("%G-W%V")] += float(order.total or 0)
        monthly_totals[order.created_at.strftime("%Y-%m")] += float(order.total or 0)
    inventory_alerts = (
        Inventory.query.join(Drink)
        .filter(Inventory.quantity <= Inventory.reorder_level)
        .order_by(Inventory.quantity.asc())
        .limit(12)
        .all()
    )
    payment_status = db.session.query(Payment.status, func.count(Payment.id)).group_by(Payment.status).all()
    booking_status = db.session.query(Booking.status, func.count(Booking.id)).group_by(Booking.status).all()

    return jsonify(
        {
            "totals": {
                "revenue": float(revenue or 0),
                "orders": order_count,
                "customers": user_count,
                "average_order_value": float(revenue or 0) / order_count if order_count else 0,
            },
            "most_ordered": [{"name": name, "quantity": int(quantity or 0)} for name, quantity in most_ordered],
            "revenue_by_day": [
                {"day": str(day), "revenue": float(value or 0)} for day, value in revenue_by_day
            ],
            "status_counts": [{"status": status, "count": count} for status, count in status_counts],
            "category_mix": [{"category": name, "count": count} for name, count in category_mix],
            "customer_activity": [{"customer": name, "orders": count} for name, count in customer_activity],
            "peak_hours": [
                {"hour": hour, "orders": count}
                for hour, count in sorted(peak_hour_counts.items(), key=lambda item: item[1], reverse=True)[:8]
            ],
            "inventory_alerts": [item.to_dict() for item in inventory_alerts],
            "payment_status": [{"status": status, "count": count} for status, count in payment_status],
            "booking_status": [{"status": status, "count": count} for status, count in booking_status],
            "weekly_revenue": [
                {"week": week, "revenue": value}
                for week, value in sorted(weekly_totals.items(), reverse=True)[:8]
            ],
            "monthly_revenue": [
                {"month": month, "revenue": value}
                for month, value in sorted(monthly_totals.items(), reverse=True)[:12]
            ],
        }
    )
