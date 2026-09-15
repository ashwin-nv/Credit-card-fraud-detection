"""
Master Reproducible Model Training & Evaluation Pipeline.
Trains Preprocessor, Autoencoder, GNN, Tabular Baselines,
and Hybrid Fraud Detector.

Generates comprehensive comparative metrics across all models
and saves deployment artifacts.
"""

import os
import sys
import json
import pickle
import numpy as np
import pandas as pd
import torch

sys.path.insert(
    0,
    os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..")
    )
)

from ml.preprocessing.pipeline import DataPreprocessingPipeline
from ml.features.feature_engineer import FeatureEngineer
from ml.autoencoder.trainer import AutoencoderTrainer
from ml.autoencoder.threshold_optimizer import AnomalyThresholdOptimizer
from ml.gnn.graph_builder import TransactionGraphBuilder
from ml.gnn.trainer import GNNTrainer
from ml.hybrid.risk_engine import HybridFraudDetector
from ml.evaluation.benchmark import ModelBenchmarkSuite


def run_training_pipeline(
    data_path: str = "data/raw/creditcard_sample.csv",
    output_dir: str = "ml/artifacts"
):
    print("=" * 70)
    print("STARTING FULL REPRODUCIBLE ML & GNN TRAINING PIPELINE")
    print("=" * 70)

    os.makedirs(output_dir, exist_ok=True)

    # =========================================================
    # 1. Load Dataset
    # =========================================================

    if not os.path.exists(data_path):
        print(
            f"Data file {data_path} not found. "
            "Running synthetic generator..."
        )

        from scripts.generate_sample_data import main as generate_main

        generate_main()

    df = pd.read_csv(data_path)

    print(
        f"Dataset loaded successfully: "
        f"{len(df)} transactions."
    )

    # =========================================================
    # 2. Data Cleaning & Temporal Split
    # =========================================================

    preprocessor = DataPreprocessingPipeline(
        target_col="is_fraud",
        time_col="timestamp"
    )

    df_clean = preprocessor.clean_data(df)

    df_train, df_val, df_test = preprocessor.split_temporal(
        df_clean,
        train_ratio=0.70,
        val_ratio=0.15
    )

    # =========================================================
    # 3. Feature Engineering
    # =========================================================

    print("Fitting Feature Engineering Engine...")

    fe = FeatureEngineer()

    fe.fit(
        df_train,
        target_col="is_fraud"
    )

    df_train_feat = fe.transform(df_train)
    df_val_feat = fe.transform(df_val)
    df_test_feat = fe.transform(df_test)

    feature_cols = fe.get_feature_names(
        df_train_feat
    )

    print(
        f"Engineered Features ({len(feature_cols)}): "
        f"{feature_cols}"
    )

    # =========================================================
    # 4. Feature Scaling
    # =========================================================

    X_train_raw = (
        df_train_feat[feature_cols].values
    )

    X_val_raw = (
        df_val_feat[feature_cols].values
    )

    X_test_raw = (
        df_test_feat[feature_cols].values
    )

    X_train = preprocessor.fit_transform_numeric(
        df_train_feat,
        feature_cols
    )

    X_val = preprocessor.transform_numeric(
        df_val_feat
    )

    X_test = preprocessor.transform_numeric(
        df_test_feat
    )

    y_train = df_train_feat[
        "is_fraud"
    ].values

    y_val = df_val_feat[
        "is_fraud"
    ].values

    y_test = df_test_feat[
        "is_fraud"
    ].values

    # =========================================================
    # 5. Autoencoder Model Training
    # =========================================================

    # Train only on legitimate transactions

    print(
        "\n--- Training Deep Autoencoder "
        "on Legitimate Transactions ---"
    )

    X_train_legit = X_train[
        y_train == 0
    ]

    ae_trainer = AutoencoderTrainer(
        input_dim=len(feature_cols),
        latent_dim=12,
        hidden_dims=[64, 32],
        learning_rate=0.001
    )

    ae_history = ae_trainer.fit(
        X_train_legit,
        epochs=15,
        batch_size=128
    )

    # ---------------------------------------------------------
    # Compute Validation Anomaly Errors
    # & Calibrate Threshold
    # ---------------------------------------------------------

    ae_errors_val = (
        ae_trainer.compute_reconstruction_error(
            X_val
        )
    )

    threshold_optimizer = AnomalyThresholdOptimizer(
        strategy="validation_pr_auc",
        beta=2.0
    )

    opt_thresh = threshold_optimizer.fit(
        ae_errors_val,
        y_val
    )

    print(
        f"Autoencoder Optimal Anomaly Threshold: "
        f"{opt_thresh:.6f}"
    )

    # ---------------------------------------------------------
    # Autoencoder Test Predictions
    # ---------------------------------------------------------

    ae_errors_test = (
        ae_trainer.compute_reconstruction_error(
            X_test
        )
    )

    ae_test_scores = (
        threshold_optimizer.normalize_scores(
            ae_errors_test
        )
    )

    # =========================================================
    # 6. Graph Construction & GNN Training
    # =========================================================

    print(
        "\n--- Constructing Transaction Network "
        "& Training GNN ---"
    )

    graph_builder = TransactionGraphBuilder()

    # ---------------------------------------------------------
    # Create ONE graph containing train + validation + test.
    #
    # The graph structure is visible to the GNN, but labels from
    # validation/test are NOT used during training.
    # ---------------------------------------------------------

    df_train_gnn = df_train_feat.copy()
    df_val_gnn = df_val_feat.copy()
    df_test_gnn = df_test_feat.copy()

    # Use scaled features

    df_train_gnn[feature_cols] = X_train
    df_val_gnn[feature_cols] = X_val
    df_test_gnn[feature_cols] = X_test

    # ---------------------------------------------------------
    # Combine all transactions into one graph
    # ---------------------------------------------------------

    df_all_gnn = pd.concat(
        [
            df_train_gnn,
            df_val_gnn,
            df_test_gnn
        ],
        ignore_index=True
    )

    # ---------------------------------------------------------
    # Build full graph
    # ---------------------------------------------------------

    graph_data = graph_builder.build_graph(
        df_all_gnn,
        feature_cols=feature_cols
    )

    # ---------------------------------------------------------
    # Create training mask.
    #
    # First N transaction nodes belong to training data.
    # Validation and test transaction labels are not used.
    # ---------------------------------------------------------

    num_train = len(df_train_gnn)
    num_val = len(df_val_gnn)
    num_test = len(df_test_gnn)

    train_mask = torch.zeros(
        graph_data["total_nodes"],
        dtype=torch.bool
    )

    train_mask[:num_train] = True

    # ---------------------------------------------------------
    # Train GNN
    # ---------------------------------------------------------

    gnn_trainer = GNNTrainer(
        in_features=len(feature_cols),
        hidden_dim=64,
        architecture="GAT",
        learning_rate=0.001,
        dropout=0.2
    )

    gnn_history = gnn_trainer.fit(
        graph_data,
        epochs=50,
        pos_weight=6.0,
        train_mask=train_mask
    )

    # ---------------------------------------------------------
    # Get predictions for ALL transaction nodes.
    # ---------------------------------------------------------

    (
        gnn_all_probs,
        gnn_all_embeddings
    ) = gnn_trainer.predict(
        graph_data
    )

    # ---------------------------------------------------------
    # Extract only TEST transaction predictions.
    #
    # Transaction order:
    #
    #   0 : num_train - 1
    #       TRAIN
    #
    #   num_train : num_train + num_val - 1
    #       VALIDATION
    #
    #   num_train + num_val : end
    #       TEST
    # ---------------------------------------------------------

    test_start = num_train + num_val
    test_end = test_start + num_test

    gnn_test_probs = gnn_all_probs[
        test_start:test_end
    ]

    gnn_test_embeddings = gnn_all_embeddings[
        test_start:test_end
    ]

    print(
        f"GNN graph nodes: "
        f"{graph_data['total_nodes']}"
    )

    print(
        f"GNN transactions: "
        f"{graph_data['num_txn_nodes']}"
    )

    print(
        f"GNN training transactions: "
        f"{num_train}"
    )

    print(
        f"GNN validation transactions: "
        f"{num_val}"
    )

    print(
        f"GNN test transactions: "
        f"{num_test}"
    )

    # =========================================================
    # 7. Train Baseline Tabular Classifiers
    # =========================================================

    print(
        "\n--- Training Tabular Baseline Models "
        "(LR, RF, XGBoost) ---"
    )

    benchmark = ModelBenchmarkSuite()

    benchmark.train_baselines(
        X_train,
        y_train
    )

    baseline_metrics = (
        benchmark.evaluate_baselines(
            X_test,
            y_test
        )
    )

    # =========================================================
    # 8. Hybrid Fraud Scoring Engine
    # =========================================================

    print(
        "\n--- Computing Hybrid GNN + Autoencoder "
        "Risk Scores ---"
    )

    hybrid_detector = HybridFraudDetector()

    behavioral_test_scores = (
        df_test_feat[
            "behavioral_risk_score"
        ].values
    )

    merchant_test_risks = (
        df_test_feat[
            "merchant_risk_score"
        ].values
    )

    hybrid_results = (
        hybrid_detector.predict_batch(
            gnn_probs=gnn_test_probs,
            ae_scores=ae_test_scores,
            behavioral_scores=behavioral_test_scores,
            merchant_risks=merchant_test_risks
        )
    )

    hybrid_probs = np.array(
        [
            r["risk_score"]
            for r in hybrid_results
        ]
    )

    # =========================================================
    # 9. Evaluate & Benchmark All Models
    # =========================================================

    all_metrics = {}

    for b_name, b_met in baseline_metrics.items():
        all_metrics[b_name] = b_met

    # ---------------------------------------------------------
    # Autoencoder Metrics
    # ---------------------------------------------------------

    all_metrics["Autoencoder"] = (
        benchmark.compute_metrics(
            y_test,
            ae_test_scores,
            threshold=0.5
        )
    )

    # ---------------------------------------------------------
    # GNN Metrics
    # ---------------------------------------------------------

    all_metrics["GNN (GAT)"] = (
        benchmark.compute_metrics(
            y_test,
            gnn_test_probs,
            threshold=0.5
        )
    )

    # ---------------------------------------------------------
    # Hybrid Metrics
    # ---------------------------------------------------------

    all_metrics["Hybrid GNN + Autoencoder"] = (
        benchmark.compute_metrics(
            y_test,
            hybrid_probs,
            threshold=0.45
        )
    )

    # =========================================================
    # Financial Cost Impact Analysis
    # =========================================================

    hybrid_preds = (
        hybrid_probs >= 0.45
    ).astype(int)

    test_amounts = (
        df_test_feat[
            "amount"
        ].values
    )

    financial_impact = (
        benchmark.compute_financial_impact(
            y_test,
            hybrid_preds,
            test_amounts
        )
    )

    # =========================================================
    # Print Comparative Benchmark Table
    # =========================================================

    print("\n" + "=" * 80)

    print(
        f"{'MODEL':<28} | "
        f"{'PRECISION':<9} | "
        f"{'RECALL':<8} | "
        f"{'F1-SCORE':<8} | "
        f"{'ROC-AUC':<8} | "
        f"{'PR-AUC':<8}"
    )

    print("-" * 80)

    for model_name, m in all_metrics.items():

        print(
            f"{model_name:<28} | "
            f"{m['precision']:<9.4f} | "
            f"{m['recall']:<8.4f} | "
            f"{m['f1_score']:<8.4f} | "
            f"{m['roc_auc']:<8.4f} | "
            f"{m['pr_auc']:<8.4f}"
        )

    print("=" * 80)

    # =========================================================
    # Financial Impact
    # =========================================================

    print("\nFinancial Impact (Hybrid Model):")

    print(
        f" Total Fraud Value: "
        f"${financial_impact['total_fraud_value']:,.2f}"
    )

    print(
        f" Prevented Fraud Value: "
        f"${financial_impact['prevented_fraud_value']:,.2f}"
    )

    print(
        f" Simulated Net Savings: "
        f"${financial_impact['net_simulated_savings']:,.2f} "
        f"({financial_impact['savings_percentage']}%)"
    )

    # =========================================================
    # 10. Save Model Artifacts
    # =========================================================

    print(
        f"\nSaving model artifacts to "
        f"{output_dir}..."
    )

    # ---------------------------------------------------------
    # Save Autoencoder
    # ---------------------------------------------------------

    ae_trainer.save(
        os.path.join(
            output_dir,
            "autoencoder_model.pt"
        )
    )

    # ---------------------------------------------------------
    # Save GNN
    # ---------------------------------------------------------

    gnn_trainer.save(
        os.path.join(
            output_dir,
            "gnn_model.pt"
        )
    )

    # ---------------------------------------------------------
    # Save Preprocessor
    # ---------------------------------------------------------

    with open(
        os.path.join(
            output_dir,
            "preprocessor.pkl"
        ),
        "wb"
    ) as f:

        pickle.dump(
            preprocessor,
            f
        )

    # ---------------------------------------------------------
    # Save Feature Engineer
    # ---------------------------------------------------------

    with open(
        os.path.join(
            output_dir,
            "feature_engineer.pkl"
        ),
        "wb"
    ) as f:

        pickle.dump(
            fe,
            f
        )

    # ---------------------------------------------------------
    # Save Baseline Models
    # ---------------------------------------------------------

    with open(
        os.path.join(
            output_dir,
            "baseline_models.pkl"
        ),
        "wb"
    ) as f:

        pickle.dump(
            benchmark.baseline_models,
            f
        )

    # ---------------------------------------------------------
    # Save Results & Metadata
    # ---------------------------------------------------------

    meta_results = {
        "feature_names": feature_cols,
        "autoencoder_threshold": float(opt_thresh),
        "metrics": all_metrics,
        "financial_impact": financial_impact
    }

    with open(
        os.path.join(
            output_dir,
            "model_results.json"
        ),
        "w"
    ) as f:

        json.dump(
            meta_results,
            f,
            indent=2
        )

    print(
        "\nTRAINING PIPELINE SUCCESSFULLY COMPLETED!"
    )

    return meta_results


# =============================================================
# Main Entry Point
# =============================================================

if __name__ == "__main__":
    run_training_pipeline()