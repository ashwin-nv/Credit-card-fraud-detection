import React from 'react';

interface RiskBadgeProps {
  level: 'LOW' | 'MEDIUM' | 'HIGH' | string;
  score?: number;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, score }) => {
  const lvl = level?.toUpperCase() || 'LOW';

  let colorClasses = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 glow-emerald';
  if (lvl === 'MEDIUM') {
    colorClasses = 'bg-amber-500/10 text-amber-400 border-amber-500/30 glow-amber';
  } else if (lvl === 'HIGH') {
    colorClasses = 'bg-rose-500/15 text-rose-400 border-rose-500/40 glow-rose animate-pulse';
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${colorClasses}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
      <span>{lvl}</span>
      {score !== undefined && (
        <span className="opacity-80 font-mono">({score.toFixed(2)})</span>
      )}
    </span>
  );
};
