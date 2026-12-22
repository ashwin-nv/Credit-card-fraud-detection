import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'burgundy' | 'navy' | 'success' | 'warning' | 'danger' | 'pink';
  loading?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'burgundy',
  loading = false,
}) => {
  const toneMap = {
    burgundy: {
      accent: 'bg-[#97144D]',
      iconBox: 'bg-[#FDF0F6] text-[#97144D] border-[#F3C7DC]',
    },
    navy: {
      accent: 'bg-[#10233F]',
      iconBox: 'bg-slate-100 text-[#10233F] border-slate-200',
    },
    success: {
      accent: 'bg-[#15803D]',
      iconBox: 'bg-emerald-50 text-[#15803D] border-emerald-200',
    },
    warning: {
      accent: 'bg-[#D97706]',
      iconBox: 'bg-amber-50 text-[#D97706] border-amber-200',
    },
    danger: {
      accent: 'bg-[#DC2626]',
      iconBox: 'bg-red-50 text-[#DC2626] border-red-200',
    },
    pink: {
      accent: 'bg-[#D63384]',
      iconBox: 'bg-[#FDF0F6] text-[#D63384] border-[#F3C7DC]',
    },
  };

  const styles = toneMap[tone];

  return (
    <div className="aegis-card aegis-card-hover relative overflow-hidden p-5">
      <div className={`absolute top-0 left-0 right-0 h-[3px] ${styles.accent}`} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wider truncate">
            {title}
          </p>
          {loading ? (
            <div className="h-8 w-28 bg-slate-100 rounded-md animate-pulse mt-2.5" />
          ) : (
            <h3 className="mt-2 text-2xl xl:text-[26px] font-extrabold text-[#10233F] font-heading tracking-tight tabular-nums leading-tight">
              {value}
            </h3>
          )}
          {subtitle && (
            <p className="mt-1.5 text-xs text-[#64748B] leading-snug">{subtitle}</p>
          )}
        </div>
        <div className={`p-2.5 rounded-xl border shrink-0 ${styles.iconBox}`}>
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};
