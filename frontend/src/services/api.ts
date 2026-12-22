import axios from 'axios';
import {
  Transaction,
  FraudAlert,
  DashboardStats,
  ModelMetricsResponse,
  GraphData,
  AuditLog,
  User,
  AuthResponse,
  LoginPayload,
  RegisterPayload
} from '../types';

const API_BASE = '/api/v1';

export const getStoredToken = (): string | null => {
  return localStorage.getItem('fraudguard_token') || sessionStorage.getItem('fraudguard_token');
};

export const setStoredToken = (token: string | null, rememberMe: boolean = true) => {
  if (!token) {
    localStorage.removeItem('fraudguard_token');
    sessionStorage.removeItem('fraudguard_token');
    return;
  }
  if (rememberMe) {
    localStorage.setItem('fraudguard_token', token);
    sessionStorage.removeItem('fraudguard_token');
  } else {
    sessionStorage.setItem('fraudguard_token', token);
    localStorage.removeItem('fraudguard_token');
  }
};

// Add interceptor to include Authorization Bearer header
axios.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Add response interceptor for 401 handling
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token if token is invalid or expired
      if (getStoredToken()) {
        setStoredToken(null);
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const api = {
  // Authentication
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const res = await axios.post(`${API_BASE}/auth/login`, payload);
    return res.data;
  },

  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const res = await axios.post(`${API_BASE}/auth/register`, payload);
    return res.data;
  },

  getMe: async (): Promise<User> => {
    const res = await axios.get(`${API_BASE}/auth/me`);
    return res.data;
  },

  logout: async (): Promise<void> => {
    try {
      await axios.post(`${API_BASE}/auth/logout`);
    } catch {
      // Ignore network/auth errors during logout call
    } finally {
      setStoredToken(null);
    }
  },

  // Stats & Dashboard
  getStats: async (): Promise<DashboardStats> => {
    const res = await axios.get(`${API_BASE}/dashboard/stats`);
    return res.data;
  },

  // Transactions
  getTransactions: async (params?: { skip?: number; limit?: number; search?: string; risk_level?: string; prediction?: string }) => {
    const res = await axios.get(`${API_BASE}/transactions`, { params });
    return res.data;
  },

  getTransactionById: async (id: string): Promise<Transaction> => {
    const res = await axios.get(`${API_BASE}/transactions/${id}`);
    return res.data;
  },

  // Fraud Alerts
  getAlerts: async (params?: { skip?: number; limit?: number; status?: string; risk_level?: string }) => {
    const res = await axios.get(`${API_BASE}/alerts`, { params });
    return res.data;
  },

  updateAlertAction: async (alertId: string, action: string, notes?: string): Promise<FraudAlert> => {
    const res = await axios.post(`${API_BASE}/alerts/${alertId}/action`, { action, notes });
    return res.data;
  },

  // Graph Subgraph Visualization
  getGraphData: async (transactionId: string): Promise<GraphData> => {
    const res = await axios.get(`${API_BASE}/graph/${transactionId}`);
    return res.data;
  },

  // Model Metrics & Active Config
  getModelMetrics: async (): Promise<ModelMetricsResponse> => {
    const res = await axios.get(`${API_BASE}/model-metrics`);
    return res.data;
  },

  getModelsInfo: async () => {
    const res = await axios.get(`${API_BASE}/models`);
    return res.data;
  },

  // Stream Simulation Controls
  startSimulation: async () => {
    const res = await axios.post(`${API_BASE}/simulation/start`);
    return res.data;
  },

  stopSimulation: async () => {
    const res = await axios.post(`${API_BASE}/simulation/stop`);
    return res.data;
  },

  getSimulationStatus: async () => {
    const res = await axios.get(`${API_BASE}/simulation/status`);
    return res.data;
  },

  // Audit Logs
  getAuditLogs: async (): Promise<{ items: AuditLog[]; total: number }> => {
    const res = await axios.get(`${API_BASE}/audit-logs`);
    return res.data;
  }
};
