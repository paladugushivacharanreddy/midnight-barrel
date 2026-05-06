from datetime import datetime
from decimal import Decimal, InvalidOperation


class ValidationError(ValueError):
    pass


def payload(request):
    return request.get_json(silent=True) or {}


def require_fields(data, fields):
    missing = [field for field in fields if data.get(field) in (None, "")]
    if missing:
        raise ValidationError(f"Missing required fields: {', '.join(missing)}")


def parse_date(value, field="date"):
    try:
        return datetime.strptime(value, "%Y-%m-%d").date()
    except (TypeError, ValueError) as exc:
        raise ValidationError(f"{field} must use YYYY-MM-DD format") from exc


def parse_time(value, field="time"):
    try:
        return datetime.strptime(value, "%H:%M").time()
    except (TypeError, ValueError) as exc:
        raise ValidationError(f"{field} must use HH:MM format") from exc


def parse_money(value, field="amount"):
    try:
        amount = Decimal(str(value)).quantize(Decimal("0.01"))
    except (InvalidOperation, TypeError) as exc:
        raise ValidationError(f"{field} must be a valid amount") from exc
    if amount < 0:
        raise ValidationError(f"{field} cannot be negative")
    return amount


def positive_int(value, field="value", minimum=1, maximum=None):
    try:
        number = int(value)
    except (TypeError, ValueError) as exc:
        raise ValidationError(f"{field} must be a number") from exc
    if number < minimum:
        raise ValidationError(f"{field} must be at least {minimum}")
    if maximum is not None and number > maximum:
        raise ValidationError(f"{field} must be at most {maximum}")
    return number

