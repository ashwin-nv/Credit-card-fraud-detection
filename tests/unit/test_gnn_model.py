"""
Unit tests for GNN models and GNNTrainer.
"""

import os
import pytest
import torch
import numpy as np
import pandas as pd
from ml.gnn.graph_builder import TransactionGraphBuilder
from ml.gnn.models import FinancialGNNModel
from ml.gnn.trainer import GNNTrainer

def test_gnn_model_forward():
    x = torch.randn(10, 5)
    edge_index = torch.tensor([[0, 1, 2, 3], [1, 2, 3, 0]], dtype=torch.long)
    
    model = FinancialGNNModel(in_features=5, hidden_dim=16, architecture="GAT")
    logits, embeddings = model(x, edge_index)
    probs = torch.softmax(logits, dim=-1)
    
    assert logits.shape == (10, 2)
    assert embeddings.shape == (10, 16)
    assert torch.allclose(probs.sum(dim=-1), torch.ones(10))

def test_gnn_trainer_fit_and_predict(tmp_path):
    df = pd.DataFrame({
        "transaction_id": [f"T{i}" for i in range(20)],
        "customer_id": [f"C{i%5}" for i in range(20)],
        "merchant_id": [f"M{i%3}" for i in range(20)],
        "amount": np.random.uniform(10, 200, 20),
        "is_fraud": [1 if i % 5 == 0 else 0 for i in range(20)]
    })
    
    builder = TransactionGraphBuilder()
    graph_data = builder.build_graph(df, feature_cols=["amount"])
    
    trainer = GNNTrainer(in_features=1, hidden_dim=16, architecture="GraphSAGE")
    history = trainer.fit(graph_data, epochs=5)
    
    assert len(history["loss"]) == 5
    
    probs, embeddings = trainer.predict(graph_data)
    assert len(probs) == 20
    assert len(embeddings) == 20
    assert (probs >= 0.0).all() and (probs <= 1.0).all()
    
    # Test model save & load
    save_path = str(tmp_path / "gnn_model.pt")
    trainer.save(save_path)
    assert os.path.exists(save_path)
    
    trainer_loaded = GNNTrainer(in_features=1, hidden_dim=16, architecture="GraphSAGE")
    trainer_loaded.load(save_path)
    probs_loaded, _ = trainer_loaded.predict(graph_data)
    np.testing.assert_allclose(probs, probs_loaded, rtol=1e-4)
