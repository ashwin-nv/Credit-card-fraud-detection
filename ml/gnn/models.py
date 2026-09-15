"""
Graph Neural Network Architecture (GAT & GraphSAGE) for Credit Card Fraud Detection.
Includes Graph Attention Network (GAT) with multi-head attention and GraphSAGE message aggregation.
Supported with standalone PyTorch Graph Convolution fallbacks for universal execution.
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
from typing import Tuple

class SimpleGraphConvLayer(nn.Module):
    """Fallback PyTorch Graph Convolution Layer (Neighbor Mean Aggregation)."""
    def __init__(self, in_features: int, out_features: int):
        super(SimpleGraphConvLayer, self).__init__()
        self.linear_self = nn.Linear(in_features, out_features)
        self.linear_neigh = nn.Linear(in_features, out_features)

    def forward(self, x: torch.Tensor, edge_index: torch.Tensor) -> torch.Tensor:
        num_nodes = x.size(0)
        h_self = self.linear_self(x)
        
        if edge_index.numel() == 0:
            return h_self
            
        src, dst = edge_index[0], edge_index[1]
        
        # Aggregate neighbor features via scatter mean
        neigh_sum = torch.zeros_like(x).index_add_(0, dst, x[src])
        deg = torch.zeros(num_nodes, 1, device=x.device).index_add_(0, dst, torch.ones(src.size(0), 1, device=x.device))
        deg = torch.clamp(deg, min=1.0)
        neigh_avg = neigh_sum / deg
        
        h_neigh = self.linear_neigh(neigh_avg)
        return h_self + h_neigh


class SimpleGATLayer(nn.Module):
    """Fallback Multi-Head Graph Attention Layer in pure PyTorch."""
    def __init__(self, in_features: int, out_features: int, heads: int = 2):
        super(SimpleGATLayer, self).__init__()
        self.heads = heads
        self.out_per_head = out_features // heads
        self.linear = nn.Linear(in_features, out_features)
        self.attn_src = nn.Parameter(torch.Tensor(1, heads, self.out_per_head))
        self.attn_dst = nn.Parameter(torch.Tensor(1, heads, self.out_per_head))
        nn.init.xavier_uniform_(self.attn_src)
        nn.init.xavier_uniform_(self.attn_dst)

    def forward(self, x: torch.Tensor, edge_index: torch.Tensor) -> torch.Tensor:
        num_nodes = x.size(0)
        h = self.linear(x).view(num_nodes, self.heads, self.out_per_head)
        
        if edge_index.numel() == 0:
            return h.view(num_nodes, -1)
            
        src, dst = edge_index[0], edge_index[1]
        
        alpha_src = (h[src] * self.attn_src).sum(dim=-1)
        alpha_dst = (h[dst] * self.attn_dst).sum(dim=-1)
        edge_alpha = F.leaky_relu(alpha_src + alpha_dst, negative_slope=0.2)
        
        # Softmax over neighborhood edges
        exp_alpha = torch.exp(edge_alpha - edge_alpha.max())
        denom = torch.zeros(num_nodes, self.heads, device=x.device).index_add_(0, dst, exp_alpha) + 1e-6
        weights = exp_alpha / denom[dst]
        
        out = torch.zeros_like(h).index_add_(0, dst, h[src] * weights.unsqueeze(-1))
        return out.view(num_nodes, -1)


class FinancialGNNModel(nn.Module):
    def __init__(
        self,
        in_features: int,
        hidden_dim: int = 64,
        num_classes: int = 2,
        architecture: str = "GAT",
        heads: int = 4,
        dropout: float = 0.2
    ):
        super(FinancialGNNModel, self).__init__()
        self.architecture = architecture
        self.dropout = dropout
        
        if architecture == "GAT":
            self.conv1 = SimpleGATLayer(in_features, hidden_dim, heads=heads)
            self.conv2 = SimpleGATLayer(hidden_dim, hidden_dim // 2, heads=2)
        else: # GraphSAGE
            self.conv1 = SimpleGraphConvLayer(in_features, hidden_dim)
            self.conv2 = SimpleGraphConvLayer(hidden_dim, hidden_dim // 2)
            
        self.fc_embedding = nn.Linear(hidden_dim // 2, 16)
        self.classifier = nn.Linear(16, num_classes)

    def forward(self, x: torch.Tensor, edge_index: torch.Tensor) -> Tuple[torch.Tensor, torch.Tensor]:
        h1 = self.conv1(x, edge_index)
        h1 = F.relu(h1)
        h1 = F.dropout(h1, p=self.dropout, training=self.training)
        
        h2 = self.conv2(h1, edge_index)
        h2 = F.relu(h2)
        
        embedding = F.relu(self.fc_embedding(h2))
        logits = self.classifier(embedding)
        
        return logits, embedding
