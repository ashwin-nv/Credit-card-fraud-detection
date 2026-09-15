"""
API Endpoint Verification Tests using FastAPI TestClient.
"""

import pytest
from fastapi.testclient import TestClient
import sys, os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from backend.app.main import app

client = TestClient(app)

@pytest.fixture(scope="module")
def auth_headers():
    """Register/login fixture for test suite authorization."""
    user_payload = {
        "full_name": "API Tester",
        "email": "api.tester@fraudguard.io",
        "username": "api_tester_001",
        "password": "SecurePassword123!"
    }
    res = client.post("/api/v1/auth/login", json={
        "username_or_email": user_payload["username"],
        "password": user_payload["password"]
    })
    if res.status_code == 200:
        token = res.json()["access_token"]
    else:
        reg_res = client.post("/api/v1/auth/register", json=user_payload)
        token = reg_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "HEALTHY"

def test_predict_endpoint(auth_headers):
    payload = {
        "transaction_id": "TEST_TXN_001",
        "customer_id": "CUST_TEST",
        "merchant_id": "MERCH_TEST",
        "amount": 250.0,
        "device_id": "DEV_TEST",
        "location": "New York"
    }
    response = client.post("/api/v1/predict", json=payload, headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "prediction" in data
    assert "risk_score" in data
    assert "risk_level" in data
    assert "explanations" in data

def test_transactions_endpoint(auth_headers):
    response = client.get("/api/v1/transactions", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data

def test_alerts_endpoint(auth_headers):
    response = client.get("/api/v1/alerts", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "items" in data

def test_dashboard_stats_endpoint(auth_headers):
    response = client.get("/api/v1/dashboard/stats", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "total_transactions" in data
    assert "fraud_rate" in data

def test_models_endpoint(auth_headers):
    response = client.get("/api/v1/models", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "active_model" in data
