"""
Graph Builder for Credit Card Transactions.
Constructs heterogeneous/homogeneous graphs connecting Customers, Transactions, Merchants, Devices, IPs, and Locations.
Creates edge index tensors for PyTorch/PyG models and NetworkX graphs for visualization and neighbor explainability.
"""

import torch
import pandas as pd
import numpy as np
import networkx as nx
from typing import Dict, Any, Tuple, List

class TransactionGraphBuilder:
    def __init__(self):
        self.node_mapping: Dict[str, int] = {}
        self.reverse_node_mapping: Dict[int, str] = {}
        self.node_types: Dict[int, str] = {}
        self.nx_graph = nx.Graph()

    def build_graph(
        self,
        df: pd.DataFrame,
        feature_cols: List[str],
        target_col: str = "is_fraud"
    ) -> Dict[str, Any]:
        """
        Constructs a transaction network where transactions are linked via shared entities
        (Customer, Merchant, Device, IP, Location).
        Returns a dict containing PyTorch tensors (x, edge_index, y) and graph metadata.
        """
        self.nx_graph.clear()
        self.node_mapping.clear()
        self.reverse_node_mapping.clear()
        self.node_types.clear()
        
        node_counter = 0
        
        # 1. Map Transaction Nodes
        txn_indices = []
        for idx, row in df.iterrows():
            txn_id = str(row["transaction_id"])
            self.node_mapping[txn_id] = node_counter
            self.reverse_node_mapping[node_counter] = txn_id
            self.node_types[node_counter] = "transaction"
            self.nx_graph.add_node(node_counter, type="transaction", label=txn_id)
            txn_indices.append(node_counter)
            node_counter += 1
            
        # 2. Build Feature Matrix for Transactions
        x_txns = df[feature_cols].values.astype(np.float32)

        # 3. Create Entity Nodes & Edges
        edge_list = []
        
        entity_cols = [col for col in ["customer_id", "merchant_id", "device_id", "ip_address", "location"] if col in df.columns]
        
        for e_col in entity_cols:
            entity_nodes = {}
            for idx, row in df.iterrows():
                txn_node = self.node_mapping[str(row["transaction_id"])]
                e_val = f"{e_col.split('_')[0].upper()}_{str(row[e_col])}"
                
                if e_val not in entity_nodes:
                    entity_nodes[e_val] = node_counter
                    self.node_mapping[e_val] = node_counter
                    self.reverse_node_mapping[node_counter] = e_val
                    self.node_types[node_counter] = e_col.split('_')[0]
                    self.nx_graph.add_node(node_counter, type=e_col.split('_')[0], label=e_val)
                    node_counter += 1
                    
                e_node = entity_nodes[e_val]
                
                # Add bi-directional edge (Txn <-> Entity)
                edge_list.append((txn_node, e_node))
                edge_list.append((e_node, txn_node))
                self.nx_graph.add_edge(txn_node, e_node, relation=f"LINKED_{e_col.upper()}")
                
        # 4. Add Direct Temporal/Shared Edges between Transactions sharing Customer or Merchant
        cust_groups = df.groupby("customer_id")["transaction_id"].apply(list)
        for _, tx_ids in cust_groups.items():
            if len(tx_ids) > 1:
                for i in range(len(tx_ids) - 1):
                    n1 = self.node_mapping[str(tx_ids[i])]
                    n2 = self.node_mapping[str(tx_ids[i+1])]
                    edge_list.append((n1, n2))
                    edge_list.append((n2, n1))
                    self.nx_graph.add_edge(n1, n2, relation="SAME_CUSTOMER")

        # Add Self-Loops for all nodes so every node retains its own features
        total_nodes = node_counter
        for n in range(total_nodes):
            edge_list.append((n, n))

        # 5. Expand Feature Matrix X for all Graph Nodes (Zero-padded for non-transaction entities)
        num_features = len(feature_cols)
        x_all = np.zeros((total_nodes, num_features), dtype=np.float32)
        x_all[:len(txn_indices)] = x_txns
        
        # Populate Target Labels
        y_all = np.zeros(total_nodes, dtype=np.int64)
        if target_col in df.columns:
            y_all[:len(txn_indices)] = df[target_col].values
            
        # Convert Edges to PyTorch LongTensor
        if len(edge_list) > 0:
            edge_index = torch.tensor(edge_list, dtype=torch.long).t().contiguous()
        else:
            edge_index = torch.empty((2, 0), dtype=torch.long)

        # Mask for Transaction nodes
        txn_mask = torch.zeros(total_nodes, dtype=torch.bool)
        txn_mask[:len(txn_indices)] = True
        
        return {
            "x": torch.tensor(x_all, dtype=torch.float32),
            "edge_index": edge_index,
            "y": torch.tensor(y_all, dtype=torch.long),
            "txn_mask": txn_mask,
            "num_txn_nodes": len(txn_indices),
            "total_nodes": total_nodes,
            "node_mapping": self.node_mapping,
            "reverse_node_mapping": self.reverse_node_mapping,
            "nx_graph": self.nx_graph
        }

    def get_transaction_subgraph(self, txn_id: str, radius: int = 2) -> Dict[str, Any]:
        """Extracts k-hop ego network around a transaction node for visual analysis & explainability."""
        if txn_id not in self.node_mapping:
            return {"nodes": [], "edges": []}
            
        center_node = self.node_mapping[txn_id]
        subgraph = nx.ego_graph(self.nx_graph, center_node, radius=radius)
        
        nodes_info = []
        for n in subgraph.nodes():
            nodes_info.append({
                "id": str(n),
                "name": self.reverse_node_mapping.get(n, str(n)),
                "type": self.node_types.get(n, "unknown"),
                "is_center": (n == center_node)
            })
            
        edges_info = []
        for u, v, data in subgraph.edges(data=True):
            edges_info.append({
                "source": str(u),
                "target": str(v),
                "relation": data.get("relation", "CONNECTED")
            })
            
        return {"nodes": nodes_info, "edges": edges_info}
