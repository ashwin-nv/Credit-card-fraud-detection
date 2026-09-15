"""
Trainer for Financial Graph Neural Networks.

Handles supervised node classification on transaction graph nodes,
class imbalance, training masks, and node embedding extraction.
"""

import os
import torch
import torch.nn as nn
import torch.optim as optim
import numpy as np
from typing import Dict, Any, Tuple

from ml.gnn.models import FinancialGNNModel


class GNNTrainer:
    def __init__(
        self,
        in_features: int,
        hidden_dim: int = 64,
        architecture: str = "GAT",
        learning_rate: float = 0.001,
        dropout: float = 0.2,
        seed: int = 42
    ):
        torch.manual_seed(seed)

        self.device = torch.device(
            "cuda" if torch.cuda.is_available() else "cpu"
        )

        self.model = FinancialGNNModel(
            in_features=in_features,
            hidden_dim=hidden_dim,
            architecture=architecture,
            dropout=dropout
        ).to(self.device)

        self.optimizer = optim.Adam(
            self.model.parameters(),
            lr=learning_rate,
            weight_decay=1e-4
        )

    def fit(
        self,
        graph_data: Dict[str, Any],
        epochs: int = 50,
        pos_weight: float = 6.0,
        train_mask: torch.Tensor = None
    ) -> Dict[str, list]:
        """
        Train GNN using only the nodes selected by train_mask.

        If train_mask is not supplied, the original transaction mask
        is used for backward compatibility.
        """

        self.model.train()

        x = graph_data["x"].to(self.device)
        edge_index = graph_data["edge_index"].to(self.device)
        y = graph_data["y"].to(self.device)

        if train_mask is None:
            train_mask = graph_data["txn_mask"]

        train_mask = train_mask.to(self.device)

        # Class-weighted cross entropy for fraud imbalance
        weights = torch.tensor(
            [1.0, pos_weight],
            dtype=torch.float32,
            device=self.device
        )

        criterion = nn.CrossEntropyLoss(
            weight=weights
        )

        history = {
            "loss": []
        }

        for epoch in range(epochs):

            self.optimizer.zero_grad()

            logits, embeddings = self.model(
                x,
                edge_index
            )

            # IMPORTANT:
            # Calculate loss ONLY on training transaction nodes using raw logits.
            loss = criterion(
                logits[train_mask],
                y[train_mask]
            )

            loss.backward()

            self.optimizer.step()

            history["loss"].append(
                float(loss.item())
            )

        return history

    def predict(
        self,
        graph_data: Dict[str, Any]
    ) -> Tuple[np.ndarray, np.ndarray]:
        """
        Returns fraud probabilities and embeddings
        for transaction nodes.
        """

        self.model.eval()

        with torch.no_grad():

            x = graph_data["x"].to(self.device)

            edge_index = graph_data[
                "edge_index"
            ].to(self.device)

            txn_mask = graph_data[
                "txn_mask"
            ].to(self.device)

            logits, embeddings = self.model(
                x,
                edge_index
            )
            probs = torch.softmax(logits, dim=-1)

            fraud_probs = (
                probs[txn_mask][:, 1]
                .cpu()
                .numpy()
            )

            txn_embeddings = (
                embeddings[txn_mask]
                .cpu()
                .numpy()
            )

        return (
            fraud_probs,
            txn_embeddings
        )

    def save(self, filepath: str):

        directory = os.path.dirname(
            filepath
        )

        if directory:
            os.makedirs(
                directory,
                exist_ok=True
            )

        torch.save(
            self.model.state_dict(),
            filepath
        )

    def load(self, filepath: str):

        self.model.load_state_dict(
            torch.load(
                filepath,
                map_location=self.device
            )
        )

        self.model.eval()