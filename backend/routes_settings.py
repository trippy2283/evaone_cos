from fastapi import APIRouter, Depends
from models import SettingsUpdate, now_iso
from auth import get_current_user
from db import get_db

router = APIRouter(prefix="/settings", tags=["settings"])

DEFAULTS = {
    "theme": "dark",
    "notifications": True,
    "ai_provider": "mock",
    "modules": {"boardroom": True, "research": True, "creative": True, "productivity": True},
}


@router.get("")
async def get_settings(user=Depends(get_current_user)):
    db = get_db()
    doc = await db.settings.find_one({"user_id": user["_id"]})
    if not doc:
        doc = {"user_id": user["_id"], **DEFAULTS, "updated_at": now_iso()}
        await db.settings.insert_one(doc)
    return {
        "user_id": doc["user_id"],
        "theme": doc.get("theme", "dark"),
        "notifications": doc.get("notifications", True),
        "ai_provider": doc.get("ai_provider", "mock"),
        "modules": doc.get("modules", DEFAULTS["modules"]),
        "updated_at": doc.get("updated_at", now_iso()),
    }


@router.patch("")
async def update_settings(payload: SettingsUpdate, user=Depends(get_current_user)):
    db = get_db()
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    updates["updated_at"] = now_iso()
    # Build $setOnInsert excluding any keys present in $set to avoid MongoDB path conflicts
    set_on_insert = {k: v for k, v in DEFAULTS.items() if k not in updates}
    set_on_insert["user_id"] = user["_id"]
    await db.settings.update_one(
        {"user_id": user["_id"]},
        {"$set": updates, "$setOnInsert": set_on_insert},
        upsert=True,
    )
    doc = await db.settings.find_one({"user_id": user["_id"]})
    return {
        "user_id": doc["user_id"],
        "theme": doc.get("theme", "dark"),
        "notifications": doc.get("notifications", True),
        "ai_provider": doc.get("ai_provider", "mock"),
        "modules": doc.get("modules", DEFAULTS["modules"]),
        "updated_at": doc.get("updated_at"),
    }
