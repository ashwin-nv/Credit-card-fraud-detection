import React from 'react';
import { DashboardStats, Transaction, FraudAlert } from '../types';
import { StatCard } from '../components/StatCard';
import { RiskBadge } from '../components/RiskBadge';
import { ShieldAlert, CreditCard, DollarSign, Activity, AlertTriangle, Lock, Cpu, Clock } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

interface DashboardPageProps {
  stats: DashboardStats | null;
  recentTransactions: Transaction[];
  alerts: FraudAlert[];
  onSelectTransaction: (txnId: string) => void;
}

const mockChartData = [
  { time: '00:00', txns: 120, fraud: 3 },
  { time: '04:00', txns: 85, fraud: 8 },
  { time: '08:00', txns: 410, fraud: 12 },
  { time: '12:00', txns: 780, fraud: 24 },
  { time: '16:00', txns: 650, fraud: 18 },
  { time: '20:00', txns: 390, fraud: 9 },
];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  stats,
  recentTransactions,
  alerts,
  onSelectTransaction
}) => {
  return (
    <div className="space-y-6">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Transactions"
          value={stats ? stats.total_transactions.toLocaleString() : '5,000'}
          subtitle="Processed through GNN-AE"
          icon={CreditCard}
          color="cyan"
        />
        <StatCard
          title="Flagged Risk Rate"
          value={stats ? `${stats.fraud_rate}%` : '4.2%'}
          subtitle={`${stats ? (stats.fraud_detected + stats.suspicious_detected) : 210} risk cases flagged`}
          icon={ShieldAlert}
          color="rose"
          glow={true}
        />
        <StatCard
          title="Amount at Risk"
          value={stats ? `$${stats.amount_at_risk.toLocaleString()}` : '$24,185.30'}
          subtitle="Flagged by Risk Engine"
          icon={DollarSign}
          color="amber"
        />
        <StatCard
          title="Avg Model Latency"
          value={stats ? `${stats.avg_latency_ms} ms` : '12.4 ms'}
          subtitle="Real-time REST API inference"
          icon={Activity}
          color="emerald"
        />
      </div>

      {/* Main Charts & Live Feed Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fraud Trend Chart */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-100 font-heading">Real-Time Fraud Trend Analysis</h3>
              <p className="text-xs text-slate-400 font-mono">Volume vs Flagged Fraud Cases</p>
            </div>
            <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-900 border border-slate-800 text-cyan-400 font-mono">
              Live Feed Active
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockChartData}>
                <defs>
                  <linearGradient id="colorTxns" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorFraud" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="txns" stroke="#06b6d4" fillOpacity={1} fill="url(#colorTxns)" name="Total Txns" />
                <Area type="monotone" dataKey="fraud" stroke="#f43f5e" fillOpacity={1} fill="url(#colorFraud)" name="Fraud Cases" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pending Alerts Workspace Preview */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-slate-100 font-heading">Active Fraud Alerts</h3>
              </div>
              <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                {alerts.length} Pending
              </span>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {alerts.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-8">No pending fraud alerts.</p>
              ) : (
                alerts.slice(0, 4).map((alert) => (
                  <div
                    key={alert.id}
                    onClick={() => onSelectTransaction(alert.transaction_id)}
                    className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 cursor-pointer transition-all duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200 font-mono">{alert.transaction_id}</span>
                      <RiskBadge level={alert.risk_level} score={alert.risk_score} />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
                      <span>{alert.customer_id} • ${alert.amount.toFixed(2)}</span>
                      <span className="text-[10px] text-cyan-400 hover:underline">Investigate →</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Live Transaction Stream Feed Table */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800/80">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-100 font-heading">Real-Time Transaction Stream</h3>
            <p className="text-xs text-slate-400 font-mono">Live evaluation by GNN Attention Network & Autoencoder</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Transaction ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Merchant</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">GNN Prob</th>
                <th className="py-3 px-4">AE Score</th>
                <th className="py-3 px-4">Risk Level</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {recentTransactions.slice(0, 7).map((txn) => (
                <tr
                  key={txn.id}
                  onClick={() => onSelectTransaction(txn.id)}
                  className="hover:bg-slate-800/40 cursor-pointer transition-colors duration-150"
                >
                  <td className="py-3 px-4 font-bold text-slate-200">{txn.id}</td>
                  <td className="py-3 px-4 text-slate-400">{txn.customer_id}</td>
                  <td className="py-3 px-4 text-slate-400">{txn.merchant_id}</td>
                  <td className="py-3 px-4 font-bold text-slate-100">${txn.amount.toFixed(2)}</td>
                  <td className="py-3 px-4 text-cyan-400">{txn.gnn_probability.toFixed(2)}</td>
                  <td className="py-3 px-4 text-purple-400">{txn.autoencoder_anomaly.toFixed(2)}</td>
                  <td className="py-3 px-4">
                    <RiskBadge level={txn.risk_level} score={txn.risk_score} />
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-xs font-semibold text-cyan-400 hover:text-cyan-300">
                      Investigate →
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
