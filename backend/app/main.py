"""
FastAPI Master Application Entrypoint.
Handles startup initialization, database creation, CORS middleware, and route mounting.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from backend.app.core.config import settings
from backend.app.models.database import init_db
from backend.app.api.router import api_router
from backend.app.services.inference_service import inference_service

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown lifespan handler."""
    print("Initializing Database tables...")
    init_db()
    print("Checking ML Inference Service status...")
    if not inference_service.loaded:
        inference_service.load_artifacts()
    yield
    print("Shutting down FraudGuard API Server.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Enhancing Credit Card Fraud Detection Using Graph Neural Networks & Autoencoder Platform API",
    lifespan=lifespan
)

# Configure CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint for API monitoring and Docker health checks."""
    return {
        "status": "HEALTHY",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "model_loaded": inference_service.loaded
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)