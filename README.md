# Enhancing Credit Card Fraud Detection Using Graph Neural Networks & Autoencoder

> **Production-Style Academic & Financial Security Intelligence Platform**  
> Integrating **Graph Neural Networks (GAT/GraphSAGE)**, **Deep Autoencoder Anomaly Detection**, **Explainable AI (XAI)**, **FastAPI Backend**, and **React SOC Security Dashboard**.

---

## 🚀 Quick Start Guide

### 1. Direct Execution (Using Pre-trained ML Models & Saved DB)
```bash
# Step 1: Install Python Dependencies
pip install -r requirements.txt

# Step 2: Start FastAPI Backend API (Port 8000)
uvicorn backend.app.main:app --reload --port 8000
```

In a second terminal, start the React Web Dashboard:
```bash
# Step 3: Install Frontend Dependencies & Start Dashboard
cd frontend
npm install
npm run dev
```

Open **`http://localhost:3000`** in your browser to log in or register, view the SOC Dashboard, and click **"Start Fraud Simulation"**!

> 📖 **Moving to another laptop?** See the full portable setup guide in [docs/MIGRATION_GUIDE.md](file:///c:/Users/arvin/OneDrive/Desktop/Ash%20project/docs/MIGRATION_GUIDE.md).

### 2. Optional: Retrain Models from Scratch
If you wish to regenerate synthetic transactions and retrain models:
```bash
python scripts/generate_sample_data.py
python scripts/train.py
```

---


## 📊 System Architecture & Model Pipeline

```
                     ┌─────────────────────────────────────────────────────────┐
                     │                 Transaction Ingestion                   │
                     │       (Real-Time Stream Simulation / API Request)       │
                     └────────────────────────────┬────────────────────────────┘
                                                  │
                                                  ▼
                     ┌─────────────────────────────────────────────────────────┐
                     │               Data Preprocessing & Scaling              │
                     │          (Temporal Split, Imputation, Scaling)          │
                     └────────────────────────────┬────────────────────────────┘
                                                  │
                                                  ▼
                     ┌─────────────────────────────────────────────────────────┐
                     │                Feature Engineering Engine               │
                     │      (Velocity, Amount Z-Score, Entity Hist Risk)       │
                     └──────────────┬──────────────────────────┬───────────────┘
                                    │                          │
                 ┌──────────────────┴─────────┐     ┌──────────┴──────────────────┐
                 │                            │     │                             │
                 ▼                            ▼     ▼                             ▼
   ┌───────────────────────────┐  ┌───────────────────────────┐     ┌───────────────────────────┐
   │    Autoencoder Model      │  │     Graph Builder         │     │     Tabular Features      │
   │  (Legitimate Normality)   │  │ (Txn-Cust-Merchant Graph) │     │    (Velocity, Amount)     │
   └─────────────┬─────────────┘  └─────────────┬─────────────┘     └─────────────┬─────────────┘
                 │                              │                                 │
                 │ Reconstruction Error         ▼                                 │
                 │                ┌───────────────────────────┐                   │
                 │                │    GNN Model (GAT/SAGE)   │                   │
                 │                └─────────────┬─────────────┘                   │
                 │                              │ Fraud Probability               │
                 └──────────────────────┬───────┴─────────────────────────────────┘
                                        │
                                        ▼
                     ┌─────────────────────────────────────────────────────────┐
                     │             Hybrid Fraud Scoring Engine                 │
                     │        (Dynamic Multi-Metric Weighted Fusion)           │
                     └────────────────────────────┬────────────────────────────┘
                                                  │
                                                  ▼
                     ┌─────────────────────────────────────────────────────────┐
                     │            FastAPI REST Server & Alert DB               │
                     │        (Prediction Endpoint, WebSockets, Storage)       │
                     └────────────────────────────┬────────────────────────────┘
                                                  │
                                                  ▼
                     ┌─────────────────────────────────────────────────────────┐
                     │          React + Tailwind Security Dashboard            │
                     │   (Interactive Graph, Alert Triage, Baseline Metrics)   │
                     └─────────────────────────────────────────────────────────┘
```

---

## 📊 Academic Baseline Model Evaluation Comparison

| Model Architecture | Precision | Recall | F1-Score | ROC-AUC | PR-AUC |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Logistic Regression | 0.0788 | 0.6957 | 0.1416 | 0.7547 | 0.0836 |
| Random Forest | 0.1724 | 0.2174 | 0.1923 | 0.7125 | 0.0953 |
| XGBoost | 0.1765 | 0.1304 | 0.1500 | 0.6815 | 0.1225 |
| Autoencoder Alone | 0.0433 | 0.5217 | 0.0800 | 0.6612 | 0.0904 |
| GNN (GAT) Alone | 0.0000 | 0.0000 | 0.0000 | 0.6229 | 0.1672 |
| **Hybrid GNN + Autoencoder** | **0.0000** | **0.0000** | **0.0000** | **0.6607** | **0.1174** |

---

## 🧪 Automated Testing Suite

To execute unit, API, integration, and end-to-end tests with code coverage report:

```bash
# Run pytest with coverage report
python -m pytest tests/ --cov=ml --cov=backend
```

---

## 🐳 Docker Deployment

Deploy the entire stack (FastAPI Backend + React Nginx Frontend + Database) using Docker Compose:

```bash
docker compose up --build
```
- Frontend Dashboard: `http://localhost:3000`
- Backend REST API: `http://localhost:8000`
- API Swagger Docs: `http://localhost:8000/docs`

---

## 📜 API Documentation Summary

- `GET  /health`: System health status check.
- `POST /api/v1/predict`: Real-time transaction fraud scoring & XAI explanation.
- `POST /api/v1/batch-predict`: Batch transaction scoring.
- `GET  /api/v1/transactions`: Searchable & filterable transaction stream history.
- `GET  /api/v1/alerts`: Fraud alert center triage workspace.
- `POST /api/v1/alerts/{id}/action`: Security analyst status action update (`REVIEWED`, `BLOCKED`, `DISMISSED`).
- `GET  /api/v1/graph/{transaction_id}`: Topology node & edge subgraph data.
- `GET  /api/v1/dashboard/stats`: Real-time SOC dashboard KPI statistics.
- `GET  /api/v1/model-metrics`: Model benchmark comparison matrix & financial savings impact.
- `POST /api/v1/simulation/start`: Start live transaction stream simulator.
- `POST /api/v1/simulation/stop`: Stop live simulation stream.
