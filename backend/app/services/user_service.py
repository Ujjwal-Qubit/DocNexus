from app.database.mongodb import (
    users_collection,
    teams_collection,
    documents_collection,
    document_chunks_collection,
    knowledge_nodes_collection,
    knowledge_edges_collection,
)
from app.services.s3_service import s3_client
from app.core.logging import logger


def transfer_user_team(user_id: str, old_team_id: str, new_team_id: str, role: str):
    """
    Moves a user between teams: pulls them from the old team's Members
    array, pushes them into the new one, and updates their own record.
    Shared by change_team (explicit transfer) and update_role's
    promote-to-Admin path (implicit transfer to the promoting Admin's
    team) so the three-write sequence only exists once.
    """
    teams_collection.update_one(
        {"Team_Id": old_team_id},
        {"$pull": {"Members": {"User_Id": user_id}}}
    )

    teams_collection.update_one(
        {"Team_Id": new_team_id},
        {"$push": {"Members": {"User_Id": user_id, "Role": role}}}
    )

    users_collection.update_one(
        {"User_Id": user_id},
        {"$set": {"Team_Id": new_team_id}}
    )


def delete_document_cascade(document: dict):
    """
    Removes one document and everything derived from it: the S3 object,
    its chunks, and its graph nodes/edges. Same order delete_document
    already used (S3 first, then Mongo) — kept identical here so a
    partial failure behaves the same way in both places.
    """
    try:
        s3_client.delete_object(
            Bucket=document["Bucket_Name"],
            Key=document["Object_Name"]
        )
    except Exception as e:
        # Log and continue — a missing/already-gone S3 object shouldn't
        # block the rest of the cascade (Mongo cleanup should still run).
        logger.warning(
            f"Cascade delete: S3 object missing or failed "
            f"document_id={document['Document_Id']} error={e}"
        )

    document_id = document["Document_Id"]

    documents_collection.delete_one({"Document_Id": document_id})
    document_chunks_collection.delete_many({"Document_Id": document_id})
    knowledge_edges_collection.delete_many({"Document_Id": document_id})
    knowledge_nodes_collection.delete_many({"Document_Id": document_id})


def delete_user_cascade(user_id: str):
    """
    Removes a user entirely: their PRIVATE documents (and everything
    derived from those), their membership in whatever team they're on,
    and the user record itself.

    Does NOT touch TEAM or PUBLIC documents they uploaded — those are
    shared content the rest of the team/workspace still relies on;
    losing the uploader shouldn't delete the document itself.

    Returns the deleted user's record (pre-deletion) so the caller can
    audit-log or summarize what was removed.
    """
    user = users_collection.find_one({"User_Id": user_id})
    if not user:
        return None

    private_docs = list(
        documents_collection.find({
            "User_Id": user_id,
            "Access_Level": "PRIVATE",
        })
    )

    for doc in private_docs:
        delete_document_cascade(doc)

    teams_collection.update_one(
        {"Team_Id": user["Team_Id"]},
        {"$pull": {"Members": {"User_Id": user_id}}}
    )

    users_collection.delete_one({"User_Id": user_id})

    return user
