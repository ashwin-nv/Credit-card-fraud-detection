"""
Graph Subgraph Topology API Endpoint for Interactive Network Visualization.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.models.database import get_db, TransactionRecord, UserRecord
from backend.app.services.inference_service import inference_service
from backend.app.api.endpoints.auth import get_current_user

router = APIRouter()

@router.get("/graph/{transaction_id}")
def get_transaction_graph(transaction_id: str, db: Session = Depends(get_db), current_user: UserRecord = Depends(get_current_user)):

    """Extracts node-link graph data (Customer, Transaction, Merchant, Device, Location) around transaction_id."""
    txn = db.query(TransactionRecord).filter(TransactionRecord.id == transaction_id).first()
    
    if txn:
        # Build synthetic or real subgraph structure
        nodes = [
            {"id": txn.id, "name": txn.id, "type": "transaction", "is_center": True, "risk": txn.risk_score},
            {"id": txn.customer_id, "name": txn.customer_id, "type": "customer", "is_center": False},
            {"id": txn.merchant_id, "name": txn.merchant_id, "type": "merchant", "is_center": False}
        ]
        edges = [
            {"source": txn.customer_id, "target": txn.id, "relation": "PERFORMED_BY"},
            {"source": txn.id, "target": txn.merchant_id, "relation": "AT_MERCHANT"}
        ]
        
        if txn.device_id:
            nodes.append({"id": txn.device_id, "name": txn.device_id, "type": "device", "is_center": False})
            edges.append({"source": txn.id, "target": txn.device_id, "relation": "USED_DEVICE"})
            
        if txn.location:
            loc_id = f"LOC_{txn.location.replace(' ', '_')}"
            nodes.append({"id": loc_id, "name": txn.location, "type": "location", "is_center": False})
            edges.append({"source": txn.id, "target": loc_id, "relation": "LOCATION"})
            
        return {"transaction_id": transaction_id, "nodes": nodes, "edges": edges}
    else:
        # Fallback to inference service graph builder
        subgraph = inference_service.graph_builder.get_transaction_subgraph(transaction_id, radius=2)
        return {"transaction_id": transaction_id, "nodes": subgraph.get("nodes", []), "edges": subgraph.get("edges", [])}
