import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  color?: 'emerald' | 'amber' | 'rose' | 'cyan' | 'indigo';
  glow?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'cyan',
  glow = false
}) => {
  const colorMap = {
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    amber: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    rose: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
    cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
    indigo: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30'
  };

  const glowClass = glow ? `glow-${color}` : '';

  return (
    <div className={`glass-panel p-5 rounded-2xl glass-panel-hover border border-slate-800/80 ${glowClass}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-400 tracking-wide uppercase font-mono">{title}</span>
        <div className={`p-2.5 rounded-xl border ${colorMap[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="mt-3">
        <h3 className="text-2xl font-extrabold text-slate-100 font-heading tracking-tight">{value}</h3>
        {subtitle && <p className="mt-1 text-xs text-slate-400 font-mono">{subtitle}</p>}
      </div>
    </div>
  );
};
