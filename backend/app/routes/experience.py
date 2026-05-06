from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import get_jwt, verify_jwt_in_request
from sqlalchemy import func

from ..extensions import db
from ..models import BarTable, Coupon, LoyaltyPoint, Notification, Payment
from ..services.recommendation import ai_recommendations, bartender_reply, search_suggestions
from ..utils.decorators import token_claims, user_required
from ..utils.validation import payload

experience_bp = Blueprint("experience", __name__)


def _claims_optional():
    verify_jwt_in_request(optional=True)
    claims = get_jwt() or {}
    return claims.get("role"), claims.get("entity_id")


def _membership(points):
    if points >= 2500:
        return "Black Barrel"
    if points >= 1000:
        return "Gold Cask"
    if points >= 350:
        return "Velvet Pour"
    return "House Guest"


@experience_bp.get("/qr/tables")
def qr_tables():
    tables = BarTable.query.filter_by(is_active=True).order_by(BarTable.zone, BarTable.table_number).all()
    frontend = current_app.config.get("FRONTEND_URL", "http://localhost:5173").rstrip("/")
    rows = []
    for table in tables:
        menu_url = f"{frontend}/qr/{table.qr_token}"
        rows.append({**table.to_dict(), "menu_url": menu_url, "qr_image_url": f"https://api.qrserver.com/v1/create-qr-code/?size=240x240&data={menu_url}"})
    return jsonify({"tables": rows})


@experience_bp.get("/qr/tables/<token>")
def qr_table(token):
    table = BarTable.query.filter_by(qr_token=token, is_active=True).first()
    if not table:
        return jsonify({"message": "Table QR code is inactive"}), 404
    return jsonify({"table": table.to_dict()})


@experience_bp.get("/loyalty")
@user_required
def loyalty():
    _, user_id = token_claims()
    total = db.session.query(func.coalesce(func.sum(LoyaltyPoint.points), 0)).filter_by(user_id=user_id).scalar() or 0
    history = LoyaltyPoint.query.filter_by(user_id=user_id).order_by(LoyaltyPoint.created_at.desc()).limit(30).all()
    coupons = Coupon.query.filter_by(is_active=True).order_by(Coupon.discount_value.desc()).all()
    return jsonify(
        {
            "points": int(total),
            "membership_level": _membership(int(total)),
            "next_level_points": 350 if total < 350 else 1000 if total < 1000 else 2500 if total < 2500 else None,
            "history": [item.to_dict() for item in history],
            "coupons": [coupon.to_dict() for coupon in coupons],
        }
    )


@experience_bp.get("/coupons")
def coupons():
    rows = Coupon.query.filter_by(is_active=True).order_by(Coupon.discount_value.desc()).all()
    return jsonify({"coupons": [coupon.to_dict() for coupon in rows]})


@experience_bp.post("/coupons/validate")
def validate_coupon():
    data = payload(request)
    code = (data.get("code") or "").strip().upper()
    amount = float(data.get("amount") or 0)
    coupon = Coupon.query.filter(func.upper(Coupon.code) == code, Coupon.is_active.is_(True)).first()
    if not coupon:
        return jsonify({"valid": False, "message": "Coupon not found"}), 404
    if amount < float(coupon.min_order_amount or 0):
        return jsonify({"valid": False, "message": f"Minimum order is {coupon.min_order_amount}"}), 400
    discount = float(coupon.discount_value)
    if coupon.discount_type == "percent":
        discount = amount * discount / 100
    return jsonify({"valid": True, "coupon": coupon.to_dict(), "discount": round(discount, 2)})


@experience_bp.get("/notifications")
@user_required
def notifications():
    _, user_id = token_claims()
    rows = (
        Notification.query.filter((Notification.user_id == user_id) | (Notification.user_id.is_(None)))
        .order_by(Notification.created_at.desc())
        .limit(50)
        .all()
    )
    return jsonify({"notifications": [row.to_dict() for row in rows]})


@experience_bp.patch("/notifications/<int:notification_id>/read")
@user_required
def read_notification(notification_id):
    _, user_id = token_claims()
    notification = Notification.query.filter(
        Notification.id == notification_id,
        (Notification.user_id == user_id) | (Notification.user_id.is_(None)),
    ).first()
    if not notification:
        return jsonify({"message": "Notification not found"}), 404
    notification.is_read = True
    db.session.commit()
    return jsonify({"notification": notification.to_dict()})


@experience_bp.post("/ai/recommendations")
def ai_recommendations_route():
    role, user_id = _claims_optional()
    data = payload(request)
    recommendations = ai_recommendations(
        user_id=user_id if role == "user" else None,
        mood=data.get("mood"),
        alcohol_preference=data.get("alcohol_preference"),
        limit=int(data.get("limit") or 6),
    )
    return jsonify({"drinks": [drink.to_dict() for drink in recommendations]})


@experience_bp.get("/ai/suggestions")
def suggestions():
    query = request.args.get("q", "")
    return jsonify({"suggestions": search_suggestions(query)})


@experience_bp.post("/ai/bartender")
def bartender():
    role, user_id = _claims_optional()
    data = payload(request)
    message = (data.get("message") or "").strip()
    if not message:
        return jsonify({"message": "Message is required"}), 400
    response, picks, log = bartender_reply(user_id if role == "user" else None, message, data.get("mood"))
    db.session.add(log)
    db.session.commit()
    return jsonify({"reply": response, "drinks": [drink.to_dict() for drink in picks], "log": log.to_dict()})

