"""
Transaction Monitoring API Endpoints.
"""

from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List

from backend.app.models.database import get_db, TransactionRecord, UserRecord
from backend.app.api.endpoints.auth import get_current_user

router = APIRouter()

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
        "items": records
    }

@router.get("/transactions/{transaction_id}")
def get_transaction_by_id(transaction_id: str, db: Session = Depends(get_db), current_user: UserRecord = Depends(get_current_user)):

    """Fetches details for a single transaction."""
    record = db.query(TransactionRecord).filter(TransactionRecord.id == transaction_id).first()
    if not record:
        raise HTTPException(status_code=404, detail=f"Transaction '{transaction_id}' not found.")
    return record
