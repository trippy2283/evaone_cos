from fastapi import APIRouter, HTTPException, Depends
from models import ProjectIn, ProjectUpdate, now_iso, new_id
from auth import get_current_user
from db import get_db

router = APIRouter(prefix="/projects", tags=["projects"])


def project_out(doc: dict) -> dict:
    return {
        "id": doc["_id"],
        "name": doc["name"],
        "description": doc.get("description", ""),
        "color": doc.get("color", "#FFFFFF"),
        "archived": doc.get("archived", False),
        "user_id": doc["user_id"],
        "created_at": doc["created_at"],
        "updated_at": doc["updated_at"],
    }


@router.get("")
async def list_projects(archived: bool = False, q: str | None = None, user=Depends(get_current_user)):
    db = get_db()
    query = {"user_id": user["_id"], "archived": archived}
    if q:
        query["name"] = {"$regex": q, "$options": "i"}
    docs = await db.projects.find(query).sort("updated_at", -1).to_list(500)
    return [project_out(d) for d in docs]


@router.post("")
async def create_project(payload: ProjectIn, user=Depends(get_current_user)):
    db = get_db()
    doc = {
        "_id": new_id(),
        "user_id": user["_id"],
        "name": payload.name.strip(),
        "description": payload.description or "",
        "color": payload.color or "#FFFFFF",
        "archived": False,
        "created_at": now_iso(),
        "updated_at": now_iso(),
    }
    await db.projects.insert_one(doc)
    return project_out(doc)


@router.get("/{project_id}")
async def get_project(project_id: str, user=Depends(get_current_user)):
    db = get_db()
    doc = await db.projects.find_one({"_id": project_id, "user_id": user["_id"]})
    if not doc:
        raise HTTPException(status_code=404, detail="Project not found")
    return project_out(doc)


@router.patch("/{project_id}")
async def update_project(project_id: str, payload: ProjectUpdate, user=Depends(get_current_user)):
    db = get_db()
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    updates["updated_at"] = now_iso()
    result = await db.projects.update_one(
        {"_id": project_id, "user_id": user["_id"]}, {"$set": updates}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    doc = await db.projects.find_one({"_id": project_id})
    return project_out(doc)


@router.delete("/{project_id}")
async def delete_project(project_id: str, user=Depends(get_current_user)):
    db = get_db()
    result = await db.projects.delete_one({"_id": project_id, "user_id": user["_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"success": True}
