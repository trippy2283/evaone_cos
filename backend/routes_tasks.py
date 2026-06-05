from fastapi import APIRouter, HTTPException, Depends
from models import TaskIn, TaskUpdate, now_iso, new_id
from auth import get_current_user
from db import get_db

router = APIRouter(prefix="/tasks", tags=["tasks"])


def task_out(doc: dict) -> dict:
    return {
        "id": doc["_id"],
        "title": doc["title"],
        "description": doc.get("description", ""),
        "priority": doc.get("priority", "medium"),
        "status": doc.get("status", "todo"),
        "project_id": doc.get("project_id"),
        "due_date": doc.get("due_date"),
        "user_id": doc["user_id"],
        "created_at": doc["created_at"],
        "updated_at": doc["updated_at"],
    }


@router.get("")
async def list_tasks(
    status: str | None = None,
    priority: str | None = None,
    project_id: str | None = None,
    user=Depends(get_current_user),
):
    db = get_db()
    query = {"user_id": user["_id"]}
    if status:
        query["status"] = status
    if priority:
        query["priority"] = priority
    if project_id:
        query["project_id"] = project_id
    docs = await db.tasks.find(query).sort("created_at", -1).to_list(1000)
    return [task_out(d) for d in docs]


@router.post("")
async def create_task(payload: TaskIn, user=Depends(get_current_user)):
    db = get_db()
    doc = {
        "_id": new_id(),
        "user_id": user["_id"],
        "title": payload.title.strip(),
        "description": payload.description or "",
        "priority": payload.priority,
        "status": payload.status,
        "project_id": payload.project_id,
        "due_date": payload.due_date,
        "created_at": now_iso(),
        "updated_at": now_iso(),
    }
    await db.tasks.insert_one(doc)
    return task_out(doc)


@router.patch("/{task_id}")
async def update_task(task_id: str, payload: TaskUpdate, user=Depends(get_current_user)):
    db = get_db()
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items()}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    updates["updated_at"] = now_iso()
    result = await db.tasks.update_one(
        {"_id": task_id, "user_id": user["_id"]}, {"$set": updates}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    doc = await db.tasks.find_one({"_id": task_id})
    return task_out(doc)


@router.delete("/{task_id}")
async def delete_task(task_id: str, user=Depends(get_current_user)):
    db = get_db()
    result = await db.tasks.delete_one({"_id": task_id, "user_id": user["_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"success": True}
