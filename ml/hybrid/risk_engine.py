"""
Hybrid Fraud Scoring Engine.
Fuses predictions from GNN probability, Autoencoder reconstruction anomaly score,
behavioral velocity features, and merchant risk factors into a unified risk score and severity tier.
"""

import numpy as np
from typing import Dict, Any, List

class HybridFraudDetector:
    def __init__(
        self,
        weights: Dict[str, float] = None,
        low_max: float = 0.30,
        medium_max: float = 0.70
    ):
        if weights is None:
            weights = {
                "gnn_prob": 0.40,
                "autoencoder_score": 0.25,
                "behavioral_score": 0.20,
                "merchant_risk": 0.15
            }
            
        # Normalize weights to sum to 1.0
        total_w = sum(weights.values())
        self.weights = {k: v / total_w for k, v in weights.items()}
        
        self.low_max = low_max
        self.medium_max = medium_max

    def calculate_risk(
        self,
        gnn_prob: float,
        ae_score: float,
        behavioral_score: float,
        merchant_risk: float
    ) -> Dict[str, Any]:
        """
        Combines individual component probabilities into a single risk assessment.
        """
        raw_risk = (
            self.weights.get("gnn_prob", 0.40) * gnn_prob +
            self.weights.get("autoencoder_score", 0.25) * ae_score +
            self.weights.get("behavioral_score", 0.20) * behavioral_score +
            self.weights.get("merchant_risk", 0.15) * merchant_risk
        )
        
        risk_score = round(float(np.clip(raw_risk, 0.0, 1.0)), 4)
        
        if risk_score <= self.low_max:
            risk_level = "LOW"
            prediction = "LEGITIMATE"
            action = "ALLOW"
        elif risk_score <= self.medium_max:
            risk_level = "MEDIUM"
            prediction = "SUSPICIOUS"
            action = "REVIEW"
        else:
            risk_level = "HIGH"
            prediction = "FRAUD"
            action = "BLOCK"
            
        # Confidence metric derived from agreement between GNN and AE models
        agreement = 1.0 - abs(gnn_prob - ae_score)
        confidence = round(float(np.clip(0.5 + 0.5 * agreement, 0.5, 0.99)), 4)
        
        return {
            "prediction": prediction,
            "risk_score": risk_score,
            "risk_level": risk_level,
            "gnn_probability": round(float(gnn_prob), 4),
            "autoencoder_anomaly": round(float(ae_score), 4),
            "behavioral_score": round(float(behavioral_score), 4),
            "merchant_risk": round(float(merchant_risk), 4),
            "confidence": confidence,
            "recommended_action": action
        }

    def predict_batch(
        self,
        gnn_probs: np.ndarray,
        ae_scores: np.ndarray,
        behavioral_scores: np.ndarray,
        merchant_risks: np.ndarray
    ) -> List[Dict[str, Any]]:
        """Applies risk assessment across batch arrays."""
        results = []
        for g_p, a_s, b_s, m_r in zip(gnn_probs, ae_scores, behavioral_scores, merchant_risks):
            results.append(self.calculate_risk(g_p, a_s, b_s, m_r))
        return results
