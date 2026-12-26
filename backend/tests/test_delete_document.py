"""Tests for delete document endpoint."""

from fastapi.testclient import TestClient

from app.database.mongodb import (
    documents_collection,
)
from app.services.jwt_service import (
    create_access_token,
)


def test_delete_document_not_found(
    client: TestClient,
):
    token = create_access_token(
        {
            "user_id": "TEST_ADMIN001",
            "role": "Admin",
        }
    )

    response = client.delete(
        "/documents/DOES_NOT_EXIST",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert response.status_code == 404


def test_delete_document_access_denied(
    client: TestClient,
):
    documents_collection.insert_one(
        {
            "Document_Id": "TEST_DOC001",
            "Access_Level": "PUBLIC",
        }
    )

    token = create_access_token(
        {
            "user_id": "TEST_MEMBER001",
            "role": "Member",
        }
    )

    response = client.delete(
        "/documents/TEST_DOC001",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert response.status_code == 403