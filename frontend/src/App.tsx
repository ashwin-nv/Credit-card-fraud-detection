import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { AlertsPage } from './pages/AlertsPage';
import { InvestigatorPage } from './pages/InvestigatorPage';
import { MetricsPage } from './pages/MetricsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

import { AuthProvider, useAuth } from './context/AuthContext';
import { api } from './services/api';
import { DashboardStats, Transaction, FraudAlert } from './types';
import { ShieldAlert, Loader2 } from 'lucide-react';

const MainContent: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  
  // Track URL Path & Auth Notifications
  const [currentPath, setCurrentPath] = useState<string>(window.location.pathname);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  
  const [regNotice, setRegNotice] = useState<string | null>(null);
  const [defaultUser, setDefaultUser] = useState<string | null>(null);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);

  // Listen to browser Navigation (Back / Forward)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
  };

  // Map route paths to tabs
  useEffect(() => {
    if (currentPath === '/transactions') setActiveTab('transactions');
    else if (currentPath === '/alerts') setActiveTab('alerts');
    else if (currentPath === '/graph') setActiveTab('investigator');
    else if (currentPath === '/models') setActiveTab('metrics');
    else if (currentPath === '/audit') setActiveTab('audit');
    else setActiveTab('dashboard');
  }, [currentPath]);

  // Poll dashboard data only when authenticated
  const fetchDashboardData = async () => {
    if (!isAuthenticated) return;
    try {
      const [statsRes, txnsRes, alertsRes] = await Promise.all([
        api.getStats(),
        api.getTransactions({ limit: 10 }),
        api.getAlerts({ status: 'PENDING' })
      ]);
      setStats(statsRes);
      setRecentTransactions(txnsRes.items);
      setAlerts(alertsRes.items);
    } catch (err) {
      console.error("Dashboard poll error:", err);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 3000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const handleSelectTransaction = (txnId: string) => {
    setSelectedTransactionId(txnId);
    setActiveTab('investigator');
    navigate('/graph');
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab !== 'investigator') setSelectedTransactionId(null);

    const pathMap: Record<string, string> = {
      dashboard: '/dashboard',
      transactions: '/transactions',
      alerts: '/alerts',
      investigator: '/graph',
      metrics: '/models',
      audit: '/audit'
    };
    navigate(pathMap[tab] || '/');
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100 font-sans space-y-4">
        <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-600 shadow-xl glow-cyan">
          <ShieldAlert className="w-10 h-10 text-slate-950 font-bold" />
        </div>
        <div className="flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
          <span className="text-sm font-mono text-slate-300">Initializing FraudGuard Security Platform...</span>
        </div>
      </div>
    );
  }

  // Route Protection: Unauthenticated Users
  if (!isAuthenticated) {
    if (currentPath === '/register') {
      return (
        <RegisterPage
          onNavigateLogin={() => navigate('/login')}
          onSuccessRegister={(username, message) => {
            setDefaultUser(username);
            setRegNotice(message);
            navigate('/login');
          }}
        />
      );
    }
    return (
      <LoginPage
        onNavigateRegister={() => navigate('/register')}
        onSuccessLogin={() => {
          setRegNotice(null);
          navigate('/');
        }}
        successNotice={regNotice}
        defaultUsername={defaultUser}
      />
    );
  }

  // Authenticated Users accessing /login or /register -> Redirect to Dashboard
  if (currentPath === '/login' || currentPath === '/register') {
    navigate('/');
  }

  // Render Protected Dashboard
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar onSimulationToggle={setIsSimulating} isSimulating={isSimulating} />

      <div className="flex flex-1">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          pendingAlertsCount={alerts.length}
        />

        <main className="flex-1 p-6 max-w-7xl overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardPage
              stats={stats}
              recentTransactions={recentTransactions}
              alerts={alerts}
              onSelectTransaction={handleSelectTransaction}
            />
          )}

          {activeTab === 'transactions' && (
            <TransactionsPage onSelectTransaction={handleSelectTransaction} />
          )}

          {activeTab === 'alerts' && (
            <AlertsPage onSelectTransaction={handleSelectTransaction} />
          )}

          {activeTab === 'investigator' && selectedTransactionId && (
            <InvestigatorPage
              transactionId={selectedTransactionId}
              onBack={() => handleTabChange('dashboard')}
            />
          )}

          {activeTab === 'investigator' && !selectedTransactionId && (
            <TransactionsPage onSelectTransaction={handleSelectTransaction} />
          )}

          {activeTab === 'metrics' && <MetricsPage />}

          {activeTab === 'audit' && <AuditLogsPage />}
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
};

export default App;
