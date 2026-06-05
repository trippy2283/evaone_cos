from fastapi import APIRouter, Depends
from auth import get_current_user
from db import get_db

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats")
async def get_stats(user=Depends(get_current_user)):
    db = get_db()
    uid = user["_id"]
    projects_active = await db.projects.count_documents({"user_id": uid, "archived": False})
    projects_archived = await db.projects.count_documents({"user_id": uid, "archived": True})
    tasks_open = await db.tasks.count_documents({"user_id": uid, "status": {"$ne": "done"}})
    tasks_done = await db.tasks.count_documents({"user_id": uid, "status": "done"})
    tasks_urgent = await db.tasks.count_documents({"user_id": uid, "priority": "urgent", "status": {"$ne": "done"}})
    docs_count = await db.documents.count_documents({"user_id": uid})
    convs_count = await db.conversations.count_documents({"user_id": uid})

    recent_tasks = await db.tasks.find({"user_id": uid}).sort("updated_at", -1).limit(5).to_list(5)
    recent_projects = await db.projects.find({"user_id": uid}).sort("updated_at", -1).limit(5).to_list(5)
    recent_docs = await db.documents.find({"user_id": uid}).sort("updated_at", -1).limit(5).to_list(5)

    return {
        "stats": {
            "projects_active": projects_active,
            "projects_archived": projects_archived,
            "tasks_open": tasks_open,
            "tasks_done": tasks_done,
            "tasks_urgent": tasks_urgent,
            "documents": docs_count,
            "ai_conversations": convs_count,
        },
        "recent_tasks": [{
            "id": t["_id"], "title": t["title"], "status": t.get("status"),
            "priority": t.get("priority"), "updated_at": t.get("updated_at"),
        } for t in recent_tasks],
        "recent_projects": [{
            "id": p["_id"], "name": p["name"], "color": p.get("color", "#FFFFFF"),
            "updated_at": p.get("updated_at"),
        } for p in recent_projects],
        "recent_documents": [{
            "id": d["_id"], "title": d["title"], "folder": d.get("folder", "Inbox"),
            "updated_at": d.get("updated_at"),
        } for d in recent_docs],
    }
