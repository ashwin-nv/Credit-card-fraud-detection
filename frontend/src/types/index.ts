export interface ExplanationFactor {
  factor: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
}

export interface Transaction {
  id: string;
  customer_id: string;
  bank_name: string;
  merchant_id: string;
  amount: number;
  timestamp: string;
  device_id?: string;
  ip_address?: string;
  location?: string;
  prediction: 'LEGITIMATE' | 'SUSPICIOUS' | 'FRAUD';
  risk_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  gnn_probability: number;
  autoencoder_anomaly: number;
  behavioral_score: number;
  confidence: number;
  recommended_action: 'ALLOW' | 'REVIEW' | 'BLOCK';
  explanations?: ExplanationFactor[];
  processing_time_ms: number;
}

export interface FraudAlert {
  id: string;
  transaction_id: string;
  customer_id: string;
  merchant_id: string;
  amount: number;
  risk_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  detected_at: string;
  status: 'PENDING' | 'INVESTIGATING' | 'REVIEWED' | 'BLOCKED' | 'DISMISSED';
  reasons: ExplanationFactor[];
  recommended_action: string;
}

export interface DashboardStats {
  total_transactions: number;
  fraud_detected: number;
  suspicious_detected: number;
  fraud_rate: number;
  amount_at_risk: number;
  blocked_transactions: number;
  pending_reviews: number;
  false_positive_rate: number;
  avg_latency_ms: number;
  transactions_per_sec: number;
}

export interface MetricItem {
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  pr_auc: number;
  fpr: number;
  fnr: number;
  confusion_matrix: { TN: number; FP: number; FN: number; TP: number };
  optimal_threshold?: number;
}

export interface ModelMetricsResponse {
  metrics: Record<string, MetricItem>;
  financial_impact: {
    total_transaction_value: number;
    total_fraud_value: number;
    prevented_fraud_value: number;
    missed_fraud_loss: number;
    false_positive_review_cost: number;
    net_simulated_savings: number;
    savings_percentage: number;
  };
}

export interface GraphNode {
  id: string;
  name: string;
  type: string;
  is_center: boolean;
  risk?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  relation: string;
}

export interface GraphData {
  transaction_id: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface AuditLog {
  id: number;
  timestamp: string;
  actor: string;
  action: string;
  target_id: string;
  previous_status?: string;
  new_status?: string;
  details?: string;
}

export interface User {
  id: string;
  full_name: string;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface LoginPayload {
  username_or_email: string;
  password: string;
}

export interface RegisterPayload {
  full_name: string;
  email: string;
  username: string;
  password: string;
  role?: string;
}

