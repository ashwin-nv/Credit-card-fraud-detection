"""
XAI Fraud Explanation API Endpoint.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.models.database import get_db, TransactionRecord, UserRecord
from backend.app.api.endpoints.auth import get_current_user

router = APIRouter()

@router.get("/explanations/{transaction_id}")
def get_transaction_explanation(transaction_id: str, db: Session = Depends(get_db), current_user: UserRecord = Depends(get_current_user)):

    """Fetches model-grounded plain English risk factors explaining why a transaction was flagged."""
    txn = db.query(TransactionRecord).filter(TransactionRecord.id == transaction_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail=f"Transaction '{transaction_id}' not found.")
        
    return {
        "transaction_id": transaction_id,
        "prediction": txn.prediction,
        "risk_score": txn.risk_score,
        "risk_level": txn.risk_level,
        "gnn_probability": txn.gnn_probability,
        "autoencoder_anomaly": txn.autoencoder_anomaly,
        "behavioral_score": txn.behavioral_score,
        "confidence": txn.confidence,
        "recommended_action": txn.recommended_action,
        "explanations": txn.explanations or []
    }
