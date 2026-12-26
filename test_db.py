from pymongo import MongoClient


def test_mongo_connection():
    client = MongoClient("mongodb://localhost:27017/")

    db = client["ci_test_db"]

    collection = db["test_collection"]

    collection.insert_one({"status": "ok"})
    result = collection.find_one({"status": "ok"})

    assert result is not None
    assert result["status"] == "ok"
