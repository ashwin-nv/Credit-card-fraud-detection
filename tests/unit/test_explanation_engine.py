"""
Unit tests for FraudExplanationEngine.
"""

import pytest
import pandas as pd
import numpy as np
from ml.explainability.explainer import FraudExplanationEngine

def test_explanation_generation():
    explainer = FraudExplanationEngine(feature_names=["amount", "V1", "V2"])
    
    txn_row = pd.Series({
        "amount": 500.0,
        "amount_zscore": 4.5,
        "amount_ratio_user_avg": 5.2,
        "unusual_hour_flag": 1,
        "transaction_hour": 3,
        "rapid_transaction_flag": 1,
        "txns_last_5m": 4
    })
    
    ae_errors = np.array([0.5, 0.01, 0.02])
    subgraph = {
        "nodes": [
            {"id": "1", "name": "TXN_001", "type": "transaction"},
            {"id": "2", "name": "MERCH_01", "type": "merchant"},
            {"id": "3", "name": "DEV_99", "type": "device"}
        ]
    }
    
    explanations = explainer.explain_transaction(txn_row, ae_errors, subgraph)
    assert len(explanations) >= 3
    
    categories = [exp["category"] for exp in explanations]
    assert "amount_anomaly" in categories
    assert "behavioral" in categories
    assert "velocity" in categories
