from fastapi import APIRouter, HTTPException
from app.database.mongodb import db
from app.schemas.auth_schema import (
    RegisterRequest,
    VerifyOTPRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest
)
from app.services.otp_service import generate_otp
from app.services.email_service import send_otp_email
from app.config.settings import settings
from app.modules.user_module import USER_ROLES
from app.utils.password import hash_password
from app.utils.id_generator import generate_user_id
from app.database.mongodb import (
    users_collection,
    teams_collection,
    otp_collection
)
from app.schemas.auth_schema import LoginRequest
from app.utils.password import verify_password
from app.services.jwt_service import create_access_token
from fastapi import Depends
from app.dependencies.auth import get_current_user
from app.schemas.auth_schema import UpdateRoleRequest
from app.schemas.auth_schema import UpdateTeamRequest
from datetime import datetime, timezone, timedelta
from pymongo.errors import DuplicateKeyError
from app.utils.password_validator import (
    validate_password_strength
)
from app.core.logging import logger
from app.services.audit_service import log_audit
from app.services.user_service import transfer_user_team, delete_user_cascade

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/send-otp")
async def send_otp(data: RegisterRequest):

    email = data.email.strip().lower()

    logger.info(f"Registration OTP requested for email={email}")


    team = teams_collection.find_one({"Team_Id": data.team_id})

    if data.role != "Member":
        raise HTTPException(status_code=400, detail="Users can only register as Member")

    if not team:
        logger.warning(f"Registration failed: invalid team_id={data.team_id} email={email}")
        raise HTTPException(status_code=400, detail="Invalid team")

    existing_user = users_collection.find_one({"Email": email})

    if not validate_password_strength(data.password):
        logger.warning(f"Registration failed: weak password email={email}")
        raise HTTPException(
            status_code=400,
            detail=(
                "Password must contain at least 8 characters, one uppercase letter, "
                "one lowercase letter, one number and one special character."
            )
        )

    if existing_user:
        logger.warning(f"Registration failed: email already exists email={email}")
        raise HTTPException(status_code=400, detail="Email already registered")

    otp = generate_otp()

    otp_collection.delete_many({"email": email})

    otp_collection.insert_one({
        "email": email,
        "otp": otp,
        "created_at": datetime.now(timezone.utc),
        "failed_attempts": 0,
        "name": data.name.strip(),
        "team_id": data.team_id,
        "role": data.role,
        "password": hash_password(data.password)
    })

    logger.info(f"Registration OTP generated for email={email}")
    # await send_otp_email(email, otp)
    logger.info(f"Registration OTP sent to email={email}")

    return {"message": "OTP sent successfully"}

@router.post("/verify-otp")
async def verify_otp(data: VerifyOTPRequest):

    email = data.email.strip().lower()

    logger.info(f"OTP verification started for email={email}")

    otp_record = otp_collection.find_one({"email": email})

    if not otp_record:
        logger.warning(f"OTP verification failed: otp not found email={email}")
        raise HTTPException(status_code=404, detail="OTP not found")

    created_at = otp_record["created_at"]
    if created_at.tzinfo is None:
        created_at = created_at.replace(tzinfo=timezone.utc)

    otp_age = datetime.now(timezone.utc) - created_at

    if otp_age > timedelta(minutes=settings.OTP_EXPIRY_MINUTES):
        otp_collection.delete_one({"_id": otp_record["_id"]})
        logger.warning(f"OTP verification failed: otp expired email={email}")
        raise HTTPException(status_code=400, detail="OTP has expired!")

    if otp_record["otp"] != data.otp:
        attempts = otp_record.get("failed_attempts", 0) + 1

        otp_collection.update_one(
            {"_id": otp_record["_id"]},
            {"$set": {"failed_attempts": attempts}}
        )

        logger.warning(f"Invalid registration OTP email={email} attempts={attempts}")

        if attempts >= 5:
            otp_collection.delete_one({"_id": otp_record["_id"]})
            logger.warning(f"Registration OTP locked email={email}")
            raise HTTPException(
                status_code=400,
                detail="OTP expired due to too many failed attempts. Request a new OTP."
            )

        raise HTTPException(
            status_code=400,
            detail=f"Invalid OTP. {5 - attempts} attempts remaining."
        )

    user_id = generate_user_id()

    try:
        users_collection.insert_one({
            "User_Id": user_id,
            "Name": otp_record["name"],
            "Team_Id": otp_record["team_id"],
            "Role": otp_record["role"],
            "Email": otp_record["email"],
            "Password": otp_record["password"],
            "Created_At": datetime.now(timezone.utc)
        })
        logger.info(f"User account created user_id={user_id} email={email}")

    except DuplicateKeyError:
        otp_collection.delete_one({"_id": otp_record["_id"]})
        logger.warning(f"Registration failed: duplicate email during verification email={email}")
        raise HTTPException(status_code=400, detail="Email already registered")

    teams_collection.update_one(
        {"Team_Id": otp_record["team_id"]},
        {"$push": {"Members": {"User_Id": user_id, "Role": otp_record["role"]}}}
    )

    logger.info(f"User added to team team_id={otp_record['team_id']} user_id={user_id}")

    otp_collection.delete_one({"_id": otp_record["_id"]})

    return {"message": "Account created successfully"}

@router.post("/login")
async def login(data: LoginRequest):

    email = data.email.strip().lower()
    logger.info(f"Login attempt email={email}")

    user = users_collection.find_one({"Email": email})

    if not user:
        logger.warning(f"Login failed email={email}")
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not verify_password(data.password, user["Password"]):
        logger.warning(f"Login failed email={email}")
        raise HTTPException(status_code=401, detail="Invalid email or password")

    access_token = create_access_token({
        "user_id": user["User_Id"],
        "name": user["Name"],
        "email": user["Email"],
        "role": user["Role"],
        "team_id": user["Team_Id"]
    })

    logger.info(f"Login successful user_id={user['User_Id']} email={email}")

    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user

@router.patch("/users/{user_id}/role")
async def update_role(
    user_id: str,
    data: UpdateRoleRequest,
    current_user: dict = Depends(get_current_user)
):
    target_user = users_collection.find_one({"User_Id": user_id})

    if not target_user:
        logger.warning(f"Role update failed: user not found user_id={user_id}")
        raise HTTPException(status_code=404, detail="User not found")

    if data.new_role not in USER_ROLES:
        logger.warning(f"Role update failed: invalid role={data.new_role}")
        raise HTTPException(status_code=400, detail="Invalid role")

    # No one changes their own role — applies to every caller, Admin
    # included. Checked before the Admin/Team Leader branch below.
    if user_id == current_user["user_id"]:
        logger.warning(f"Role update denied: self-change attempt user_id={user_id}")
        raise HTTPException(status_code=403, detail="You cannot change your own role")

    previous_role = target_user["Role"]
    previous_team_id = target_user["Team_Id"]

    if current_user["role"] == "Admin":

        if data.new_role == "Admin":
            # Promoting to Admin also relocates the user into the
            # promoting Admin's own team — Admins aren't scoped to a
            # single team's work the same way other roles are.
            transfer_user_team(
                user_id=user_id,
                old_team_id=previous_team_id,
                new_team_id=current_user["team_id"],
                role=data.new_role,
            )

            users_collection.update_one(
                {"User_Id": user_id},
                {"$set": {"Role": data.new_role}}
            )

            logger.info(
                f"User promoted to Admin by admin target_user={user_id} "
                f"moved_to_team={current_user['team_id']}"
            )

            log_audit(
                actor_id=current_user["user_id"],
                actor_name=current_user["name"],
                action="user.role_change",
                target_type="user",
                target_id=user_id,
                target_label=target_user["Name"],
                before={"Role": previous_role, "Team_Id": previous_team_id},
                after={"Role": data.new_role, "Team_Id": current_user["team_id"]},
            )

            return {"message": "Role updated"}

        users_collection.update_one(
            {"User_Id": user_id},
            {"$set": {"Role": data.new_role}}
        )

        team_id = target_user["Team_Id"]
        teams_collection.update_one(
            {"Team_Id": team_id, "Members.User_Id": user_id},
            {"$set": {"Members.$.Role": data.new_role}}
        )

        logger.info(f"Role changed by admin target_user={user_id} new_role={data.new_role}")

        log_audit(
            actor_id=current_user["user_id"],
            actor_name=current_user["name"],
            action="user.role_change",
            target_type="user",
            target_id=user_id,
            target_label=target_user["Name"],
            before={"Role": previous_role},
            after={"Role": data.new_role},
        )

        return {"message": "Role updated"}

    if current_user["role"] == "Team Leader":

        # Scoped to their own team, any of the three non-Admin roles,
        # never themselves (already blocked above), never another
        # team's members.
        if target_user["Team_Id"] != current_user["team_id"]:
            logger.warning(
                f"Role update denied: target outside team_leader's team target_user={user_id}"
            )
            raise HTTPException(
                status_code=403,
                detail="You can only manage members of your own team"
            )

        if data.new_role not in ("Team Leader", "Senior Member", "Member"):
            logger.warning(
                f"Role update denied: team_leader cannot assign role={data.new_role}"
            )
            raise HTTPException(status_code=403, detail="Permission denied")

        users_collection.update_one(
            {"User_Id": user_id},
            {"$set": {"Role": data.new_role}}
        )

        teams_collection.update_one(
            {"Team_Id": current_user["team_id"], "Members.User_Id": user_id},
            {"$set": {"Members.$.Role": data.new_role}}
        )

        logger.info(
            f"Role changed by team leader target_user={user_id} new_role={data.new_role}"
        )

        log_audit(
            actor_id=current_user["user_id"],
            actor_name=current_user["name"],
            action="user.role_change",
            target_type="user",
            target_id=user_id,
            target_label=target_user["Name"],
            before={"Role": previous_role},
            after={"Role": data.new_role},
        )

        return {"message": "Role updated"}

    raise HTTPException(status_code=403, detail="Permission denied")

@router.get("/users")
async def get_users(current_user: dict = Depends(get_current_user)):
    if current_user["role"] == "Admin":
        teams = teams_collection.find()
        result = []

        for team in teams:
            users = list(
                users_collection.find(
                    {"Team_Id": team["Team_Id"]},
                    {"_id": 0, "Password": 0}
                )
            )
            result.append({
                "Team_Id": team["Team_Id"],
                "Team_Name": team["Team_Name"],
                "Users": users
            })

        return result

    if current_user["role"] == "Team Leader":
        users = list(
            users_collection.find(
                {"Team_Id": current_user["team_id"]},
                {"_id": 0, "Password": 0}
            )
        )
        return users

    raise HTTPException(status_code=403, detail="Permission denied")

@router.get("/teams")
async def get_teams(current_user: dict = Depends(get_current_user)):

    if current_user["role"] == "Admin":
        teams = list(teams_collection.find({}, {"_id": 0}))
        return teams

    team = teams_collection.find_one(
        {"Team_Id": current_user["team_id"]}, {"_id": 0}
    )

    if not team:
        raise HTTPException(status_code=404, detail="Team not found")

    return team

@router.get("/users/{user_id}")
async def get_user(user_id: str, current_user: dict = Depends(get_current_user)):

    user = users_collection.find_one(
        {"User_Id": user_id}, {"_id": 0, "Password": 0}
    )

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if current_user["role"] == "Admin":
        return user

    if current_user["team_id"] == user["Team_Id"]:
        return user

    raise HTTPException(status_code=403, detail="Permission denied")

@router.patch("/users/{user_id}/team")
async def change_team(
    user_id: str,
    data: UpdateTeamRequest,
    current_user: dict = Depends(get_current_user)
):
    logger.info(f"Team transfer requested user_id={user_id} new_team={data.team_id}")

    if current_user["role"] != "Admin":
        raise HTTPException(status_code=403, detail="Only admins can change teams")

    user = users_collection.find_one({"User_Id": user_id})

    if not user:
        logger.warning(f"Team transfer failed: user not found user_id={user_id}")
        raise HTTPException(status_code=404, detail="User not found")

    new_team = teams_collection.find_one({"Team_Id": data.team_id})

    if not new_team:
        logger.warning(f"Team transfer failed: team not found team_id={data.team_id}")
        raise HTTPException(status_code=404, detail="Team not found")

    old_team_id = user["Team_Id"]

    transfer_user_team(
        user_id=user_id,
        old_team_id=old_team_id,
        new_team_id=data.team_id,
        role=user["Role"],
    )

    logger.info(f"User transferred user_id={user_id} old_team={old_team_id} new_team={data.team_id}")

    log_audit(
        actor_id=current_user["user_id"],
        actor_name=current_user["name"],
        action="user.team_change",
        target_type="user",
        target_id=user_id,
        target_label=user["Name"],
        before={"Team_Id": old_team_id},
        after={"Team_Id": data.team_id},
    )

    return {"message": "User transferred successfully"}

@router.delete("/users/{user_id}")
async def delete_user(user_id: str, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "Admin":
        raise HTTPException(status_code=403, detail="Only admins can delete users")

    if user_id == current_user["user_id"]:
        raise HTTPException(status_code=403, detail="You cannot delete your own account")

    target_user = users_collection.find_one({"User_Id": user_id})
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    deleted = delete_user_cascade(user_id)

    logger.info(f"User deleted user_id={user_id}")

    log_audit(
        actor_id=current_user["user_id"],
        actor_name=current_user["name"],
        action="user.delete",
        target_type="user",
        target_id=user_id,
        target_label=deleted["Name"],
        before={"Role": deleted["Role"], "Team_Id": deleted["Team_Id"]},
    )

    return {"message": "User deleted successfully"}

@router.post("/forgot-password")
async def forgot_password(data: ForgotPasswordRequest):

    email = data.email.strip().lower()
    user = users_collection.find_one({"Email": email})

    logger.info(f"Password reset requested email={email}")

    if not user:
        logger.warning(f"Password reset failed: user not found email={email}")
        raise HTTPException(status_code=404, detail="User not found")

    if user["Team_Id"] != data.team_id:
        logger.warning(f"Password reset failed: invalid team_id={data.team_id} email={email}")
        raise HTTPException(status_code=400, detail="Invalid Team Id")

    otp = generate_otp()

    logger.info(f"Password reset OTP generated email={email}")

    otp_collection.delete_many({"email": email, "otp_type": "PASSWORD_RESET"})

    otp_collection.insert_one({
        "email": email,
        "otp": otp,
        "otp_type": "PASSWORD_RESET",
        "created_at": datetime.now(timezone.utc),
        "failed_attempts": 0
    })

    # await send_otp_email(email, otp)

    logger.info(f"Password reset OTP sent email={email}")

    return {"message": "Password reset OTP sent successfully"}

@router.post("/reset-password")
async def reset_password(data: ResetPasswordRequest):

    email = data.email.strip().lower()

    logger.info(f"Password reset verification started email={email}")

    otp_record = otp_collection.find_one({"email": email, "otp_type": "PASSWORD_RESET"})

    if not otp_record:
        logger.warning(f"Password reset failed: otp not found email={email}")
        raise HTTPException(status_code=404, detail="OTP not found")

    created_at = otp_record["created_at"]
    if created_at.tzinfo is None:
        created_at = created_at.replace(tzinfo=timezone.utc)

    otp_age = datetime.now(timezone.utc) - created_at

    if otp_age > timedelta(minutes=settings.OTP_EXPIRY_MINUTES):
        logger.warning(f"Password reset failed: otp expired email={email}")
        otp_collection.delete_one({"_id": otp_record["_id"]})
        raise HTTPException(status_code=400, detail="OTP has expired")

    if otp_record["otp"] != data.otp:
        attempts = otp_record.get("failed_attempts", 0) + 1

        otp_collection.update_one(
            {"_id": otp_record["_id"]},
            {"$set": {"failed_attempts": attempts}}
        )

        logger.warning(f"Invalid password reset OTP email={email} attempts={attempts}")

        if attempts >= 5:
            otp_collection.delete_one({"_id": otp_record["_id"]})
            logger.warning(f"Password reset OTP locked email={email}")
            raise HTTPException(
                status_code=400,
                detail="OTP expired due to too many failed attempts."
            )

        raise HTTPException(
            status_code=400,
            detail=f"Invalid OTP. {5 - attempts} attempts remaining."
        )

    if not validate_password_strength(data.new_password):
        logger.warning(f"Password reset failed: weak password email={email}")
        raise HTTPException(
            status_code=400,
            detail=(
                "Password must contain at least 8 characters, one uppercase letter, "
                "one lowercase letter, one number and one special character."
            )
        )

    users_collection.update_one(
        {"Email": email},
        {"$set": {"Password": hash_password(data.new_password)}}
    )

    otp_collection.delete_one({"_id": otp_record["_id"]})

    logger.info(f"Password updated successfully email={email}")

    return {"message": "Password updated successfully"}
