from datetime import datetime, timezone

from app.database.mongodb import audit_log_collection
from app.utils.id_generator import generate_audit_id


def log_audit(
    actor_id: str,
    actor_name: str,
    action: str,
    target_type: str,
    target_id: str,
    target_label: str = "",
    before: dict | None = None,
    after: dict | None = None,
):
    """
    Records one audit entry. Call this right after the mutation it
    describes actually succeeds — never before, and never if the
    operation raised.

    action: dot-namespaced, e.g. "document.upload", "user.role_change".
    actor_name / target_label are denormalized (stored as plain text,
    not looked up later) so the log stays readable even if the actor's
    account or the target is later renamed or deleted.
    """
    audit_log_collection.insert_one({
        "Audit_Id": generate_audit_id(),
        "Actor_Id": actor_id,
        "Actor_Name": actor_name,
        "Action": action,
        "Target_Type": target_type,
        "Target_Id": target_id,
        "Target_Label": target_label,
        "Before": before or {},
        "After": after or {},
        "Created_At": datetime.now(timezone.utc),
    })
