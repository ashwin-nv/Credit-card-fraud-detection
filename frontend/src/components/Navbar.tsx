import React, { useState } from 'react';
import {
  Play,
  Square,
  Cpu,
  LogOut,
  Menu,
  ChevronRight,
  ShieldCheck,
  Loader2,
  FlaskConical,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';
import { AegisLogo } from './AegisLogo';
import { getInitials } from '../utils/format';

interface NavbarProps {
  onSimulationToggle: (isSimulating: boolean) => void;
  isSimulating: boolean;
  activeTab: string;
  onOpenMobileMenu: () => void;
  selectedTransactionId?: string | null;
}

const TAB_LABELS: Record<string, { title: string; section: string }> = {
  dashboard: { title: 'SOC Dashboard', section: 'Monitoring' },
  transactions: { title: 'Transaction Stream', section: 'Monitoring' },
  alerts: { title: 'Fraud Alert Center', section: 'Triage' },
  investigator: { title: 'Graph Investigator', section: 'Investigation' },
  metrics: { title: 'Model Baselines', section: 'Analytics' },
  audit: { title: 'Security Audit Logs', section: 'Compliance' },
};

export const Navbar: React.FC<NavbarProps> = ({
  onSimulationToggle,
  isSimulating,
  activeTab,
  onOpenMobileMenu,
  selectedTransactionId,
}) => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const pageMeta = TAB_LABELS[activeTab] || TAB_LABELS.dashboard;

  const handleToggleStream = async () => {
    setLoading(true);
    try {
      if (isSimulating) {
        await api.stopSimulation();
        onSimulationToggle(false);
        showToast(
          'Simulation stopped',
          'info',
          'Live synthetic transaction stream has been paused.'
        );
      } else {
        await api.startSimulation();
        onSimulationToggle(true);
        showToast(
          'Simulation started',
          'success',
          'Generating simulated transactions for real-time model scoring.'
        );
      }
    } catch (err) {
      console.error('Failed to toggle simulation:', err);
      showToast(
        'Simulation request failed',
        'error',
        'Could not communicate with the simulation endpoint.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out', 'info', 'Your analyst session has been securely ended.');
  };

  return (
    <div className="sticky top-0 z-40">
      {/* Slim Navy Top Utility Bar */}
      <div className="bg-[#10233F] text-white/90 text-[11px] px-4 sm:px-6 h-8 flex items-center justify-between border-b border-[#1B3358]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 font-medium truncate">
            <ShieldCheck className="w-3.5 h-3.5 text-[#F3C7DC] shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Credit Card Fraud Detection System</span>
            <span className="sm:hidden">Fraud Detection System</span>
          </span>
          <span className="text-white/30 hidden sm:inline" aria-hidden="true">|</span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 text-[#FDF0F6] font-semibold tracking-wide shrink-0">
            <FlaskConical className="w-3 h-3" aria-hidden="true" />
            <span>Academic Demo</span>
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-1.5 text-white/80">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span>Hybrid GAT-AE Active</span>
          </div>
          <span className="hidden md:inline text-white/30" aria-hidden="true">|</span>
          <span className="flex items-center gap-1.5 font-medium">
            <span
              className={`w-2 h-2 rounded-full ${
                isSimulating ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
              }`}
              aria-hidden="true"
            />
            <span>{isSimulating ? 'Simulating Stream' : 'Standby'}</span>
          </span>
        </div>
      </div>

      {/* Main White Banking Header */}
      <header className="bg-white border-b border-[#E2E8F0] shadow-header px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-[#10233F] hover:bg-slate-50 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Compact logo on mobile/tablet where sidebar hides */}
          <div className="lg:hidden">
            <AegisLogo variant="compact" />
          </div>

          {/* Breadcrumb + Page Title */}
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1 text-[11px] text-[#64748B] font-medium">
              <span>Fraud Detection</span>
              <ChevronRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
              <span>{pageMeta.section}</span>
              <ChevronRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
              <span className="text-[#97144D] font-semibold truncate">{pageMeta.title}</span>
            </nav>
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold text-[#10233F] font-heading tracking-tight truncate">
                {pageMeta.title}
              </h1>
              {activeTab === 'investigator' && selectedTransactionId && (
                <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-[#FDF0F6] border border-[#F3C7DC] text-[11px] font-mono font-semibold text-[#97144D]">
                  {selectedTransactionId}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Simulation Toggle */}
          <button
            type="button"
            onClick={handleToggleStream}
            disabled={loading}
            aria-pressed={isSimulating}
            className={`inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed ${
              isSimulating
                ? 'bg-red-50 text-[#DC2626] border border-red-200 hover:bg-red-100'
                : 'aegis-btn-primary'
            }`}
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : isSimulating ? (
              <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {isSimulating ? 'Stop Simulation' : 'Start Simulation'}
            </span>
          </button>

          {/* User Profile & Logout */}
          {user && (
            <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-3 border-l border-slate-200">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 rounded-full bg-[#FDF0F6] border border-[#F3C7DC] flex items-center justify-center text-[#97144D] font-bold text-xs shrink-0"
                  aria-hidden="true"
                >
                  {getInitials(user.full_name)}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-[#1A2433] truncate max-w-[130px]">
                      {user.full_name}
                    </span>
                    <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-slate-100 text-[#10233F] border border-slate-200 tracking-wide">
                      {user.role}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#64748B] font-mono">@{user.username}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out of session"
                className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 text-[#64748B] hover:text-[#DC2626] hover:border-red-200 hover:bg-red-50 transition-colors text-xs font-medium"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="hidden xl:inline">Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </header>
    </div>
  );
};
