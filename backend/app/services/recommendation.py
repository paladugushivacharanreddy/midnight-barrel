from collections import Counter

from sqlalchemy import desc, func, or_

from ..models import Category, ChatbotLog, Drink, Favorite, Order, OrderItem, User


def recommended_drinks_for_user(user_id, limit=6):
    user = User.query.get(user_id)
    if not user:
        return []

    ordered_categories = (
        Drink.query.join(OrderItem, OrderItem.drink_id == Drink.id)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(Order.user_id == user_id)
        .with_entities(Drink.category_id)
        .all()
    )
    favorite_categories = (
        Drink.query.join(Favorite, Favorite.drink_id == Drink.id)
        .filter(Favorite.user_id == user_id)
        .with_entities(Drink.category_id)
        .all()
    )

    category_scores = Counter(category_id for (category_id,) in ordered_categories + favorite_categories)
    preferred_names = {name.lower() for name in (user.preferred_categories or [])}

    query = Drink.query.filter(Drink.is_available.is_(True))
    if category_scores:
        top_categories = [category_id for category_id, _ in category_scores.most_common(4)]
        query = query.filter(Drink.category_id.in_(top_categories))
    elif preferred_names:
        query = query.join(Category).filter(func.lower(Category.name).in_(preferred_names))

    drinks = query.order_by(desc(Drink.trending), desc(Drink.rating), desc(Drink.featured)).limit(limit).all()
    if len(drinks) < limit:
        seen_ids = {drink.id for drink in drinks}
        fallback = (
            Drink.query.filter(Drink.is_available.is_(True), ~Drink.id.in_(seen_ids or [0]))
            .order_by(desc(Drink.featured), desc(Drink.rating))
            .limit(limit - len(drinks))
            .all()
        )
        drinks.extend(fallback)
    return drinks


def mood_category_bias(mood):
    mood = (mood or "").lower()
    if mood in {"bold", "smoky", "serious", "classic"}:
        return ["Whiskey", "Premium Specials", "Cocktails"]
    if mood in {"fresh", "bright", "social", "summer"}:
        return ["Tequila", "Gin", "Rum", "Cocktails"]
    if mood in {"calm", "light", "zero-proof", "focused"}:
        return ["Mocktails", "Wine", "Gin"]
    if mood in {"celebration", "premium", "vip"}:
        return ["Premium Specials", "Wine", "Cocktails"]
    return []


def ai_recommendations(user_id=None, mood=None, alcohol_preference=None, limit=6):
    scored = []
    base = Drink.query.filter(Drink.is_available.is_(True)).all()
    category_bias = set(mood_category_bias(mood))
    user_drinks = recommended_drinks_for_user(user_id, limit=limit) if user_id else []
    user_ids = {drink.id for drink in user_drinks}
    preference = (alcohol_preference or "").lower()

    for drink in base:
        score = float(drink.rating or 0)
        if drink.id in user_ids:
            score += 1.8
        if drink.trending:
            score += 0.8
        if drink.featured:
            score += 0.5
        if drink.category and drink.category.name in category_bias:
            score += 1.2
        if preference == "low" and float(drink.alcohol_percentage or 0) <= 12:
            score += 1.0
        if preference == "spirit-forward" and float(drink.alcohol_percentage or 0) >= 20:
            score += 1.0
        if preference == "zero-proof" and float(drink.alcohol_percentage or 0) == 0:
            score += 2.2
        scored.append((score, drink))

    scored.sort(key=lambda row: row[0], reverse=True)
    return [drink for _, drink in scored[:limit]]


def search_suggestions(query, limit=6):
    query = (query or "").strip()
    if not query:
        return []
    like = f"%{query}%"
    rows = (
        Drink.query.join(Category)
        .filter(
            Drink.is_available.is_(True),
            or_(Drink.name.ilike(like), Drink.ingredients.ilike(like), Category.name.ilike(like)),
        )
        .order_by(desc(Drink.rating))
        .limit(limit)
        .all()
    )
    return [{"id": drink.id, "name": drink.name, "category": drink.category.name if drink.category else None} for drink in rows]


def bartender_reply(user_id, message, mood=None):
    preference = None
    if user_id:
        user = User.query.get(user_id)
        preference = user.alcohol_preference if user else None
    picks = ai_recommendations(user_id=user_id, mood=mood, alcohol_preference=preference, limit=3)
    names = ", ".join(drink.name for drink in picks)
    lead = "I would steer you toward"
    if mood:
        lead = f"For a {mood} mood, I would pour"
    response = f"{lead} {names}. Tell me whether you want smoky, bright, sweet, bitter, or zero-proof and I will narrow it down."
    log = ChatbotLog(user_id=user_id, mood=mood, message=message, response=response)
    return response, picks, log
