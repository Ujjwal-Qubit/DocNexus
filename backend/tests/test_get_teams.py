"""Tests for get me endpoint."""

from fastapi.testclient import TestClient

from app.services.jwt_service import (
    create_access_token,
)


def test_get_me_unauthorized(
    client: TestClient,
):
    response = client.get(
        "/auth/me"
    )

    assert response.status_code == 401


def test_get_me_success(
    client: TestClient,
):
    token = create_access_token(
        {
            "user_id": "USR001",
            "name": "Test User",
            "email": "test_user@docnexus.com",
            "role": "Member",
            "team_id": "TEAM001",
        }
    )

    response = client.get(
        "/auth/me",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["user_id"] == "USR001"
    assert data["name"] == "Test User"
    assert data["email"] == "test_user@docnexus.com"
    assert data["role"] == "Member"
    assert data["team_id"] == "TEAM001"