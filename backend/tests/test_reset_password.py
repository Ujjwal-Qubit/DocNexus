"""Tests for reset password endpoint."""

from datetime import datetime, timezone, timedelta

from fastapi.testclient import TestClient

from app.config.settings import settings
from app.database.mongodb import (
    users_collection,
    otp_collection,
)


def test_reset_password_otp_not_found(
    client: TestClient,
):
    response = client.post(
        "/auth/reset-password",
        json={
            "email": "test_missing@docnexus.com",
            "otp": "123456",
            "new_password": "Password123!",
        },
    )

    assert response.status_code == 404

    assert response.json() == {
        "detail": "OTP not found"
    }


def test_reset_password_expired_otp(
    client: TestClient,
):
    otp_collection.insert_one(
        {
            "email": "test_expired@docnexus.com",
            "otp": "123456",
            "otp_type": "PASSWORD_RESET",
            "created_at": datetime.now(
                timezone.utc
            ) - timedelta(
                minutes=settings.OTP_EXPIRY_MINUTES + 1
            ),
            "failed_attempts": 0,
        }
    )

    response = client.post(
        "/auth/reset-password",
        json={
            "email": "test_expired@docnexus.com",
            "otp": "123456",
            "new_password": "Password123!",
        },
    )

    assert response.status_code == 400

    assert response.json() == {
        "detail": "OTP has expired"
    }


def test_reset_password_invalid_otp(
    client: TestClient,
):
    otp_collection.insert_one(
        {
            "email": "test_invalid_otp@docnexus.com",
            "otp": "123456",
            "otp_type": "PASSWORD_RESET",
            "created_at": datetime.now(
                timezone.utc
            ),
            "failed_attempts": 0,
        }
    )

    response = client.post(
        "/auth/reset-password",
        json={
            "email": "test_invalid_otp@docnexus.com",
            "otp": "999999",
            "new_password": "Password123!",
        },
    )

    assert response.status_code == 400

    assert "Invalid OTP" in response.json()[
        "detail"
    ]


def test_reset_password_lock_after_5_attempts(
    client: TestClient,
):
    otp_collection.insert_one(
        {
            "email": "test_locked@docnexus.com",
            "otp": "123456",
            "otp_type": "PASSWORD_RESET",
            "created_at": datetime.now(
                timezone.utc
            ),
            "failed_attempts": 4,
        }
    )

    response = client.post(
        "/auth/reset-password",
        json={
            "email": "test_locked@docnexus.com",
            "otp": "999999",
            "new_password": "Password123!",
        },
    )

    assert response.status_code == 400

    assert response.json() == {
        "detail": (
            "OTP expired due to too many "
            "failed attempts."
        )
    }


def test_reset_password_weak_password(
    client: TestClient,
):
    otp_collection.insert_one(
        {
            "email": "test_weak_password@docnexus.com",
            "otp": "123456",
            "otp_type": "PASSWORD_RESET",
            "created_at": datetime.now(
                timezone.utc
            ),
            "failed_attempts": 0,
        }
    )

    response = client.post(
        "/auth/reset-password",
        json={
            "email": "test_weak_password@docnexus.com",
            "otp": "123456",
            "new_password": "weak",
        },
    )

    assert response.status_code == 400

    assert (
        "Password must contain"
        in response.json()["detail"]
    )


def test_reset_password_success(
    client: TestClient,
):
    users_collection.insert_one(
        {
            "User_Id": "TEST_USR_RESET",
            "Name": "Reset User",
            "Email": "test_reset@docnexus.com",
            "Team_Id": "TEST_TEAM001",
            "Role": "Member",
            "Password": "old-password",
        }
    )

    otp_collection.insert_one(
        {
            "email": "test_reset@docnexus.com",
            "otp": "123456",
            "otp_type": "PASSWORD_RESET",
            "created_at": datetime.now(
                timezone.utc
            ),
            "failed_attempts": 0,
        }
    )

    response = client.post(
        "/auth/reset-password",
        json={
            "email": "test_reset@docnexus.com",
            "otp": "123456",
            "new_password": "Password123!",
        },
    )

    assert response.status_code == 200

    assert response.json() == {
        "message": "Password updated successfully"
    }

    otp_record = otp_collection.find_one(
        {
            "email": "test_reset@docnexus.com",
            "otp_type": "PASSWORD_RESET",
        }
    )

    assert otp_record is None

