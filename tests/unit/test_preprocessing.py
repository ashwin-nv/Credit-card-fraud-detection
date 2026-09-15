"""
Unit tests for data preprocessing pipeline.
"""

import pytest
import pandas as pd
import numpy as np
from ml.preprocessing.pipeline import DataPreprocessingPipeline

def test_validate_schema_valid():
    df = pd.DataFrame({
        "transaction_id": ["T1"],
        "customer_id": ["C1"],
        "merchant_id": ["M1"],
        "amount": [100.0],
        "timestamp": ["2026-09-15T10:00:00"]
    })
    pipeline = DataPreprocessingPipeline()
    valid, missing = pipeline.validate_schema(df)
    assert valid is True
    assert len(missing) == 0

def test_validate_schema_invalid():
    df = pd.DataFrame({"transaction_id": ["T1"], "amount": [100.0]})
    pipeline = DataPreprocessingPipeline()
    valid, missing = pipeline.validate_schema(df)
    assert valid is False
    assert "customer_id" in missing

def test_clean_data_missing_values():
    df = pd.DataFrame({
        "transaction_id": ["T1", "T2"],
        "customer_id": ["C1", None],
        "merchant_id": ["M1", "M2"],
        "amount": [100.0, np.nan],
        "timestamp": ["2026-09-15T10:00:00", "2026-09-15T10:05:00"],
        "is_fraud": [0, 1]
    })
    pipeline = DataPreprocessingPipeline()
    df_clean = pipeline.clean_data(df)
    assert df_clean["amount"].isnull().sum() == 0
    assert df_clean["customer_id"].isnull().sum() == 0

def test_temporal_split():
    dates = pd.date_range("2026-09-01", periods=100, freq="1h")
    df = pd.DataFrame({
        "transaction_id": [f"T{i}" for i in range(100)],
        "timestamp": dates,
        "amount": np.random.uniform(10, 100, 100),
        "is_fraud": np.random.choice([0, 1], 100, p=[0.95, 0.05])
    })
    pipeline = DataPreprocessingPipeline()
    train, val, test = pipeline.split_temporal(df, train_ratio=0.7, val_ratio=0.15)
    assert len(train) == 70
    assert len(val) == 15
    assert len(test) == 15
    assert train["timestamp"].max() <= val["timestamp"].min()
    assert val["timestamp"].max() <= test["timestamp"].min()
