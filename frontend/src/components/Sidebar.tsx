import React from 'react';
import { LayoutDashboard, CreditCard, AlertTriangle, Network, BarChart3, History } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingAlertsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, pendingAlertsCount }) => {
  const menuItems = [
    { id: 'dashboard', label: 'SOC Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transaction Stream', icon: CreditCard },
    { id: 'alerts', label: 'Fraud Alert Center', icon: AlertTriangle, badge: pendingAlertsCount },
    { id: 'investigator', label: 'Graph Investigator', icon: Network },
    { id: 'metrics', label: 'Model Baselines', icon: BarChart3 },
    { id: 'audit', label: 'Security Audit Logs', icon: History }
  ];

  return (
    <aside className="w-64 glass-panel border-r border-slate-800/80 min-h-[calc(100vh-65px)] p-4 flex flex-col justify-between">
      <nav className="space-y-1.5">
        <p className="px-3 py-2 text-[10px] font-extrabold tracking-wider text-slate-500 uppercase font-mono">
          Monitoring Triage
        </p>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 glow-cyan'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer System Status */}
      <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">GNN Engine</span>
          <span className="text-emerald-400 font-mono font-semibold">Online (GAT)</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Autoencoder</span>
          <span className="text-emerald-400 font-mono font-semibold">Calibrated</span>
        </div>
      </div>
    </aside>
  );
};
