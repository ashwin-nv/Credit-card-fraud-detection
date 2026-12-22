import React, { useState, useEffect } from 'react';
import { Transaction, GraphData } from '../types';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';
import { GraphVisualizer } from '../components/GraphVisualizer';
import { formatCurrency, formatDateTime } from '../utils/format';
import {
  ArrowLeft,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Clock,
  MapPin,
  Smartphone,
  User,
  Store,
  Globe,
  DollarSign,
  Loader2,
} from 'lucide-react';

interface InvestigatorPageProps {
  transactionId: string;
  onBack: () => void;
}

export const InvestigatorPage: React.FC<InvestigatorPageProps> = ({ transactionId, onBack }) => {
  const [txn, setTxn] = useState<Transaction | null>(null);
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDetail = async () => {
      setLoading(true);
      setError(null);
      try {
        const [txnRes, graphRes] = await Promise.all([
          api.getTransactionById(transactionId),
          api.getGraphData(transactionId),
        ]);
        setTxn(txnRes);
        setGraphData(graphRes);
      } catch (err) {
        console.error('Failed to load investigation details:', err);
        setError('Could not load details for this transaction.');
      } finally {
        setLoading(false);
      }
    };

    if (transactionId) {
      loadDetail();
    }
  }, [transactionId]);

  if (loading) {
    return (
      <div className="aegis-card p-14 text-center flex flex-col items-center gap-3 text-[#64748B]">
        <Loader2 className="w-7 h-7 text-[#97144D] animate-spin" aria-hidden="true" />
        <p className="text-sm font-semibold text-[#10233F]">
          Loading deep investigation audit for <span className="font-mono">{transactionId}</span>
        </p>
      </div>
    );
  }

  if (error || !txn) {
    return (
      <div className="aegis-card p-12 text-center space-y-4">
        <ShieldAlert className="w-9 h-9 text-[#DC2626] mx-auto" aria-hidden="true" />
        <p className="text-sm font-bold text-[#10233F]">{error || 'Transaction not found.'}</p>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FDF0F6] text-[#97144D] border border-[#F3C7DC] text-xs font-semibold hover:bg-[#fae2ee]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Stream
        </button>
      </div>
    );
  }

  const scoreCards = [
    {
      label: 'GNN Fraud Probability',
      sub: 'GAT Attention Score',
      value: txn.gnn_probability * 100,
      barColor: 'bg-[#10233F]',
      textColor: 'text-[#10233F]',
    },
    {
      label: 'Autoencoder Anomaly',
      sub: 'Normality MSE Error',
      value: txn.autoencoder_anomaly * 100,
      barColor: 'bg-[#97144D]',
      textColor: 'text-[#97144D]',
    },
    {
      label: 'Behavioral Velocity',
      sub: 'Rolling Velocity & Z-Score',
      value: txn.behavioral_score * 100,
      barColor: 'bg-[#D97706]',
      textColor: 'text-[#B45309]',
    },
    {
      label: 'Hybrid Unified Risk',
      sub: `Confidence: ${(txn.confidence * 100).toFixed(0)}%`,
      value: txn.risk_score * 100,
      barColor:
        txn.risk_level === 'HIGH'
          ? 'bg-[#DC2626]'
          : txn.risk_level === 'MEDIUM'
          ? 'bg-[#D97706]'
          : 'bg-[#15803D]',
      textColor:
        txn.risk_level === 'HIGH'
          ? 'text-[#DC2626]'
          : txn.risk_level === 'MEDIUM'
          ? 'text-[#B45309]'
          : 'text-[#15803D]',
    },
  ];

  const getRecommendedBanner = (action: string) => {
    if (action === 'BLOCK') {
      return {
        cls: 'bg-red-50 text-[#DC2626] border-red-200',
        icon: <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />,
      };
    }
    if (action === 'REVIEW') {
      return {
        cls: 'bg-amber-50 text-[#B45309] border-amber-200',
        icon: <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />,
      };
    }
    return {
      cls: 'bg-emerald-50 text-[#15803D] border-emerald-200',
      icon: <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />,
    };
  };

  const recStyle = getRecommendedBanner(txn.recommended_action);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Investigation Header */}
      <div className="aegis-card overflow-hidden">
        <div
          className={`h-1 ${
            txn.risk_level === 'HIGH'
              ? 'bg-[#DC2626]'
              : txn.risk_level === 'MEDIUM'
              ? 'bg-[#D97706]'
              : 'bg-[#15803D]'
          }`}
        />
        <div className="p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-[#1A2433] hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Back to Stream
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#10233F] font-mono">
                  {txn.id}
                </h2>
                <RiskBadge level={txn.risk_level} score={txn.risk_score} size="md" />
                <span className="px-2 py-0.5 rounded bg-slate-100 text-[#475569] text-[10px] font-bold uppercase tracking-wide">
                  {txn.prediction}
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-0.5">
                Processed in <strong className="text-[#1A2433]">{txn.processing_time_ms} ms</strong>{' '}
                • Transaction Amount:{' '}
                <strong className="text-[#10233F]">{formatCurrency(txn.amount)}</strong>
              </p>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold self-start lg:self-auto ${recStyle.cls}`}
          >
            {recStyle.icon}
            <span>Recommended Action: {txn.recommended_action}</span>
          </div>
        </div>
      </div>

      {/* Model Score Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {scoreCards.map((card) => {
          const clamped = Math.min(100, Math.max(0, card.value));
          return (
            <div key={card.label} className="aegis-card p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                {card.label}
              </p>
              <p className={`mt-2 text-2xl font-extrabold font-heading tabular-nums ${card.textColor}`}>
                {card.value.toFixed(1)}%
              </p>
              <div className="mt-3 w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${card.barColor}`}
                  style={{ width: `${clamped}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-[#64748B]">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Main Investigation Grid: Graph + Transaction Attributes */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <GraphVisualizer graphData={graphData} transactionId={txn.id} />
        </div>

        <div className="aegis-card p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#10233F] font-heading mb-4">
              Transaction Attributes
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-3 rounded-lg bg-[#F7F9FC] border border-[#E2E8F0]">
                <span className="text-[#64748B] inline-flex items-center gap-2 font-medium">
                  <DollarSign className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                  Amount
                </span>
                <span className="font-bold text-[#10233F] tabular-nums">
                  {formatCurrency(txn.amount)}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-[#F7F9FC] border border-[#E2E8F0]">
                <span className="text-[#64748B] inline-flex items-center gap-2 font-medium">
                  <User className="w-3.5 h-3.5 text-[#10233F]" aria-hidden="true" />
                  Customer
                </span>
                <span className="font-mono font-semibold text-[#1A2433]">{txn.customer_id}</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-[#F7F9FC] border border-[#E2E8F0]">
                <span className="text-[#64748B] inline-flex items-center gap-2 font-medium">
                  <Store className="w-3.5 h-3.5 text-[#97144D]" aria-hidden="true" />
                  Merchant
                </span>
                <span className="font-mono font-semibold text-[#1A2433]">{txn.merchant_id}</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-[#F7F9FC] border border-[#E2E8F0]">
                <span className="text-[#64748B] inline-flex items-center gap-2 font-medium">
                  <Smartphone className="w-3.5 h-3.5 text-[#D63384]" aria-hidden="true" />
                  Device ID
                </span>
                <span className="font-mono font-semibold text-[#1A2433]">
                  {txn.device_id || 'N/A'}
                </span>
              </div>

              {txn.ip_address && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-[#F7F9FC] border border-[#E2E8F0]">
                  <span className="text-[#64748B] inline-flex items-center gap-2 font-medium">
                    <Globe className="w-3.5 h-3.5 text-[#64748B]" aria-hidden="true" />
                    IP Address
                  </span>
                  <span className="font-mono font-semibold text-[#1A2433]">{txn.ip_address}</span>
                </div>
              )}

              <div className="flex items-center justify-between p-3 rounded-lg bg-[#F7F9FC] border border-[#E2E8F0]">
                <span className="text-[#64748B] inline-flex items-center gap-2 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
                  Location
                </span>
                <span className="font-semibold text-[#1A2433]">{txn.location || 'N/A'}</span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-[#F7F9FC] border border-[#E2E8F0] gap-2">
                <span className="text-[#64748B] inline-flex items-center gap-2 font-medium shrink-0">
                  <Clock className="w-3.5 h-3.5 text-[#97144D]" aria-hidden="true" />
                  Timestamp
                </span>
                <span className="font-medium text-[#1A2433] text-right">
                  {formatDateTime(txn.timestamp)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Model-Grounded XAI Explanations */}
      <div className="aegis-card p-5 sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-[#10233F] font-heading">
            Model-Grounded Risk Factor Explanations
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Plain-language signals contributing to this transaction&apos;s risk classification.
          </p>
        </div>

        <div className="space-y-2.5">
          {txn.explanations && txn.explanations.length > 0 ? (
            txn.explanations.map((exp, idx) => {
              const badgeCls =
                exp.severity === 'HIGH'
                  ? 'bg-red-50 text-[#DC2626] border-red-200'
                  : exp.severity === 'MEDIUM'
                  ? 'bg-amber-50 text-[#B45309] border-amber-200'
                  : 'bg-emerald-50 text-[#15803D] border-emerald-200';
              return (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#F7F9FC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3"
                >
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeCls}`}
                    >
                      {exp.severity}
                    </span>
                    {exp.category && (
                      <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-[#475569] uppercase tracking-wide">
                        {exp.category}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#1A2433] leading-relaxed">{exp.factor}</p>
                </div>
              );
            })
          ) : (
            <div className="p-6 rounded-xl bg-emerald-50/60 border border-emerald-200 flex items-center gap-3 text-xs text-[#15803D]">
              <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="font-medium">
                No abnormal risk factors detected for this transaction.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
