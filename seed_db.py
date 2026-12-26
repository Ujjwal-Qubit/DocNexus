"""
Database bootstrap script for DocNexus.
Initializes a default team ("Engineering") and an administrator account so you can log in immediately.

Usage:
    python seed_db.py
"""

import os
import sys
from pathlib import Path

# Add backend directory to sys.path
backend_path = Path(__file__).resolve().parent / "backend"
sys.path.insert(0, str(backend_path))

from dotenv import load_dotenv

# Load backend/.env if it exists, otherwise fall back to environment variables
env_file = backend_path / ".env"
if env_file.exists():
    load_dotenv(env_file)
else:
    load_dotenv()

from pymongo import MongoClient
from app.utils.password import hash_password
from app.utils.id_generator import generate_team_id, generate_user_id

mongo_uri = os.getenv("MONGO_URI", "mongodb://localhost:27017")
db_name = os.getenv("DATABASE_NAME", "docnexus")

print(f"Connecting to MongoDB at {mongo_uri} (database: {db_name})...")
try:
    client = MongoClient(mongo_uri, serverSelectionTimeoutMS=5000)
    client.server_info()
    db = client[db_name]
    teams_col = db["Teams"]
    users_col = db["Users"]
except Exception as e:
    print(f"\n[ERROR] Could not connect to MongoDB: {e}")
    print("Ensure MongoDB is running (e.g. via Windows Service or Docker/Podman container).")
    sys.exit(1)

# 1. Create Default Team
default_team = teams_col.find_one({"Team_Name": "Engineering"})
if not default_team:
    team_id = generate_team_id()
    teams_col.insert_one({
        "Team_Id": team_id,
        "Team_Name": "Engineering",
        "Members": []
    })
    print(f"  [+] Created default team: 'Engineering' (Team_Id: {team_id})")
else:
    team_id = default_team["Team_Id"]
    print(f"  [*] Default team already exists: 'Engineering' (Team_Id: {team_id})")

# 2. Create Initial Admin User
admin_email = "admin@docnexus.com"
admin_pass = "Admin@123456"

existing_admin = users_col.find_one({"Email": admin_email})
if not existing_admin:
    admin_id = generate_user_id()
    users_col.insert_one({
        "User_Id": admin_id,
        "Name": "System Administrator",
        "Email": admin_email,
        "Password": hash_password(admin_pass),
        "Role": "Admin",
        "Team_Id": team_id,
        "Created_At": "2026-11-07T00:00:00Z"
    })
    teams_col.update_one({"Team_Id": team_id}, {"$addToSet": {"Members": admin_id}})
    print(f"  [+] Created Admin user: {admin_email} (User_Id: {admin_id})")
else:
    print(f"  [*] Admin user already exists: {admin_email}")

print("\n" + "="*50)
print("SUCCESS: DocNexus Database Initialized!")
print("="*50)
print("You can now log in on the frontend with:")
print(f"  Email:    {admin_email}")
print(f"  Password: {admin_pass}")
print("="*50)
