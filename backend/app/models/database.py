"""
SQLAlchemy ORM Database Schema for Transactions, Fraud Alerts, Audit Logs, and Model Versions.
"""

from datetime import datetime
from sqlalchemy import create_engine, Column, String, Float, Integer, DateTime, Text, JSON, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

from backend.app.core.config import settings

engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class TransactionRecord(Base):
    __tablename__ = "transactions"

    id = Column(String, primary_key=True, index=True)
    customer_id = Column(String, index=True)
    merchant_id = Column(String, index=True)
    amount = Column(Float)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    device_id = Column(String, nullable=True)
    ip_address = Column(String, nullable=True)
    location = Column(String, nullable=True)
    
    # ML Scoring outputs
    prediction = Column(String, index=True) # LEGITIMATE, SUSPICIOUS, FRAUD
    risk_score = Column(Float, index=True)
    risk_level = Column(String, index=True) # LOW, MEDIUM, HIGH
    gnn_probability = Column(Float)
    autoencoder_anomaly = Column(Float)
    behavioral_score = Column(Float)
    confidence = Column(Float)
    recommended_action = Column(String) # ALLOW, REVIEW, BLOCK
    
    explanations = Column(JSON, nullable=True)
    processing_time_ms = Column(Float, default=0.0)

class FraudAlertRecord(Base):
    __tablename__ = "fraud_alerts"

    id = Column(String, primary_key=True, index=True)
    transaction_id = Column(String, index=True)
    customer_id = Column(String)
    merchant_id = Column(String)
    amount = Column(Float)
    risk_score = Column(Float)
    risk_level = Column(String)
    detected_at = Column(DateTime, default=datetime.utcnow, index=True)
    status = Column(String, default="PENDING", index=True) # PENDING, INVESTIGATING, REVIEWED, BLOCKED, DISMISSED
    reasons = Column(JSON)
    recommended_action = Column(String)

class AuditLogRecord(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    actor = Column(String, default="ANALYST")
    action = Column(String)
    target_id = Column(String)
    previous_status = Column(String, nullable=True)
    new_status = Column(String, nullable=True)
    details = Column(Text, nullable=True)

class ModelVersionRecord(Base):
    __tablename__ = "model_versions"

    id = Column(String, primary_key=True) # e.g. GNN-AE-v1.0
    name = Column(String)
    version = Column(String)
    trained_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="ACTIVE")
    metrics = Column(JSON)
    hyperparameters = Column(JSON)

class UserRecord(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="SECURITY_ANALYST", index=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

def init_db():
    Base.metadata.create_all(bind=engine)

