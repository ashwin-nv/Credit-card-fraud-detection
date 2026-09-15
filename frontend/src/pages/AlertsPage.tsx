import React, { useState, useEffect } from 'react';
import { FraudAlert } from '../types';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';
import { AlertTriangle, CheckCircle, ShieldAlert, XCircle, Search } from 'lucide-react';

interface AlertsPageProps {
  onSelectTransaction: (txnId: string) => void;
}

export const AlertsPage: React.FC<AlertsPageProps> = ({ onSelectTransaction }) => {
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const data = await api.getAlerts();
      setAlerts(data.items);
    } catch (err) {
      console.error("Failed to fetch alerts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleAction = async (alertId: string, action: string) => {
    try {
      await api.updateAlertAction(alertId, action, `Action ${action} executed by security analyst.`);
      fetchAlerts();
    } catch (err) {
      console.error("Failed alert action update:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-400" />
            <h2 className="text-xl font-bold text-slate-100 font-heading">Fraud Alert Center Workspace</h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">Real-Time Risk Triage & Security Action Terminal</p>
        </div>
        <span className="px-3 py-1 text-xs font-bold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 glow-rose">
          {alerts.filter(a => a.status === 'PENDING').length} Active Triage Items
        </span>
      </div>

      {/* Alerts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {alerts.length === 0 ? (
          <div className="col-span-2 glass-panel p-12 text-center text-slate-500 font-mono">
            No active fraud alerts requiring triage.
          </div>
        ) : (
          alerts.map((alert) => (
            <div key={alert.id} className="glass-panel p-5 rounded-2xl border border-slate-800/80 flex flex-col justify-between glass-panel-hover">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400 font-mono">{alert.id}</span>
                  <RiskBadge level={alert.risk_level} score={alert.risk_score} />
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <h4 className="text-base font-bold text-slate-100 font-mono">{alert.transaction_id}</h4>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">{alert.customer_id} • {alert.merchant_id}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-extrabold text-slate-100 font-heading">${alert.amount.toFixed(2)}</span>
                    <p className="text-[10px] text-slate-500 font-mono">{new Date(alert.detected_at).toLocaleTimeString()}</p>
                  </div>
                </div>

                {/* Fraud Reasons List */}
                <div className="mt-4 p-3 rounded-xl bg-slate-900/90 border border-slate-800/80 space-y-1.5">
                  <p className="text-[10px] font-bold text-slate-400 uppercase font-mono tracking-wider">Risk Factors</p>
                  {alert.reasons && alert.reasons.length > 0 ? (
                    alert.reasons.slice(0, 2).map((r, idx) => (
                      <p key={idx} className="text-xs text-slate-300 flex items-start gap-1.5">
                        <span className="text-rose-400 font-bold">•</span>
                        <span>{r.factor}</span>
                      </p>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">Suspicious score pattern detected by GNN & AE model.</p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  onClick={() => onSelectTransaction(alert.transaction_id)}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-semibold hover:bg-cyan-500/25"
                >
                  Investigate
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleAction(alert.id, 'REVIEWED')}
                    className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25"
                    title="Mark Reviewed"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleAction(alert.id, 'BLOCKED')}
                    className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25"
                    title="Simulate Card Block"
                  >
                    <ShieldAlert className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleAction(alert.id, 'DISMISSED')}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200"
                    title="Dismiss Alert"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
