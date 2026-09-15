import React, { useState, useEffect } from 'react';
import { Transaction } from '../types';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';
import { Search, Filter, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';

interface TransactionsPageProps {
  onSelectTransaction: (txnId: string) => void;
}

export const TransactionsPage: React.FC<TransactionsPageProps> = ({ onSelectTransaction }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('');
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const data = await api.getTransactions({
        skip: page * 20,
        limit: 20,
        search: search || undefined,
        risk_level: riskFilter || undefined
      });
      setTransactions(data.items);
      setTotal(data.total);
    } catch (err) {
      console.error("Failed to load transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [page, riskFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchTransactions();
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="flex-1 w-full flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="Search Transaction ID, Customer, or Merchant..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 font-mono"
            />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-sm font-semibold hover:bg-cyan-500/30">
            Search
          </button>
        </form>

        {/* Filter Badges */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-500" />
          <select
            value={riskFilter}
            onChange={(e) => { setRiskFilter(e.target.value); setPage(0); }}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 font-mono focus:outline-none"
          >
            <option value="">All Risk Tiers</option>
            <option value="LOW">LOW Risk</option>
            <option value="MEDIUM">MEDIUM Risk</option>
            <option value="HIGH">HIGH Risk</option>
          </select>
          <button onClick={fetchTransactions} className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Transactions Data Table */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800/80">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Txn ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Merchant</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">GNN Prob</th>
                <th className="py-3 px-4">AE Anomaly</th>
                <th className="py-3 px-4">Risk Level</th>
                <th className="py-3 px-4">Recommended</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-500">
                    No transaction records found.
                  </td>
                </tr>
              ) : (
                transactions.map((txn) => (
                  <tr
                    key={txn.id}
                    onClick={() => onSelectTransaction(txn.id)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors duration-150"
                  >
                    <td className="py-3 px-4 font-bold text-slate-200">{txn.id}</td>
                    <td className="py-3 px-4 text-slate-400">{txn.customer_id}</td>
                    <td className="py-3 px-4 text-slate-400">{txn.merchant_id}</td>
                    <td className="py-3 px-4 font-bold text-slate-100">${txn.amount.toFixed(2)}</td>
                    <td className="py-3 px-4 text-slate-500 text-[11px]">{new Date(txn.timestamp).toLocaleTimeString()}</td>
                    <td className="py-3 px-4 text-cyan-400">{txn.gnn_probability.toFixed(2)}</td>
                    <td className="py-3 px-4 text-purple-400">{txn.autoencoder_anomaly.toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <RiskBadge level={txn.risk_level} score={txn.risk_score} />
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        txn.recommended_action === 'BLOCK' ? 'bg-rose-500/20 text-rose-300' :
                        txn.recommended_action === 'REVIEW' ? 'bg-amber-500/20 text-amber-300' :
                        'bg-emerald-500/20 text-emerald-300'
                      }`}>
                        {txn.recommended_action}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-xs font-semibold text-cyan-400 hover:text-cyan-300">
                        Investigate →
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="mt-4 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>Showing Page {page + 1} of {Math.ceil(total / 20) || 1} ({total} Total Records)</span>
          <div className="flex items-center gap-2">
            <button
              disabled={page === 0}
              onClick={() => setPage(p => Math.max(0, p - 1))}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={(page + 1) * 20 >= total}
              onClick={() => setPage(p => p + 1)}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
