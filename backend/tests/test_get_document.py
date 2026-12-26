"""Tests for get document endpoint."""

from fastapi.testclient import TestClient

from app.database.mongodb import (
    documents_collection,
)
from app.services.jwt_service import (
    create_access_token,
)


def test_get_document_not_found(
    client: TestClient,
):
    token = create_access_token(
        {
            "user_id": "TEST_USR001",
            "role": "Member",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.get(
        "/documents/DOES_NOT_EXIST",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert response.status_code == 404


def test_get_document_private_access_denied(
    client: TestClient,
):
    documents_collection.insert_one(
        {
            "Document_Id": "TEST_DOC001",
            "File_Name": "test.pdf",
            "Access_Level": "PRIVATE",
            "User_Id": "OWNER001",
        }
    )

    token = create_access_token(
        {
            "user_id": "TEST_USR001",
            "role": "Member",
        }
    )

    response = client.get(
        "/documents/TEST_DOC001",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert response.status_code == 403