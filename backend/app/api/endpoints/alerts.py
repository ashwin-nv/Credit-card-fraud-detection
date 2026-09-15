"""
Fraud Alert Center API Endpoints.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime

from backend.app.models.database import get_db, FraudAlertRecord, AuditLogRecord, UserRecord
from backend.app.schemas.pydantic_schemas import AlertActionRequest
from backend.app.api.endpoints.auth import get_current_user

router = APIRouter()

@router.get("/alerts")
def get_alerts(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    status: Optional[str] = None,
    risk_level: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: UserRecord = Depends(get_current_user)
):
    """Returns list of active fraud alerts."""
    query = db.query(FraudAlertRecord)
    
    if status:
        query = query.filter(FraudAlertRecord.status == status.upper())
    if risk_level:
        query = query.filter(FraudAlertRecord.risk_level == risk_level.upper())
        
    total_count = query.count()
    alerts = query.order_by(FraudAlertRecord.detected_at.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total_count,
        "skip": skip,
        "limit": limit,
        "items": alerts
    }

@router.get("/alerts/{alert_id}")
def get_alert_by_id(alert_id: str, db: Session = Depends(get_db), current_user: UserRecord = Depends(get_current_user)):
    """Fetches single alert by ID."""
    alert = db.query(FraudAlertRecord).filter(FraudAlertRecord.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail=f"Alert '{alert_id}' not found.")
    return alert

@router.post("/alerts/{alert_id}/action")
def update_alert_status(alert_id: str, payload: AlertActionRequest, db: Session = Depends(get_db), current_user: UserRecord = Depends(get_current_user)):
    """Updates alert status (INVESTIGATING, REVIEWED, BLOCKED, DISMISSED) and records audit log."""
    alert = db.query(FraudAlertRecord).filter(FraudAlertRecord.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail=f"Alert '{alert_id}' not found.")
        
    prev_status = alert.status
    alert.status = payload.action.upper()
    
    # Record Audit Log Entry
    audit = AuditLogRecord(
        timestamp=datetime.utcnow(),
        actor=current_user.username.upper(),
        action=f"ALERT_{payload.action.upper()}",

        target_id=alert_id,
        previous_status=prev_status,
        new_status=payload.action.upper(),
        details=payload.notes or f"Alert action updated to {payload.action.upper()}"
    )
    db.add(audit)
    db.commit()
    db.refresh(alert)
    
    return alert
