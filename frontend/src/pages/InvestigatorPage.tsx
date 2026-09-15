import React, { useState, useEffect } from 'react';
import { Transaction, GraphData } from '../types';
import { api } from '../services/api';
import { RiskBadge } from '../components/RiskBadge';
import { GraphVisualizer } from '../components/GraphVisualizer';
import { ShieldCheck, ShieldAlert, Cpu, Activity, Clock, MapPin, Smartphone, User, Store } from 'lucide-react';

interface InvestigatorPageProps {
  transactionId: string;
  onBack: () => void;
}

export const InvestigatorPage: React.FC<InvestigatorPageProps> = ({ transactionId, onBack }) => {
  const [txn, setTxn] = useState<Transaction | null>(null);
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDetail = async () => {
      setLoading(true);
      try {
        const [txnRes, graphRes] = await Promise.all([
          api.getTransactionById(transactionId),
          api.getGraphData(transactionId)
        ]);
        setTxn(txnRes);
        setGraphData(graphRes);
      } catch (err) {
        console.error("Failed to load investigation details:", err);
      } finally {
        setLoading(false);
      }
    };

    if (transactionId) {
      loadDetail();
    }
  }, [transactionId]);

  if (loading || !txn) {
    return (
      <div className="glass-panel p-12 rounded-2xl text-center text-slate-400 font-mono">
        Loading deep investigation audit for transaction {transactionId}...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Bar Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 font-mono hover:bg-slate-800">
            ← Back to Stream
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-slate-100 font-mono">{txn.id}</h2>
              <RiskBadge level={txn.risk_level} score={txn.risk_score} />
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">Processed in {txn.processing_time_ms} ms</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className={`px-3 py-1.5 rounded-xl text-xs font-bold font-mono border ${
            txn.recommended_action === 'BLOCK' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 glow-rose' :
            txn.recommended_action === 'REVIEW' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 glow-amber' :
            'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 glow-emerald'
          }`}>
            Recommended Action: {txn.recommended_action}
          </span>
        </div>
      </div>

      {/* Model Score Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl border border-slate-800/80">
          <span className="text-[10px] font-bold text-cyan-400 uppercase font-mono">GNN Fraud Probability</span>
          <h3 className="text-2xl font-extrabold text-cyan-300 mt-1 font-heading">{(txn.gnn_probability * 100).toFixed(1)}%</h3>
          <p className="text-[10px] text-slate-400 font-mono mt-1">GAT Attention Score</p>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800/80">
          <span className="text-[10px] font-bold text-purple-400 uppercase font-mono">Autoencoder Anomaly Score</span>
          <h3 className="text-2xl font-extrabold text-purple-300 mt-1 font-heading">{(txn.autoencoder_anomaly * 100).toFixed(1)}%</h3>
          <p className="text-[10px] text-slate-400 font-mono mt-1">Normality MSE Error</p>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800/80">
          <span className="text-[10px] font-bold text-amber-400 uppercase font-mono">Behavioral Velocity</span>
          <h3 className="text-2xl font-extrabold text-amber-300 mt-1 font-heading">{(txn.behavioral_score * 100).toFixed(1)}%</h3>
          <p className="text-[10px] text-slate-400 font-mono mt-1">Rolling Velocity & Z-Score</p>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-slate-800/80 glow-rose">
          <span className="text-[10px] font-bold text-rose-400 uppercase font-mono">Hybrid Unified Risk Score</span>
          <h3 className="text-2xl font-extrabold text-rose-300 mt-1 font-heading">{(txn.risk_score * 100).toFixed(1)}%</h3>
          <p className="text-[10px] text-slate-400 font-mono mt-1">Confidence: {(txn.confidence * 100).toFixed(0)}%</p>
        </div>
      </div>

      {/* Main Grid: Interactive Graph + Transaction Metadata */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <GraphVisualizer graphData={graphData} transactionId={txn.id} />
        </div>

        {/* Transaction Metadata Card */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-4">
          <h4 className="text-sm font-bold text-slate-100 font-heading">Transaction Attributes</h4>
          
          <div className="space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-slate-400 flex items-center gap-2"><User className="w-3.5 h-3.5 text-purple-400" /> Customer</span>
              <span className="font-bold text-slate-200">{txn.customer_id}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-slate-400 flex items-center gap-2"><Store className="w-3.5 h-3.5 text-amber-400" /> Merchant</span>
              <span className="font-bold text-slate-200">{txn.merchant_id}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-slate-400 flex items-center gap-2"><Smartphone className="w-3.5 h-3.5 text-rose-400" /> Device ID</span>
              <span className="font-bold text-slate-200">{txn.device_id || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-slate-400 flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-emerald-400" /> Location</span>
              <span className="font-bold text-slate-200">{txn.location || 'N/A'}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-slate-400 flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-cyan-400" /> Timestamp</span>
              <span className="font-bold text-slate-200">{new Date(txn.timestamp).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* XAI Model Explanations Card */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800/80">
        <h4 className="text-sm font-bold text-slate-100 font-heading mb-3">Model-Grounded Plain English Risk Factor Explanations</h4>
        
        <div className="space-y-2.5">
          {txn.explanations && txn.explanations.length > 0 ? (
            txn.explanations.map((exp, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-3">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                  exp.severity === 'HIGH' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                  exp.severity === 'MEDIUM' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                  'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}>
                  {exp.severity}
                </span>
                <p className="text-xs text-slate-200 font-mono leading-relaxed">{exp.factor}</p>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-500 font-mono">No abnormal risk factors detected for this transaction.</p>
          )}
        </div>
      </div>
    </div>
  );
};
