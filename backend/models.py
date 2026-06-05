from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime, timezone
import uuid


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id() -> str:
    return str(uuid.uuid4())


# ---------- Auth ----------
class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    name: str = Field(min_length=1, max_length=80)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class ForgotPasswordIn(BaseModel):
    email: EmailStr


class ResetPasswordIn(BaseModel):
    token: str
    new_password: str = Field(min_length=6, max_length=128)


class UserOut(BaseModel):
    id: str
    email: EmailStr
    name: str
    role: str = "user"
    created_at: str


# ---------- Projects ----------
class ProjectIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    description: Optional[str] = ""
    color: Optional[str] = "#FFFFFF"


class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    color: Optional[str] = None
    archived: Optional[bool] = None


class ProjectOut(BaseModel):
    id: str
    name: str
    description: str
    color: str
    archived: bool
    user_id: str
    created_at: str
    updated_at: str


# ---------- Tasks ----------
class TaskIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: Optional[str] = ""
    priority: str = "medium"  # low | medium | high | urgent
    status: str = "todo"  # todo | in_progress | done
    project_id: Optional[str] = None
    due_date: Optional[str] = None


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    project_id: Optional[str] = None
    due_date: Optional[str] = None


class TaskOut(BaseModel):
    id: str
    title: str
    description: str
    priority: str
    status: str
    project_id: Optional[str]
    due_date: Optional[str]
    user_id: str
    created_at: str
    updated_at: str


# ---------- Documents ----------
class DocumentIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    content: Optional[str] = ""
    folder: Optional[str] = "Inbox"


class DocumentUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    folder: Optional[str] = None


class DocumentOut(BaseModel):
    id: str
    title: str
    content: str
    folder: str
    user_id: str
    created_at: str
    updated_at: str


# ---------- Boardroom AI ----------
class BoardroomIn(BaseModel):
    role: str  # CEO, COO, CFO, CTO, CMO, ALL
    question: str = Field(min_length=1, max_length=4000)
    project_id: Optional[str] = None


class BoardroomMessage(BaseModel):
    role: str
    title: str
    response: str


class BoardroomOut(BaseModel):
    id: str
    question: str
    project_id: Optional[str]
    messages: List[BoardroomMessage]
    created_at: str


# ---------- Settings ----------
class SettingsUpdate(BaseModel):
    theme: Optional[str] = None  # dark | light
    notifications: Optional[bool] = None
    ai_provider: Optional[str] = None  # mock | openai | anthropic | gemini
    modules: Optional[dict] = None  # {boardroom: true, research: true, creative: true, productivity: true}


class SettingsOut(BaseModel):
    user_id: str
    theme: str = "dark"
    notifications: bool = True
    ai_provider: str = "mock"
    modules: dict = Field(default_factory=lambda: {
        "boardroom": True, "research": True, "creative": True, "productivity": True
    })
    updated_at: str
