from fastapi import APIRouter, Depends, HTTPException, Query

from app.dependencies.auth import get_current_user
from app.database.mongodb import audit_log_collection

router = APIRouter(
    prefix="/admin/audit-log",
    tags=["Audit Log"]
)


def require_admin(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "Admin":
        raise HTTPException(status_code=403, detail="Admins only")
    return current_user


@router.get("/")
async def get_audit_log(
    current_user: dict = Depends(require_admin),
    action: str | None = Query(None, description="Exact action, e.g. document.delete"),
    target_type: str | None = Query(None, description="e.g. document, user, team"),
    actor_id: str | None = Query(None),
    limit: int = Query(50, ge=1, le=200),
    skip: int = Query(0, ge=0),
):
    query: dict = {}
    if action:
        query["Action"] = action
    if target_type:
        query["Target_Type"] = target_type
    if actor_id:
        query["Actor_Id"] = actor_id

    total = audit_log_collection.count_documents(query)

    entries = list(
        audit_log_collection.find(query, {"_id": 0})
        .sort("Created_At", -1)
        .skip(skip)
        .limit(limit)
    )

    return {
        "entries": entries,
        "total": total,
        "limit": limit,
        "skip": skip,
    }
