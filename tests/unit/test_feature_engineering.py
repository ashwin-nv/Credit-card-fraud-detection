"""
Unit tests for Feature Engineering Engine.
"""

import pytest
import pandas as pd
import numpy as np
from ml.features.feature_engineer import FeatureEngineer

def test_feature_engineering_pipeline():
    df_train = pd.DataFrame({
        "transaction_id": ["T1", "T2", "T3"],
        "customer_id": ["C1", "C1", "C2"],
        "merchant_id": ["M1", "M2", "M1"],
        "amount": [50.0, 150.0, 20.0],
        "timestamp": ["2026-09-01T01:00:00", "2026-09-01T01:02:00", "2026-09-01T12:00:00"],
        "device_id": ["D1", "D1", "D2"],
        "location": ["NYC", "NYC", "NYC"],
        "is_fraud": [0, 1, 0]
    })
    
    fe = FeatureEngineer()
    fe.fit(df_train)
    assert fe.fitted is True
    
    df_feat = fe.transform(df_train)
    
    assert "transaction_hour" in df_feat.columns
    assert "amount_zscore" in df_feat.columns
    assert "merchant_risk_score" in df_feat.columns
    assert "txns_last_5m" in df_feat.columns
    assert "behavioral_risk_score" in df_feat.columns
    
    # Check that feature names list returns numeric columns only
    feat_names = fe.get_feature_names(df_feat)
    assert "amount" in feat_names
    assert "amount_zscore" in feat_names
    assert "transaction_id" not in feat_names
    assert "customer_id" not in feat_names

def test_unusual_hour_flag():
    df = pd.DataFrame({
        "transaction_id": ["T1", "T2"],
        "customer_id": ["C1", "C2"],
        "merchant_id": ["M1", "M2"],
        "amount": [10.0, 20.0],
        "timestamp": ["2026-09-01T03:00:00", "2026-09-01T15:00:00"],
        "is_fraud": [0, 0]
    })
    fe = FeatureEngineer()
    fe.fit(df)
    res = fe.transform(df)
    
    t1_row = res[res["transaction_id"] == "T1"].iloc[0]
    t2_row = res[res["transaction_id"] == "T2"].iloc[0]
    
    assert t1_row["unusual_hour_flag"] == 1
    assert t2_row["unusual_hour_flag"] == 0
