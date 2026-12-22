import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ToastProvider } from './components/Toast';
import { AegisLogo } from './components/AegisLogo';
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
import { Loader2 } from 'lucide-react';

const MainContent: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  const [currentPath, setCurrentPath] = useState<string>(window.location.pathname);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [regNotice, setRegNotice] = useState<string | null>(null);
  const [defaultUser, setDefaultUser] = useState<string | null>(null);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
  }, []);

  // Map URL paths to active tabs (preserving existing routes 100%)
  useEffect(() => {
    if (currentPath === '/transactions') setActiveTab('transactions');
    else if (currentPath === '/alerts') setActiveTab('alerts');
    else if (currentPath === '/graph') setActiveTab('investigator');
    else if (currentPath === '/models') setActiveTab('metrics');
    else if (currentPath === '/audit') setActiveTab('audit');
    else setActiveTab('dashboard');
  }, [currentPath]);

  // Redirect authenticated users away from /login or /register
  useEffect(() => {
    if (isAuthenticated && (currentPath === '/login' || currentPath === '/register')) {
      navigate('/');
    }
  }, [isAuthenticated, currentPath, navigate]);

  // Sync simulation status & poll dashboard data when authenticated
  const fetchDashboardData = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [statsRes, txnsRes, alertsRes] = await Promise.all([
        api.getStats(),
        api.getTransactions({ limit: 25 }),
        api.getAlerts({ status: 'PENDING' }),
      ]);
      setStats(statsRes);
      setRecentTransactions(txnsRes.items);
      setAlerts(alertsRes.items);
    } catch (err) {
      console.error('Dashboard poll error:', err);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchDashboardData();
    api
      .getSimulationStatus()
      .then((res) => {
        if (typeof res?.is_running === 'boolean') {
          setIsSimulating(res.is_running);
        }
      })
      .catch(() => {
        // Non-fatal
      });
    const interval = setInterval(fetchDashboardData, 3000);
    return () => clearInterval(interval);
  }, [isAuthenticated, fetchDashboardData]);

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
      audit: '/audit',
    };
    navigate(pathMap[tab] || '/');
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F7F9FC] flex flex-col items-center justify-center p-6 text-center space-y-5">
        <AegisLogo showTagline />
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-[#E2E8F0] shadow-sm">
          <Loader2 className="w-4 h-4 text-[#97144D] animate-spin" aria-hidden="true" />
          <span className="text-xs font-semibold text-[#475569]">
            Initializing Credit Card Fraud Detection System...
          </span>
        </div>
      </div>
    );
  }

  // Unauthenticated Routes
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

  // Protected Enterprise Workspace Shell
  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#1A2433] flex">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        pendingAlertsCount={alerts.length}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          onSimulationToggle={setIsSimulating}
          isSimulating={isSimulating}
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          selectedTransactionId={selectedTransactionId}
        />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
          {activeTab === 'dashboard' && (
            <DashboardPage
              stats={stats}
              recentTransactions={recentTransactions}
              alerts={alerts}
              isSimulating={isSimulating}
              onSelectTransaction={handleSelectTransaction}
              onNavigateTab={handleTabChange}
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
              onBack={() => handleTabChange('transactions')}
            />
          )}

          {activeTab === 'investigator' && !selectedTransactionId && (
            <TransactionsPage onSelectTransaction={handleSelectTransaction} />
          )}

          {activeTab === 'metrics' && <MetricsPage />}

          {activeTab === 'audit' && <AuditLogsPage />}
        </main>

        <footer className="mt-auto border-t border-[#E2E8F0] bg-white px-4 sm:px-6 py-3.5 text-[11px] text-[#64748B] flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong className="text-[#10233F]">Credit Card Fraud Detection System</strong> •
            Detect Fraud. Protect Transactions.
          </span>
          <span>
            Academic demonstration project using simulated transaction data. Not a real banking
            service.
          </span>
        </footer>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <MainContent />
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
