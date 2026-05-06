from flask import request

from ..extensions import db
from ..models import AuditLog


def write_audit(action, entity, entity_id=None, actor_role="system", actor_id=None, details=None):
    forwarded = request.headers.get("X-Forwarded-For", "") if request else ""
    ip_address = forwarded.split(",")[0].strip() or (request.remote_addr if request else None)
    log = AuditLog(
        actor_role=actor_role,
        actor_id=actor_id,
        action=action,
        entity=entity,
        entity_id=entity_id,
        details=details or {},
        ip_address=ip_address,
    )
    db.session.add(log)
    return log

