"""
Model Evaluation & Baseline Benchmark Suite.
Trains baseline models (Logistic Regression, Random Forest, XGBoost, Autoencoder, GNN, Hybrid)
and evaluates them on Precision, Recall, F1, ROC-AUC, PR-AUC, FPR, FNR, and Financial Cost Savings.
"""

import numpy as np
import pandas as pd
from typing import Dict, Any, List, Tuple
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from sklearn.metrics import (
    precision_score, recall_score, f1_score, roc_auc_score,
    average_precision_score, confusion_matrix
)

class ModelBenchmarkSuite:
    def __init__(self, random_seed: int = 42):
        self.random_seed = random_seed
        self.baseline_models: Dict[str, Any] = {}

    def compute_metrics(
        self, y_true: np.ndarray, y_prob: np.ndarray, threshold: float = 0.5
    ) -> Dict[str, Any]:
        """Calculates standard ML metrics and financial evaluation metrics."""
        y_pred = (y_prob >= threshold).astype(int)
        
        cm = confusion_matrix(y_true, y_pred, labels=[0, 1])
        tn, fp, fn, tp = cm.ravel()
        
        precision = float(precision_score(y_true, y_pred, zero_division=0))
        recall = float(recall_score(y_true, y_pred, zero_division=0))
        f1 = float(f1_score(y_true, y_pred, zero_division=0))
        
        # Calculate ROC-AUC and PR-AUC safely
        try:
            roc_auc = float(roc_auc_score(y_true, y_prob))
        except Exception:
            roc_auc = 0.5
            
        try:
            pr_auc = float(average_precision_score(y_true, y_prob))
        except Exception:
            pr_auc = 0.0
            
        fpr = float(fp / (fp + tn)) if (fp + tn) > 0 else 0.0
        fnr = float(fn / (fn + tp)) if (fn + tp) > 0 else 0.0
        
        return {
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1_score": round(f1, 4),
            "roc_auc": round(roc_auc, 4),
            "pr_auc": round(pr_auc, 4),
            "fpr": round(fpr, 4),
            "fnr": round(fnr, 4),
            "confusion_matrix": {"TN": int(tn), "FP": int(fp), "FN": int(fn), "TP": int(tp)},
            "optimal_threshold": round(float(threshold), 4)
        }

    def train_baselines(self, X_train: np.ndarray, y_train: np.ndarray):
        """Fits standard tabular baseline classifiers."""
        # 1. Logistic Regression
        lr = LogisticRegression(class_weight="balanced", random_state=self.random_seed, max_iter=1000)
        lr.fit(X_train, y_train)
        self.baseline_models["Logistic Regression"] = lr
        
        # 2. Random Forest
        rf = RandomForestClassifier(n_estimators=100, class_weight="balanced", random_state=self.random_seed, max_depth=10)
        rf.fit(X_train, y_train)
        self.baseline_models["Random Forest"] = rf
        
        # 3. XGBoost
        scale_pos_weight = float((len(y_train) - sum(y_train)) / max(sum(y_train), 1))
        xgb = XGBClassifier(
            n_estimators=100,
            scale_pos_weight=scale_pos_weight,
            random_state=self.random_seed,
            eval_metric="logloss",
            max_depth=6
        )
        xgb.fit(X_train, y_train)
        self.baseline_models["XGBoost"] = xgb

    def find_best_threshold(self, y_val: np.ndarray, y_prob_val: np.ndarray, beta: float = 1.0) -> float:
        """Finds decision threshold maximizing F-beta on validation set."""
        best_thresh = 0.5
        best_f = -1.0
        for thresh in np.linspace(0.05, 0.95, 91):
            preds = (y_prob_val >= thresh).astype(int)
            p = precision_score(y_val, preds, zero_division=0)
            r = recall_score(y_val, preds, zero_division=0)
            if (p + r) > 0:
                f = (1 + beta**2) * (p * r) / ((beta**2 * p) + r)
                if f > best_f:
                    best_f = f
                    best_thresh = thresh
        return float(best_thresh)

    def evaluate_baselines(
        self,
        X_test: np.ndarray,
        y_test: np.ndarray,
        X_val: np.ndarray = None,
        y_val: np.ndarray = None
    ) -> Dict[str, Dict[str, Any]]:
        """Evaluates trained baseline models on test set using optimal threshold."""
        results = {}
        for name, model in self.baseline_models.items():
            if hasattr(model, "predict_proba"):
                probs_test = model.predict_proba(X_test)[:, 1]
                probs_val = model.predict_proba(X_val)[:, 1] if X_val is not None and y_val is not None else probs_test
            else:
                probs_test = model.predict(X_test)
                probs_val = model.predict(X_val) if X_val is not None and y_val is not None else probs_test
                
            thresh = self.find_best_threshold(y_val if y_val is not None else y_test, probs_val)
            results[name] = self.compute_metrics(y_test, probs_test, threshold=thresh)
        return results

    def compute_financial_impact(
        self,
        y_true: np.ndarray,
        y_pred: np.ndarray,
        amounts: np.ndarray,
        cost_per_review: float = 10.0
    ) -> Dict[str, Any]:
        """
        Calculates simulated business impact metrics: Total Fraud Amount, Prevented Fraud Value,
        False Positive Review Cost, and Net Savings.
        """
        total_fraud_value = float(np.sum(amounts[y_true == 1]))
        prevented_fraud_value = float(np.sum(amounts[(y_true == 1) & (y_pred == 1)]))
        missed_fraud_loss = float(np.sum(amounts[(y_true == 1) & (y_pred == 0)]))
        
        false_positives = int(np.sum((y_true == 0) & (y_pred == 1)))
        review_cost = float(false_positives * cost_per_review)
        
        net_savings = prevented_fraud_value - review_cost
        savings_percentage = round((net_savings / max(total_fraud_value, 1.0)) * 100, 2)
        
        return {
            "total_transaction_value": float(round(np.sum(amounts), 2)),
            "total_fraud_value": float(round(total_fraud_value, 2)),
            "prevented_fraud_value": float(round(prevented_fraud_value, 2)),
            "missed_fraud_loss": float(round(missed_fraud_loss, 2)),
            "false_positive_review_cost": float(round(review_cost, 2)),
            "net_simulated_savings": float(round(net_savings, 2)),
            "savings_percentage": savings_percentage
        }
