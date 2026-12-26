"""Tests for role update endpoint."""

from fastapi.testclient import TestClient

from app.database.mongodb import (
    users_collection,
)
from app.services.jwt_service import (
    create_access_token,
)


def test_admin_promotes_user(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR001",
            "Name": "Member User",
            "Email": "test_member1@docnexus.com",
            "Team_Id": "TEST_TEAM001",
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
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.patch(
        "/auth/users/TEST_USR001/role",
        json={
            "new_role": "Senior Member"
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    assert response.json() == {
        "message": "Role updated"
    }


def test_admin_demotes_user(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR002",
            "Name": "Senior User",
            "Email": "test_member2@docnexus.com",
            "Team_Id": "TEST_TEAM001",
            "Role": "Senior Member",
            "Password": "hashed-password",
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
        "/auth/users/TEST_USR002/role",
        json={
            "new_role": "Member"
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    assert response.json() == {
        "message": "Role updated"
    }


def test_team_leader_promotes_member(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR003",
            "Name": "Member User",
            "Email": "test_member3@docnexus.com",
            "Team_Id": "TEST_TEAM001",
            "Role": "Member",
            "Password": "hashed-password",
        }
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

    response = client.patch(
        "/auth/users/TEST_USR003/role",
        json={
            "new_role": "Senior Member"
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    assert response.json() == {
        "message": "Role updated"
    }


def test_team_leader_demotes_senior_member(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR004",
            "Name": "Senior User",
            "Email": "test_member4@docnexus.com",
            "Team_Id": "TEST_TEAM001",
            "Role": "Senior Member",
            "Password": "hashed-password",
        }
    )

    token = create_access_token(
        {
            "user_id": "TEST_TL002",
            "name": "Team Leader",
            "email": "test_tl2@docnexus.com",
            "role": "Team Leader",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.patch(
        "/auth/users/TEST_USR004/role",
        json={
            "new_role": "Member"
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 200

    assert response.json() == {
        "message": "Role updated"
    }


def test_team_leader_invalid_role_change(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR005",
            "Name": "Member User",
            "Email": "test_member5@docnexus.com",
            "Team_Id": "TEST_TEAM001",
            "Role": "Member",
            "Password": "hashed-password",
        }
    )

    token = create_access_token(
        {
            "user_id": "TEST_TL003",
            "name": "Team Leader",
            "email": "test_tl3@docnexus.com",
            "role": "Team Leader",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.patch(
        "/auth/users/TEST_USR005/role",
        json={
            "new_role": "Admin"
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 403

    assert response.json() == {
        "detail": "Permission denied"
    }


def test_invalid_role_value(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR006",
            "Name": "User",
            "Email": "test_member6@docnexus.com",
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
        "/auth/users/TEST_USR006/role",
        json={
            "new_role": "InvalidRole"
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 400

    assert response.json() == {
        "detail": "Invalid role"
    }


def test_role_update_user_not_found(
    client: TestClient,
):
    token = create_access_token(
        {
            "user_id": "TEST_ADMIN004",
            "name": "Admin",
            "email": "test_admin4@docnexus.com",
            "role": "Admin",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.patch(
        "/auth/users/DOES_NOT_EXIST/role",
        json={
            "new_role": "Member"
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 404

    assert response.json() == {
        "detail": "User not found"
    }