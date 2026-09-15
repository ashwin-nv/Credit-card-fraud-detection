"""
Unit tests for Deep Autoencoder and Threshold Optimizer.
"""

import os
import pytest
import numpy as np
from ml.autoencoder.model import DeepAutoencoder
from ml.autoencoder.trainer import AutoencoderTrainer
from ml.autoencoder.threshold_optimizer import AnomalyThresholdOptimizer

def test_autoencoder_forward_shape():
    model = DeepAutoencoder(input_dim=20, latent_dim=8, hidden_dims=[32, 16])
    import torch
    x = torch.randn(10, 20)
    out = model(x)
    assert out.shape == (10, 20)

def test_autoencoder_trainer_training(tmp_path):
    np.random.seed(42)
    # Generate mock normal features
    X_legit = np.random.normal(loc=0.0, scale=1.0, size=(100, 15))
    
    trainer = AutoencoderTrainer(input_dim=15, latent_dim=6, hidden_dims=[32, 16])
    history = trainer.fit(X_legit, epochs=5, batch_size=32)
    
    assert len(history["loss"]) == 5
    assert history["loss"][-1] < history["loss"][0]
    
    # Compute reconstruction errors
    errors = trainer.compute_reconstruction_error(X_legit)
    assert len(errors) == 100
    assert (errors >= 0).all()
    
    # Test saving & loading
    save_path = str(tmp_path / "ae_model.pt")
    trainer.save(save_path)
    assert os.path.exists(save_path)
    
    trainer_loaded = AutoencoderTrainer(input_dim=15, latent_dim=6, hidden_dims=[32, 16])
    trainer_loaded.load(save_path)
    errors_loaded = trainer_loaded.compute_reconstruction_error(X_legit)
    np.testing.assert_allclose(errors, errors_loaded, rtol=1e-4)

def test_threshold_optimizer():
    np.random.seed(42)
    errors_val = np.concatenate([np.random.normal(0.01, 0.005, 90), np.random.normal(0.15, 0.03, 10)])
    y_val = np.array([0]*90 + [1]*10)
    
    optimizer = AnomalyThresholdOptimizer(strategy="validation_pr_auc", beta=2.0)
    thresh = optimizer.fit(errors_val, y_val)
    
    assert thresh > 0.01
    assert thresh < 0.20
    
    preds = optimizer.predict(errors_val)
    assert len(preds) == 100
    
    norm_scores = optimizer.normalize_scores(errors_val)
    assert (norm_scores >= 0.0).all() and (norm_scores <= 1.0).all()
