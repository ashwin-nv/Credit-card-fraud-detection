"""
Unit tests for Graph Builder.
"""

import pytest
import pandas as pd
import numpy as np
from ml.gnn.graph_builder import TransactionGraphBuilder

def test_graph_builder_construction():
    df = pd.DataFrame({
        "transaction_id": ["T1", "T2", "T3"],
        "customer_id": ["C1", "C1", "C2"],
        "merchant_id": ["M1", "M2", "M1"],
        "device_id": ["D1", "D1", "D2"],
        "location": ["NYC", "NYC", "NYC"],
        "amount": [50.0, 100.0, 25.0],
        "is_fraud": [0, 1, 0]
    })
    feature_cols = ["amount"]
    
    builder = TransactionGraphBuilder()
    graph_data = builder.build_graph(df, feature_cols=feature_cols)
    
    assert graph_data["num_txn_nodes"] == 3
    assert graph_data["total_nodes"] > 3
    assert graph_data["x"].shape[0] == graph_data["total_nodes"]
    assert graph_data["edge_index"].shape[0] == 2
    assert graph_data["txn_mask"].sum().item() == 3

def test_subgraph_extraction():
    df = pd.DataFrame({
        "transaction_id": ["T1", "T2"],
        "customer_id": ["C1", "C1"],
        "merchant_id": ["M1", "M1"],
        "amount": [50.0, 100.0],
        "is_fraud": [0, 1]
    })
    builder = TransactionGraphBuilder()
    builder.build_graph(df, feature_cols=["amount"])
    
    subgraph = builder.get_transaction_subgraph("T1", radius=2)
    assert "nodes" in subgraph
    assert "edges" in subgraph
    assert len(subgraph["nodes"]) > 0
