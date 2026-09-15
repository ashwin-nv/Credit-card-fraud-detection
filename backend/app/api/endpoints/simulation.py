"""
Real-Time Transaction Stream Simulation Controls.
"""

from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy.orm import Session
import asyncio

from backend.app.models.database import SessionLocal, TransactionRecord, FraudAlertRecord, UserRecord
from backend.app.services.stream_simulator import stream_simulator
from backend.app.services.inference_service import inference_service
from backend.app.api.endpoints.auth import get_current_user
from datetime import datetime

router = APIRouter()

async def process_simulated_transaction(txn_data: dict):
    """Callback function for stream simulator to score and record streaming transactions."""
    result = inference_service.predict_single(txn_data)
    
    db = SessionLocal()
    try:
        t_obj = TransactionRecord(
            id=result["transaction_id"],
            customer_id=txn_data.get("customer_id", "CUST_001"),
            merchant_id=txn_data.get("merchant_id", "MERCH_001"),
            amount=txn_data.get("amount", 50.0),
            timestamp=datetime.utcnow(),
            device_id=txn_data.get("device_id", "DEV_001"),
            ip_address=txn_data.get("ip_address", "192.168.1.1"),
            location=txn_data.get("location", "New York"),
            prediction=result["prediction"],
            risk_score=result["risk_score"],
            risk_level=result["risk_level"],
            gnn_probability=result["gnn_probability"],
            autoencoder_anomaly=result["autoencoder_anomaly"],
            behavioral_score=result["behavioral_score"],
            confidence=result["confidence"],
            recommended_action=result["recommended_action"],
            explanations=result["explanations"],
            processing_time_ms=result["processing_time_ms"]
        )
        db.merge(t_obj)
        
        if result["risk_level"] in ["MEDIUM", "HIGH"]:
            alert_id = f"ALT_{result['transaction_id']}"
            alert_obj = FraudAlertRecord(
                id=alert_id,
                transaction_id=result["transaction_id"],
                customer_id=txn_data.get("customer_id", "CUST_001"),
                merchant_id=txn_data.get("merchant_id", "MERCH_001"),
                amount=txn_data.get("amount", 50.0),
                risk_score=result["risk_score"],
                risk_level=result["risk_level"],
                status="PENDING",
                reasons=result["explanations"],
                recommended_action=result["recommended_action"]
            )
            db.merge(alert_obj)
            
        db.commit()
    finally:
        db.close()

@router.post("/simulation/start")
def start_simulation(background_tasks: BackgroundTasks, current_user: UserRecord = Depends(get_current_user)):
    """Starts continuous background transaction stream simulator."""
    if stream_simulator.is_running:
        return {"status": "ALREADY_RUNNING", "message": "Simulation stream is already active."}
        
    background_tasks.add_task(stream_simulator.start_stream, process_simulated_transaction, 2.0)
    return {"status": "STARTED", "message": "Real-time fraud transaction simulation stream started."}

@router.post("/simulation/stop")
def stop_simulation(current_user: UserRecord = Depends(get_current_user)):
    """Stops background transaction stream simulator."""
    stream_simulator.stop_stream()
    return {"status": "STOPPED", "message": "Transaction simulation stream stopped."}

@router.get("/simulation/status")
def get_simulation_status(current_user: UserRecord = Depends(get_current_user)):
    """Returns status of streaming generator."""
    return {"is_running": stream_simulator.is_running}

