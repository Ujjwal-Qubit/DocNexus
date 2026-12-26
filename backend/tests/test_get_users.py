"""Tests for get users endpoint."""

from fastapi.testclient import TestClient

from app.database.mongodb import (
    users_collection,
    teams_collection,
)
from app.services.jwt_service import (
    create_access_token,
)


def test_get_users_admin(
    client: TestClient,
):
    teams_collection.insert_many(
        [
            {
                "Team_Id": "TEST_TEAM001",
                "Team_Name": "Team One",
            },
            {
                "Team_Id": "TEST_TEAM002",
                "Team_Name": "Team Two",
            },
        ]
    )

    users_collection.insert_many(
        [
            {
                "User_Id": "TEST_USR001",
                "Name": "User One",
                "Email": "test_user1@docnexus.com",
                "Team_Id": "TEST_TEAM001",
                "Role": "Member",
                "Password": "hashed-password",
            },
            {
                "User_Id": "TEST_USR002",
                "Name": "User Two",
                "Email": "test_user2@docnexus.com",
                "Team_Id": "TEST_TEAM002",
                "Role": "Member",
                "Password": "hashed-password",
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

    response = client.get(
        "/auth/users",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2


def test_get_users_team_leader(
    client: TestClient,
):
    users_collection.insert_many(
        [
            {
                "User_Id": "TEST_USR003",
                "Name": "User Three",
                "Email": "test_user3@docnexus.com",
                "Team_Id": "TEST_TEAM001",
                "Role": "Member",
                "Password": "hashed-password",
            },
            {
                "User_Id": "TEST_USR004",
                "Name": "User Four",
                "Email": "test_user4@docnexus.com",
                "Team_Id": "TEST_TEAM001",
                "Role": "Senior Member",
                "Password": "hashed-password",
            },
            {
                "User_Id": "TEST_USR005",
                "Name": "User Five",
                "Email": "test_user5@docnexus.com",
                "Team_Id": "TEST_TEAM002",
                "Role": "Member",
                "Password": "hashed-password",
            },
        ]
    )

    token = create_access_token(
        {
            "user_id": "TEST_TL001",
            "name": "Team Leader",
            "email": "test_tl@docnexus.com",
            "role": "Team Leader",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.get(
        "/auth/users",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2

    for user in data:
        assert user["Team_Id"] == "TEST_TEAM001"


def test_get_users_member_denied(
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

    response = client.get(
        "/auth/users",
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 403

    assert response.json() == {
        "detail": "Permission denied"
    }