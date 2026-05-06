from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt, jwt_required, verify_jwt_in_request
from sqlalchemy import desc, func, or_

from ..extensions import db
from ..models import Category, Drink, Favorite, Review
from ..utils.decorators import token_claims, user_required

drinks_bp = Blueprint("drinks", __name__)


@drinks_bp.get("/categories")
def categories():
    rows = Category.query.order_by(Category.name).all()
    return jsonify({"categories": [category.to_dict() for category in rows]})


@drinks_bp.get("/drinks/trending")
def trending_drinks():
    rows = (
        Drink.query.filter(Drink.is_available.is_(True), Drink.trending.is_(True))
        .order_by(desc(Drink.rating))
        .limit(8)
        .all()
    )
    return jsonify({"drinks": [drink.to_dict() for drink in rows]})


@drinks_bp.get("/drinks")
def drinks():
    query = Drink.query
    search = (request.args.get("q") or "").strip()
    category = (request.args.get("category") or "").strip().lower()
    featured = request.args.get("featured")
    available = request.args.get("available")

    if search:
        like = f"%{search}%"
        query = query.filter(or_(Drink.name.ilike(like), Drink.description.ilike(like), Drink.ingredients.ilike(like)))
    if category and category != "all":
        query = query.join(Category).filter(or_(func.lower(Category.slug) == category, func.lower(Category.name) == category))
    if featured is not None:
        query = query.filter(Drink.featured.is_(featured.lower() == "true"))
    if available is not None:
        query = query.filter(Drink.is_available.is_(available.lower() == "true"))

    rows = query.order_by(desc(Drink.featured), desc(Drink.trending), desc(Drink.rating), Drink.name).all()
    return jsonify({"drinks": [drink.to_dict() for drink in rows]})


@drinks_bp.get("/drinks/<int:drink_id>")
def drink_details(drink_id):
    drink = db.session.get(Drink, drink_id)
    if not drink:
        return jsonify({"message": "Drink not found"}), 404

    verify_jwt_in_request(optional=True)
    is_favorite = False
    claims = get_jwt() if get_jwt() else {}
    if claims.get("role") == "user":
        is_favorite = Favorite.query.filter_by(user_id=claims.get("entity_id"), drink_id=drink.id).first() is not None

    similar = (
        Drink.query.filter(
            Drink.id != drink.id,
            Drink.category_id == drink.category_id,
            Drink.is_available.is_(True),
        )
        .order_by(desc(Drink.rating))
        .limit(4)
        .all()
    )
    return jsonify(
        {
            "drink": drink.to_dict(include_reviews=True),
            "similar": [item.to_dict() for item in similar],
            "is_favorite": is_favorite,
        }
    )


@drinks_bp.post("/drinks/<int:drink_id>/reviews")
@user_required
def create_review(drink_id):
    drink = db.session.get(Drink, drink_id)
    if not drink:
        return jsonify({"message": "Drink not found"}), 404

    data = request.get_json(silent=True) or {}
    rating = int(data.get("rating") or 0)
    comment = (data.get("comment") or "").strip()
    if rating < 1 or rating > 5 or not comment:
        return jsonify({"message": "Rating from 1 to 5 and comment are required"}), 400

    _, user_id = token_claims()
    review = Review(user_id=user_id, drink_id=drink_id, rating=rating, comment=comment)
    db.session.add(review)
    db.session.flush()
    average_rating = db.session.query(func.avg(Review.rating)).filter(Review.drink_id == drink_id).scalar()
    drink.rating = round(float(average_rating or drink.rating or 0), 2)
    db.session.commit()

    return jsonify({"review": review.to_dict(), "drink": drink.to_dict(include_reviews=True)}), 201


@drinks_bp.post("/drinks/<int:drink_id>/favorite")
@user_required
def add_favorite(drink_id):
    drink = db.session.get(Drink, drink_id)
    if not drink:
        return jsonify({"message": "Drink not found"}), 404
    _, user_id = token_claims()
    favorite = Favorite.query.filter_by(user_id=user_id, drink_id=drink_id).first()
    if not favorite:
        favorite = Favorite(user_id=user_id, drink_id=drink_id)
        db.session.add(favorite)
        db.session.commit()
    return jsonify({"favorite": favorite.to_dict(), "message": "Added to favorites"})


@drinks_bp.delete("/drinks/<int:drink_id>/favorite")
@user_required
def remove_favorite(drink_id):
    _, user_id = token_claims()
    favorite = Favorite.query.filter_by(user_id=user_id, drink_id=drink_id).first()
    if favorite:
        db.session.delete(favorite)
        db.session.commit()
    return jsonify({"message": "Removed from favorites"})

