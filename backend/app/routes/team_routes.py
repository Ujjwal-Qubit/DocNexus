from fastapi import APIRouter, Depends

from app.schemas.team_schema import TeamCreateRequest
from app.database.mongodb import teams_collection, users_collection, documents_collection
from app.utils.id_generator import generate_team_id
from fastapi import HTTPException
from app.dependencies.auth import get_current_user
from app.services.audit_service import log_audit
from app.services.user_service import delete_user_cascade, delete_document_cascade
from app.core.logging import logger

router = APIRouter(
    prefix="/teams",
    tags=["Teams"]
)

@router.post("/")
def create_team(
    data: TeamCreateRequest,
    current_user: dict = Depends(get_current_user)
):

    existing_team = teams_collection.find_one(
        {"Team_Name": data.team_name}
    )

    if existing_team:
        raise HTTPException(
            status_code=409,
            detail="Team already exists"
        )

    team_id = generate_team_id()

    teams_collection.insert_one({
        "Team_Id": team_id,
        "Team_Name": data.team_name,
        "Members": []
    })

    log_audit(
        actor_id=current_user["user_id"],
        actor_name=current_user["name"],
        action="team.create",
        target_type="team",
        target_id=team_id,
        target_label=data.team_name,
    )

    return {
        "message": "Team created",
        "Team_Id": team_id
    }

@router.get("/")
def get_teams():
    teams = list(
        teams_collection.find(
            {},
            {"_id": 0}
        )
    )

    return teams

@router.get("/{team_id}/deletion-summary")
async def get_deletion_summary(
    team_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    What the frontend's confirm dialog shows before a destructive delete —
    member and document counts, fetched fresh rather than trusting
    whatever the team list already has loaded.
    """
    if current_user["role"] != "Admin":
        raise HTTPException(status_code=403, detail="Only admins can delete teams")

    team = teams_collection.find_one({"Team_Id": team_id})
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    member_count = len(team.get("Members", []))
    document_count = documents_collection.count_documents({
        "Team_Id": team_id,
        "Access_Level": "TEAM"
    })

    return {
        "Team_Id": team_id,
        "Team_Name": team["Team_Name"],
        "Member_Count": member_count,
        "Document_Count": document_count,
    }

@router.delete("/{team_id}")
async def delete_team(
    team_id: str,
    current_user: dict = Depends(get_current_user)
):
    if current_user["role"] != "Admin":
        raise HTTPException(status_code=403, detail="Only admins can delete teams")

    team = teams_collection.find_one({"Team_Id": team_id})
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    if team_id == current_user["team_id"]:
        raise HTTPException(status_code=403, detail="You cannot delete your own team")

    member_ids = [m["User_Id"] for m in team.get("Members", [])]
    member_count = len(member_ids)

    team_documents = list(documents_collection.find({
        "Team_Id": team_id,
        "Access_Level": "TEAM"
    }))
    document_count = len(team_documents)

    # Order matters for partial-failure safety: members (and their
    # private documents) go first, then the team's shared documents,
    # and the team record itself is deleted LAST. If something fails
    # partway through, the team still "exists" rather than vanishing
    # while orphaned data remains behind it.
    for user_id in member_ids:
        delete_user_cascade(user_id)

    for doc in team_documents:
        delete_document_cascade(doc)

    teams_collection.delete_one({"Team_Id": team_id})

    logger.info(
        f"Team deleted team_id={team_id} members_removed={member_count} "
        f"documents_removed={document_count}"
    )

    log_audit(
        actor_id=current_user["user_id"],
        actor_name=current_user["name"],
        action="team.delete",
        target_type="team",
        target_id=team_id,
        target_label=team["Team_Name"],
        before={
            "Member_Count": member_count,
            "Document_Count": document_count,
        },
    )

    return {
        "message": "Team deleted successfully",
        "Members_Removed": member_count,
        "Documents_Removed": document_count,
    }
