"""Tests for forgot password endpoint."""

from fastapi.testclient import TestClient

from app.database.mongodb import (
    users_collection,
    otp_collection,
)


def test_forgot_password_user_not_found(
    client: TestClient,
):
    response = client.post(
        "/auth/forgot-password",
        json={
            "email": "test_missing@docnexus.com",
            "team_id": "TEAM001",
        },
    )

    assert response.status_code == 404
    assert response.json() == {
        "detail": "User not found"
    }


def test_forgot_password_invalid_team_id(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "USR001",
            "Email": "test_invalid_team@docnexus.com",
            "Team_Id": "TEAM001",
            "Password": "hashed-password",
        }
    )

    response = client.post(
        "/auth/forgot-password",
        json={
            "email": "test_invalid_team@docnexus.com",
            "team_id": "WRONGTEAM",
        },
    )

    assert response.status_code == 400
    assert response.json() == {
        "detail": "Invalid Team Id"
    }


def test_forgot_password_success(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "USR002",
            "Email": "test_success@docnexus.com",
            "Team_Id": "TEAM001",
            "Password": "hashed-password",
        }
    )

    response = client.post(
        "/auth/forgot-password",
        json={
            "email": "test_success@docnexus.com",
            "team_id": "TEAM001",
        },
    )

    assert response.status_code == 200

    assert response.json() == {
        "message": "Password reset OTP sent successfully"
    }

    otp_record = otp_collection.find_one(
        {
            "email": "test_success@docnexus.com",
            "otp_type": "PASSWORD_RESET",
        }
    )

    assert otp_record is not None