"""
Pydantic Validation Schemas for FastAPI API Endpoints.
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class TransactionInput(BaseModel):
    transaction_id: str = Field(..., example="TXN_100001")
    customer_id: str = Field(..., example="CUST_0042")
    merchant_id: str = Field(..., example="MERCH_0012")
    amount: float = Field(..., gt=0.0, example=150.50)
    timestamp: Optional[str] = Field(default=None, example="2026-09-15T10:30:00")
    device_id: Optional[str] = Field(default="DEV_001", example="DEV_001")
    ip_address: Optional[str] = Field(default="192.168.1.1", example="192.168.1.1")
    location: Optional[str] = Field(default="New York", example="New York")
    
    # Optional V1..V10 PCA features
    V1: Optional[float] = 0.0
    V2: Optional[float] = 0.0
    V3: Optional[float] = 0.0
    V4: Optional[float] = 0.0
    V5: Optional[float] = 0.0
    V6: Optional[float] = 0.0
    V7: Optional[float] = 0.0
    V8: Optional[float] = 0.0
    V9: Optional[float] = 0.0
    V10: Optional[float] = 0.0

class BatchTransactionInput(BaseModel):
    transactions: List[TransactionInput]

class ExplanationFactor(BaseModel):
    factor: str
    severity: str
    category: str

class PredictionResponse(BaseModel):
    transaction_id: str
    prediction: str
    risk_score: float
    risk_level: str
    gnn_probability: float
    autoencoder_anomaly: float
    behavioral_score: float
    confidence: float
    recommended_action: str
    explanations: List[ExplanationFactor]
    processing_time_ms: float

class AlertResponse(BaseModel):
    id: str
    transaction_id: str
    customer_id: str
    merchant_id: str
    amount: float
    risk_score: float
    risk_level: str
    detected_at: datetime
    status: str
    reasons: List[Any]
    recommended_action: str

class AlertActionRequest(BaseModel):
    action: str = Field(..., example="REVIEWED") # REVIEWED, BLOCKED, DISMISSED, INVESTIGATING
    notes: Optional[str] = None

class DashboardStatsResponse(BaseModel):
    total_transactions: int
    fraud_detected: int
    fraud_rate: float
    amount_at_risk: float
    blocked_transactions: int
    pending_reviews: int
    false_positive_rate: float
    avg_latency_ms: float
    transactions_per_sec: float

# Authentication Schemas
class UserRegister(BaseModel):
    full_name: str
    email: str
    username: str
    password: str
    role: Optional[str] = "SECURITY_ANALYST"

class UserLogin(BaseModel):
    username_or_email: str
    password: str

class UserOut(BaseModel):
    id: str
    full_name: str
    username: str
    email: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

class TokenData(BaseModel):
    user_id: Optional[str] = None
    username: Optional[str] = None
    role: Optional[str] = None

