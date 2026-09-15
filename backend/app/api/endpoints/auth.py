"""
Authentication Endpoints for FraudGuard SOC.
Provides user registration, authentication, token retrieval, and token validation.
"""

import uuid
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from backend.app.models.database import get_db, UserRecord
from backend.app.schemas.pydantic_schemas import UserRegister, UserLogin, UserOut, TokenResponse
from backend.app.core.security import verify_password, get_password_hash, create_access_token, decode_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])
security = HTTPBearer(auto_error=False)

def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db)
) -> UserRecord:
    """
    FastAPI dependency to extract and validate the JWT Bearer token.
    Raises HTTP 401 if unauthenticated or token is invalid/expired.
    """
    if not credentials or not credentials.credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials were not provided.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = credentials.credentials
    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user = db.query(UserRecord).filter(UserRecord.id == user_id).first()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account does not exist or is inactive.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return user

@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register_user(payload: UserRegister, db: Session = Depends(get_db)):
    """Register a new FraudGuard analyst user."""
    email_clean = payload.email.lower().strip()
    username_clean = payload.username.lower().strip()

    # Check email uniqueness
    existing_email = db.query(UserRecord).filter(UserRecord.email == email_clean).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )
    
    # Check username uniqueness
    existing_username = db.query(UserRecord).filter(UserRecord.username == username_clean).first()
    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This username is already taken."
        )
    
    # Validation rules
    if len(payload.password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 6 characters long."
        )
    
    user_id = f"usr_{uuid.uuid4().hex[:12]}"
    hashed_pwd = get_password_hash(payload.password)
    role = payload.role.upper() if payload.role and payload.role.upper() in ["ADMIN", "SECURITY_ANALYST"] else "SECURITY_ANALYST"
    
    user = UserRecord(
        id=user_id,
        full_name=payload.full_name.strip(),
        username=username_clean,
        email=email_clean,
        password_hash=hashed_pwd,
        role=role,
        is_active=True,
        created_at=datetime.utcnow()
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(data={"sub": user.id, "username": user.username, "role": user.role})
    return TokenResponse(access_token=token, token_type="bearer", user=UserOut.model_validate(user))

@router.post("/login", response_model=TokenResponse)
def login_user(payload: UserLogin, db: Session = Depends(get_db)):
    """Authenticate user with username/email and password."""
    identifier = payload.username_or_email.lower().strip()
    user = db.query(UserRecord).filter(
        (UserRecord.email == identifier) | (UserRecord.username == identifier)
    ).first()
    
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username/email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is currently disabled."
        )

    token = create_access_token(data={"sub": user.id, "username": user.username, "role": user.role})
    return TokenResponse(access_token=token, token_type="bearer", user=UserOut.model_validate(user))

@router.get("/me", response_model=UserOut)
def get_me(current_user: UserRecord = Depends(get_current_user)):
    """Get currently logged-in user profile."""
    return UserOut.model_validate(current_user)


@router.post("/logout")
def logout_user(current_user: UserRecord = Depends(get_current_user)):
    """Confirm user logout session."""
    return {"message": "Successfully logged out.", "status": "SUCCESS"}
