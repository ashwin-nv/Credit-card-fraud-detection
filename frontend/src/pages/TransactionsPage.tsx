import React, { useState, useEffect, useCallback } from 'react';
import { Transaction } from '../types';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';
import { formatCurrency, formatDateTime, formatNumber } from '../utils/format';
import {
  Search,
  Filter,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  X,
  FlaskConical,
  CreditCard,
} from 'lucide-react';

interface TransactionsPageProps {
  onSelectTransaction: (txnId: string) => void;
}

const PAGE_SIZE = 20;

export const TransactionsPage: React.FC<TransactionsPageProps> = ({ onSelectTransaction }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [predictionFilter, setPredictionFilter] = useState('');
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getTransactions({
        skip: page * PAGE_SIZE,
        limit: PAGE_SIZE,
        search: appliedSearch || undefined,
        risk_level: riskFilter || undefined,
        prediction: predictionFilter || undefined,
      });
      setTransactions(data.items);
      setTotal(data.total);
    } catch (err) {
      console.error('Failed to load transactions:', err);
    } finally {
      setLoading(false);
    }
  }, [page, appliedSearch, riskFilter, predictionFilter]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    setAppliedSearch(search.trim());
  };

  const handleResetFilters = () => {
    setSearch('');
    setAppliedSearch('');
    setRiskFilter('');
    setPredictionFilter('');
    setPage(0);
  };

  const hasFilters = !!(appliedSearch || riskFilter || predictionFilter);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const getRecommendedClass = (action: string) => {
    if (action === 'BLOCK') return 'bg-red-50 text-[#DC2626] border-red-200';
    if (action === 'REVIEW') return 'bg-amber-50 text-[#B45309] border-amber-200';
    return 'bg-emerald-50 text-[#15803D] border-emerald-200';
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-extrabold text-[#10233F] font-heading tracking-tight">
              Transaction Stream
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FDF0F6] border border-[#F3C7DC] text-[11px] font-semibold text-[#97144D]">
              <FlaskConical className="w-3 h-3" aria-hidden="true" />
              Simulated / Demo Data
            </span>
          </div>
          <p className="text-sm text-[#64748B] mt-0.5">
            Search, filter, and inspect every transaction scored by the Hybrid GAT-AE model.
          </p>
        </div>
        <div className="text-xs font-semibold text-[#475569] bg-white border border-[#E2E8F0] px-3.5 py-2 rounded-lg self-start sm:self-auto tabular-nums">
          {formatNumber(total)} Matching Records
        </div>
      </div>

      {/* Search & Filter Card */}
      <div className="aegis-card p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label="Search transactions"
              placeholder="Search Transaction ID, Customer ID, or Merchant ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="aegis-input w-full pl-10 pr-4 py-2 rounded-lg text-sm"
            />
          </div>
          <button
            type="submit"
            className="aegis-btn-primary px-4 py-2 rounded-lg text-xs font-semibold shrink-0"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <Filter className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Filter:</span>
          </div>

          <select
            aria-label="Filter by risk tier"
            value={riskFilter}
            onChange={(e) => {
              setRiskFilter(e.target.value);
              setPage(0);
            }}
            className="aegis-input px-3 py-2 rounded-lg text-xs font-medium"
          >
            <option value="">All Risk Tiers</option>
            <option value="LOW">LOW Risk</option>
            <option value="MEDIUM">MEDIUM Risk</option>
            <option value="HIGH">HIGH Risk</option>
          </select>

          <select
            aria-label="Filter by prediction"
            value={predictionFilter}
            onChange={(e) => {
              setPredictionFilter(e.target.value);
              setPage(0);
            }}
            className="aegis-input px-3 py-2 rounded-lg text-xs font-medium"
          >
            <option value="">All Classifications</option>
            <option value="LEGITIMATE">Legitimate</option>
            <option value="SUSPICIOUS">Suspicious</option>
            <option value="FRAUD">Fraud</option>
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-semibold text-[#97144D] bg-[#FDF0F6] border border-[#F3C7DC] hover:bg-[#fae2ee] transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Clear
            </button>
          )}

          <button
            type="button"
            onClick={fetchTransactions}
            title="Refresh transactions"
            aria-label="Refresh transactions"
            className="p-2 rounded-lg bg-white border border-slate-300 text-[#475569] hover:text-[#10233F] hover:bg-slate-50 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Data Table Card */}
      <div className="aegis-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[1040px]">
            <thead className="bg-[#F7F9FC] text-[#64748B] uppercase text-[10px] font-bold tracking-wider border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3.5 px-5">Txn ID</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Bank Name</th>
                <th className="py-3.5 px-4">Merchant</th>
                <th className="py-3.5 px-4 text-right">Amount</th>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4 text-right">GNN Prob</th>
                <th className="py-3.5 px-4 text-right">AE Anomaly</th>
                <th className="py-3.5 px-4">Risk Level</th>
                <th className="py-3.5 px-4">Recommended</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {loading && transactions.length === 0 ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={11} className="px-5 py-3.5">
                      <div className="h-4 bg-slate-100 rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-14 text-center">
                    <CreditCard className="w-9 h-9 text-slate-300 mx-auto mb-2" aria-hidden="true" />
                    <p className="text-sm font-semibold text-[#1A2433]">
                      No transaction records found
                    </p>
                    <p className="text-xs text-[#64748B] mt-1">
                      {hasFilters
                        ? 'Try adjusting or clearing your search and filter criteria.'
                        : 'Start the simulation stream to generate evaluated transactions.'}
                    </p>
                  </td>
                </tr>
              ) : (
                transactions.map((txn) => (
                  <tr
                    key={txn.id}
                    onClick={() => onSelectTransaction(txn.id)}
                    className="hover:bg-[#FDF0F6]/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-5 font-mono font-semibold text-[#10233F]">
                      {txn.id}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#475569]">{txn.customer_id}</td>
                    <td className="py-3.5 px-4 text-[#475569] whitespace-nowrap">{txn.bank_name}</td>
                    <td className="py-3.5 px-4 font-mono text-[#475569]">{txn.merchant_id}</td>
                    <td className="py-3.5 px-4 text-right font-semibold text-[#1A2433] tabular-nums">
                      {formatCurrency(txn.amount)}
                    </td>
                    <td className="py-3.5 px-4 text-[#64748B] whitespace-nowrap">
                      {formatDateTime(txn.timestamp)}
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
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-md border text-[10px] font-bold tracking-wide ${getRecommendedClass(
                          txn.recommended_action
                        )}`}
                      >
                        {txn.recommended_action}
                      </span>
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

        {/* Pagination Bar */}
        <div className="px-5 py-3.5 bg-[#F7F9FC] border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <span>
            Showing Page <strong className="text-[#10233F]">{page + 1}</strong> of{' '}
            <strong className="text-[#10233F]">{totalPages}</strong> ({formatNumber(total)} Total
            Records)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-[#1A2433] font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Previous
            </button>
            <button
              type="button"
              disabled={(page + 1) * PAGE_SIZE >= total}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-[#1A2433] font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
