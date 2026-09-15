"""
Inference Service for Real-Time Transaction Scoring.
Loads pre-trained Preprocessor, Feature Engineer, Deep Autoencoder, GNN Model,
and Hybrid Risk Engine to produce predictions, XAI explanations, and subgraph visualizations.
"""

import os
import json
import pickle
import time
import numpy as np
import pandas as pd
import torch
from typing import Dict, Any, List

from ml.autoencoder.trainer import AutoencoderTrainer
from ml.autoencoder.threshold_optimizer import AnomalyThresholdOptimizer
from ml.gnn.graph_builder import TransactionGraphBuilder
from ml.gnn.trainer import GNNTrainer
from ml.hybrid.risk_engine import HybridFraudDetector
from ml.explainability.explainer import FraudExplanationEngine

class ModelInferenceService:
    def __init__(self, artifact_dir: str = "ml/artifacts"):
        self.artifact_dir = artifact_dir
        self.loaded = False
        
        self.preprocessor = None
        self.feature_engineer = None
        self.ae_trainer = None
        self.threshold_optimizer = None
        self.gnn_trainer = None
        self.graph_builder = TransactionGraphBuilder()
        self.hybrid_detector = HybridFraudDetector()
        self.explainer = None
        self.feature_names = []
        self.meta_results = {}
        
        self.load_artifacts()

    def load_artifacts(self):
        """Loads saved ML pipelines and model weights."""
        try:
            p_path = os.path.join(self.artifact_dir, "preprocessor.pkl")
            f_path = os.path.join(self.artifact_dir, "feature_engineer.pkl")
            r_path = os.path.join(self.artifact_dir, "model_results.json")
            ae_path = os.path.join(self.artifact_dir, "autoencoder_model.pt")
            gnn_path = os.path.join(self.artifact_dir, "gnn_model.pt")
            
            if os.path.exists(r_path):
                with open(r_path, "r") as f:
                    self.meta_results = json.load(f)
                    self.feature_names = self.meta_results.get("feature_names", [])
                    
            if os.path.exists(p_path):
                with open(p_path, "rb") as f:
                    self.preprocessor = pickle.load(f)
                    
            if os.path.exists(f_path):
                with open(f_path, "rb") as f:
                    self.feature_engineer = pickle.load(f)
                    
            if self.feature_names and os.path.exists(ae_path):
                self.ae_trainer = AutoencoderTrainer(input_dim=len(self.feature_names), latent_dim=12, hidden_dims=[64, 32])
                self.ae_trainer.load(ae_path)
                
                ae_thresh = self.meta_results.get("autoencoder_threshold", 0.05)
                self.threshold_optimizer = AnomalyThresholdOptimizer()
                self.threshold_optimizer.optimal_threshold = ae_thresh
                
            if self.feature_names and os.path.exists(gnn_path):
                self.gnn_trainer = GNNTrainer(in_features=len(self.feature_names), hidden_dim=64, architecture="GAT")
                self.gnn_trainer.load(gnn_path)
                
            self.explainer = FraudExplanationEngine(feature_names=self.feature_names)
            self.loaded = True
            print("Model Inference Service initialized successfully.")
        except Exception as e:
            print(f"Warning: Failed to load model artifacts ({e}). Running on fallback heuristics.")
            self.loaded = False

    def predict_single(self, txn_data: Dict[str, Any]) -> Dict[str, Any]:
        """Performs real-time scoring on a single transaction dictionary."""
        t_start = time.time()
        
        df_single = pd.DataFrame([txn_data])
        
        if "timestamp" not in df_single.columns or not df_single["timestamp"].iloc[0]:
            df_single["timestamp"] = pd.Timestamp.now().isoformat()
            
        # 1. Feature Engineering
        if self.feature_engineer is not None:
            df_feat = self.feature_engineer.transform(df_single)
        else:
            df_feat = df_single.copy()
            df_feat["behavioral_risk_score"] = 0.1
            df_feat["merchant_risk_score"] = 0.03
            df_feat["amount_zscore"] = 0.0
            df_feat["amount_ratio_user_avg"] = 1.0
            
        # Ensure numerical features are populated
        feat_cols = self.feature_names if self.feature_names else [c for c in df_feat.columns if np.issubdtype(df_feat[c].dtype, np.number)]
        
        for fc in feat_cols:
            if fc not in df_feat.columns:
                df_feat[fc] = 0.0
                
        # 2. Scaling & Autoencoder Anomaly Score
        X_scaled = df_feat[feat_cols].values
        if self.preprocessor is not None and self.preprocessor.fitted:
            X_scaled = self.preprocessor.transform_numeric(df_feat)
            
        if self.ae_trainer is not None:
            ae_mse = self.ae_trainer.compute_reconstruction_error(X_scaled)
            ae_score = float(self.threshold_optimizer.normalize_scores(ae_mse)[0])
            ae_feat_errors = self.ae_trainer.compute_feature_reconstruction_error(X_scaled)[0]
        else:
            ae_score = float(np.clip(df_feat.get("amount", pd.Series([50])).iloc[0] / 500.0, 0.0, 1.0))
            ae_feat_errors = None

        # 3. GNN Model Probability & Graph Context
        if self.gnn_trainer is not None:
            graph_data = self.graph_builder.build_graph(df_feat, feature_cols=feat_cols)
            gnn_probs, _ = self.gnn_trainer.predict(graph_data)
            gnn_prob = float(gnn_probs[0])
            subgraph = self.graph_builder.get_transaction_subgraph(str(txn_data.get("transaction_id", "TXN")), radius=2)
        else:
            gnn_prob = 0.10
            subgraph = {"nodes": [], "edges": []}

        # 4. Hybrid Fraud Detector
        behavioral_score = float(df_feat.get("behavioral_risk_score", pd.Series([0.1])).iloc[0])
        merchant_risk = float(df_feat.get("merchant_risk_score", pd.Series([0.03])).iloc[0])
        
        hybrid_res = self.hybrid_detector.calculate_risk(
            gnn_prob=gnn_prob,
            ae_score=ae_score,
            behavioral_score=behavioral_score,
            merchant_risk=merchant_risk
        )
        
        # 5. XAI Explanations
        row_series = df_feat.iloc[0]
        explanations = self.explainer.explain_transaction(
            txn_row=row_series,
            ae_feature_errors=ae_feat_errors,
            graph_subgraph=subgraph,
            hybrid_output=hybrid_res
        )
        
        proc_time_ms = round((time.time() - t_start) * 1000, 2)
        
        return {
            "transaction_id": str(txn_data.get("transaction_id", "TXN")),
            "prediction": hybrid_res["prediction"],
            "risk_score": hybrid_res["risk_score"],
            "risk_level": hybrid_res["risk_level"],
            "gnn_probability": hybrid_res["gnn_probability"],
            "autoencoder_anomaly": hybrid_res["autoencoder_anomaly"],
            "behavioral_score": hybrid_res["behavioral_score"],
            "confidence": hybrid_res["confidence"],
            "recommended_action": hybrid_res["recommended_action"],
            "explanations": explanations,
            "subgraph": subgraph,
            "processing_time_ms": proc_time_ms
        }

inference_service = ModelInferenceService()
