import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FraudAlert } from '../types';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';
import { useToast } from '../components/Toast';
import { formatCurrency, formatDateTime } from '../utils/format';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  XCircle,
  ArrowRight,
  RefreshCw,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

interface AlertsPageProps {
  onSelectTransaction: (txnId: string) => void;
}

const STATUS_TABS = [
  { id: '', label: 'All Alerts' },
  { id: 'PENDING', label: 'Pending' },
  { id: 'REVIEWED', label: 'Reviewed' },
  { id: 'BLOCKED', label: 'Blocked' },
  { id: 'DISMISSED', label: 'Dismissed' },
];

export const AlertsPage: React.FC<AlertsPageProps> = ({ onSelectTransaction }) => {
  const { showToast } = useToast();
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [actingId, setActingId] = useState<string | null>(null);

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getAlerts({
        limit: 100,
        status: statusFilter || undefined,
        risk_level: riskFilter || undefined,
      });
      setAlerts(data.items);
    } catch (err) {
      console.error('Failed to fetch alerts:', err);
      showToast('Failed to load alerts', 'error', 'Could not retrieve alerts from the server.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, riskFilter, showToast]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleAction = async (alertId: string, action: string) => {
    setActingId(`${alertId}_${action}`);
    try {
      await api.updateAlertAction(
        alertId,
        action,
        `Action ${action} executed by security analyst.`
      );
      showToast(
        `Alert marked ${action}`,
        action === 'BLOCKED' ? 'warning' : 'success',
        `Audit log entry recorded for ${alertId}.`
      );
      fetchAlerts();
    } catch (err) {
      console.error('Failed alert action update:', err);
      showToast('Action failed', 'error', `Unable to update alert ${alertId}.`);
    } finally {
      setActingId(null);
    }
  };

  const counts = useMemo(() => {
    return alerts.reduce(
      (acc, a) => {
        acc.total++;
        if (a.status === 'PENDING') acc.pending++;
        else if (a.status === 'REVIEWED') acc.reviewed++;
        else if (a.status === 'BLOCKED') acc.blocked++;
        else if (a.status === 'DISMISSED') acc.dismissed++;
        return acc;
      },
      { total: 0, pending: 0, reviewed: 0, blocked: 0, dismissed: 0 }
    );
  }, [alerts]);

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-50 text-[#B45309] border-amber-200';
      case 'REVIEWED':
        return 'bg-emerald-50 text-[#15803D] border-emerald-200';
      case 'BLOCKED':
        return 'bg-red-50 text-[#DC2626] border-red-200';
      case 'DISMISSED':
        return 'bg-slate-100 text-[#475569] border-slate-200';
      default:
        return 'bg-[#FDF0F6] text-[#97144D] border-[#F3C7DC]';
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header Banner */}
      <div className="aegis-card overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-[#DC2626] via-[#D97706] to-[#97144D]" />
        <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[#D97706] shrink-0">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#10233F] font-heading tracking-tight">
                Fraud Alert Center
              </h2>
              <p className="text-sm text-[#64748B] mt-0.5">
                Real-time risk triage terminal. All actions are recorded in the security audit log.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-red-50 text-[#DC2626] border border-red-200 tabular-nums">
              {counts.pending} Pending Triage
            </span>
            <button
              type="button"
              onClick={fetchAlerts}
              aria-label="Refresh alerts"
              className="p-2 rounded-lg bg-white border border-slate-300 text-[#475569] hover:bg-slate-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-[#E2E8F0]">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id || 'all'}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#97144D] text-white shadow-sm'
                    : 'text-[#475569] hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <select
          aria-label="Filter alerts by risk level"
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="aegis-input px-3 py-2 rounded-lg text-xs font-medium self-start sm:self-auto"
        >
          <option value="">All Severity Levels</option>
          <option value="HIGH">HIGH Severity</option>
          <option value="MEDIUM">MEDIUM Severity</option>
          <option value="LOW">LOW Severity</option>
        </select>
      </div>

      {/* Alerts Grid */}
      {loading && alerts.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="aegis-card p-5 h-52 animate-pulse bg-slate-50" />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="aegis-card p-12 text-center">
          <ShieldCheck className="w-10 h-10 text-[#15803D] mx-auto mb-3" aria-hidden="true" />
          <p className="text-base font-bold text-[#10233F]">No matching fraud alerts</p>
          <p className="text-xs text-[#64748B] mt-1">
            {statusFilter || riskFilter
              ? 'No alerts match the selected status or severity filter.'
              : 'Flagged suspicious and fraudulent transactions will appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map((alert) => {
            const borderColor =
              alert.risk_level === 'HIGH'
                ? 'border-l-[#DC2626]'
                : alert.risk_level === 'MEDIUM'
                ? 'border-l-[#D97706]'
                : 'border-l-[#15803D]';
            const isCardActing = actingId?.startsWith(`${alert.id}_`);

            return (
              <div
                key={alert.id}
                className={`aegis-card aegis-card-hover p-5 flex flex-col justify-between border-l-4 ${borderColor}`}
              >
                <div>
                  {/* Top Meta Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-bold text-[#97144D] font-mono truncate">
                        {alert.id}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(
                          alert.status
                        )}`}
                      >
                        {alert.status}
                      </span>
                    </div>
                    <RiskBadge level={alert.risk_level} score={alert.risk_score} />
                  </div>

                  {/* Transaction Summary */}
                  <div className="mt-3.5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-extrabold text-[#10233F] font-mono truncate">
                        {alert.transaction_id}
                      </h3>
                      <p className="text-xs text-[#64748B] mt-0.5 font-mono truncate">
                        {alert.customer_id} • {alert.merchant_id}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-extrabold text-[#10233F] font-heading tabular-nums">
                        {formatCurrency(alert.amount)}
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {formatDateTime(alert.detected_at)}
                      </p>
                    </div>
                  </div>

                  {/* Risk Factor Reasons */}
                  <div className="mt-4 p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E2E8F0] space-y-1.5">
                    <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                      Triggered Risk Factors
                    </p>
                    {alert.reasons && alert.reasons.length > 0 ? (
                      alert.reasons.slice(0, 3).map((r, idx) => (
                        <p
                          key={idx}
                          className="text-xs text-[#1A2433] flex items-start gap-2 leading-relaxed"
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${
                              r.severity === 'HIGH'
                                ? 'bg-[#DC2626]'
                                : r.severity === 'MEDIUM'
                                ? 'bg-[#D97706]'
                                : 'bg-[#15803D]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{r.factor}</span>
                        </p>
                      ))
                    ) : (
                      <p className="text-xs text-[#64748B]">
                        Suspicious score pattern detected by the Hybrid GNN &amp; Autoencoder model.
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectTransaction(alert.transaction_id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FDF0F6] text-[#97144D] border border-[#F3C7DC] text-xs font-semibold hover:bg-[#fae2ee] transition-colors"
                  >
                    <span>Investigate</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={isCardActing}
                      onClick={() => handleAction(alert.id, 'REVIEWED')}
                      title="Mark Reviewed"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-[#15803D] border border-emerald-200 hover:bg-emerald-100 text-[11px] font-semibold transition-colors disabled:opacity-50"
                    >
                      {actingId === `${alert.id}_REVIEWED` ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span className="hidden sm:inline">Review</span>
                    </button>

                    <button
                      type="button"
                      disabled={isCardActing}
                      onClick={() => handleAction(alert.id, 'BLOCKED')}
                      title="Simulate Card Block"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 text-[#DC2626] border border-red-200 hover:bg-red-100 text-[11px] font-semibold transition-colors disabled:opacity-50"
                    >
                      {actingId === `${alert.id}_BLOCKED` ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span className="hidden sm:inline">Block</span>
                    </button>

                    <button
                      type="button"
                      disabled={isCardActing}
                      onClick={() => handleAction(alert.id, 'DISMISSED')}
                      title="Dismiss Alert"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-[#475569] border border-slate-200 hover:bg-slate-200 text-[11px] font-semibold transition-colors disabled:opacity-50"
                    >
                      {actingId === `${alert.id}_DISMISSED` ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span className="hidden sm:inline">Dismiss</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
