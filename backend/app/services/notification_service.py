from flask import current_app

from ..extensions import db
from ..models import Notification


def create_notification(user_id, title, message, notification_type="system"):
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        type=notification_type,
    )
    db.session.add(notification)
    return notification


def create_broadcast(title, message, notification_type="system"):
    notification = Notification(title=title, message=message, type=notification_type)
    db.session.add(notification)
    return notification


def send_email(to_email, subject, body):
    current_app.logger.info("Email queued to %s: %s", to_email, subject)
    current_app.logger.debug(body)
    return {"to": to_email, "subject": subject, "queued": True}

