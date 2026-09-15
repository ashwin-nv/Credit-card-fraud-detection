"""
Application Settings & Configuration Loader for FastAPI Backend.
"""

import os
from pydantic import BaseModel

# Compute absolute path for fraud_detection.db in project root
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
DEFAULT_DB_FILE = os.path.join(BASE_DIR, "fraud_detection.db").replace("\\", "/")

class Settings(BaseModel):
    PROJECT_NAME: str = "FraudGuard GNN-AE Platform"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Database URL pointing to absolute fraud_detection.db path
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{DEFAULT_DB_FILE}")
    
    # Artifact Paths
    MODEL_DIR: str = os.getenv("MODEL_PATH", "./ml/artifacts")
    
    # CORS Origins
    CORS_ORIGINS: list = ["*"]
    
    # Security / Auth Configuration
    SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "fraudguard_soc_super_secret_jwt_key_2026_x89a")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

settings = Settings()

