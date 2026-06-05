from fastapi import APIRouter, HTTPException, Depends
from models import DocumentIn, DocumentUpdate, now_iso, new_id
from auth import get_current_user
from db import get_db

router = APIRouter(prefix="/documents", tags=["documents"])


def doc_out(doc: dict) -> dict:
    return {
        "id": doc["_id"],
        "title": doc["title"],
        "content": doc.get("content", ""),
        "folder": doc.get("folder", "Inbox"),
        "user_id": doc["user_id"],
        "created_at": doc["created_at"],
        "updated_at": doc["updated_at"],
    }


@router.get("")
async def list_documents(folder: str | None = None, q: str | None = None, user=Depends(get_current_user)):
    db = get_db()
    query = {"user_id": user["_id"]}
    if folder:
        query["folder"] = folder
    if q:
        query["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"content": {"$regex": q, "$options": "i"}},
        ]
    docs = await db.documents.find(query).sort("updated_at", -1).to_list(500)
    return [doc_out(d) for d in docs]


@router.get("/folders")
async def list_folders(user=Depends(get_current_user)):
    db = get_db()
    folders = await db.documents.distinct("folder", {"user_id": user["_id"]})
    return folders or ["Inbox"]


@router.post("")
async def create_document(payload: DocumentIn, user=Depends(get_current_user)):
    db = get_db()
    doc = {
        "_id": new_id(),
        "user_id": user["_id"],
        "title": payload.title.strip(),
        "content": payload.content or "",
        "folder": payload.folder or "Inbox",
        "created_at": now_iso(),
        "updated_at": now_iso(),
    }
    await db.documents.insert_one(doc)
    return doc_out(doc)


@router.get("/{doc_id}")
async def get_document(doc_id: str, user=Depends(get_current_user)):
    db = get_db()
    doc = await db.documents.find_one({"_id": doc_id, "user_id": user["_id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc_out(doc)


@router.patch("/{doc_id}")
async def update_document(doc_id: str, payload: DocumentUpdate, user=Depends(get_current_user)):
    db = get_db()
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    updates["updated_at"] = now_iso()
    result = await db.documents.update_one(
        {"_id": doc_id, "user_id": user["_id"]}, {"$set": updates}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Document not found")
    doc = await db.documents.find_one({"_id": doc_id})
    return doc_out(doc)


@router.delete("/{doc_id}")
async def delete_document(doc_id: str, user=Depends(get_current_user)):
    db = get_db()
    result = await db.documents.delete_one({"_id": doc_id, "user_id": user["_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"success": True}
