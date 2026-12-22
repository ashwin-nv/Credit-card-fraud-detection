import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { AuditLog } from '../types';
import { api } from '../services/api';
import { formatDateTime, formatNumber } from '../utils/format';
import { History, Search, RefreshCw, ArrowRight, UserCheck, ShieldCheck } from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAuditLogs();
      setLogs(res.items);
      setTotal(res.total);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (log) =>
        log.action?.toLowerCase().includes(q) ||
        log.target_id?.toLowerCase().includes(q) ||
        log.actor?.toLowerCase().includes(q) ||
        log.details?.toLowerCase().includes(q)
    );
  }, [logs, query]);

  const getActionBadge = (action: string) => {
    const upper = (action || '').toUpperCase();
    if (upper.includes('BLOCK')) return 'bg-red-50 text-[#DC2626] border-red-200';
    if (upper.includes('REVIEW')) return 'bg-emerald-50 text-[#15803D] border-emerald-200';
    if (upper.includes('DISMISS')) return 'bg-slate-100 text-[#475569] border-slate-200';
    return 'bg-[#FDF0F6] text-[#97144D] border-[#F3C7DC]';
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#FDF0F6] border border-[#F3C7DC] text-[#97144D] shrink-0">
            <History className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[#10233F] font-heading tracking-tight">
              Security Audit Logs
            </h2>
            <p className="text-sm text-[#64748B]">
              Immutable analyst triage trail capturing status transitions and operator actions.
            </p>
          </div>
        </div>
        <div className="text-xs font-semibold text-[#475569] bg-white border border-[#E2E8F0] px-3.5 py-2 rounded-lg self-start sm:self-auto tabular-nums">
          {formatNumber(total)} Total Events
        </div>
      </div>

      {/* Filter Bar */}
      <div className="aegis-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Filter audit logs"
            placeholder="Filter by action, target ID, actor, or details..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="aegis-input w-full pl-10 pr-4 py-2 rounded-lg text-sm"
          />
        </div>
        <button
          type="button"
          onClick={fetchLogs}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#1A2433] hover:bg-slate-50 transition-colors shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          Refresh Logs
        </button>
      </div>

      {/* Enterprise Audit Table */}
      <div className="aegis-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[780px]">
            <thead className="bg-[#F7F9FC] text-[#64748B] uppercase text-[10px] font-bold tracking-wider border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3.5 px-5">Timestamp</th>
                <th className="py-3.5 px-4">Action</th>
                <th className="py-3.5 px-4">Target ID</th>
                <th className="py-3.5 px-4">Transition</th>
                <th className="py-3.5 px-4">Actor</th>
                <th className="py-3.5 px-5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {loading && logs.length === 0 ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={6} className="px-5 py-3.5">
                      <div className="h-4 bg-slate-100 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center">
                    <ShieldCheck className="w-9 h-9 text-slate-300 mx-auto mb-2" aria-hidden="true" />
                    <p className="text-sm font-bold text-[#10233F]">
                      {query ? 'No audit events match your filter' : 'No security audit actions recorded yet'}
                    </p>
                    <p className="text-xs text-[#64748B] mt-1">
                      Analyst actions from the Fraud Alert Center will be logged here automatically.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FDF0F6]/40 transition-colors">
                    <td className="py-3.5 px-5 text-[#64748B] whitespace-nowrap">
                      {formatDateTime(log.timestamp)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getActionBadge(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#10233F] whitespace-nowrap">
                      {log.target_id}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {log.previous_status || log.new_status ? (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#475569]">
                          <span>{log.previous_status || '—'}</span>
                          <ArrowRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
                          <strong className="text-[#10233F]">{log.new_status || '—'}</strong>
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#15803D] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[10px]">
                        <UserCheck className="w-3 h-3" aria-hidden="true" />
                        {log.actor}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-[#1A2433] max-w-md leading-relaxed">
                      {log.details || '—'}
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
