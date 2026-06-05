from fastapi import APIRouter, HTTPException, Depends
from models import BoardroomIn, now_iso, new_id
from auth import get_current_user
from db import get_db
from ai_provider import generate_boardroom

router = APIRouter(prefix="/boardroom", tags=["boardroom"])

VALID_ROLES = {"CEO", "COO", "CFO", "CTO", "CMO", "ALL"}


@router.get("")
async def list_conversations(user=Depends(get_current_user)):
    db = get_db()
    docs = await db.conversations.find(
        {"user_id": user["_id"]}
    ).sort("created_at", -1).to_list(50)
    return [{
        "id": d["_id"],
        "question": d["question"],
        "project_id": d.get("project_id"),
        "messages": d["messages"],
        "created_at": d["created_at"],
    } for d in docs]


@router.post("/ask")
async def ask_board(payload: BoardroomIn, user=Depends(get_current_user)):
    db = get_db()
    role = payload.role.upper()
    if role not in VALID_ROLES:
        raise HTTPException(status_code=400, detail="Invalid role. Use CEO, COO, CFO, CTO, CMO or ALL.")
    messages = generate_boardroom(role, payload.question)
    doc = {
        "_id": new_id(),
        "user_id": user["_id"],
        "question": payload.question,
        "project_id": payload.project_id,
        "messages": messages,
        "created_at": now_iso(),
    }
    await db.conversations.insert_one(doc)
    return {
        "id": doc["_id"],
        "question": doc["question"],
        "project_id": doc["project_id"],
        "messages": doc["messages"],
        "created_at": doc["created_at"],
    }


@router.delete("/{conv_id}")
async def delete_conversation(conv_id: str, user=Depends(get_current_user)):
    db = get_db()
    result = await db.conversations.delete_one({"_id": conv_id, "user_id": user["_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"success": True}
