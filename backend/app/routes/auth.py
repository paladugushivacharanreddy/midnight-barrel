from datetime import datetime, timedelta
from secrets import token_urlsafe

from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import create_access_token, get_jwt, jwt_required

from ..extensions import db
from ..models import Admin, User
from ..services.notification_service import create_notification, send_email

auth_bp = Blueprint("auth", __name__)


def _payload():
    return request.get_json(silent=True) or {}


def _token_for(role, entity_id):
    return create_access_token(
        identity=f"{role}:{entity_id}",
        additional_claims={"role": role, "entity_id": entity_id},
    )


@auth_bp.post("/signup")
def signup():
    data = _payload()
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not name or not email or len(password) < 8:
        return jsonify({"message": "Name, valid email, and an 8+ character password are required"}), 400
    if User.query.filter_by(email=email).first() or Admin.query.filter_by(email=email).first():
        return jsonify({"message": "An account with this email already exists"}), 409

    user = User(
        name=name,
        email=email,
        phone=(data.get("phone") or "").strip(),
        preferred_categories=data.get("preferred_categories") or [],
        alcohol_preference=data.get("alcohol_preference"),
        verification_token=token_urlsafe(32),
    )
    user.set_password(password)
    db.session.add(user)
    db.session.flush()
    create_notification(user.id, "Welcome to Midnight Barrel", "Your guest profile is ready.", "account")
    verify_url = f"{current_app.config['FRONTEND_URL'].rstrip('/')}/login?verify={user.verification_token}"
    send_email(user.email, "Verify your Midnight Barrel account", f"Verify your account: {verify_url}")
    db.session.commit()

    return jsonify({"token": _token_for("user", user.id), "user": user.to_dict()}), 201


@auth_bp.post("/login")
def login():
    data = _payload()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    user = User.query.filter_by(email=email).first()

    if not user or not user.check_password(password):
        return jsonify({"message": "Invalid email or password"}), 401

    return jsonify({"token": _token_for("user", user.id), "user": user.to_dict()})


@auth_bp.post("/admin/login")
def admin_login():
    data = _payload()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    admin = Admin.query.filter_by(email=email).first()

    if not admin or not admin.check_password(password):
        return jsonify({"message": "Invalid admin credentials"}), 401

    return jsonify({"token": _token_for("admin", admin.id), "user": admin.to_dict()})


@auth_bp.get("/me")
@jwt_required()
def me():
    claims = get_jwt()
    role = claims.get("role")
    entity_id = claims.get("entity_id")
    if role == "admin":
        admin = db.session.get(Admin, entity_id)
        return jsonify({"user": admin.to_dict()}) if admin else (jsonify({"message": "Admin not found"}), 404)

    user = db.session.get(User, entity_id)
    return jsonify({"user": user.to_dict()}) if user else (jsonify({"message": "User not found"}), 404)


@auth_bp.post("/verify-email")
def verify_email():
    token = (_payload().get("token") or "").strip()
    user = User.query.filter_by(verification_token=token).first()
    if not user:
        return jsonify({"message": "Invalid verification token"}), 400
    user.email_verified = True
    user.verification_token = None
    db.session.commit()
    return jsonify({"message": "Email verified", "user": user.to_dict()})


@auth_bp.post("/password-reset/request")
def request_password_reset():
    data = _payload()
    email = (data.get("email") or "").strip().lower()
    user = User.query.filter_by(email=email).first()
    if user:
        user.reset_token = token_urlsafe(32)
        user.reset_token_expires = datetime.utcnow() + timedelta(hours=1)
        reset_url = f"{current_app.config['FRONTEND_URL'].rstrip('/')}/login?reset={user.reset_token}"
        send_email(user.email, "Reset your Midnight Barrel password", f"Reset your password: {reset_url}")
        db.session.commit()
    return jsonify({"message": "If that email exists, a reset link has been sent"})


@auth_bp.post("/password-reset/confirm")
def confirm_password_reset():
    data = _payload()
    token = (data.get("token") or "").strip()
    password = data.get("password") or ""
    user = User.query.filter_by(reset_token=token).first()
    if not user or not user.reset_token_expires or user.reset_token_expires < datetime.utcnow():
        return jsonify({"message": "Invalid or expired reset token"}), 400
    if len(password) < 8:
        return jsonify({"message": "Password must be at least 8 characters"}), 400
    user.set_password(password)
    user.reset_token = None
    user.reset_token_expires = None
    db.session.commit()
    return jsonify({"message": "Password reset successfully"})
