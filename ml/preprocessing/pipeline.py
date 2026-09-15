"""
Data Preprocessing Pipeline for Credit Card Fraud Detection.
Handles dataset loading, validation, missing value imputation, robust feature scaling,
categorical encoding, and temporal train/validation/test splitting to prevent data leakage.
"""

import os
import pandas as pd
import numpy as np
from typing import Tuple, Dict, Any, List
from sklearn.preprocessing import StandardScaler, RobustScaler

class DataPreprocessingPipeline:
    def __init__(self, target_col: str = "is_fraud", time_col: str = "timestamp"):
        self.target_col = target_col
        self.time_col = time_col
        self.scaler = RobustScaler()
        self.fitted = False
        self.numeric_cols: List[str] = []
        self.meta_info: Dict[str, Any] = {}

    def validate_schema(self, df: pd.DataFrame) -> Tuple[bool, List[str]]:
        """Validates that required columns exist in the incoming dataframe."""
        required = ["transaction_id", "customer_id", "merchant_id", "amount", self.time_col]
        missing = [col for col in required if col not in df.columns]
        return len(missing) == 0, missing

    def check_data_quality(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Performs data health audits: missing values, duplicates, and invalid ranges."""
        null_counts = df.isnull().sum().to_dict()
        duplicate_txns = int(df.duplicated(subset=["transaction_id"]).sum())
        invalid_amounts = int((df["amount"] <= 0).sum()) if "amount" in df.columns else 0
        
        return {
            "total_rows": len(df),
            "missing_values": null_counts,
            "duplicate_transactions": duplicate_txns,
            "invalid_amounts": invalid_amounts,
            "fraud_distribution": df[self.target_col].value_counts(normalize=True).to_dict() if self.target_col in df.columns else {}
        }

    def clean_data(self, df: pd.DataFrame) -> pd.DataFrame:
        """Cleans and standardizes incoming transaction data."""
        df_clean = df.copy()
        
        # Deduplicate transaction IDs
        if "transaction_id" in df_clean.columns:
            df_clean = df_clean.drop_duplicates(subset=["transaction_id"], keep="first")
            
        # Ensure correct datetime parsing
        if self.time_col in df_clean.columns:
            df_clean[self.time_col] = pd.to_datetime(df_clean[self.time_col], errors="coerce")
            df_clean = df_clean.sort_values(by=self.time_col).reset_index(drop=True)
            
        # Fill numerical NaNs with median
        num_cols = df_clean.select_dtypes(include=[np.number]).columns
        for col in num_cols:
            if col != self.target_col and df_clean[col].isnull().sum() > 0:
                df_clean[col] = df_clean[col].fillna(df_clean[col].median())
                
        # Fill categorical NaNs with "UNKNOWN"
        cat_cols = df_clean.select_dtypes(include=['object', 'category']).columns
        for col in cat_cols:
            if df_clean[col].isnull().sum() > 0:
                df_clean[col] = df_clean[col].fillna("UNKNOWN")
                
        return df_clean

    def split_temporal(
        self, df: pd.DataFrame, train_ratio: float = 0.70, val_ratio: float = 0.15
    ) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
        """
        Splits dataset strictly by timestamp to prevent data leakage.
        Returns: (df_train, df_val, df_test)
        """
        df_sorted = df.sort_values(by=self.time_col).reset_index(drop=True) if self.time_col in df.columns else df.copy()
        
        n = len(df_sorted)
        train_end = int(n * train_ratio)
        val_end = int(n * (train_ratio + val_ratio))
        
        df_train = df_sorted.iloc[:train_end].copy()
        df_val = df_sorted.iloc[train_end:val_end].copy()
        df_test = df_sorted.iloc[val_end:].copy()
        
        print(f"Temporal Split: Train={len(df_train)}, Val={len(df_val)}, Test={len(df_test)}")
        return df_train, df_val, df_test

    def fit_transform_numeric(
        self, df_train: pd.DataFrame, feature_cols: List[str]
    ) -> np.ndarray:
        """Fits RobustScaler on training set feature columns and transforms them."""
        self.numeric_cols = feature_cols
        X_train = df_train[feature_cols].values
        X_scaled = self.scaler.fit_transform(X_train)
        self.fitted = True
        return X_scaled

    def transform_numeric(self, df: pd.DataFrame) -> np.ndarray:
        """Transforms numeric features using fitted scaler."""
        if not self.fitted:
            raise ValueError("Scaler must be fitted on training data first!")
        X = df[self.numeric_cols].values
        return self.scaler.transform(X)
