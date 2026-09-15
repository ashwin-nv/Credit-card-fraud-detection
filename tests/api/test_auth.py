"""
API Authentication & Authorization Security Tests using FastAPI TestClient.
"""

import pytest
import uuid
from fastapi.testclient import TestClient
import sys, os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from backend.app.main import app

client = TestClient(app)

TEST_USER_DATA = {
    "full_name": "Test Analyst",
    "email": "test.analyst@fraudguard.io",
    "username": "test_analyst_001",
    "password": "SecurePassword123!",
    "role": "SECURITY_ANALYST"
}

@pytest.fixture(scope="module")
def auth_headers():
    """Fixture to register/login a test user and return Authorization headers."""
    login_res = client.post("/api/v1/auth/login", json={
        "username_or_email": TEST_USER_DATA["username"],
        "password": TEST_USER_DATA["password"]
    })
    
    if login_res.status_code != 200:
        reg_res = client.post("/api/v1/auth/register", json=TEST_USER_DATA)
        token = reg_res.json()["access_token"]
    else:
        token = login_res.json()["access_token"]
        
    return {"Authorization": f"Bearer {token}"}

def test_register_user_success():
    uid = uuid.uuid4().hex[:6]
    payload = {
        "full_name": "Jane Analyst",
        "email": f"jane.analyst_{uid}@fraudguard.io",
        "username": f"jane_analyst_{uid}",
        "password": "Password123!",
        "role": "SECURITY_ANALYST"
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["user"]["username"] == f"jane_analyst_{uid}"
    assert data["user"]["email"] == f"jane.analyst_{uid}@fraudguard.io"
    assert "password_hash" not in data["user"]

def test_register_duplicate_username():
    uid = uuid.uuid4().hex[:6]
    payload1 = {
        "full_name": "Original User",
        "email": f"orig_{uid}@fraudguard.io",
        "username": f"dup_user_{uid}",
        "password": "Password123!"
    }
    client.post("/api/v1/auth/register", json=payload1)

    payload2 = {
        "full_name": "Duplicate User",
        "email": f"new_{uid}@fraudguard.io",
        "username": f"dup_user_{uid}",
        "password": "Password123!"
    }
    response = client.post("/api/v1/auth/register", json=payload2)
    assert response.status_code == 400
    assert "already taken" in response.json()["detail"].lower()

def test_register_duplicate_email():
    uid = uuid.uuid4().hex[:6]
    payload1 = {
        "full_name": "Original User 2",
        "email": f"dup_email_{uid}@fraudguard.io",
        "username": f"orig_user_{uid}",
        "password": "Password123!"
    }
    client.post("/api/v1/auth/register", json=payload1)

    payload2 = {
        "full_name": "Duplicate User 2",
        "email": f"dup_email_{uid}@fraudguard.io",
        "username": f"new_user_{uid}",
        "password": "Password123!"
    }
    response = client.post("/api/v1/auth/register", json=payload2)
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"].lower()

def test_register_short_password():
    payload = {
        "full_name": "Short Pwd User",
        "email": "short.pwd@fraudguard.io",
        "username": "short_pwd_usr",
        "password": "123"
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 400

def test_login_user_success():
    uid = uuid.uuid4().hex[:6]
    payload = {
        "full_name": "Login User",
        "email": f"login_{uid}@fraudguard.io",
        "username": f"login_user_{uid}",
        "password": "Password123!"
    }
    client.post("/api/v1/auth/register", json=payload)

    login_res = client.post("/api/v1/auth/login", json={
        "username_or_email": f"login_user_{uid}",
        "password": "Password123!"
    })
    assert login_res.status_code == 200
    data = login_res.json()
    assert "access_token" in data
    assert data["user"]["username"] == f"login_user_{uid}"

def test_login_user_incorrect_password():
    payload = {
        "username_or_email": "test_analyst_001",
        "password": "WrongPassword!"
    }
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 401

def test_login_nonexistent_user():
    payload = {
        "username_or_email": "nonexistent_analyst_999",
        "password": "SomePassword123!"
    }
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 401

def test_get_me_unauthenticated():
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401

def test_get_me_authenticated(auth_headers):
    response = client.get("/api/v1/auth/me", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "username" in data
    assert "email" in data
    assert "role" in data

def test_protected_endpoints_unauthenticated():
    assert client.get("/api/v1/dashboard/stats").status_code == 401
    assert client.get("/api/v1/transactions").status_code == 401
    assert client.get("/api/v1/alerts").status_code == 401
    assert client.get("/api/v1/models").status_code == 401
    assert client.get("/api/v1/audit-logs").status_code == 401

def test_protected_endpoints_authenticated(auth_headers):
    assert client.get("/api/v1/dashboard/stats", headers=auth_headers).status_code == 200
    assert client.get("/api/v1/transactions", headers=auth_headers).status_code == 200
    assert client.get("/api/v1/alerts", headers=auth_headers).status_code == 200
    assert client.get("/api/v1/models", headers=auth_headers).status_code == 200
    assert client.get("/api/v1/audit-logs", headers=auth_headers).status_code == 200

def test_logout(auth_headers):
    response = client.post("/api/v1/auth/logout", headers=auth_headers)
    assert response.status_code == 200
    assert response.json()["status"] == "SUCCESS"
