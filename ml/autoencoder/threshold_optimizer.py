"""
Threshold Optimizer for Anomaly Detection.
Determines optimal reconstruction error anomaly thresholds using:
1. Percentile-based (95th / 99th percentile of legitimate errors)
2. Validation PR-AUC / F-beta maximization
3. Cost-sensitive thresholding
"""

import numpy as np
from sklearn.metrics import precision_recall_curve, fbeta_score
from typing import Dict, Any

class AnomalyThresholdOptimizer:
    def __init__(self, strategy: str = "validation_pr_auc", beta: float = 2.0):
        self.strategy = strategy
        self.beta = beta
        self.optimal_threshold: float = 0.05
        self.metrics: Dict[str, Any] = {}

    def fit(self, errors_val: np.ndarray, y_val: np.ndarray = None) -> float:
        """Determines best threshold based on chosen strategy."""
        if self.strategy == "percentile" or y_val is None:
            # Fallback to 95th percentile of errors
            self.optimal_threshold = float(np.percentile(errors_val, 95))
            self.metrics = {"strategy": "percentile", "threshold": self.optimal_threshold}
            return self.optimal_threshold

        if self.strategy in ["validation_pr_auc", "f_beta"]:
            precisions, recalls, thresholds = precision_recall_curve(y_val, errors_val)
            
            best_fbeta = -1.0
            best_thresh = float(thresholds[0]) if len(thresholds) > 0 else 0.05
            
            for p, r, t in zip(precisions[:-1], recalls[:-1], thresholds):
                if (p + r) > 0:
                    f_b = (1 + self.beta**2) * (p * r) / ((self.beta**2 * p) + r)
                    if f_b > best_fbeta:
                        best_fbeta = f_b
                        best_thresh = float(t)
                        
            self.optimal_threshold = float(best_thresh)
            self.metrics = {
                "strategy": self.strategy,
                "threshold": self.optimal_threshold,
                "best_fbeta": float(best_fbeta)
            }
            return self.optimal_threshold
            
        self.optimal_threshold = float(np.mean(errors_val) + 2 * np.std(errors_val))
        return self.optimal_threshold

    def predict(self, errors: np.ndarray) -> np.ndarray:
        """Returns binary anomaly predictions (1=Anomaly/Fraud, 0=Legitimate)."""
        return (errors >= self.optimal_threshold).astype(int)

    def normalize_scores(self, errors: np.ndarray) -> np.ndarray:
        """Normalizes raw MSE errors into a 0.0 - 1.0 anomaly risk probability score."""
        scaled = errors / (self.optimal_threshold * 2.0 + 1e-6)
        return np.clip(scaled, 0.0, 1.0)
