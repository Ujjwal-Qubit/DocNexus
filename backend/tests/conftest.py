import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.database.mongodb import (
    users_collection,
    otp_collection,
    teams_collection,
    documents_collection,
)

@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture(autouse=True)
def cleanup_database():
    users_collection.delete_many({
        "Email": {
            "$regex": "^test_"
        }
    })

    users_collection.delete_many({
        "User_Id": {
            "$regex": "^TEST_"
        }
    })

    documents_collection.delete_many(
        {
            "Document_Id": {
                "$regex": "^TEST_"
            }
        }
    )


    otp_collection.delete_many({
        "email": {
                "$regex": "^test_"
            }
    })

    teams_collection.delete_many(
        {
            "Team_Id": {
                "$regex": "^TEST_"
            }
        }
    )

    yield

    users_collection.delete_many({
        "Email": {
            "$regex": "^test_"
        }
    })

    users_collection.delete_many({
        "User_Id": {
            "$regex": "^TEST_"
        }
    })

    documents_collection.delete_many(
        {
            "Document_Id": {
                "$regex": "^TEST_"
            }
        }
    )

    otp_collection.delete_many({
        "email": {
                "$regex": "^test_"
            }
    })

    teams_collection.delete_many(
        {
            "Team_Id": {
                "$regex": "^TEST_"
            }
        }
    )