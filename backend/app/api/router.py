"""
Master API Router combining all endpoint routes.
"""

from fastapi import APIRouter

from backend.app.api.endpoints import (
    auth,
    predict,
    transactions,
    alerts,
    dashboard,
    graph,
    explanations,
    simulation,
    audit
)

api_router = APIRouter()

api_router.include_router(auth.router, tags=["Authentication"])
api_router.include_router(predict.router, tags=["Predictions"])
api_router.include_router(transactions.router, tags=["Transactions"])
api_router.include_router(alerts.router, tags=["Fraud Alerts"])
api_router.include_router(dashboard.router, tags=["Executive Dashboard & Models"])
api_router.include_router(graph.router, tags=["Graph Network Visualizer"])
api_router.include_router(explanations.router, tags=["XAI Explanations"])
api_router.include_router(simulation.router, tags=["Stream Simulator"])
api_router.include_router(audit.router, tags=["Audit Logs"])

