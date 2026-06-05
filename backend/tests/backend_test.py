"""
EvaOne backend regression test suite.
Covers: health, auth (register/login/me/logout), projects, tasks, documents,
boardroom (mocked AI), settings, dashboard, and protected-route enforcement.
"""
import os
import time
import uuid
import requests
import pytest

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://evaone-mvp-1.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
ADMIN_EMAIL = "admin@evaone.ai"
ADMIN_PASSWORD = "admin123"


# ---------- Fixtures ----------
@pytest.fixture(scope="session")
def admin_session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, f"Admin login failed: {r.status_code} {r.text}"
    assert "access_token" in s.cookies, "access_token cookie missing"
    assert "refresh_token" in s.cookies, "refresh_token cookie missing"
    return s


@pytest.fixture(scope="session")
def new_user_session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    email = f"test+{int(time.time())}{uuid.uuid4().hex[:4]}@evaone.ai"
    r = s.post(f"{API}/auth/register", json={"email": email, "password": "secret123", "name": "Test User"})
    assert r.status_code == 200, f"Register failed: {r.status_code} {r.text}"
    data = r.json()
    assert data["email"] == email
    s.email = email  # type: ignore[attr-defined]
    return s


# ---------- Health ----------
class TestHealth:
    def test_root(self):
        r = requests.get(f"{API}/")
        assert r.status_code == 200
        assert r.json().get("status") == "ok"

    def test_health(self):
        r = requests.get(f"{API}/health")
        assert r.status_code == 200
        assert r.json().get("status") == "healthy"


# ---------- Auth ----------
class TestAuth:
    def test_register_returns_user_and_cookies(self, new_user_session):
        r = new_user_session.get(f"{API}/auth/me")
        assert r.status_code == 200
        data = r.json()
        assert data["email"] == new_user_session.email
        assert data["role"] == "user"

    def test_login_admin(self, admin_session):
        r = admin_session.get(f"{API}/auth/me")
        assert r.status_code == 200
        assert r.json()["email"] == ADMIN_EMAIL

    def test_login_invalid(self):
        r = requests.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrongpass"})
        assert r.status_code == 401

    def test_register_duplicate_email(self, admin_session):
        r = requests.post(f"{API}/auth/register",
                          json={"email": ADMIN_EMAIL, "password": "secret123", "name": "Dup"})
        assert r.status_code == 400

    def test_protected_route_without_auth(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_forgot_password_no_enum(self):
        r = requests.post(f"{API}/auth/forgot-password", json={"email": "nobody@evaone.ai"})
        assert r.status_code == 200
        assert r.json().get("success") is True

    def test_logout(self, new_user_session):
        # Use a fresh session for logout
        s = requests.Session()
        s.headers.update({"Content-Type": "application/json"})
        email = f"test+{int(time.time())}{uuid.uuid4().hex[:4]}@evaone.ai"
        s.post(f"{API}/auth/register", json={"email": email, "password": "secret123", "name": "Logout User"})
        r = s.post(f"{API}/auth/logout")
        assert r.status_code == 200
        r2 = s.get(f"{API}/auth/me")
        assert r2.status_code == 401


# ---------- Projects ----------
class TestProjects:
    def test_create_list_archive_search(self, admin_session):
        s = admin_session
        # CREATE
        r = s.post(f"{API}/projects", json={"name": "TEST_proj_alpha", "description": "alpha", "color": "#FF0000"})
        assert r.status_code == 200, r.text
        p = r.json()
        assert p["name"] == "TEST_proj_alpha"
        assert p["archived"] is False
        pid = p["id"]

        # LIST active
        r = s.get(f"{API}/projects")
        assert r.status_code == 200
        assert any(x["id"] == pid for x in r.json())

        # SEARCH by name
        r = s.get(f"{API}/projects", params={"q": "alpha"})
        assert r.status_code == 200
        assert any(x["id"] == pid for x in r.json())

        # ARCHIVE
        r = s.patch(f"{API}/projects/{pid}", json={"archived": True})
        assert r.status_code == 200
        assert r.json()["archived"] is True

        # LIST archived
        r = s.get(f"{API}/projects", params={"archived": True})
        assert r.status_code == 200
        assert any(x["id"] == pid for x in r.json())

        # RESTORE
        r = s.patch(f"{API}/projects/{pid}", json={"archived": False})
        assert r.status_code == 200
        assert r.json()["archived"] is False

        # DELETE
        r = s.delete(f"{API}/projects/{pid}")
        assert r.status_code == 200
        r = s.get(f"{API}/projects/{pid}")
        assert r.status_code == 404


# ---------- Tasks ----------
class TestTasks:
    def test_task_crud_and_filters(self, admin_session):
        s = admin_session
        # Create a project to associate task with
        pr = s.post(f"{API}/projects", json={"name": "TEST_proj_tasks"}).json()
        pid = pr["id"]

        r = s.post(f"{API}/tasks", json={
            "title": "TEST_task_one", "priority": "high", "status": "todo", "project_id": pid
        })
        assert r.status_code == 200, r.text
        t = r.json()
        tid = t["id"]
        assert t["priority"] == "high"
        assert t["status"] == "todo"

        # Filter by priority
        r = s.get(f"{API}/tasks", params={"priority": "high"})
        assert r.status_code == 200
        assert any(x["id"] == tid for x in r.json())

        # Filter by status
        r = s.get(f"{API}/tasks", params={"status": "todo"})
        assert any(x["id"] == tid for x in r.json())

        # Cycle status todo -> in_progress
        r = s.patch(f"{API}/tasks/{tid}", json={"status": "in_progress"})
        assert r.status_code == 200
        assert r.json()["status"] == "in_progress"

        # Cycle in_progress -> done
        r = s.patch(f"{API}/tasks/{tid}", json={"status": "done"})
        assert r.status_code == 200
        assert r.json()["status"] == "done"

        # Filter by status=done
        r = s.get(f"{API}/tasks", params={"status": "done"})
        assert any(x["id"] == tid for x in r.json())

        # DELETE task + project cleanup
        assert s.delete(f"{API}/tasks/{tid}").status_code == 200
        s.delete(f"{API}/projects/{pid}")


# ---------- Documents ----------
class TestDocuments:
    def test_document_crud_folders_search(self, admin_session):
        s = admin_session
        r = s.post(f"{API}/documents", json={"title": "TEST_doc_one", "folder": "TEST_Notes", "content": "hello world"})
        assert r.status_code == 200, r.text
        d = r.json()
        did = d["id"]
        assert d["folder"] == "TEST_Notes"

        # Folders list
        r = s.get(f"{API}/documents/folders")
        assert r.status_code == 200
        assert "TEST_Notes" in r.json()

        # Auto-save (content update)
        r = s.patch(f"{API}/documents/{did}", json={"content": "updated content keyword_xyz"})
        assert r.status_code == 200
        assert r.json()["content"] == "updated content keyword_xyz"

        # Search by content
        r = s.get(f"{API}/documents", params={"q": "keyword_xyz"})
        assert r.status_code == 200
        assert any(x["id"] == did for x in r.json())

        # Cleanup
        assert s.delete(f"{API}/documents/{did}").status_code == 200


# ---------- Boardroom (mocked AI) ----------
class TestBoardroom:
    def test_single_role(self, admin_session):
        r = admin_session.post(f"{API}/boardroom/ask",
                               json={"role": "CEO", "question": "Should we expand to APAC?"})
        assert r.status_code == 200, r.text
        d = r.json()
        assert len(d["messages"]) == 1
        assert d["messages"][0]["role"] == "CEO"
        assert d["messages"][0]["title"] == "Chief Executive Officer"
        assert isinstance(d["messages"][0]["response"], str) and len(d["messages"][0]["response"]) > 20

    def test_all_roles(self, admin_session):
        r = admin_session.post(f"{API}/boardroom/ask",
                               json={"role": "ALL", "question": "Should we hire a VP Sales?"})
        assert r.status_code == 200
        roles = [m["role"] for m in r.json()["messages"]]
        assert roles == ["CEO", "COO", "CFO", "CTO", "CMO"]

    def test_invalid_role(self, admin_session):
        r = admin_session.post(f"{API}/boardroom/ask",
                               json={"role": "INTERN", "question": "Anything?"})
        assert r.status_code == 400

    def test_list_conversations(self, admin_session):
        r = admin_session.get(f"{API}/boardroom")
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ---------- Settings ----------
class TestSettings:
    def test_get_and_update(self, admin_session):
        s = admin_session
        r = s.get(f"{API}/settings")
        assert r.status_code == 200
        original = r.json()
        assert original["theme"] in ("dark", "light")

        # Toggle theme
        new_theme = "light" if original["theme"] == "dark" else "dark"
        r = s.patch(f"{API}/settings", json={"theme": new_theme, "notifications": False,
                                             "ai_provider": "mock",
                                             "modules": {"boardroom": True, "research": False,
                                                         "creative": True, "productivity": True}})
        assert r.status_code == 200
        updated = r.json()
        assert updated["theme"] == new_theme
        assert updated["notifications"] is False
        assert updated["modules"]["research"] is False

        # Persistence check
        r2 = s.get(f"{API}/settings")
        assert r2.json()["theme"] == new_theme

        # Restore original theme
        s.patch(f"{API}/settings", json={"theme": original["theme"], "notifications": True})


# ---------- Dashboard ----------
class TestDashboard:
    def test_stats(self, admin_session):
        r = admin_session.get(f"{API}/dashboard/stats")
        assert r.status_code == 200
        data = r.json()
        assert "stats" in data
        s = data["stats"]
        for k in ["projects_active", "tasks_open", "documents", "ai_conversations"]:
            assert k in s
            assert isinstance(s[k], int)
        assert "recent_tasks" in data
        assert "recent_projects" in data
        assert "recent_documents" in data


# ---------- Protected routes ----------
class TestProtectedRoutes:
    @pytest.mark.parametrize("path", [
        "/projects", "/tasks", "/documents", "/boardroom",
        "/settings", "/dashboard/stats",
    ])
    def test_requires_auth(self, path):
        r = requests.get(f"{API}{path}")
        assert r.status_code == 401, f"{path} should require auth, got {r.status_code}"
