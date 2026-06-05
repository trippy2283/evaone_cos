import os
import secrets
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, HTTPException, Request, Response, Depends
from models import (
    RegisterIn, LoginIn, ForgotPasswordIn, ResetPasswordIn, UserOut, now_iso, new_id,
)
from auth import (
    hash_password, verify_password, create_access_token, create_refresh_token,
    set_auth_cookies, clear_auth_cookies, get_current_user, get_jwt_secret, JWT_ALGORITHM,
)
from db import get_db
import jwt

router = APIRouter(prefix="/auth", tags=["auth"])


def user_to_out(user: dict) -> dict:
    return {
        "id": user["_id"],
        "email": user["email"],
        "name": user["name"],
        "role": user.get("role", "user"),
        "created_at": user["created_at"],
    }


async def check_brute_force(db, identifier: str):
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    if not attempt:
        return
    if attempt.get("count", 0) >= 5:
        locked_until = attempt.get("locked_until")
        if locked_until and datetime.fromisoformat(locked_until) > datetime.now(timezone.utc):
            raise HTTPException(status_code=429, detail="Too many failed attempts. Try again in 15 minutes.")


async def record_failed_attempt(db, identifier: str):
    locked_until = (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()
    await db.login_attempts.update_one(
        {"identifier": identifier},
        {"$inc": {"count": 1}, "$set": {"locked_until": locked_until}},
        upsert=True,
    )


async def clear_failed_attempts(db, identifier: str):
    await db.login_attempts.delete_one({"identifier": identifier})


async def ensure_default_settings(db, user_id: str):
    existing = await db.settings.find_one({"user_id": user_id})
    if not existing:
        await db.settings.insert_one({
            "user_id": user_id, "theme": "dark", "notifications": True,
            "ai_provider": "mock",
            "modules": {"boardroom": True, "research": True, "creative": True, "productivity": True},
            "updated_at": now_iso(),
        })


@router.post("/register")
async def register(payload: RegisterIn, response: Response):
    db = get_db()
    email = payload.email.lower().strip()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = new_id()
    user = {
        "_id": user_id,
        "email": email,
        "name": payload.name.strip(),
        "password_hash": hash_password(payload.password),
        "role": "user",
        "created_at": now_iso(),
    }
    await db.users.insert_one(user)
    await ensure_default_settings(db, user_id)
    access = create_access_token(user_id, email)
    refresh = create_refresh_token(user_id)
    set_auth_cookies(response, access, refresh)
    return user_to_out(user)


@router.post("/login")
async def login(payload: LoginIn, request: Request, response: Response):
    db = get_db()
    email = payload.email.lower().strip()
    ip = request.client.host if request.client else "unknown"
    identifier = f"{ip}:{email}"
    await check_brute_force(db, identifier)

    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        await record_failed_attempt(db, identifier)
        raise HTTPException(status_code=401, detail="Invalid email or password")

    await clear_failed_attempts(db, identifier)
    await ensure_default_settings(db, user["_id"])
    access = create_access_token(user["_id"], email)
    refresh = create_refresh_token(user["_id"])
    set_auth_cookies(response, access, refresh)
    return user_to_out(user)


@router.post("/logout")
async def logout(response: Response, user=Depends(get_current_user)):
    clear_auth_cookies(response)
    return {"success": True}


@router.get("/me")
async def me(user=Depends(get_current_user)):
    return {
        "id": user["_id"],
        "email": user["email"],
        "name": user["name"],
        "role": user.get("role", "user"),
        "created_at": user["created_at"],
    }


@router.post("/refresh")
async def refresh_token(request: Request, response: Response):
    db = get_db()
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="Missing refresh token")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": payload["sub"]})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        access = create_access_token(user["_id"], user["email"])
        new_refresh = create_refresh_token(user["_id"])
        set_auth_cookies(response, access, new_refresh)
        return {"success": True}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Refresh token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")


@router.post("/forgot-password")
async def forgot_password(payload: ForgotPasswordIn):
    db = get_db()
    email = payload.email.lower().strip()
    user = await db.users.find_one({"email": email})
    # Always return success to avoid email enumeration
    if user:
        token = secrets.token_urlsafe(32)
        expires = (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat()
        await db.password_reset_tokens.insert_one({
            "token": token, "user_id": user["_id"],
            "expires_at": expires, "used": False, "created_at": now_iso(),
        })
        print(f"[Password Reset] Reset link for {email}: /reset-password?token={token}")
    return {"success": True, "message": "If an account exists, a reset link has been sent."}


@router.post("/reset-password")
async def reset_password(payload: ResetPasswordIn):
    db = get_db()
    entry = await db.password_reset_tokens.find_one({"token": payload.token})
    if not entry or entry.get("used"):
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    if datetime.fromisoformat(entry["expires_at"]) < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Token has expired")
    await db.users.update_one(
        {"_id": entry["user_id"]},
        {"$set": {"password_hash": hash_password(payload.new_password)}},
    )
    await db.password_reset_tokens.update_one({"token": payload.token}, {"$set": {"used": True}})
    return {"success": True}
