"""Tests for verify OTP endpoint."""

from datetime import datetime, timezone, timedelta

from fastapi.testclient import TestClient

from app.config.settings import settings
from app.database.mongodb import (
    users_collection,
    otp_collection,
)


def test_verify_otp_not_found(
    client: TestClient,
):
    response = client.post(
        "/auth/verify-otp",
        json={
            "email": "test_missing@docnexus.com",
            "otp": "123456",
        },
    )

    assert response.status_code == 404

    assert response.json() == {
        "detail": "OTP not found"
    }


def test_verify_otp_expired(
    client: TestClient,
):
    otp_collection.insert_one(
        {
            "email": "test_expired@docnexus.com",
            "otp": "123456",
            "created_at": datetime.now(
                timezone.utc
            ) - timedelta(
                minutes=settings.OTP_EXPIRY_MINUTES + 1
            ),
            "failed_attempts": 0,
            "name": "Test User",
            "team_id": "TEST_TEAM001",
            "role": "Member",
            "password": "hashed-password",
        }
    )

    response = client.post(
        "/auth/verify-otp",
        json={
            "email": "test_expired@docnexus.com",
            "otp": "123456",
        },
    )

    assert response.status_code == 400

    assert response.json() == {
        "detail": "OTP has expired!"
    }


def test_verify_otp_invalid_otp(
    client: TestClient,
):
    otp_collection.insert_one(
        {
            "email": "test_invalid@docnexus.com",
            "otp": "123456",
            "created_at": datetime.now(
                timezone.utc
            ),
            "failed_attempts": 0,
            "name": "Test User",
            "team_id": "TEST_TEAM001",
            "role": "Member",
            "password": "hashed-password",
        }
    )

    response = client.post(
        "/auth/verify-otp",
        json={
            "email": "test_invalid@docnexus.com",
            "otp": "999999",
        },
    )

    assert response.status_code == 400

    assert "Invalid OTP" in response.json()[
        "detail"
    ]


def test_verify_otp_lock_after_5_attempts(
    client: TestClient,
):
    otp_collection.insert_one(
        {
            "email": "test_locked@docnexus.com",
            "otp": "123456",
            "created_at": datetime.now(
                timezone.utc
            ),
            "failed_attempts": 4,
            "name": "Test User",
            "team_id": "TEST_TEAM001",
            "role": "Member",
            "password": "hashed-password",
        }
    )

    response = client.post(
        "/auth/verify-otp",
        json={
            "email": "test_locked@docnexus.com",
            "otp": "999999",
        },
    )

    assert response.status_code == 400

    assert response.json() == {
        "detail": (
            "OTP expired due to too many "
            "failed attempts. Request a new OTP."
        )
    }


def test_verify_otp_success(
    client: TestClient,
):
    otp_collection.insert_one(
        {
            "email": "test_success@docnexus.com",
            "otp": "123456",
            "created_at": datetime.now(
                timezone.utc
            ),
            "failed_attempts": 0,
            "name": "Test User",
            "team_id": "TEST_TEAM001",
            "role": "Member",
            "password": "hashed-password",
        }
    )

    response = client.post(
        "/auth/verify-otp",
        json={
            "email": "test_success@docnexus.com",
            "otp": "123456",
        },
    )

    assert response.status_code == 200

    assert response.json() == {
        "message": "Account created successfully"
    }

    user = users_collection.find_one(
        {
            "Email": "test_success@docnexus.com"
        }
    )

    assert user is not None