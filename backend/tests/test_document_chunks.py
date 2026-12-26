"""Tests for document chunk endpoint."""

from fastapi.testclient import TestClient

from app.database.mongodb import (
    document_chunks_collection,
    documents_collection,
)
from app.services.jwt_service import (
    create_access_token,
)


def test_chunk_not_found(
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
        "/chat/source/DOES_NOT_EXIST",
        headers={
            "Authorization": f"Bearer {token}"
        }
    )

    assert response.status_code == 404

    assert response.json() == {
        "detail": "Chunk not found"
    }