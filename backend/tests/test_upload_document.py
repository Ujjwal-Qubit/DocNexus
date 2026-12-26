"""Tests for upload document endpoint."""

from fastapi.testclient import TestClient

from app.services.jwt_service import (
    create_access_token,
)


def test_upload_non_pdf_file(
    client: TestClient,
):
    token = create_access_token(
        {
            "user_id": "TEST_USR001",
            "role": "Admin",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.post(
        "/documents/upload",
        files={
            "file": (
                "test.txt",
                b"hello world",
                "text/plain",
            )
        },
        data={
            "access_level": "PUBLIC",
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 400

    assert response.json() == {
        "detail": "Only PDF files allowed"
    }


def test_upload_invalid_access_level(
    client: TestClient,
):
    token = create_access_token(
        {
            "user_id": "TEST_ADMIN001",
            "role": "Admin",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.post(
        "/documents/upload",
        files={
            "file": (
                "test.pdf",
                b"fake pdf",
                "application/pdf",
            )
        },
        data={
            "access_level": "INVALID",
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 400

    assert response.json() == {
        "detail": "Invalid access level"
    }


def test_member_cannot_upload_public_document(
    client: TestClient,
):
    token = create_access_token(
        {
            "user_id": "TEST_MEMBER001",
            "role": "Member",
            "team_id": "TEST_TEAM001",
        }
    )

    response = client.post(
        "/documents/upload",
        files={
            "file": (
                "test.pdf",
                b"fake pdf",
                "application/pdf",
            )
        },
        data={
            "access_level": "PUBLIC",
        },
        headers={
            "Authorization": f"Bearer {token}"
        },
    )

    assert response.status_code == 403

    assert response.json() == {
        "detail": "Members can only upload documents to Private Scope"
    }
