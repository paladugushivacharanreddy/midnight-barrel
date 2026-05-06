import time
from collections import defaultdict, deque

from flask import jsonify, request


_requests = defaultdict(deque)


def _client_key():
    forwarded = request.headers.get("X-Forwarded-For", "")
    ip = forwarded.split(",")[0].strip() or request.remote_addr or "unknown"
    return f"{ip}:{request.endpoint or request.path}"


def apply_security(app):
    @app.before_request
    def rate_limit():
        if request.method == "OPTIONS":
            return None

        window_seconds = int(app.config.get("RATE_LIMIT_WINDOW_SECONDS", 60))
        max_requests = int(app.config.get("RATE_LIMIT_REQUESTS", 180))
        now = time.time()
        bucket = _requests[_client_key()]

        while bucket and bucket[0] <= now - window_seconds:
            bucket.popleft()

        if len(bucket) >= max_requests:
            return jsonify({"message": "Too many requests. Please slow down."}), 429

        bucket.append(now)
        return None

    @app.after_request
    def security_headers(response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.headers.setdefault("Permissions-Policy", "geolocation=(), microphone=(), camera=()")
        if app.config.get("FORCE_HTTPS"):
            response.headers.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
        return response

