"""
Integration Tests for ML & GNN Pipeline.
"""

import pytest
import os
import sys
import numpy as np
import pandas as pd

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from scripts.generate_sample_data import generate_transactions
from ml.preprocessing.pipeline import DataPreprocessingPipeline
from ml.features.feature_engineer import FeatureEngineer
from ml.autoencoder.trainer import AutoencoderTrainer
from ml.autoencoder.threshold_optimizer import AnomalyThresholdOptimizer
from ml.gnn.graph_builder import TransactionGraphBuilder
from ml.gnn.trainer import GNNTrainer
from ml.hybrid.risk_engine import HybridFraudDetector
from ml.explainability.explainer import FraudExplanationEngine

def test_full_ml_integration_pipeline():
    # 1. Generate Data
    df_raw = generate_transactions(num_transactions=150, fraud_ratio=0.10, seed=42)
    assert len(df_raw) == 150
    
    # 2. Preprocess & Split
    pipeline = DataPreprocessingPipeline(target_col="is_fraud", time_col="timestamp")
    df_clean = pipeline.clean_data(df_raw)
    df_train, df_val, df_test = pipeline.split_temporal(df_clean, train_ratio=0.7, val_ratio=0.15)
    
    # 3. Feature Engineering
    fe = FeatureEngineer()
    fe.fit(df_train)
    df_train_feat = fe.transform(df_train)
    df_test_feat = fe.transform(df_test)
    feature_cols = fe.get_feature_names(df_train_feat)
    
    # 4. Scaling
    X_train = pipeline.fit_transform_numeric(df_train_feat, feature_cols)
    X_test = pipeline.transform_numeric(df_test_feat)
    y_train = df_train_feat["is_fraud"].values
    
    # 5. Autoencoder Anomaly Detection
    X_train_legit = X_train[y_train == 0]
    ae_trainer = AutoencoderTrainer(input_dim=len(feature_cols), latent_dim=4, hidden_dims=[16, 8])
    ae_trainer.fit(X_train_legit, epochs=3, batch_size=32)
    ae_errors = ae_trainer.compute_reconstruction_error(X_test)
    
    optimizer = AnomalyThresholdOptimizer(strategy="percentile")
    optimizer.fit(ae_errors)
    ae_scores = optimizer.normalize_scores(ae_errors)
    
    # 6. Graph Construction & GNN
    graph_builder = TransactionGraphBuilder()
    graph_data = graph_builder.build_graph(df_test_feat, feature_cols=feature_cols)
    
    gnn_trainer = GNNTrainer(in_features=len(feature_cols), hidden_dim=16, architecture="GAT")
    gnn_trainer.fit(graph_data, epochs=3)
    gnn_probs, embeddings = gnn_trainer.predict(graph_data)
    
    # 7. Hybrid Risk Engine
    hybrid = HybridFraudDetector()
    results = hybrid.predict_batch(
        gnn_probs=gnn_probs,
        ae_scores=ae_scores,
        behavioral_scores=df_test_feat["behavioral_risk_score"].values,
        merchant_risks=df_test_feat["merchant_risk_score"].values
    )
    assert len(results) == len(df_test)
    
    # 8. XAI Explanations
    explainer = FraudExplanationEngine(feature_names=feature_cols)
    explanations = explainer.explain_transaction(df_test_feat.iloc[0], hybrid_output=results[0])
    assert len(explanations) > 0
