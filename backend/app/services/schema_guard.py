from sqlalchemy import inspect, text

from ..extensions import db


def _existing_columns(table_name):
    inspector = inspect(db.engine)
    return {column["name"] for column in inspector.get_columns(table_name)}


def ensure_runtime_schema(app):
    if not app.config.get("AUTO_SCHEMA_SYNC", False):
        return

    try:
        user_columns = _existing_columns("users")
        order_columns = _existing_columns("orders")

        user_alters = []
        if "alcohol_preference" not in user_columns:
            user_alters.append("ADD COLUMN alcohol_preference VARCHAR(80) NULL AFTER preferred_categories")
        if "email_verified" not in user_columns:
            user_alters.append("ADD COLUMN email_verified BOOLEAN DEFAULT FALSE AFTER alcohol_preference")
        if "verification_token" not in user_columns:
            user_alters.append("ADD COLUMN verification_token VARCHAR(160) NULL AFTER email_verified")
        if "reset_token" not in user_columns:
            user_alters.append("ADD COLUMN reset_token VARCHAR(160) NULL AFTER verification_token")
        if "reset_token_expires" not in user_columns:
            user_alters.append("ADD COLUMN reset_token_expires DATETIME NULL AFTER reset_token")

        order_alters = []
        if "table_id" not in order_columns:
            order_alters.append("ADD COLUMN table_id INT NULL AFTER user_id")
        if "payment_status" not in order_columns:
            order_alters.append("ADD COLUMN payment_status VARCHAR(40) DEFAULT 'pending' AFTER status")

        with db.engine.begin() as connection:
            if user_alters:
                connection.execute(text(f"ALTER TABLE users {', '.join(user_alters)}"))
                app.logger.warning("Runtime schema sync updated users table.")
            if order_alters:
                connection.execute(text(f"ALTER TABLE orders {', '.join(order_alters)}"))
                app.logger.warning("Runtime schema sync updated orders table.")

        db.create_all()
    except Exception:
        app.logger.exception("Runtime schema sync failed.")
