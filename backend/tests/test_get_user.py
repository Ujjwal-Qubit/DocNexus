"""Tests for get user endpoint."""

from fastapi.testclient import TestClient

from app.database.mongodb import (
    users_collection,
)
from app.services.jwt_service import (
    create_access_token,
)


def test_get_user_admin(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR001",
            "Name": "Test User",
            "Email": "test_admin_target@docnexus.com",
            "Team_Id": "TEAM001",
            "Role": "Member",
            "Password": "hashed-password",
        }
    )

    token = create_access_token(
        {
            "user_id": "TEST_ADMIN001",
            "name": "Admin",
            "email": "test_admin@docnexus.com",
            "role": "Admin",
            "team_id": "TEAM999",
        }
    )

    response = client.get(
        "/auth/users/TEST_USR001",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["User_Id"] == "TEST_USR001"
    assert data["Email"] == "test_admin_target@docnexus.com"


def test_get_user_same_team(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR002",
            "Name": "Team User",
            "Email": "test_same_team@docnexus.com",
            "Team_Id": "TEAM001",
            "Role": "Member",
            "Password": "hashed-password",
        }
    )

    token = create_access_token(
        {
            "user_id": "TEST_USR003",
            "name": "Member",
            "email": "test_member@docnexus.com",
            "role": "Member",
            "team_id": "TEAM001",
        }
    )

    response = client.get(
        "/auth/users/TEST_USR002",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["User_Id"] == "TEST_USR002"


def test_get_user_cross_team_denied(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR004",
            "Name": "Other Team User",
            "Email": "test_other_team@docnexus.com",
            "Team_Id": "TEAM002",
            "Role": "Member",
            "Password": "hashed-password",
        }
    )

    token = create_access_token(
        {
            "user_id": "TEST_USR005",
            "name": "Member",
            "email": "test_member2@docnexus.com",
            "role": "Member",
            "team_id": "TEAM001",
        }
    )

    response = client.get(
        "/auth/users/TEST_USR004",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 403

    assert response.json() == {
        "detail": "Permission denied"
    }


def test_get_user_not_found(
    client: TestClient,
):
    token = create_access_token(
        {
            "user_id": "TEST_USR006",
            "name": "Admin",
            "email": "test_admin2@docnexus.com",
            "role": "Admin",
            "team_id": "TEAM001",
        }
    )

    response = client.get(
        "/auth/users/DOES_NOT_EXIST",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 404

    assert response.json() == {
        "detail": "User not found"
    }