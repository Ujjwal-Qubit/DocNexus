"""Tests for get documents endpoint."""

from fastapi.testclient import TestClient

from app.database.mongodb import (
    documents_collection,
)
from app.services.jwt_service import (
    create_access_token,
)


def test_get_documents_admin(
    client: TestClient,
):
    documents_collection.insert_many(
        [
            {
                "Document_Id": "TEST_DOC001",
                "File_Name": "file1.pdf",
                "Access_Level": "PUBLIC",
            },
            {
                "Document_Id": "TEST_DOC002",
                "File_Name": "file2.pdf",
                "Access_Level": "PUBLIC",
            },
        ]
    )

    token = create_access_token(
        {
            "user_id": "TEST_ADMIN001",
            "role": "Admin",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.get(
        "/documents/",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert response.status_code == 200
    assert len(response.json()) >= 2