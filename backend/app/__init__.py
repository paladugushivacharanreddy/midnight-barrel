from flask import Flask, jsonify
from flask_jwt_extended import JWTManager
from werkzeug.exceptions import HTTPException

from .config import Config
from .extensions import cors, db, jwt
from .services.schema_guard import ensure_runtime_schema
from .utils.security import apply_security


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)
    jwt.init_app(app)
    apply_security(app)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )
    with app.app_context():
        ensure_runtime_schema(app)

    from .routes.admin import admin_bp
    from .routes.analytics import analytics_bp
    from .routes.auth import auth_bp
    from .routes.bookings import bookings_bp
    from .routes.drinks import drinks_bp
    from .routes.experience import experience_bp
    from .routes.payments import payments_bp
    from .routes.orders import orders_bp
    from .routes.users import users_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(drinks_bp, url_prefix="/api")
    app.register_blueprint(orders_bp, url_prefix="/api")
    app.register_blueprint(users_bp, url_prefix="/api")
    app.register_blueprint(bookings_bp, url_prefix="/api")
    app.register_blueprint(payments_bp, url_prefix="/api")
    app.register_blueprint(experience_bp, url_prefix="/api")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(analytics_bp, url_prefix="/api/analytics")

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "service": "Midnight Barrel API"})

    @app.cli.command("init-db")
    def init_db_command():
        with app.app_context():
            db.create_all()
        print("Database tables created.")

    @app.cli.command("seed")
    def seed_command():
        from .seed import seed_database

        with app.app_context():
            seed_database()
        print("Database seeded.")

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({"message": "Token has expired"}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(reason):
        return jsonify({"message": "Invalid token", "detail": reason}), 422

    @jwt.unauthorized_loader
    def missing_token_callback(reason):
        return jsonify({"message": "Authentication required", "detail": reason}), 401

    @app.errorhandler(HTTPException)
    def handle_http_exception(error):
        return jsonify({"message": error.description}), error.code

    @app.errorhandler(Exception)
    def handle_unexpected_exception(error):
        app.logger.exception(error)
        return jsonify({"message": "Unexpected server error"}), 500

    return app
