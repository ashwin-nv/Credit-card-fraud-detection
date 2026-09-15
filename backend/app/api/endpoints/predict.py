"""
Prediction API Endpoints for Single and Batch Transactions.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
import uuid

from backend.app.models.database import get_db, TransactionRecord, FraudAlertRecord, UserRecord
from backend.app.schemas.pydantic_schemas import TransactionInput, BatchTransactionInput, PredictionResponse
from backend.app.services.inference_service import inference_service
from backend.app.api.endpoints.auth import get_current_user

router = APIRouter()

@router.post("/predict", response_model=PredictionResponse)
def predict_transaction(txn: TransactionInput, db: Session = Depends(get_db), current_user: UserRecord = Depends(get_current_user)):
    """Accepts a credit card transaction, evaluates fraud risk, stores result, and returns decision."""
    txn_dict = txn.model_dump()
    result = inference_service.predict_single(txn_dict)
    
    # Save Transaction Record to Database
    t_obj = TransactionRecord(
        id=result["transaction_id"],
        customer_id=txn.customer_id,
        merchant_id=txn.merchant_id,
        amount=txn.amount,
        timestamp=datetime.utcnow(),
        device_id=txn.device_id,
        ip_address=txn.ip_address,
        location=txn.location,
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
    
    # Create Fraud Alert if Risk Level is MEDIUM or HIGH
    if result["risk_level"] in ["MEDIUM", "HIGH"]:
        alert_id = f"ALT_{result['transaction_id']}"
        alert_obj = FraudAlertRecord(
            id=alert_id,
            transaction_id=result["transaction_id"],
            customer_id=txn.customer_id,
            merchant_id=txn.merchant_id,
            amount=txn.amount,
            risk_score=result["risk_score"],
            risk_level=result["risk_level"],
            status="PENDING",
            reasons=result["explanations"],
            recommended_action=result["recommended_action"]
        )
        db.merge(alert_obj)
        
    db.commit()
    return result

@router.post("/batch-predict")
def predict_batch_transactions(batch: BatchTransactionInput, db: Session = Depends(get_db), current_user: UserRecord = Depends(get_current_user)):
    """Batch processes multiple credit card transactions."""
    results = []
    for txn in batch.transactions:
        res = predict_transaction(txn, db, current_user)
        results.append(res)
    return {"total_processed": len(results), "predictions": results}

