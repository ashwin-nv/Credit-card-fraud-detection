"""
Unit tests for HybridFraudDetector.
"""

import pytest
import numpy as np
from ml.hybrid.risk_engine import HybridFraudDetector

def test_hybrid_fraud_detector_low_risk():
    detector = HybridFraudDetector()
    res = detector.calculate_risk(gnn_prob=0.10, ae_score=0.05, behavioral_score=0.0, merchant_risk=0.03)
    
    assert res["prediction"] == "LEGITIMATE"
    assert res["risk_level"] == "LOW"
    assert res["recommended_action"] == "ALLOW"
    assert res["risk_score"] < 0.30

def test_hybrid_fraud_detector_high_risk():
    detector = HybridFraudDetector()
    res = detector.calculate_risk(gnn_prob=0.92, ae_score=0.88, behavioral_score=0.95, merchant_risk=0.80)
    
    assert res["prediction"] == "FRAUD"
    assert res["risk_level"] == "HIGH"
    assert res["recommended_action"] == "BLOCK"
    assert res["risk_score"] > 0.70

def test_batch_prediction():
    detector = HybridFraudDetector()
    gnn_p = np.array([0.1, 0.9])
    ae_s = np.array([0.2, 0.85])
    beh_s = np.array([0.0, 0.9])
    mer_r = np.array([0.05, 0.7])
    
    results = detector.predict_batch(gnn_p, ae_s, beh_s, mer_r)
    assert len(results) == 2
    assert results[0]["risk_level"] == "LOW"
    assert results[1]["risk_level"] == "HIGH"
