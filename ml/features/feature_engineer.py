"""
Feature Engineering Engine for Financial & Behavioral Credit Card Fraud Risk.
Computes domain-specific transaction features: rolling velocity, user spending Z-scores,
merchant historical risk, location change velocity, and behavioral risk flags.
"""

import pandas as pd
import numpy as np
from typing import Dict, List

class FeatureEngineer:
    def __init__(self):
        self.customer_stats: Dict[str, Dict[str, float]] = {}
        self.merchant_risk: Dict[str, float] = {}
        self.fitted = False

    def fit(self, df_train: pd.DataFrame, target_col: str = "is_fraud"):
        """Fits historical metrics (e.g., merchant risk score, user mean amounts) on training set."""
        df_copy = df_train.copy()
        
        # Calculate historical merchant fraud rate
        if target_col in df_copy.columns and "merchant_id" in df_copy.columns:
            m_stats = df_copy.groupby("merchant_id")[target_col].agg(["count", "mean"]).reset_index()
            # Apply Bayesian smoothing to prevent small sample bias
            global_fraud_rate = df_copy[target_col].mean()
            m_stats["risk_score"] = (m_stats["count"] * m_stats["mean"] + 10 * global_fraud_rate) / (m_stats["count"] + 10)
            self.merchant_risk = dict(zip(m_stats["merchant_id"], m_stats["risk_score"]))
        
        # Calculate historical customer average amount
        if "customer_id" in df_copy.columns and "amount" in df_copy.columns:
            c_stats = df_copy.groupby("customer_id")["amount"].agg(["mean", "std"]).reset_index()
            c_stats["std"] = c_stats["std"].fillna(10.0)
            self.customer_stats = {
                row["customer_id"]: {"mean": float(row["mean"]), "std": float(max(row["std"], 5.0))}
                for _, row in c_stats.iterrows()
            }
            
        self.fitted = True

    def transform(self, df: pd.DataFrame) -> pd.DataFrame:
        """Transforms transaction dataframe by appending engineered financial features."""
        res = df.copy()
        
        # Ensure timestamp sorting for rolling window calculations
        if "timestamp" in res.columns:
            res["timestamp_dt"] = pd.to_datetime(res["timestamp"])
            res = res.sort_values(by="timestamp_dt").reset_index(drop=True)
            
            res["transaction_hour"] = res["timestamp_dt"].dt.hour
            res["transaction_day"] = res["timestamp_dt"].dt.dayofweek
            res["unusual_hour_flag"] = res["transaction_hour"].apply(lambda h: 1 if (1 <= h <= 5) else 0)
        else:
            res["transaction_hour"] = 12
            res["transaction_day"] = 1
            res["unusual_hour_flag"] = 0

        # Calculate User Amount Deviation (Z-score)
        if "customer_id" in res.columns and "amount" in res.columns:
            def get_zscore(row):
                cid = row["customer_id"]
                amt = row["amount"]
                c_info = self.customer_stats.get(cid, {"mean": 50.0, "std": 25.0})
                return round((amt - c_info["mean"]) / max(c_info["std"], 1.0), 3)
            
            def get_mean_ratio(row):
                cid = row["customer_id"]
                amt = row["amount"]
                c_info = self.customer_stats.get(cid, {"mean": 50.0, "std": 25.0})
                return round(amt / max(c_info["mean"], 1.0), 3)
            
            res["amount_zscore"] = res.apply(get_zscore, axis=1)
            res["amount_ratio_user_avg"] = res.apply(get_mean_ratio, axis=1)
            res["high_amount_flag"] = (res["amount_ratio_user_avg"] > 3.0).astype(int)
        else:
            res["amount_zscore"] = 0.0
            res["amount_ratio_user_avg"] = 1.0
            res["high_amount_flag"] = 0

        # Merchant Risk Score lookup
        if "merchant_id" in res.columns:
            res["merchant_risk_score"] = res["merchant_id"].map(
                lambda m: round(self.merchant_risk.get(m, 0.03), 4)
            )
        else:
            res["merchant_risk_score"] = 0.03

        # Rolling Transaction Velocity Features (5m, 1h, 24h per customer)
        if "customer_id" in res.columns and "timestamp_dt" in res.columns:
            res["txns_last_5m"] = 1
            res["txns_last_1h"] = 1
            res["txns_last_24h"] = 1
            
            # Efficient grouped rolling velocity computation
            cust_groups = res.groupby("customer_id")
            v_5m, v_1h, v_24h = [], [], []
            
            for _, group in res.iterrows():
                cid = group["customer_id"]
                t_curr = group["timestamp_dt"]
                
                # Fetch recent window txns for same customer
                sub = res[(res["customer_id"] == cid) & (res["timestamp_dt"] <= t_curr)]
                
                t_5m_ago = t_curr - pd.Timedelta(minutes=5)
                t_1h_ago = t_curr - pd.Timedelta(hours=1)
                t_24h_ago = t_curr - pd.Timedelta(hours=24)
                
                v_5m.append(len(sub[sub["timestamp_dt"] >= t_5m_ago]))
                v_1h.append(len(sub[sub["timestamp_dt"] >= t_1h_ago]))
                v_24h.append(len(sub[sub["timestamp_dt"] >= t_24h_ago]))
                
            res["txns_last_5m"] = v_5m
            res["txns_last_1h"] = v_1h
            res["txns_last_24h"] = v_24h
            res["rapid_transaction_flag"] = (res["txns_last_5m"] >= 3).astype(int)
        else:
            res["txns_last_5m"] = 1
            res["txns_last_1h"] = 1
            res["txns_last_24h"] = 1
            res["rapid_transaction_flag"] = 0

        # Behavioral composite risk score
        res["behavioral_risk_score"] = np.clip(
            0.3 * res["unusual_hour_flag"] +
            0.35 * res["high_amount_flag"] +
            0.35 * res["rapid_transaction_flag"] +
            0.20 * res["merchant_risk_score"],
            0.0, 1.0
        ).round(4)
        
        return res

    def get_feature_names(self, df: pd.DataFrame) -> List[str]:
        """Returns ordered list of numeric model feature names."""
        exclude = ["transaction_id", "customer_id", "merchant_id", "timestamp", "timestamp_dt", 
                   "device_id", "ip_address", "location", "is_fraud"]
        return [c for c in df.columns if c not in exclude and np.issubdtype(df[c].dtype, np.number)]
