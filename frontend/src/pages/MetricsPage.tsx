import React, { useState, useEffect, useMemo } from 'react';
import { ModelMetricsResponse } from '../types';
import { api } from '../services/api';
import { formatCurrency, formatNumber } from '../utils/format';
import { Award, DollarSign, BarChart3, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

export const MetricsPage: React.FC = () => {
  const [data, setData] = useState<ModelMetricsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedModel, setSelectedModel] = useState<string>('');

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const res = await api.getModelMetrics();
        setData(res);
        const names = Object.keys(res.metrics || {});
        const hybridName = names.find((n) => n.toLowerCase().includes('hybrid')) || names[0] || '';
        setSelectedModel(hybridName);
      } catch (err) {
        console.error('Failed to load metrics:', err);
      } finally {
        setLoading(false);
      }
    };
    loadMetrics();
  }, []);

  const chartData = useMemo(() => {
    if (!data?.metrics) return [];
    return Object.entries(data.metrics).map(([modelName, m]) => ({
      name: modelName.replace('Hybrid ', 'H. '),
      fullName: modelName,
      Precision: Number((m.precision * 100).toFixed(2)),
      Recall: Number((m.recall * 100).toFixed(2)),
      'F1-Score': Number((m.f1_score * 100).toFixed(2)),
      'PR-AUC': Number((m.pr_auc * 100).toFixed(2)),
      'ROC-AUC': Number((m.roc_auc * 100).toFixed(2)),
    }));
  }, [data]);

  if (loading) {
    return (
      <div className="aegis-card p-14 text-center flex flex-col items-center gap-3 text-[#64748B]">
        <Loader2 className="w-7 h-7 text-[#97144D] animate-spin" aria-hidden="true" />
        <p className="text-sm font-semibold text-[#10233F]">
          Loading comparative baseline benchmarks and evaluation metrics...
        </p>
      </div>
    );
  }

  if (!data || !data.metrics || Object.keys(data.metrics).length === 0) {
    return (
      <div className="aegis-card p-12 text-center">
        <AlertCircle className="w-9 h-9 text-slate-400 mx-auto mb-2" aria-hidden="true" />
        <p className="text-sm font-bold text-[#10233F]">No model benchmark metrics available</p>
        <p className="text-xs text-[#64748B] mt-1">
          The backend did not return evaluation metrics for the deployed models.
        </p>
      </div>
    );
  }

  const { metrics, financial_impact } = data;
  const activeCMModel = metrics[selectedModel];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Financial Impact Summary Card */}
      {financial_impact && (
        <div className="aegis-card overflow-hidden">
          <div className="bg-gradient-to-r from-[#650D35] via-[#97144D] to-[#10233F] px-5 sm:px-6 py-4 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-white/15 border border-white/20">
                <DollarSign className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-extrabold font-heading tracking-tight">
                  Simulated Financial Loss Prevention Impact
                </h2>
                <p className="text-xs text-white/80">
                  Estimated holdout test set impact (not live banking ledger figures)
                </p>
              </div>
            </div>
            <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-bold bg-white text-[#650D35] shadow-sm whitespace-nowrap">
              {financial_impact.savings_percentage}% Loss Prevented
            </span>
          </div>

          <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[#F7F9FC] border border-[#E2E8F0]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Evaluated Volume
              </span>
              <p className="mt-1.5 text-xl font-extrabold text-[#10233F] font-heading tabular-nums">
                {formatCurrency(financial_impact.total_transaction_value)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-red-50/60 border border-red-200">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#DC2626]">
                Actual Fraud Exposure
              </span>
              <p className="mt-1.5 text-xl font-extrabold text-[#DC2626] font-heading tabular-nums">
                {formatCurrency(financial_impact.total_fraud_value)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#15803D]">
                Prevented Fraud Loss
              </span>
              <p className="mt-1.5 text-xl font-extrabold text-[#15803D] font-heading tabular-nums">
                {formatCurrency(financial_impact.prevented_fraud_value)}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#FDF0F6] border border-[#F3C7DC]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#97144D]">
                Net Financial Savings
              </span>
              <p className="mt-1.5 text-xl font-extrabold text-[#650D35] font-heading tabular-nums">
                {formatCurrency(financial_impact.net_simulated_savings)}
              </p>
            </div>
          </div>

          {(financial_impact.missed_fraud_loss !== undefined ||
            financial_impact.false_positive_review_cost !== undefined) && (
            <div className="px-5 sm:px-6 py-3 bg-[#F7F9FC] border-t border-[#E2E8F0] flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-[#64748B]">
              <span>
                Missed Fraud Loss:{' '}
                <strong className="text-[#1A2433] tabular-nums">
                  {formatCurrency(financial_impact.missed_fraud_loss)}
                </strong>
              </span>
              <span>
                False Positive Review Cost:{' '}
                <strong className="text-[#1A2433] tabular-nums">
                  {formatCurrency(financial_impact.false_positive_review_cost)}
                </strong>
              </span>
            </div>
          )}
        </div>
      )}

      {/* Charts + Confusion Matrix Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Grouped Bar Comparison Chart */}
        <div className="xl:col-span-2 aegis-card p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-[#FDF0F6] border border-[#F3C7DC] text-[#97144D]">
                <BarChart3 className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#10233F] font-heading">
                  Architecture Performance Comparison
                </h3>
                <p className="text-xs text-[#64748B]">
                  Holdout test set scores (expressed as percentage)
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-[#97144D] bg-[#FDF0F6] border border-[#F3C7DC] px-2.5 py-1 rounded-full self-start sm:self-auto">
              PR-AUC Priority Evaluation
            </span>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 6, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 11 }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '10px',
                    boxShadow: '0 8px 24px rgba(16, 35, 63, 0.12)',
                    fontSize: '12px',
                  }}
                  formatter={(v: number) => `${v.toFixed(2)}%`}
                  labelFormatter={(_l, payload) => payload?.[0]?.payload?.fullName || ''}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="Precision" fill="#10233F" radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="Recall" fill="#15803D" radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="F1-Score" fill="#D63384" radius={[4, 4, 0, 0]} maxBarSize={24} />
                <Bar dataKey="PR-AUC" fill="#97144D" radius={[4, 4, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Confusion Matrix Audit Card */}
        <div className="aegis-card p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-4 h-4 text-[#97144D]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#10233F] font-heading">Confusion Matrix</h3>
            </div>
            <p className="text-xs text-[#64748B] mb-4">
              Select a model to inspect classification outcomes.
            </p>

            <label htmlFor="cm-model-select" className="sr-only">
              Select model for confusion matrix
            </label>
            <select
              id="cm-model-select"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="aegis-input w-full px-3 py-2 rounded-lg text-xs font-semibold mb-4"
            >
              {Object.keys(metrics).map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            {activeCMModel?.confusion_matrix && (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#15803D]">
                    True Negative (TN)
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-[#15803D] font-heading tabular-nums">
                    {formatNumber(activeCMModel.confusion_matrix.TN)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                    False Positive (FP)
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-[#B45309] font-heading tabular-nums">
                    {formatNumber(activeCMModel.confusion_matrix.FP)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#DC2626]">
                    False Negative (FN)
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-[#DC2626] font-heading tabular-nums">
                    {formatNumber(activeCMModel.confusion_matrix.FN)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FDF0F6] border border-[#F3C7DC] text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#97144D]">
                    True Positive (TP)
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-[#97144D] font-heading tabular-nums">
                    {formatNumber(activeCMModel.confusion_matrix.TP)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {activeCMModel && (
            <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">FPR</span>
                <span className="font-mono font-bold text-[#10233F] tabular-nums">
                  {(activeCMModel.fpr * 100).toFixed(2)}%
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">FNR</span>
                <span className="font-mono font-bold text-[#10233F] tabular-nums">
                  {(activeCMModel.fnr * 100).toFixed(2)}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Benchmark Comparison Table */}
      <div className="aegis-card overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#10233F] font-heading">
              Model Comparison &amp; Benchmark Evaluation
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Detailed holdout test set evaluation across baseline and hybrid architectures
            </p>
          </div>
          <span className="text-xs font-semibold text-[#64748B]">
            {Object.keys(metrics).length} Architectures Evaluated
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[720px]">
            <thead className="bg-[#F7F9FC] text-[#64748B] uppercase text-[10px] font-bold tracking-wider border-b border-[#E2E8F0]">
              <tr>
                <th className="py-3.5 px-5">Model Architecture</th>
                <th className="py-3.5 px-4 text-right">Precision</th>
                <th className="py-3.5 px-4 text-right">Recall</th>
                <th className="py-3.5 px-4 text-right">F1-Score</th>
                <th className="py-3.5 px-4 text-right">ROC-AUC</th>
                <th className="py-3.5 px-4 text-right">PR-AUC</th>
                <th className="py-3.5 px-5 text-right">Optimal Thresh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {Object.entries(metrics).map(([modelName, m]) => {
                const isHybrid = modelName.toLowerCase().includes('hybrid');
                return (
                  <tr
                    key={modelName}
                    onClick={() => setSelectedModel(modelName)}
                    className={`cursor-pointer transition-colors ${
                      isHybrid
                        ? 'bg-[#FDF0F6] text-[#650D35] font-semibold border-l-4 border-l-[#97144D]'
                        : 'hover:bg-slate-50 text-[#1A2433]'
                    }`}
                  >
                    <td className="py-3.5 px-5 flex items-center gap-2">
                      {isHybrid && (
                        <Award className="w-4 h-4 text-[#97144D] shrink-0" aria-hidden="true" />
                      )}
                      <span>{modelName}</span>
                      {isHybrid && (
                        <span className="px-1.5 py-0.5 rounded bg-[#97144D] text-white text-[9px] font-bold uppercase tracking-wider">
                          Deployed
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                      {m.precision.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                      {m.recall.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums">
                      {m.f1_score.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                      {m.roc_auc.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-[#97144D] tabular-nums">
                      {m.pr_auc.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono text-[#64748B] tabular-nums">
                      {m.optimal_threshold ?? 0.5}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
