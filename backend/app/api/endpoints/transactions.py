"""
Transaction Monitoring API Endpoints.
"""

from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List
import hashlib

from backend.app.models.database import get_db, TransactionRecord, UserRecord
from backend.app.api.endpoints.auth import get_current_user

router = APIRouter()

# Simulated bank names (not actual customer banking information)
INDIAN_BANKS = (
    "HDFC Bank",
    "ICICI Bank",
    "Axis Bank",
    "State Bank of India",
    "City Union Bank",
    "Indian Bank",
    "Kotak Mahindra Bank",
    "Canara Bank",
    "IDFC FIRST Bank",
    "Federal Bank",
    "Bank of Baroda",
)

def get_simulated_bank_name(customer_id: Optional[str]) -> str:
    """Deterministically maps a customer ID to a simulated Indian bank name."""
    normalized_id = (customer_id or "").strip()
    if not normalized_id:
        return INDIAN_BANKS[0]
    digest = hashlib.sha256(normalized_id.encode("utf-8")).hexdigest()
    return INDIAN_BANKS[int(digest, 16) % len(INDIAN_BANKS)]

def _serialize_transaction(record: TransactionRecord) -> dict:
    """Serializes a TransactionRecord with its deterministic simulated bank_name."""
    return {
        "id": record.id,
        "customer_id": record.customer_id,
        "bank_name": get_simulated_bank_name(record.customer_id),
        "merchant_id": record.merchant_id,
        "amount": record.amount,
        "timestamp": record.timestamp,
        "device_id": record.device_id,
        "ip_address": record.ip_address,
        "location": record.location,
        "prediction": record.prediction,
        "risk_score": record.risk_score,
        "risk_level": record.risk_level,
        "gnn_probability": record.gnn_probability,
        "autoencoder_anomaly": record.autoencoder_anomaly,
        "behavioral_score": record.behavioral_score,
        "confidence": record.confidence,
        "recommended_action": record.recommended_action,
        "explanations": record.explanations,
        "processing_time_ms": record.processing_time_ms,
    }

@router.get("/transactions")
def get_transactions(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=500),
    search: Optional[str] = None,
    risk_level: Optional[str] = None,
    prediction: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: UserRecord = Depends(get_current_user)
):
    """Returns paginated, filterable, and searchable credit card transaction records."""
    query = db.query(TransactionRecord)
    
    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            (TransactionRecord.id.like(search_pattern)) |
            (TransactionRecord.customer_id.like(search_pattern)) |
            (TransactionRecord.merchant_id.like(search_pattern))
        )
        
    if risk_level:
        query = query.filter(TransactionRecord.risk_level == risk_level.upper())
        
    if prediction:
        query = query.filter(TransactionRecord.prediction == prediction.upper())
        
    total_count = query.count()
    records = query.order_by(TransactionRecord.timestamp.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total_count,
        "skip": skip,
        "limit": limit,
        "items": [_serialize_transaction(r) for r in records]
    }

@router.get("/transactions/{transaction_id}")
def get_transaction_by_id(transaction_id: str, db: Session = Depends(get_db), current_user: UserRecord = Depends(get_current_user)):

    """Fetches details for a single transaction."""
    record = db.query(TransactionRecord).filter(TransactionRecord.id == transaction_id).first()
    if not record:
        raise HTTPException(status_code=404, detail=f"Transaction '{transaction_id}' not found.")
    return _serialize_transaction(record)
