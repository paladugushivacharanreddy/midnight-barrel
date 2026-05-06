from datetime import datetime
from decimal import Decimal

from werkzeug.security import check_password_hash, generate_password_hash

from .extensions import db


def money(value):
    if value is None:
        return 0.0
    if isinstance(value, Decimal):
        return float(value)
    return float(value)


def ingredients_to_text(value):
    if isinstance(value, list):
        return "|".join(item.strip() for item in value if str(item).strip())
    return value or ""


def text_to_ingredients(value):
    if not value:
        return []
    return [item.strip() for item in value.split("|") if item.strip()]


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(160), nullable=False, unique=True, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(40))
    preferred_categories = db.Column(db.JSON, default=list)
    alcohol_preference = db.Column(db.String(80))
    email_verified = db.Column(db.Boolean, default=False)
    verification_token = db.Column(db.String(160), index=True)
    reset_token = db.Column(db.String(160), index=True)
    reset_token_expires = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    orders = db.relationship("Order", back_populates="user", cascade="all, delete-orphan")
    reviews = db.relationship("Review", back_populates="user", cascade="all, delete-orphan")
    favorites = db.relationship("Favorite", back_populates="user", cascade="all, delete-orphan")
    bookings = db.relationship("Booking", back_populates="user", cascade="all, delete-orphan")
    payments = db.relationship("Payment", back_populates="user")
    notifications = db.relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    loyalty_points = db.relationship("LoyaltyPoint", back_populates="user", cascade="all, delete-orphan")
    chatbot_logs = db.relationship("ChatbotLog", back_populates="user", cascade="all, delete-orphan")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "preferred_categories": self.preferred_categories or [],
            "alcohol_preference": self.alcohol_preference,
            "email_verified": self.email_verified,
            "role": "user",
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Admin(db.Model):
    __tablename__ = "admins"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(160), nullable=False, unique=True, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": "admin",
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Category(db.Model):
    __tablename__ = "categories"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False, unique=True)
    slug = db.Column(db.String(100), nullable=False, unique=True, index=True)
    description = db.Column(db.String(255))
    image_url = db.Column(db.String(500))

    drinks = db.relationship("Drink", back_populates="category")

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "slug": self.slug,
            "description": self.description,
            "image_url": self.image_url,
        }


class Drink(db.Model):
    __tablename__ = "drinks"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(140), nullable=False, index=True)
    category_id = db.Column(db.Integer, db.ForeignKey("categories.id"), nullable=False)
    alcohol_percentage = db.Column(db.Numeric(5, 2), default=0)
    ingredients = db.Column(db.Text)
    description = db.Column(db.Text, nullable=False)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    rating = db.Column(db.Numeric(3, 2), default=0)
    is_available = db.Column(db.Boolean, default=True)
    image_url = db.Column(db.String(500))
    serving_style = db.Column(db.String(120))
    calories = db.Column(db.Integer, default=0)
    origin_history = db.Column(db.Text)
    featured = db.Column(db.Boolean, default=False)
    trending = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    category = db.relationship("Category", back_populates="drinks")
    inventory = db.relationship("Inventory", back_populates="drink", uselist=False, cascade="all, delete-orphan")
    order_items = db.relationship("OrderItem", back_populates="drink")
    reviews = db.relationship("Review", back_populates="drink", cascade="all, delete-orphan")
    favorites = db.relationship("Favorite", back_populates="drink", cascade="all, delete-orphan")

    def to_dict(self, include_reviews=False):
        data = {
            "id": self.id,
            "name": self.name,
            "category": self.category.name if self.category else None,
            "category_id": self.category_id,
            "category_slug": self.category.slug if self.category else None,
            "alcohol_percentage": money(self.alcohol_percentage),
            "ingredients": text_to_ingredients(self.ingredients),
            "description": self.description,
            "price": money(self.price),
            "rating": money(self.rating),
            "is_available": self.is_available,
            "image_url": self.image_url,
            "serving_style": self.serving_style,
            "calories": self.calories,
            "origin_history": self.origin_history,
            "featured": self.featured,
            "trending": self.trending,
            "stock_quantity": self.inventory.quantity if self.inventory else 0,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
        if include_reviews:
            data["reviews"] = [review.to_dict() for review in self.reviews]
        return data


class Inventory(db.Model):
    __tablename__ = "inventory"

    id = db.Column(db.Integer, primary_key=True)
    drink_id = db.Column(db.Integer, db.ForeignKey("drinks.id"), nullable=False, unique=True)
    quantity = db.Column(db.Integer, default=0)
    unit = db.Column(db.String(40), default="servings")
    reorder_level = db.Column(db.Integer, default=10)
    last_restocked = db.Column(db.DateTime, default=datetime.utcnow)

    drink = db.relationship("Drink", back_populates="inventory")

    def to_dict(self):
        return {
            "id": self.id,
            "drink_id": self.drink_id,
            "drink_name": self.drink.name if self.drink else None,
            "category": self.drink.category.name if self.drink and self.drink.category else None,
            "quantity": self.quantity,
            "unit": self.unit,
            "reorder_level": self.reorder_level,
            "low_stock": self.quantity <= self.reorder_level,
            "last_restocked": self.last_restocked.isoformat() if self.last_restocked else None,
        }


class Order(db.Model):
    __tablename__ = "orders"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    table_id = db.Column(db.Integer, db.ForeignKey("bar_tables.id"), nullable=True, index=True)
    status = db.Column(db.String(40), default="received", index=True)
    payment_status = db.Column(db.String(40), default="pending", index=True)
    subtotal = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    tax = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    service_fee = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    total = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = db.relationship("User", back_populates="orders")
    table = db.relationship("BarTable", back_populates="orders")
    items = db.relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    payments = db.relationship("Payment", back_populates="order")

    def to_dict(self):
        return {
            "id": self.id,
            "user": self.user.to_dict() if self.user else None,
            "table": self.table.to_dict() if self.table else None,
            "status": self.status,
            "payment_status": self.payment_status,
            "subtotal": money(self.subtotal),
            "tax": money(self.tax),
            "service_fee": money(self.service_fee),
            "total": money(self.total),
            "items": [item.to_dict() for item in self.items],
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class OrderItem(db.Model):
    __tablename__ = "order_items"

    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), nullable=False, index=True)
    drink_id = db.Column(db.Integer, db.ForeignKey("drinks.id"), nullable=False, index=True)
    quantity = db.Column(db.Integer, nullable=False, default=1)
    unit_price = db.Column(db.Numeric(10, 2), nullable=False)
    line_total = db.Column(db.Numeric(10, 2), nullable=False)

    order = db.relationship("Order", back_populates="items")
    drink = db.relationship("Drink", back_populates="order_items")

    def to_dict(self):
        return {
            "id": self.id,
            "drink_id": self.drink_id,
            "drink": self.drink.to_dict() if self.drink else None,
            "quantity": self.quantity,
            "unit_price": money(self.unit_price),
            "line_total": money(self.line_total),
        }


class Review(db.Model):
    __tablename__ = "reviews"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    drink_id = db.Column(db.Integer, db.ForeignKey("drinks.id"), nullable=False, index=True)
    rating = db.Column(db.Integer, nullable=False)
    comment = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user = db.relationship("User", back_populates="reviews")
    drink = db.relationship("Drink", back_populates="reviews")

    def to_dict(self):
        return {
            "id": self.id,
            "user": self.user.name if self.user else "Guest",
            "drink_id": self.drink_id,
            "rating": self.rating,
            "comment": self.comment,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Favorite(db.Model):
    __tablename__ = "favorites"
    __table_args__ = (db.UniqueConstraint("user_id", "drink_id", name="uq_user_drink_favorite"),)

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    drink_id = db.Column(db.Integer, db.ForeignKey("drinks.id"), nullable=False, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user = db.relationship("User", back_populates="favorites")
    drink = db.relationship("Drink", back_populates="favorites")

    def to_dict(self):
        return {
            "id": self.id,
            "drink": self.drink.to_dict() if self.drink else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class BarTable(db.Model):
    __tablename__ = "bar_tables"

    id = db.Column(db.Integer, primary_key=True)
    table_number = db.Column(db.String(30), nullable=False, unique=True)
    zone = db.Column(db.String(80), default="Main Lounge")
    seats = db.Column(db.Integer, default=2)
    qr_token = db.Column(db.String(160), nullable=False, unique=True, index=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    orders = db.relationship("Order", back_populates="table")

    def to_dict(self):
        return {
            "id": self.id,
            "table_number": self.table_number,
            "zone": self.zone,
            "seats": self.seats,
            "qr_token": self.qr_token,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Booking(db.Model):
    __tablename__ = "bookings"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True, index=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(160), nullable=False, index=True)
    phone = db.Column(db.String(40), nullable=False)
    booking_date = db.Column(db.Date, nullable=False, index=True)
    booking_time = db.Column(db.Time, nullable=False)
    guests = db.Column(db.Integer, nullable=False, default=2)
    table_type = db.Column(db.String(80), default="Lounge Table")
    special_requests = db.Column(db.Text)
    status = db.Column(db.String(40), default="pending", index=True)
    admin_note = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = db.relationship("User", back_populates="bookings")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "name": self.name,
            "email": self.email,
            "phone": self.phone,
            "booking_date": self.booking_date.isoformat() if self.booking_date else None,
            "booking_time": self.booking_time.strftime("%H:%M") if self.booking_time else None,
            "guests": self.guests,
            "table_type": self.table_type,
            "special_requests": self.special_requests,
            "status": self.status,
            "admin_note": self.admin_note,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class Payment(db.Model):
    __tablename__ = "payments"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), nullable=True, index=True)
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    currency = db.Column(db.String(10), default="INR")
    provider = db.Column(db.String(40), default="razorpay")
    provider_order_id = db.Column(db.String(160), index=True)
    provider_payment_id = db.Column(db.String(160), index=True)
    receipt_number = db.Column(db.String(80), unique=True, index=True)
    method = db.Column(db.String(60))
    status = db.Column(db.String(40), default="created", index=True)
    failure_reason = db.Column(db.String(255))
    invoice_url = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = db.relationship("User", back_populates="payments")
    order = db.relationship("Order", back_populates="payments")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "order_id": self.order_id,
            "amount": money(self.amount),
            "currency": self.currency,
            "provider": self.provider,
            "provider_order_id": self.provider_order_id,
            "provider_payment_id": self.provider_payment_id,
            "receipt_number": self.receipt_number,
            "method": self.method,
            "status": self.status,
            "failure_reason": self.failure_reason,
            "invoice_url": self.invoice_url,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class Coupon(db.Model):
    __tablename__ = "coupons"

    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(40), nullable=False, unique=True, index=True)
    description = db.Column(db.String(255))
    discount_type = db.Column(db.String(20), default="percent")
    discount_value = db.Column(db.Numeric(10, 2), nullable=False)
    min_order_amount = db.Column(db.Numeric(10, 2), default=0)
    max_redemptions = db.Column(db.Integer, default=100)
    redemptions = db.Column(db.Integer, default=0)
    starts_at = db.Column(db.DateTime, default=datetime.utcnow)
    expires_at = db.Column(db.DateTime)
    is_active = db.Column(db.Boolean, default=True, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "code": self.code,
            "description": self.description,
            "discount_type": self.discount_type,
            "discount_value": money(self.discount_value),
            "min_order_amount": money(self.min_order_amount),
            "max_redemptions": self.max_redemptions,
            "redemptions": self.redemptions,
            "starts_at": self.starts_at.isoformat() if self.starts_at else None,
            "expires_at": self.expires_at.isoformat() if self.expires_at else None,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Notification(db.Model):
    __tablename__ = "notifications"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True, index=True)
    title = db.Column(db.String(140), nullable=False)
    message = db.Column(db.Text, nullable=False)
    type = db.Column(db.String(40), default="system", index=True)
    is_read = db.Column(db.Boolean, default=False, index=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    user = db.relationship("User", back_populates="notifications")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "title": self.title,
            "message": self.message,
            "type": self.type,
            "is_read": self.is_read,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class LoyaltyPoint(db.Model):
    __tablename__ = "loyalty_points"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    points = db.Column(db.Integer, nullable=False)
    reason = db.Column(db.String(180), nullable=False)
    reference_type = db.Column(db.String(60))
    reference_id = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    user = db.relationship("User", back_populates="loyalty_points")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "points": self.points,
            "reason": self.reason,
            "reference_type": self.reference_type,
            "reference_id": self.reference_id,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class ChatbotLog(db.Model):
    __tablename__ = "chatbot_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True, index=True)
    mood = db.Column(db.String(80))
    message = db.Column(db.Text, nullable=False)
    response = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    user = db.relationship("User", back_populates="chatbot_logs")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "mood": self.mood,
            "message": self.message,
            "response": self.response,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class AuditLog(db.Model):
    __tablename__ = "audit_logs"

    id = db.Column(db.Integer, primary_key=True)
    actor_role = db.Column(db.String(40), nullable=False)
    actor_id = db.Column(db.Integer, nullable=True, index=True)
    action = db.Column(db.String(120), nullable=False, index=True)
    entity = db.Column(db.String(80), nullable=False, index=True)
    entity_id = db.Column(db.Integer, nullable=True)
    details = db.Column("metadata", db.JSON)
    ip_address = db.Column(db.String(80))
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    def to_dict(self):
        return {
            "id": self.id,
            "actor_role": self.actor_role,
            "actor_id": self.actor_id,
            "action": self.action,
            "entity": self.entity,
            "entity_id": self.entity_id,
            "metadata": self.details or {},
            "ip_address": self.ip_address,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
