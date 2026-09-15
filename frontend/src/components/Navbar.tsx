import React, { useState } from 'react';
import { ShieldAlert, Play, Square, Cpu, User as UserIcon, LogOut, Shield } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  onSimulationToggle: (isSimulating: boolean) => void;
  isSimulating: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onSimulationToggle, isSimulating }) => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleToggleStream = async () => {
    setLoading(true);
    try {
      if (isSimulating) {
        await api.stopSimulation();
        onSimulationToggle(false);
      } else {
        await api.startSimulation();
        onSimulationToggle(true);
      }
    } catch (err) {
      console.error("Failed to toggle simulation:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 px-6 py-3.5 flex items-center justify-between">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 shadow-lg glow-cyan">
          <ShieldAlert className="w-6 h-6 text-slate-950 font-bold" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent font-heading">
              FraudGuard SOC
            </h1>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
              GNN + Autoencoder v1.0
            </span>
          </div>
          <p className="text-xs text-slate-400 font-mono">Financial Intelligence Security Platform</p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-300 font-mono">
          <Cpu className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>Model: <strong className="text-emerald-400">Hybrid GAT-AE Active</strong></span>
        </div>

        {/* Live Fraud Simulation Toggle */}
        <button
          onClick={handleToggleStream}
          disabled={loading}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
            isSimulating
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50 hover:bg-rose-500/30 glow-rose animate-pulse'
              : 'bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-bold hover:brightness-110 glow-cyan'
          }`}
        >
          {isSimulating ? (
            <>
              <Square className="w-3.5 h-3.5 fill-rose-300" />
              <span>Stop Simulation</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              <span>Start Simulation</span>
            </>
          )}
        </button>

        {/* User Profile Badge */}
        {user && (
          <div className="flex items-center gap-3 pl-3 border-l border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-300 font-bold text-xs glow-cyan">
                <UserIcon className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="hidden md:block text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-200 leading-none">{user.full_name}</span>
                  <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                    {user.role}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">@{user.username}</span>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              title="Logout session"
              className="p-2 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/40 hover:bg-rose-500/10 transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
