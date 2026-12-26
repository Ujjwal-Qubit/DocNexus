"""Tests for team transfer endpoint."""

from fastapi.testclient import TestClient

from app.database.mongodb import (
    users_collection,
    teams_collection,
)
from app.services.jwt_service import (
    create_access_token,
)


def test_admin_can_transfer_user(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR001",
            "Name": "Test User",
            "Email": "test_transfer@docnexus.com",
            "Team_Id": "TEST_TEAM001",
            "Role": "Member",
            "Password": "hashed-password",
        }
    )

    teams_collection.insert_many(
        [
            {
                "Team_Id": "TEST_TEAM001",
                "Team_Name": "Source Team",
                "Members": [
                    {
                        "User_Id": "TEST_USR001",
                        "Role": "Member",
                    }
                ],
            },
            {
                "Team_Id": "TEST_TEAM002",
                "Team_Name": "Destination Team",
                "Members": [],
            },
        ]
    )

    token = create_access_token(
        {
            "user_id": "TEST_ADMIN001",
            "name": "Admin",
            "email": "test_admin@docnexus.com",
            "role": "Admin",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.patch(
        "/auth/users/TEST_USR001/team",
        json={
            "team_id": "TEST_TEAM002",
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    assert response.json() == {
        "message": "User transferred successfully"
    }

    user = users_collection.find_one(
        {
            "User_Id": "TEST_USR001"
        }
    )

    assert user["Team_Id"] == "TEST_TEAM002"


def test_non_admin_cannot_transfer_user(
    client: TestClient,
):
    token = create_access_token(
        {
            "user_id": "TEST_MEMBER001",
            "name": "Member",
            "email": "test_member@docnexus.com",
            "role": "Member",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.patch(
        "/auth/users/TEST_USR001/team",
        json={
            "team_id": "TEST_TEAM002",
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 403

    assert response.json() == {
        "detail": "Only admins can change teams"
    }


def test_team_transfer_user_not_found(
    client: TestClient,
):
    teams_collection.insert_one(
        {
            "Team_Id": "TEST_TEAM002",
            "Team_Name": "Destination Team",
            "Members": [],
        }
    )

    token = create_access_token(
        {
            "user_id": "TEST_ADMIN002",
            "name": "Admin",
            "email": "test_admin2@docnexus.com",
            "role": "Admin",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.patch(
        "/auth/users/DOES_NOT_EXIST/team",
        json={
            "team_id": "TEST_TEAM002",
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 404

    assert response.json() == {
        "detail": "User not found"
    }


def test_team_transfer_team_not_found(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR002",
            "Name": "Test User",
            "Email": "test_transfer2@docnexus.com",
            "Team_Id": "TEST_TEAM001",
            "Role": "Member",
            "Password": "hashed-password",
        }
    )

    token = create_access_token(
        {
            "user_id": "TEST_ADMIN003",
            "name": "Admin",
            "email": "test_admin3@docnexus.com",
            "role": "Admin",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.patch(
        "/auth/users/TEST_USR002/team",
        json={
            "team_id": "DOES_NOT_EXIST",
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 404

    assert response.json() == {
        "detail": "Team not found"
    }