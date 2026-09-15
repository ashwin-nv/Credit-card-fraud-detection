import React, { useState, useEffect } from 'react';
import { ModelMetricsResponse } from '../types';
import { api } from '../services/api';
import { BarChart3, TrendingUp, DollarSign, Award, CheckCircle } from 'lucide-react';

export const MetricsPage: React.FC = () => {
  const [data, setData] = useState<ModelMetricsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const res = await api.getModelMetrics();
        setData(res);
      } catch (err) {
        console.error("Failed to load metrics:", err);
      } finally {
        setLoading(false);
      }
    };
    loadMetrics();
  }, []);

  if (loading || !data) {
    return (
      <div className="glass-panel p-12 rounded-2xl text-center text-slate-400 font-mono">
        Loading comparative baseline benchmarks and academic test evaluation...
      </div>
    );
  }

  const { metrics, financial_impact } = data;

  return (
    <div className="space-y-6">
      {/* Financial Savings Card */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800/80 bg-gradient-to-r from-slate-900 via-slate-900/90 to-cyan-950/40">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-emerald-400" />
            <h3 className="text-lg font-bold text-slate-100 font-heading">Simulated Financial Loss Prevention & Savings Impact</h3>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono">
            {financial_impact.savings_percentage}% Loss Prevented
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 font-mono">
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase">Evaluated Volume</span>
            <p className="text-lg font-bold text-slate-100 mt-1">${financial_impact.total_transaction_value.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase">Actual Fraud Exposure</span>
            <p className="text-lg font-bold text-rose-400 mt-1">${financial_impact.total_fraud_value.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase">Prevented Fraud Loss</span>
            <p className="text-lg font-bold text-emerald-400 mt-1">${financial_impact.prevented_fraud_value.toLocaleString()}</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 glow-emerald">
            <span className="text-[10px] text-emerald-400 uppercase">Net Financial Savings</span>
            <p className="text-lg font-bold text-emerald-300 mt-1">${financial_impact.net_simulated_savings.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Baseline Comparison Table */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800/80">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-100 font-heading">Model Comparison & Benchmark Evaluation</h3>
            <p className="text-xs text-slate-400 font-mono">Holdout Test Set Performance Comparison</p>
          </div>
          <span className="text-xs text-cyan-400 font-mono">PR-AUC Priority Evaluation</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-900/90 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Model Architecture</th>
                <th className="py-3 px-4">Precision</th>
                <th className="py-3 px-4">Recall</th>
                <th className="py-3 px-4">F1-Score</th>
                <th className="py-3 px-4">ROC-AUC</th>
                <th className="py-3 px-4">PR-AUC</th>
                <th className="py-3 px-4">Optimal Thresh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {Object.entries(metrics).map(([modelName, m]) => {
                const isHybrid = modelName.includes("Hybrid");
                return (
                  <tr
                    key={modelName}
                    className={`transition-colors duration-150 ${
                      isHybrid ? 'bg-cyan-500/10 font-bold text-cyan-200 border-l-4 border-l-cyan-400' : 'hover:bg-slate-800/40 text-slate-300'
                    }`}
                  >
                    <td className="py-3 px-4 flex items-center gap-2">
                      {isHybrid && <Award className="w-4 h-4 text-cyan-400" />}
                      <span>{modelName}</span>
                    </td>
                    <td className="py-3 px-4">{m.precision.toFixed(4)}</td>
                    <td className="py-3 px-4">{m.recall.toFixed(4)}</td>
                    <td className="py-3 px-4 font-bold">{m.f1_score.toFixed(4)}</td>
                    <td className="py-3 px-4">{m.roc_auc.toFixed(4)}</td>
                    <td className="py-3 px-4 text-cyan-300 font-bold">{m.pr_auc.toFixed(4)}</td>
                    <td className="py-3 px-4 text-slate-400">{m.optimal_threshold || 0.50}</td>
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
