import React, { useState, useEffect } from 'react';
import { AuditLog } from '../types';
import { api } from '../services/api';
import { History, UserCheck, Clock } from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.getAuditLogs();
        setLogs(res.items);
      } catch (err) {
        console.error("Failed to load audit logs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 rounded-2xl border border-slate-800/80">
        <div className="flex items-center gap-2 mb-4">
          <History className="w-5 h-5 text-cyan-400" />
          <h3 className="text-lg font-bold text-slate-100 font-heading">Security Analyst Audit Trail Log</h3>
        </div>

        <div className="space-y-3 font-mono text-xs">
          {logs.length === 0 ? (
            <p className="text-slate-500 text-center py-8">No security audit actions recorded yet.</p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-cyan-400">{log.action}</span>
                    <span className="text-slate-400">• Target: {log.target_id}</span>
                  </div>
                  <p className="text-slate-300 mt-1">{log.details}</p>
                </div>
                <div className="text-right text-slate-500 text-[10px]">
                  <span>{new Date(log.timestamp).toLocaleString()}</span>
                  <p className="text-emerald-400 mt-0.5">{log.actor}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
