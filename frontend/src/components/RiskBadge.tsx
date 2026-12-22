import React from 'react';

interface RiskBadgeProps {
  level: 'LOW' | 'MEDIUM' | 'HIGH' | string;
  score?: number;
  size?: 'sm' | 'md';
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, score, size = 'sm' }) => {
  const lvl = (level || 'LOW').toUpperCase();

  let badgeClass = 'bg-emerald-50 text-[#15803D] border-emerald-200';
  let dotClass = 'bg-[#15803D]';

  if (lvl === 'MEDIUM') {
    badgeClass = 'bg-amber-50 text-[#B45309] border-amber-200';
    dotClass = 'bg-[#D97706]';
  } else if (lvl === 'HIGH') {
    badgeClass = 'bg-red-50 text-[#DC2626] border-red-200';
    dotClass = 'bg-[#DC2626]';
  }

  const sizeClass = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold border whitespace-nowrap ${badgeClass} ${sizeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} aria-hidden="true" />
      <span>{lvl}</span>
      {score !== undefined && (
        <span className="font-mono tabular-nums opacity-85">({score.toFixed(2)})</span>
      )}
    </span>
  );
};
