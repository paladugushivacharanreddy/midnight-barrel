from flask import Blueprint, jsonify, request

from ..extensions import db
from ..models import Favorite, Order, User
from ..services.recommendation import recommended_drinks_for_user
from ..utils.decorators import token_claims, user_required

users_bp = Blueprint("users", __name__)


@users_bp.get("/users/dashboard")
@user_required
def dashboard():
    _, user_id = token_claims()
    user = db.session.get(User, user_id)
    orders = Order.query.filter_by(user_id=user_id).order_by(Order.created_at.desc()).limit(5).all()
    favorites = Favorite.query.filter_by(user_id=user_id).order_by(Favorite.created_at.desc()).all()
    recommendations = recommended_drinks_for_user(user_id)
    return jsonify(
        {
            "user": user.to_dict(),
            "orders": [order.to_dict() for order in orders],
            "favorites": [favorite.to_dict() for favorite in favorites],
            "recommendations": [drink.to_dict() for drink in recommendations],
        }
    )


@users_bp.put("/users/profile")
@user_required
def update_profile():
    _, user_id = token_claims()
    user = db.session.get(User, user_id)
    data = request.get_json(silent=True) or {}
    user.name = (data.get("name") or user.name).strip()
    user.phone = (data.get("phone") or user.phone or "").strip()
    if isinstance(data.get("preferred_categories"), list):
        user.preferred_categories = data["preferred_categories"]
    if "alcohol_preference" in data:
        user.alcohol_preference = (data.get("alcohol_preference") or "").strip() or None
    db.session.commit()
    return jsonify({"user": user.to_dict(), "message": "Profile updated"})


@users_bp.get("/favorites")
@user_required
def favorites():
    _, user_id = token_claims()
    rows = Favorite.query.filter_by(user_id=user_id).order_by(Favorite.created_at.desc()).all()
    return jsonify({"favorites": [favorite.to_dict() for favorite in rows]})


@users_bp.get("/recommendations")
@user_required
def recommendations():
    _, user_id = token_claims()
    drinks = recommended_drinks_for_user(user_id, limit=8)
    return jsonify({"drinks": [drink.to_dict() for drink in drinks]})
