import React, { useMemo, useState, useEffect } from 'react';
import { DashboardStats, Transaction, FraudAlert } from '../types';
import { api } from '../services/api';
import { StatCard } from '../components/StatCard';
import { RiskBadge } from '../components/RiskBadge';
import { formatCurrency, formatNumber, formatShortTime } from '../utils/format';
import {
  ShieldAlert,
  CreditCard,
  DollarSign,
  Activity,
  AlertTriangle,
  Cpu,
  ArrowRight,
  FlaskConical,
  CheckCircle2,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface DashboardPageProps {
  stats: DashboardStats | null;
  recentTransactions: Transaction[];
  alerts: FraudAlert[];
  isSimulating: boolean;
  onSelectTransaction: (txnId: string) => void;
  onNavigateTab: (tab: string) => void;
}

interface ModelConfig {
  active_model: string;
  version: string;
  trained_date: string;
  status: string;
  components: { name: string; type: string; status: string }[];
  thresholds: {
    autoencoder_anomaly_threshold: number;
    hybrid_low_threshold: number;
    hybrid_high_threshold: number;
  };
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  stats,
  recentTransactions,
  alerts,
  isSimulating,
  onSelectTransaction,
  onNavigateTab,
}) => {
  const [modelInfo, setModelInfo] = useState<ModelConfig | null>(null);

  useEffect(() => {
    let active = true;
    api
      .getModelsInfo()
      .then((res) => {
        if (active) setModelInfo(res);
      })
      .catch(() => {
        // Non-fatal: keep UI graceful if endpoint unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  // Build real trend series from actual fetched recent transactions (oldest -> newest)
  const trendData = useMemo(() => {
    if (!recentTransactions || recentTransactions.length === 0) return [];
    const ordered = [...recentTransactions].reverse();
    return ordered.map((t, index) => ({
      label: formatShortTime(t.timestamp) || `#${index + 1}`,
      id: t.id,
      amount: Number(t.amount.toFixed(2)),
      riskPct: Number((t.risk_score * 100).toFixed(1)),
      gnnPct: Number((t.gnn_probability * 100).toFixed(1)),
      prediction: t.prediction,
      riskLevel: t.risk_level,
    }));
  }, [recentTransactions]);

  // Build real distribution donut from actual stats
  const distributionData = useMemo(() => {
    if (!stats || stats.total_transactions === 0) return [];
    const fraud = stats.fraud_detected || 0;
    const suspicious = stats.suspicious_detected || 0;
    const legitimate = Math.max(0, stats.total_transactions - fraud - suspicious);
    return [
      { name: 'Legitimate', value: legitimate, color: '#15803D' },
      { name: 'Suspicious', value: suspicious, color: '#D97706' },
      { name: 'Fraud', value: fraud, color: '#DC2626' },
    ].filter((d) => d.value > 0);
  }, [stats]);

  const flaggedTotal = stats ? stats.fraud_detected + stats.suspicious_detected : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Executive Welcome & Environment Banner */}
      <div className="aegis-card overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-[#650D35] via-[#97144D] to-[#10233F]" />
        <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#10233F] font-heading tracking-tight">
                Fraud Operations Overview
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  isSimulating
                    ? 'bg-amber-50 text-[#B45309] border-amber-200'
                    : 'bg-[#FDF0F6] text-[#97144D] border-[#F3C7DC]'
                }`}
              >
                <FlaskConical className="w-3 h-3" aria-hidden="true" />
                {isSimulating ? 'Live Simulation Running' : 'Demo Data · Simulation Idle'}
              </span>
            </div>
            <p className="text-sm text-[#64748B]">
              Real-time monitoring of simulated card transactions evaluated by the Hybrid GAT +
              Autoencoder engine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('alerts')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#FDF0F6] text-[#97144D] border border-[#F3C7DC] hover:bg-[#fae2ee] transition-colors"
            >
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Review Alerts ({alerts.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('transactions')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-[#10233F] border border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <span>View Stream</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Primary KPI Cards (preserving exact existing titles, values, calculations & units) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Transactions"
          value={stats ? formatNumber(stats.total_transactions) : '—'}
          subtitle="Processed through GNN-AE"
          icon={CreditCard}
          tone="navy"
          loading={!stats}
        />
        <StatCard
          title="Flagged Risk Rate"
          value={stats ? `${stats.fraud_rate}%` : '—'}
          subtitle={
            stats ? `${formatNumber(flaggedTotal)} risk cases flagged` : 'Loading risk rate...'
          }
          icon={ShieldAlert}
          tone="danger"
          loading={!stats}
        />
        <StatCard
          title="Amount at Risk"
          value={stats ? formatCurrency(stats.amount_at_risk) : '—'}
          subtitle="Flagged by Risk Engine"
          icon={DollarSign}
          tone="warning"
          loading={!stats}
        />
        <StatCard
          title="Avg Model Latency"
          value={stats ? `${stats.avg_latency_ms} ms` : '—'}
          subtitle="Real-time REST API inference"
          icon={Activity}
          tone="success"
          loading={!stats}
        />
      </div>

      {/* Secondary Real Operational Metrics Strip */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="aegis-card px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Fraud Detected</span>
            <span className="text-sm font-bold text-[#DC2626] tabular-nums">
              {formatNumber(stats.fraud_detected)}
            </span>
          </div>
          <div className="aegis-card px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Suspicious Cases</span>
            <span className="text-sm font-bold text-[#D97706] tabular-nums">
              {formatNumber(stats.suspicious_detected)}
            </span>
          </div>
          <div className="aegis-card px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Blocked Actions</span>
            <span className="text-sm font-bold text-[#97144D] tabular-nums">
              {formatNumber(stats.blocked_transactions)}
            </span>
          </div>
          <div className="aegis-card px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Pending Reviews</span>
            <span className="text-sm font-bold text-[#10233F] tabular-nums">
              {formatNumber(stats.pending_reviews)}
            </span>
          </div>
        </div>
      )}

      {/* Charts Row: Real Trend + Real Risk Distribution */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Real-Time Fraud Trend Analysis */}
        <div className="xl:col-span-2 aegis-card p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-bold text-[#10233F] font-heading">
                Real-Time Fraud Trend Analysis
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Risk Score (%) &amp; GNN Probability (%) across the latest{' '}
                {trendData.length || 0} evaluated transactions (Demo Stream)
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#97144D]" aria-hidden="true" />
                Risk Score %
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10233F]" aria-hidden="true" />
                GNN Prob %
              </span>
            </div>
          </div>

          <div className="h-[268px] w-full">
            {trendData.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-[#64748B] bg-[#F7F9FC] rounded-xl border border-dashed border-slate-300 px-4">
                <Activity className="w-8 h-8 text-slate-400 mb-2" aria-hidden="true" />
                <p className="text-sm font-semibold text-[#1A2433]">No recent transactions yet</p>
                <p className="text-xs mt-1">
                  Start the simulation stream or inspect historical transactions once loaded.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="aegisRiskFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#97144D" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#97144D" stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="aegisGnnFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10233F" stopOpacity={0.14} />
                      <stop offset="95%" stopColor="#10233F" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="#94A3B8"
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    stroke="#94A3B8"
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '10px',
                      boxShadow: '0 8px 24px rgba(16, 35, 63, 0.12)',
                      fontSize: '12px',
                      color: '#1A2433',
                    }}
                    formatter={(value: number, name: string) => [
                      `${value.toFixed(1)}%`,
                      name === 'riskPct' ? 'Hybrid Risk Score' : 'GNN Probability',
                    ]}
                    labelFormatter={(_label, payload) => {
                      const row = payload?.[0]?.payload;
                      return row
                        ? `${row.id} • ${formatCurrency(row.amount)} (${row.prediction})`
                        : '';
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="riskPct"
                    stroke="#97144D"
                    strokeWidth={2.2}
                    fillOpacity={1}
                    fill="url(#aegisRiskFill)"
                    activeDot={{ r: 5, fill: '#97144D', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="gnnPct"
                    stroke="#10233F"
                    strokeWidth={1.8}
                    strokeDasharray="4 3"
                    fillOpacity={1}
                    fill="url(#aegisGnnFill)"
                    activeDot={{ r: 4, fill: '#10233F', stroke: '#FFFFFF', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Real Portfolio Classification Donut */}
        <div className="aegis-card p-5 sm:p-6 flex flex-col">
          <div className="mb-4">
            <h3 className="text-base font-bold text-[#10233F] font-heading">
              Classification Breakdown
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Distribution from current database records
            </p>
          </div>

          {distributionData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-[#64748B] py-10">
              Loading transaction classification breakdown...
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between">
              <div className="h-[190px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={80}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {distributionData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E2E8F0',
                        borderRadius: '10px',
                        boxShadow: '0 8px 24px rgba(16, 35, 63, 0.12)',
                        fontSize: '12px',
                      }}
                      formatter={(val: number, name: string) => [formatNumber(val), name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-extrabold text-[#10233F] font-heading tabular-nums">
                    {stats ? formatNumber(stats.total_transactions) : '—'}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Evaluated
                  </span>
                </div>
              </div>

              <div className="space-y-2 mt-4 pt-4 border-t border-[#E2E8F0]">
                {distributionData.map((item) => {
                  const pct = stats
                    ? ((item.value / Math.max(stats.total_transactions, 1)) * 100).toFixed(1)
                    : '0.0';
                  return (
                    <div key={item.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-medium text-[#1A2433]">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        {item.name}
                      </span>
                      <span className="font-semibold text-[#10233F] tabular-nums">
                        {formatNumber(item.value)}{' '}
                        <span className="text-[#64748B] font-normal">({pct}%)</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Active Alerts + Hybrid GAT-AE Model Status */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Active Fraud Alerts */}
        <div className="xl:col-span-2 aegis-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-[#DC2626]">
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#10233F] font-heading">
                  Active Fraud Alerts
                </h3>
                <p className="text-xs text-[#64748B]">
                  Pending high-risk &amp; suspicious transactions requiring analyst review
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-red-50 text-[#DC2626] border border-red-200 whitespace-nowrap">
              {alerts.length} Pending
            </span>
          </div>

          {alerts.length === 0 ? (
            <div className="py-10 text-center bg-[#F7F9FC] rounded-xl border border-dashed border-slate-300">
              <ShieldCheck className="w-8 h-8 text-[#15803D] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#1A2433]">All clear — no pending alerts</p>
              <p className="text-xs text-[#64748B] mt-1">
                Flagged transactions from the risk engine will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {alerts.slice(0, 4).map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => onSelectTransaction(alert.transaction_id)}
                  className={`text-left p-4 rounded-xl bg-white border border-slate-200 hover:border-[#97144D]/40 hover:shadow-md transition-all duration-150 border-l-4 ${
                    alert.risk_level === 'HIGH'
                      ? 'border-l-[#DC2626]'
                      : alert.risk_level === 'MEDIUM'
                      ? 'border-l-[#D97706]'
                      : 'border-l-[#15803D]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#10233F] font-mono truncate">
                      {alert.transaction_id}
                    </span>
                    <RiskBadge level={alert.risk_level} score={alert.risk_score} />
                  </div>
                  <div className="mt-2.5 flex items-end justify-between gap-2">
                    <div className="text-xs text-[#64748B] truncate">
                      <span className="font-mono">{alert.customer_id}</span>
                      <span className="mx-1.5">•</span>
                      <span className="font-bold text-[#1A2433] tabular-nums">
                        {formatCurrency(alert.amount)}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#97144D] shrink-0">
                      Investigate
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Hybrid GAT-AE Model Status Card */}
        <div className="aegis-card p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#FDF0F6] border border-[#F3C7DC] text-[#97144D]">
                  <Cpu className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#10233F] font-heading">
                    Hybrid GAT-AE Status
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    {modelInfo ? `Version ${modelInfo.version}` : 'Deployed Inference Engine'}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-[#15803D] border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" aria-hidden="true" />
                {modelInfo?.status || 'ACTIVE'}
              </span>
            </div>

            <div className="space-y-2.5">
              {(
                modelInfo?.components || [
                  {
                    name: 'Graph Neural Network',
                    type: 'GAT (Multi-Head Attention)',
                    status: 'LOADED',
                  },
                  {
                    name: 'Autoencoder',
                    type: 'Deep Bottleneck MSE Anomaly Detector',
                    status: 'LOADED',
                  },
                  {
                    name: 'Behavioral Engine',
                    type: 'Rolling Velocity & Z-Scores',
                    status: 'ACTIVE',
                  },
                ]
              ).map((comp) => (
                <div
                  key={comp.name}
                  className="p-3 rounded-lg bg-[#F7F9FC] border border-[#E2E8F0] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1A2433] truncate">{comp.name}</p>
                    <p className="text-[11px] text-[#64748B] truncate">{comp.type}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#15803D] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                    <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                    {comp.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {modelInfo?.thresholds && (
            <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="text-[10px] uppercase font-semibold text-[#64748B]">Low Cutoff</p>
                <p className="text-xs font-bold text-[#10233F] font-mono mt-0.5">
                  {modelInfo.thresholds.hybrid_low_threshold}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-semibold text-[#64748B]">High Cutoff</p>
                <p className="text-xs font-bold text-[#10233F] font-mono mt-0.5">
                  {modelInfo.thresholds.hybrid_high_threshold}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-semibold text-[#64748B]">AE Thresh</p>
                <p className="text-xs font-bold text-[#97144D] font-mono mt-0.5">
                  {Number(modelInfo.thresholds.autoencoder_anomaly_threshold).toFixed(3)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transaction Stream Table */}
      <div className="aegis-card overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#10233F] font-heading">
                Recent Transaction Stream
              </h3>
              <span className="px-2 py-0.5 rounded bg-slate-100 text-[#64748B] text-[10px] font-semibold uppercase tracking-wide">
                Simulated / Demo Records
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Click any transaction row to open the Graph Investigator workspace.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('transactions')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#97144D] hover:text-[#650D35] transition-colors shrink-0"
          >
            <span>View All Transactions</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[780px]">
            <thead className="bg-[#F7F9FC] text-[#64748B] uppercase text-[10px] font-bold tracking-wider border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3 px-5">Transaction ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Merchant</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4 text-right">GNN Prob</th>
                <th className="py-3 px-4 text-right">AE Score</th>
                <th className="py-3 px-4">Risk Level</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {recentTransactions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[#64748B]">
                    No transactions available yet.
                  </td>
                </tr>
              ) : (
                recentTransactions.slice(0, 8).map((txn) => (
                  <tr
                    key={txn.id}
                    onClick={() => onSelectTransaction(txn.id)}
                    className="hover:bg-[#FDF0F6]/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-5 font-mono font-semibold text-[#10233F]">
                      {txn.id}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#475569]">{txn.customer_id}</td>
                    <td className="py-3.5 px-4 font-mono text-[#475569]">{txn.merchant_id}</td>
                    <td className="py-3.5 px-4 text-right font-semibold text-[#1A2433] tabular-nums">
                      {formatCurrency(txn.amount)}
                    </td>
                    <td className="py-3.5 px-4 text-[#64748B] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" aria-hidden="true" />
                        {formatShortTime(txn.timestamp)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[#10233F] tabular-nums">
                      {txn.gnn_probability.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[#97144D] tabular-nums">
                      {txn.autoencoder_anomaly.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4">
                      <RiskBadge level={txn.risk_level} score={txn.risk_score} />
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#97144D] hover:text-[#650D35]">
                        Investigate
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
