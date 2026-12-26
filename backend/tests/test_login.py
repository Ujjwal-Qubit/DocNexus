"""Tests for login endpoint."""

from fastapi.testclient import TestClient

from app.database.mongodb import (
    users_collection,
)
from app.utils.password import (
    hash_password,
)


def test_login_success(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR001",
            "Name": "Test User",
            "Email": "test_login@docnexus.com",
            "Team_Id": "TEST_TEAM001",
            "Role": "Member",
            "Password": hash_password(
                "Password123!"
            ),
        }
    )

    response = client.post(
        "/auth/login",
        json={
            "email": "test_login@docnexus.com",
            "password": "Password123!",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_user_not_found(
    client: TestClient,
):
    response = client.post(
        "/auth/login",
        json={
            "email": "test_missing@docnexus.com",
            "password": "Password123!",
        },
    )

    assert response.status_code == 401

    assert response.json() == {
        "detail": "Invalid email or password"
    }


def test_login_wrong_password(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR002",
            "Name": "Test User",
            "Email": "test_wrong_password@docnexus.com",
            "Team_Id": "TEST_TEAM001",
            "Role": "Member",
            "Password": hash_password(
                "Password123!"
            ),
        }
    )

    response = client.post(
        "/auth/login",
        json={
            "email": "test_wrong_password@docnexus.com",
            "password": "WrongPassword123!",
        },
    )

    assert response.status_code == 401

    assert response.json() == {
        "detail": "Invalid email or password"
    }