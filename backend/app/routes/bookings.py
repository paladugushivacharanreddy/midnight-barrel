from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt, verify_jwt_in_request

from ..extensions import db
from ..models import Booking, User
from ..services.audit import write_audit
from ..services.notification_service import create_notification, send_email
from ..utils.decorators import token_claims, user_required
from ..utils.validation import ValidationError, parse_date, parse_time, payload, positive_int, require_fields

bookings_bp = Blueprint("bookings", __name__)


@bookings_bp.post("/bookings")
def create_booking():
    data = payload(request)
    try:
        require_fields(data, ["name", "email", "phone", "booking_date", "booking_time", "guests"])
        guests = positive_int(data.get("guests"), "guests", minimum=1, maximum=24)
        verify_jwt_in_request(optional=True)
        claims = get_jwt() or {}
        user_id = claims.get("entity_id") if claims.get("role") == "user" else None
        if user_id:
            user = db.session.get(User, user_id)
            data.setdefault("name", user.name)
            data.setdefault("email", user.email)
            data.setdefault("phone", user.phone)

        booking = Booking(
            user_id=user_id,
            name=data["name"].strip(),
            email=data["email"].strip().lower(),
            phone=data["phone"].strip(),
            booking_date=parse_date(data["booking_date"], "booking_date"),
            booking_time=parse_time(data["booking_time"], "booking_time"),
            guests=guests,
            table_type=(data.get("table_type") or "Lounge Table").strip(),
            special_requests=(data.get("special_requests") or "").strip(),
        )
        db.session.add(booking)
        db.session.flush()
        if user_id:
            create_notification(
                user_id,
                "Booking received",
                f"Your {booking.table_type} request for {booking.guests} guests is pending approval.",
                "booking",
            )
        send_email(booking.email, "Midnight Barrel booking received", "Your booking request is pending approval.")
        write_audit("create", "booking", booking.id, actor_role="user" if user_id else "guest", actor_id=user_id)
        db.session.commit()
        return jsonify({"booking": booking.to_dict(), "message": "Booking request submitted"}), 201
    except ValidationError as exc:
        return jsonify({"message": str(exc)}), 400


@bookings_bp.get("/bookings")
@user_required
def my_bookings():
    _, user_id = token_claims()
    bookings = Booking.query.filter_by(user_id=user_id).order_by(Booking.created_at.desc()).all()
    return jsonify({"bookings": [booking.to_dict() for booking in bookings]})

