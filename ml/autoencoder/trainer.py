"""
Trainer for Deep Autoencoder.
Trains primarily on legitimate transactions (y == 0) to learn normal transaction behavior,
calculates reconstruction error (MSE), and exports model weights and metrics.
"""

import os
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, TensorDataset
import numpy as np
from typing import Tuple, Dict, Any

from ml.autoencoder.model import DeepAutoencoder

class AutoencoderTrainer:
    def __init__(
        self,
        input_dim: int,
        latent_dim: int = 12,
        hidden_dims: list = None,
        dropout: float = 0.1,
        learning_rate: float = 0.001,
        seed: int = 42
    ):
        torch.manual_seed(seed)
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model = DeepAutoencoder(
            input_dim=input_dim,
            latent_dim=latent_dim,
            hidden_dims=hidden_dims,
            dropout=dropout
        ).to(self.device)
        
        self.optimizer = optim.Adam(self.model.parameters(), lr=learning_rate)
        self.criterion = nn.MSELoss(reduction='none')

    def fit(
        self,
        X_legit: np.ndarray,
        epochs: int = 20,
        batch_size: int = 128
    ) -> Dict[str, list]:
        """Trains autoencoder on legitimate transaction features."""
        self.model.train()
        tensor_x = torch.tensor(X_legit, dtype=torch.float32)
        dataset = TensorDataset(tensor_x)
        drop_last = len(X_legit) > batch_size
        loader = DataLoader(dataset, batch_size=batch_size, shuffle=True, drop_last=drop_last)
        
        history = {"loss": []}
        
        for epoch in range(epochs):
            epoch_loss = 0.0
            for (batch_x,) in loader:
                batch_x = batch_x.to(self.device)
                self.optimizer.zero_grad()
                reconstructed = self.model(batch_x)
                loss = self.criterion(reconstructed, batch_x).mean()
                loss.backward()
                self.optimizer.step()
                epoch_loss += loss.item() * len(batch_x)
                
            avg_loss = epoch_loss / len(X_legit)
            history["loss"].append(avg_loss)
            
        return history

    def compute_reconstruction_error(self, X: np.ndarray) -> np.ndarray:
        """Calculates per-sample MSE reconstruction error."""
        self.model.eval()
        with torch.no_grad():
            tensor_x = torch.tensor(X, dtype=torch.float32).to(self.device)
            reconstructed = self.model(tensor_x)
            mse_per_sample = torch.mean((tensor_x - reconstructed) ** 2, dim=1).cpu().numpy()
        return mse_per_sample

    def compute_feature_reconstruction_error(self, X: np.ndarray) -> np.ndarray:
        """Calculates per-feature squared error matrix (samples x features) for explainability."""
        self.model.eval()
        with torch.no_grad():
            tensor_x = torch.tensor(X, dtype=torch.float32).to(self.device)
            reconstructed = self.model(tensor_x)
            sq_err_matrix = ((tensor_x - reconstructed) ** 2).cpu().numpy()
        return sq_err_matrix

    def save(self, filepath: str):
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        torch.save(self.model.state_dict(), filepath)

    def load(self, filepath: str):
        self.model.load_state_dict(torch.load(filepath, map_location=self.device))
        self.model.eval()
