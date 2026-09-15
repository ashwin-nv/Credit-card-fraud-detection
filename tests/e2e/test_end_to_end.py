"""
End-to-End System Verification Test.
Executes complete application workflow: API prediction -> Database persistence -> Alert triage -> Graph visualizer -> Dashboard metrics.
"""

import pytest
from fastapi.testclient import TestClient
import sys, os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from backend.app.main import app

client = TestClient(app)

@pytest.fixture(scope="module")
def auth_headers():
    """Register/login fixture for E2E test suite authorization."""
    user_payload = {
        "full_name": "E2E Tester",
        "email": "e2e.tester@fraudguard.io",
        "username": "e2e_tester_001",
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

def test_complete_end_to_end_workflow(auth_headers):
    # Step 1: Submit high-risk suspicious transaction
    txn_payload = {
        "transaction_id": "E2E_TXN_999",
        "customer_id": "CUST_E2E_01",
        "merchant_id": "MERCH_HIGH_RISK",
        "amount": 4500.0,
        "device_id": "DEV_UNKNOWN",
        "ip_address": "192.168.9.99",
        "location": "Tokyo",
        "V1": 2.5,
        "V2": 3.1
    }
    
    response = client.post("/api/v1/predict", json=txn_payload, headers=auth_headers)
    assert response.status_code == 200
    pred_data = response.json()
    
    assert pred_data["transaction_id"] == "E2E_TXN_999"
    assert "prediction" in pred_data
    assert "risk_score" in pred_data
    assert "explanations" in pred_data
    assert len(pred_data["explanations"]) > 0
    
    txn_id = pred_data["transaction_id"]
    
    # Step 2: Retrieve transaction by ID
    txn_get_res = client.get(f"/api/v1/transactions/{txn_id}", headers=auth_headers)
    assert txn_get_res.status_code == 200
    assert txn_get_res.json()["amount"] == 4500.0
    
    # Step 3: Fetch triggered fraud alerts
    alert_res = client.get("/api/v1/alerts", headers=auth_headers)
    assert alert_res.status_code == 200
    alerts = alert_res.json()["items"]
    
    target_alert = next((a for a in alerts if a["transaction_id"] == txn_id), None)
    if target_alert:
        # Step 4: Perform security analyst triage action
        action_res = client.post(
            f"/api/v1/alerts/{target_alert['id']}/action",
            json={"action": "REVIEWED", "notes": "E2E test verified suspicious Tokyo transaction."},
            headers=auth_headers
        )
        assert action_res.status_code == 200
        assert action_res.json()["status"] == "REVIEWED"
        
    # Step 5: Fetch graph topology visualization data
    graph_res = client.get(f"/api/v1/graph/{txn_id}", headers=auth_headers)
    assert graph_res.status_code == 200
    graph_data = graph_res.json()
    assert "nodes" in graph_data
    assert "edges" in graph_data
    
    # Step 6: Verify Executive Dashboard Stats
    stats_res = client.get("/api/v1/dashboard/stats", headers=auth_headers)
    assert stats_res.status_code == 200
    assert stats_res.json()["total_transactions"] > 0
    
    # Step 7: Verify Academic Baseline Metrics
    metrics_res = client.get("/api/v1/model-metrics", headers=auth_headers)
    assert metrics_res.status_code == 200
    assert "metrics" in metrics_res.json()
    
    print("\n[SUCCESS] Complete End-to-End System Workflow Verified!")
