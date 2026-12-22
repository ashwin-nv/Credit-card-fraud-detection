import React from 'react';

interface AegisLogoProps {
  variant?: 'default' | 'light' | 'compact';
  showTagline?: boolean;
  className?: string;
}

export const AegisLogo: React.FC<AegisLogoProps> = ({
  variant = 'default',
  showTagline = false,
  className = '',
}) => {
  const isLight = variant === 'light';
  const isCompact = variant === 'compact';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none min-w-0 ${className}`}>
      {/* Simple Shield & Credit Card Icon */}
      <div className="shrink-0" aria-hidden="true">
        <svg
          width={isCompact ? 34 : 38}
          height={isCompact ? 34 : 38}
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id={isLight ? 'shieldCardLight' : 'shieldCardDark'}
              x1="0"
              y1="0"
              x2="40"
              y2="40"
              gradientUnits="userSpaceOnUse"
            >
              {isLight ? (
                <>
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#FDF0F6" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#97144D" />
                  <stop offset="100%" stopColor="#650D35" />
                </>
              )}
            </linearGradient>
          </defs>
          <rect
            width="40"
            height="40"
            rx="10"
            fill={`url(#${isLight ? 'shieldCardLight' : 'shieldCardDark'})`}
          />
          {/* Outer Shield */}
          <path
            d="M20 5.5L32 10.2V19.6C32 27.1 26.8 32.6 20 34.8C13.2 32.6 8 27.1 8 19.6V10.2L20 5.5Z"
            stroke={isLight ? '#97144D' : '#FFFFFF'}
            strokeOpacity={isLight ? '0.92' : '0.95'}
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          {/* Credit Card inside Shield */}
          <rect
            x="12.5"
            y="15.2"
            width="15"
            height="10.2"
            rx="2"
            fill={isLight ? '#97144D' : '#FFFFFF'}
          />
          <rect
            x="12.5"
            y="17.8"
            width="15"
            height="2.4"
            fill={isLight ? '#FFFFFF' : '#97144D'}
          />
          <rect
            x="14.5"
            y="22"
            width="4.5"
            height="1.6"
            rx="0.6"
            fill={isLight ? '#FDF0F6' : '#D63384'}
          />
          <circle
            cx="24.5"
            cy="22.8"
            r="1.2"
            fill={isLight ? '#FDF0F6' : '#650D35'}
          />
        </svg>
      </div>

      {!isCompact && (
        <div className="flex flex-col leading-tight min-w-0">
          <span
            className={`font-heading font-extrabold tracking-tight leading-snug ${
              showTagline ? 'text-[15px] sm:text-[16px]' : 'text-[13px]'
            } ${isLight ? 'text-white' : 'text-[#10233F]'}`}
          >
            Credit Card Fraud Detection System
          </span>
          {showTagline ? (
            <>
              <span
                className={`text-[11px] font-medium mt-0.5 ${
                  isLight ? 'text-[#FDF0F6]/90' : 'text-[#97144D]'
                }`}
              >
                Intelligent Transaction Monitoring &amp; Risk Analysis
              </span>
              <span
                className={`text-[10px] mt-0.5 tracking-wide font-semibold ${
                  isLight ? 'text-white/75' : 'text-[#64748B]'
                }`}
              >
                Detect Fraud. Protect Transactions.
              </span>
            </>
          ) : (
            <span
              className={`text-[10px] font-semibold tracking-wide truncate ${
                isLight ? 'text-[#FDF0F6]/90' : 'text-[#97144D]'
              }`}
            >
              Detect Fraud. Protect Transactions.
            </span>
          )}
        </div>
      )}
    </div>
  );
};
