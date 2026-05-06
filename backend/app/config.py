import os
from datetime import timedelta

from dotenv import load_dotenv

load_dotenv()


def _database_url():
    explicit_url = os.getenv("DATABASE_URL")
    if explicit_url:
        return explicit_url

    user = os.getenv("MYSQL_USER", "root")
    password = os.getenv("MYSQL_PASSWORD", "password")
    host = os.getenv("MYSQL_HOST", "localhost")
    port = os.getenv("MYSQL_PORT", "3306")
    database = os.getenv("MYSQL_DATABASE", "midnight_barrel")
    return f"mysql+pymysql://{user}:{password}@{host}:{port}/{database}"


def _cors_origins(environment):
    origins = [
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]
    if environment == "development":
        origins.extend(
            [
                r"http://localhost(:\d+)?",
                r"http://127\.0\.0\.1(:\d+)?",
                r"http://192\.168\.\d+\.\d+(:\d+)?",
                r"http://10\.\d+\.\d+\.\d+(:\d+)?",
                r"http://172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+(:\d+)?",
            ]
        )
    return origins


class Config:
    ENVIRONMENT = os.getenv("FLASK_ENV", "production")
    SECRET_KEY = os.getenv("SECRET_KEY", "midnight-barrel-dev-secret")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "midnight-barrel-jwt-dev-secret-change-before-production")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=8)
    JWT_TOKEN_LOCATION = ["headers"]

    SQLALCHEMY_DATABASE_URI = _database_url()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True, "pool_recycle": 280}

    RATE_LIMIT_REQUESTS = int(os.getenv("RATE_LIMIT_REQUESTS", "180"))
    RATE_LIMIT_WINDOW_SECONDS = int(os.getenv("RATE_LIMIT_WINDOW_SECONDS", "60"))
    FORCE_HTTPS = os.getenv("FORCE_HTTPS", "false").lower() == "true"
    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
    RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID")
    RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")
    AI_PROVIDER = os.getenv("AI_PROVIDER", "local")
    AI_API_KEY = os.getenv("AI_API_KEY")
    AUTO_SCHEMA_SYNC = os.getenv("AUTO_SCHEMA_SYNC", "true" if ENVIRONMENT == "development" else "false").lower() == "true"

    CORS_ORIGINS = _cors_origins(ENVIRONMENT)
