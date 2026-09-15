# FraudGuard SOC - Windows Laptop Migration & Deployment Guide

This guide provides step-by-step instructions for copying and deploying the **FraudGuard SOC Financial Intelligence Platform** onto a new Windows laptop.

The project is designed to be **fully portable**, including all trained Machine Learning models (GNN & Deep Autoencoder) and persistent SQLite database records (registered users, fraud alerts, and audit logs).

---

## 📁 1. Migration Package Overview (What to Copy vs. Exclude)

### ✅ Folders & Files to COPY to the New Laptop
Copy the entire project folder containing the following essential components:

```
Ash project/
├── backend/                  # FastAPI Backend API source code
├── configs/                  # System configuration parameters
├── data/                     # Raw & processed transaction datasets
├── docs/                     # Documentation & Migration Guide
├── frontend/
│   ├── public/               # Static web assets & icons
│   ├── src/                  # React & TypeScript dashboard components
│   ├── package.json          # Frontend Node dependencies manifest
│   ├── package-lock.json     # Lockfile for reproducible npm installs
│   ├── index.html            # Web entry point
│   ├── postcss.config.js     # CSS Postprocessor config
│   ├── tailwind.config.js    # Tailwind styling config
│   ├── tsconfig.json         # TypeScript compiler config
│   └── vite.config.ts        # Vite dev server & proxy settings
├── ml/
│   └── artifacts/            # ⚠️ CRITICAL: Pre-trained GNN, Autoencoder & Scorer models
│       ├── autoencoder_model.pt
│       ├── baseline_models.pkl
│       ├── feature_engineer.pkl
│       ├── gnn_model.pt
│       ├── model_results.json
│       └── preprocessor.pkl
├── scripts/                  # Data generation, training, and evaluation scripts
├── tests/                    # Pytest backend & ML test suite
├── fraud_detection.db        # ⚠️ CRITICAL: Persistent SQLite DB with registered analyst accounts
├── requirements.txt          # Python package requirements
└── README.md                 # Project introduction & Quick Start
```

### ❌ Folders to EXCLUDE (Do NOT Copy)
Omit the following generated directories when zipping or transferring the folder. They will be generated fresh on the target laptop:

- `.venv/` (Python virtual environment)
- `frontend/node_modules/` (Node packages)
- `frontend/dist/` (Build output)
- `__pycache__/` (Python compiled bytecode)
- `.pytest_cache/` (Pytest cache)
- `.coverage` (Test coverage report)

---

## 💻 2. Windows Laptop Deployment Instructions

### Prerequisites
Before setting up, ensure the target Windows laptop has:
1. **Python 3.10+**: Download from [python.org](https://www.python.org/downloads/) (Check "Add python.exe to PATH" during installation).
2. **Node.js 18+ (LTS)**: Download from [nodejs.org](https://nodejs.org/).

---

### Step 1: Open Terminal in Project Directory
Open **Windows PowerShell** or **Command Prompt** and navigate to your copied project folder:

```powershell
cd "C:\Path\To\Your\Ash project"
```

---

### Step 2: Set Up Python Virtual Environment

Create and activate a fresh virtual environment:

```powershell
# Create virtual environment
python -m venv .venv

# Activate virtual environment (PowerShell)
.\.venv\Scripts\Activate.ps1

# (Alternative: Command Prompt)
# .\.venv\Scripts\activate.bat
```

*Note: If PowerShell displays a script execution policy error, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` and re-run the activation script.*

---

### Step 3: Install Python Dependencies

Install required scientific, deep learning, web, and auth packages:

```powershell
pip install --upgrade pip
pip install -r requirements.txt
```

---

### Step 4: Install Frontend Node Dependencies

Navigate to the `frontend` folder and install Node packages:

```powershell
cd frontend
npm install
cd ..
```

---

### Step 5: Launch FastAPI Backend Server

Start the FastAPI application on **Port 8000**:

```powershell
uvicorn backend.app.main:app --reload --port 8000
```

You should see output confirming database connection and model loading:
```
Initializing Database tables...
Checking ML Inference Service status...
INFO:     Started server process [XXXX]
INFO:     Uvicorn running on http://127.0.0.1:8000
```

---

### Step 6: Launch React Frontend Dashboard

Open a **second PowerShell window**, navigate to the project directory, and start Vite:

```powershell
cd "C:\Path\To\Your\Ash project\frontend"
npm run dev
```

You should see output confirming the server is ready:
```
  VITE v4.5.14  ready in 200 ms

  ➜  Local:   http://localhost:3000/
```

---

### Step 7: Open Dashboard & Log In

Open your browser and navigate to:
👉 **`http://localhost:3000`**

1. You will be greeted by the **FraudGuard SOC Authentication Gateway**.
2. Log in using any previously registered user account stored in `fraud_detection.db`, or click **"Register Account"** to create a new permanent analyst account.
3. Access the **SOC Dashboard**, click **"Start Fraud Simulation"**, and explore the Graph Investigator and Model Baselines.

---

## 🗄️ 3. User Data & Model Persistence

- **User Accounts**: Stored inside `fraud_detection.db` in the `users` table. Passwords are password-hashed using native `bcrypt`.
- **Pre-trained Models**: Located inside `ml/artifacts/`. Retraining is **NOT required** on the new laptop unless model hyperparameters are modified.
- **Session Persistence**: Select **"Remember active session"** on the Login screen to remain logged in across browser closes.

---

## 🛠️ 4. Troubleshooting & FAQ

### Issue 1: PowerShell Script Execution Error (`...cannot be loaded because running scripts is disabled...`)
**Fix**: Run the following command in PowerShell:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

### Issue 2: Port 8000 or Port 3000 Already in Use
**Fix**: Terminate any running process using the port, or run uvicorn on another port:
```powershell
uvicorn backend.app.main:app --reload --port 8001
```

### Issue 3: "Invalid token or session expired"
**Fix**: Click **Logout**, then log in again with your registered username/email and password.

---

## 🧪 5. Verification Commands

To verify that the backend and frontend are healthy on the new laptop:

```powershell
# Run backend & ML test suite
python -m pytest tests/ --cov=ml --cov=backend

# Test production frontend build
cd frontend
npm run build
```
