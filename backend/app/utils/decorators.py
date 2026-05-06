from functools import wraps

from flask import jsonify
from flask_jwt_extended import get_jwt, verify_jwt_in_request


def token_claims():
    claims = get_jwt()
    return claims.get("role"), claims.get("entity_id")


def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        role, _ = token_claims()
        if role != "admin":
            return jsonify({"message": "Admin access required"}), 403
        return fn(*args, **kwargs)

    return wrapper


def user_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        role, _ = token_claims()
        if role != "user":
            return jsonify({"message": "User access required"}), 403
        return fn(*args, **kwargs)

    return wrapper

