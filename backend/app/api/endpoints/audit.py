"""
Security Audit Trail API Endpoint.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from backend.app.models.database import get_db, AuditLogRecord, UserRecord
from backend.app.api.endpoints.auth import get_current_user

router = APIRouter()

@router.get("/audit-logs")
def get_audit_logs(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    current_user: UserRecord = Depends(get_current_user)
):

    """Returns paginated list of security analyst audit log entries."""
    query = db.query(AuditLogRecord)
    total_count = query.count()
    logs = query.order_by(AuditLogRecord.timestamp.desc()).offset(skip).limit(limit).all()
    
    return {
        "total": total_count,
        "skip": skip,
        "limit": limit,
        "items": logs
    }
