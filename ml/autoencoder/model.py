"""
PyTorch Deep Autoencoder for Normality Learning & Anomaly Detection.
Architecture:
Input -> Dense -> BatchNorm -> ReLU -> Dropout -> Latent Bottleneck -> Dense -> ReLU -> Dense -> Reconstruction
"""

import torch
import torch.nn as nn
from typing import List

class DeepAutoencoder(nn.Module):
    def __init__(
        self,
        input_dim: int,
        latent_dim: int = 12,
        hidden_dims: List[int] = None,
        dropout: float = 0.1
    ):
        super(DeepAutoencoder, self).__init__()
        
        if hidden_dims is None:
            hidden_dims = [64, 32]
            
        # Encoder Construction
        encoder_layers = []
        curr_dim = input_dim
        for h_dim in hidden_dims:
            encoder_layers.append(nn.Linear(curr_dim, h_dim))
            encoder_layers.append(nn.BatchNorm1d(h_dim))
            encoder_layers.append(nn.ReLU())
            if dropout > 0:
                encoder_layers.append(nn.Dropout(dropout))
            curr_dim = h_dim
            
        encoder_layers.append(nn.Linear(curr_dim, latent_dim))
        self.encoder = nn.Sequential(*encoder_layers)
        
        # Decoder Construction
        decoder_layers = []
        curr_dim = latent_dim
        for h_dim in reversed(hidden_dims):
            decoder_layers.append(nn.Linear(curr_dim, h_dim))
            decoder_layers.append(nn.BatchNorm1d(h_dim))
            decoder_layers.append(nn.ReLU())
            if dropout > 0:
                decoder_layers.append(nn.Dropout(dropout))
            curr_dim = h_dim
            
        decoder_layers.append(nn.Linear(curr_dim, input_dim))
        self.decoder = nn.Sequential(*decoder_layers)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        latent = self.encoder(x)
        reconstructed = self.decoder(latent)
        return reconstructed

    def encode(self, x: torch.Tensor) -> torch.Tensor:
        return self.encoder(x)
