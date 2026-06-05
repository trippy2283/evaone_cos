from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import logging
from datetime import datetime, timezone
from fastapi import FastAPI, APIRouter
from starlette.middleware.cors import CORSMiddleware

from db import get_db, close_db
from auth import hash_password, verify_password
from routes_auth import router as auth_router
from routes_projects import router as projects_router
from routes_tasks import router as tasks_router
from routes_documents import router as documents_router
from routes_boardroom import router as boardroom_router
from routes_settings import router as settings_router
from routes_dashboard import router as dashboard_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

app = FastAPI(title="EvaOne API", version="1.0.0")

# CORS — explicit origin so credentials work
frontend_url = os.environ.get("FRONTEND_URL", "http://localhost:3000")
cors_origins = os.environ.get("CORS_ORIGINS", "*").split(",")
if "*" in cors_origins:
    # When using credentialed cookies, allow_origins cannot be "*"; use frontend URL
    allowed = [frontend_url, "http://localhost:3000"]
else:
    allowed = cors_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_router = APIRouter(prefix="/api")


@api_router.get("/")
async def root():
    return {"name": "EvaOne API", "status": "ok"}


@api_router.get("/health")
async def health():
    return {"status": "healthy", "time": datetime.now(timezone.utc).isoformat()}


api_router.include_router(auth_router)
api_router.include_router(dashboard_router)
api_router.include_router(projects_router)
api_router.include_router(tasks_router)
api_router.include_router(documents_router)
api_router.include_router(boardroom_router)
api_router.include_router(settings_router)

app.include_router(api_router)


@app.on_event("startup")
async def on_startup():
    db = get_db()
    # Indexes
    await db.users.create_index("email", unique=True)
    await db.password_reset_tokens.create_index("token", unique=True)
    await db.login_attempts.create_index("identifier")
    await db.projects.create_index([("user_id", 1), ("updated_at", -1)])
    await db.tasks.create_index([("user_id", 1), ("status", 1)])
    await db.documents.create_index([("user_id", 1), ("folder", 1)])
    await db.conversations.create_index([("user_id", 1), ("created_at", -1)])
    await db.settings.create_index("user_id", unique=True)

    # Admin seed
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@evaone.ai").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    from models import new_id, now_iso
    if existing is None:
        admin_id = new_id()
        await db.users.insert_one({
            "_id": admin_id,
            "email": admin_email,
            "name": "Admin",
            "password_hash": hash_password(admin_password),
            "role": "admin",
            "created_at": now_iso(),
        })
        await db.settings.insert_one({
            "user_id": admin_id, "theme": "dark", "notifications": True,
            "ai_provider": "mock",
            "modules": {"boardroom": True, "research": True, "creative": True, "productivity": True},
            "updated_at": now_iso(),
        })
        logger.info(f"Seeded admin user: {admin_email}")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}},
        )
        logger.info(f"Updated admin password for: {admin_email}")


@app.on_event("shutdown")
async def on_shutdown():
    close_db()
