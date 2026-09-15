"""
Explainability Engine (XAI) for Credit Card Fraud Risk.
Combines tabular feature deviation analysis, Autoencoder reconstruction error attribution,
and GNN graph neighborhood context into plain English risk explanations.
"""

import numpy as np
import pandas as pd
from typing import Dict, Any, List

class FraudExplanationEngine:
    def __init__(self, feature_names: List[str] = None):
        self.feature_names = feature_names or []

    def explain_transaction(
        self,
        txn_row: pd.Series,
        ae_feature_errors: np.ndarray = None,
        graph_subgraph: Dict[str, Any] = None,
        hybrid_output: Dict[str, Any] = None
    ) -> List[Dict[str, Any]]:
        """
        Generates a list of structured risk factors explaining why a transaction is flagged.
        Returns: list of dicts {"factor": str, "severity": "HIGH"|"MEDIUM"|"LOW", "score": float}
        """
        explanations = []
        
        # 1. Tabular Amount & Velocity Analysis
        amt = float(txn_row.get("amount", 0.0))
        amt_z = float(txn_row.get("amount_zscore", 0.0))
        amt_ratio = float(txn_row.get("amount_ratio_user_avg", 1.0))
        
        if amt_ratio >= 4.0 or amt_z >= 3.0:
            explanations.append({
                "factor": f"Transaction amount (${amt:.2f}) is {amt_ratio:.1f}x higher than customer's historical average.",
                "severity": "HIGH",
                "category": "amount_anomaly"
            })
        elif amt_ratio >= 2.0:
            explanations.append({
                "factor": f"Transaction amount (${amt:.2f}) is moderately elevated ({amt_ratio:.1f}x normal average).",
                "severity": "MEDIUM",
                "category": "amount_anomaly"
            })
            
        unusual_hr = int(txn_row.get("unusual_hour_flag", 0))
        if unusual_hr == 1:
            hr = int(txn_row.get("transaction_hour", 3))
            explanations.append({
                "factor": f"Transaction occurred at an unusual time of day ({hr:02d}:00 AM).",
                "severity": "MEDIUM",
                "category": "behavioral"
            })
            
        rapid_tx = int(txn_row.get("rapid_transaction_flag", 0))
        txs_5m = int(txn_row.get("txns_last_5m", 1))
        if rapid_tx == 1 or txs_5m >= 3:
            explanations.append({
                "factor": f"Rapid transaction velocity detected: {txs_5m} transactions in the last 5 minutes.",
                "severity": "HIGH",
                "category": "velocity"
            })

        # 2. Autoencoder Feature Error Attribution
        if ae_feature_errors is not None and len(self.feature_names) == len(ae_feature_errors):
            top_indices = np.argsort(ae_feature_errors)[::-1][:3]
            top_features = [self.feature_names[i] for i in top_indices if ae_feature_errors[i] > 0.05]
            
            if top_features:
                feat_str = ", ".join(top_features)
                explanations.append({
                    "factor": f"Autoencoder anomaly model identified abnormal feature profiles in: {feat_str}.",
                    "severity": "HIGH" if hybrid_output and hybrid_output.get("autoencoder_anomaly", 0) > 0.7 else "MEDIUM",
                    "category": "autoencoder"
                })

        # 3. Graph Neighborhood Context Analysis
        if graph_subgraph and "nodes" in graph_subgraph:
            num_connected = len(graph_subgraph.get("nodes", []))
            merchants = [n["name"] for n in graph_subgraph["nodes"] if n["type"] == "merchant"]
            devices = [n["name"] for n in graph_subgraph["nodes"] if n["type"] == "device"]
            
            if len(merchants) > 1:
                explanations.append({
                    "factor": f"Graph neural model identified shared entity links with multiple merchant nodes ({', '.join(merchants[:2])}).",
                    "severity": "MEDIUM",
                    "category": "graph_context"
                })
                
            if len(devices) > 1:
                explanations.append({
                    "factor": f"Graph analysis detected multi-device transaction links associated with device {devices[0]}.",
                    "severity": "HIGH",
                    "category": "graph_context"
                })

        # Fallback if no specific high risk rules triggered
        if len(explanations) == 0:
            explanations.append({
                "factor": "Transaction attributes match standard legitimate behavior patterns.",
                "severity": "LOW",
                "category": "normal"
            })

        return explanations
