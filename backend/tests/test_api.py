"""Comprehensive Pytest suite for the Portfolio FastAPI backend."""

from datetime import datetime, timedelta, timezone
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.core.security import hash_password, login_rate_limiter
from backend.database.base import Base
from backend.database.connection import get_db
from backend.main import create_app
from backend.models.admin import AdminSession, AdminUser

TEST_DB_URL = "sqlite:///./test_portfolio.db"
engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    login_rate_limiter._attempts.clear()

    db = TestingSessionLocal()
    admin = AdminUser(
        username="testadmin",
        email="admin@example.com",
        password_hash=hash_password("StrongPass123!"),
        role="admin",
        is_active=True,
    )
    db.add(admin)
    db.commit()
    db.close()

    yield

    Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def client():
    app = create_app()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c


def _login(client: TestClient, username: str = "testadmin", password: str = "StrongPass123!"):
    return client.post("/api/admin/auth/login", json={"username": username, "password": password})


def test_health_endpoint(client: TestClient):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] in ("ok", "degraded")


def test_public_endpoints(client: TestClient):
    for path in (
        "/api/public/profile",
        "/api/public/education",
        "/api/public/skills",
        "/api/public/projects",
        "/api/public/achievements",
        "/api/public/services",
        "/api/public/counters",
    ):
        res = client.get(path)
        assert res.status_code == 200


def test_admin_login_and_me(client: TestClient):
    res = _login(client)
    assert res.status_code == 200
    data = res.json()
    assert "csrf_token" in data
    assert data["user"]["username"] == "testadmin"

    me = client.get("/api/admin/auth/me")
    assert me.status_code == 200
    assert me.json()["user"]["username"] == "testadmin"
    assert "csrf_token" in me.json()


def test_invalid_login_rejected(client: TestClient):
    res = _login(client, password="WrongPassword")
    assert res.status_code == 401


def test_unauthorized_admin_access_rejected(client: TestClient):
    res = client.post("/api/admin/skills", json={"name": "Rust"})
    assert res.status_code == 401


def test_csrf_required_for_admin_mutations(client: TestClient):
    _login(client)
    res = client.post("/api/admin/skills", json={"name": "Rust"})
    assert res.status_code == 403


def test_admin_crud_lifecycle(client: TestClient):
    csrf = _login(client).json()["csrf_token"]
    headers = {"X-CSRF-Token": csrf}

    # Create skill
    create_res = client.post("/api/admin/skills", json={"name": "FastAPI", "category": "backend"}, headers=headers)
    assert create_res.status_code == 201
    skill_id = create_res.json()["id"]

    # Update skill
    upd_res = client.put(f"/api/admin/skills/{skill_id}", json={"name": "FastAPI 2", "category": "backend"}, headers=headers)
    assert upd_res.status_code == 200
    assert upd_res.json()["name"] == "FastAPI 2"

    # Public list reflects update
    pub_res = client.get("/api/public/skills")
    assert len(pub_res.json()) == 1

    # Delete skill
    del_res = client.delete(f"/api/admin/skills/{skill_id}", headers=headers)
    assert del_res.status_code == 204


def test_contact_submission_and_admin_management(client: TestClient):
    # Invalid email rejected
    bad = client.post("/api/public/contact", json={"name": "A", "email": "not-an-email", "subject": "Hi", "message": "Test"})
    assert bad.status_code == 422

    # Valid submission
    ok = client.post("/api/public/contact", json={"name": "Alice", "email": "alice@example.com", "subject": "Hello", "message": "Great portfolio!"})
    assert ok.status_code == 201
    msg_id = ok.json()["id"]

    csrf = _login(client).json()["csrf_token"]
    headers = {"X-CSRF-Token": csrf}

    msgs = client.get("/api/admin/messages").json()
    assert len(msgs) == 1
    assert msgs[0]["is_read"] is False

    read_res = client.patch(f"/api/admin/messages/{msg_id}/read", headers=headers)
    assert read_res.status_code == 200
    assert read_res.json()["is_read"] is True


def test_session_expiration_and_logout(client: TestClient):
    csrf = _login(client).json()["csrf_token"]
    headers = {"X-CSRF-Token": csrf}

    # Expire session manually in DB
    db = TestingSessionLocal()
    sess = db.query(AdminSession).first()
    sess.expires_at = datetime.now(timezone.utc) - timedelta(minutes=1)
    db.commit()
    db.close()

    expired = client.get("/api/admin/auth/me")
    assert expired.status_code == 401

    # Fresh login & logout
    csrf2 = _login(client).json()["csrf_token"]
    out = client.post("/api/admin/auth/logout", headers={"X-CSRF-Token": csrf2})
    assert out.status_code == 200
    assert client.get("/api/admin/auth/me").status_code == 401


def test_cors_allows_github_pages_origin(client: TestClient):
    res = client.options(
        "/api/public/profile",
        headers={
            "Origin": "https://sowr0v.github.io",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-origin") == "https://sowr0v.github.io"
