import React from 'react';
import { ShieldCheck, Activity, FileCheck2, FlaskConical } from 'lucide-react';
import { AegisLogo } from './AegisLogo';

export const AuthBrandPanel: React.FC = () => {
  return (
    <div className="relative hidden lg:flex lg:w-[46%] xl:w-[48%] aegis-hero-gradient text-white flex-col justify-between p-10 xl:p-12 overflow-hidden">
      {/* Subtle geometric banking pattern */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern id="vaultGrid" width="44" height="44" patternUnits="userSpaceOnUse">
            <path d="M 44 0 L 0 0 0 44" fill="none" stroke="white" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#vaultGrid)" />
      </svg>

      {/* Soft ambient accent circles (tasteful, non-neon) */}
      <div
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#D63384]/25 blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-28 -left-20 w-96 h-96 rounded-full bg-[#10233F]/50 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Top Brand Lockup */}
      <div className="relative z-10 flex items-center justify-between gap-4">
        <AegisLogo variant="light" showTagline />
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-semibold tracking-wide text-[#FDF0F6]">
          <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
          Academic Demo
        </span>
      </div>

      {/* Center Hero Copy & Custom Banking Security Illustration */}
      <div className="relative z-10 my-8 space-y-6">
        <div className="space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#F3C7DC]">
            Intelligent Transaction Monitoring &amp; Risk Analysis
          </p>
          <h2 className="font-heading text-3xl xl:text-[36px] font-extrabold leading-tight tracking-tight text-white">
            Detect Fraud.
            <br />
            Protect Transactions.
          </h2>
          <p className="text-sm text-white/80 leading-relaxed max-w-md">
            Monitor simulated card transactions, investigate graph entity relationships,
            and triage alerts powered by the Hybrid Graph Attention Network and Deep
            Autoencoder model.
          </p>
        </div>

        {/* Bespoke Original SVG Illustration: Credit Card + Security Shield + Entity Network */}
        <div className="pt-2">
          <svg
            viewBox="0 0 420 190"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full max-w-md drop-shadow-xl"
            role="img"
            aria-label="Illustration of a protected credit card surrounded by security shield and network analytics"
          >
            {/* Subtle connecting graph edges */}
            <line x1="78" y1="45" x2="150" y2="75" stroke="#F3C7DC" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="340" y1="38" x2="290" y2="78" stroke="#F3C7DC" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="358" y1="142" x2="296" y2="122" stroke="#F3C7DC" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="4 4" />
            <line x1="56" y1="142" x2="112" y2="125" stroke="#F3C7DC" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="4 4" />

            {/* Network Nodes */}
            <circle cx="72" cy="42" r="8" fill="#10233F" stroke="#F3C7DC" strokeWidth="2" />
            <circle cx="72" cy="42" r="3" fill="#FDF0F6" />
            <circle cx="344" cy="36" r="7" fill="#D63384" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="362" cy="144" r="9" fill="#10233F" stroke="#F3C7DC" strokeWidth="2" />
            <circle cx="362" cy="144" r="3" fill="#4ADE80" />
            <circle cx="52" cy="144" r="7" fill="#97144D" stroke="#FFFFFF" strokeWidth="1.5" />

            {/* Protected Card Body */}
            <rect x="86" y="40" width="242" height="134" rx="16" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
            <rect x="94" y="48" width="226" height="118" rx="12" fill="rgba(16,35,63,0.68)" />

            {/* Card Chip */}
            <rect x="116" y="72" width="32" height="24" rx="5" fill="#F3C7DC" fillOpacity="0.88" />
            <line x1="127" y1="72" x2="127" y2="96" stroke="#650D35" strokeOpacity="0.45" strokeWidth="1" />
            <line x1="137" y1="72" x2="137" y2="96" stroke="#650D35" strokeOpacity="0.45" strokeWidth="1" />
            <line x1="116" y1="84" x2="148" y2="84" stroke="#650D35" strokeOpacity="0.45" strokeWidth="1" />

            {/* Card Signal Bars */}
            <path d="M160 79C163 82 163 86 160 89" stroke="#FDF0F6" strokeOpacity="0.6" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M165 75C170 80 170 88 165 93" stroke="#FDF0F6" strokeOpacity="0.4" strokeWidth="1.6" strokeLinecap="round" />

            {/* Card Masked Dots & Brand Text */}
            <text x="116" y="122" fill="#FFFFFF" fillOpacity="0.85" fontSize="13" fontFamily="monospace" letterSpacing="2">
              ••••  ••••  ••••  4829
            </text>
            <text x="116" y="148" fill="#F3C7DC" fontSize="9.5" fontFamily="Inter, sans-serif" fontWeight="600" letterSpacing="1.2">
              CARD TRANSACTION PROTECTED
            </text>

            {/* Floating Mini Analytics Sparkline on Card */}
            <path d="M225 90 L242 82 L256 86 L274 70 L292 75 L306 64" stroke="#4ADE80" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="306" cy="64" r="3.5" fill="#4ADE80" />

            {/* Floating Security Shield Badge */}
            <g transform="translate(278, 102)">
              <rect x="0" y="0" width="60" height="60" rx="16" fill="#FFFFFF" />
              <path
                d="M30 11L46 17.5V29.5C46 39 39.2 46.2 30 49C20.8 46.2 14 39 14 29.5V17.5L30 11Z"
                fill="#97144D"
              />
              <path
                d="M23.5 30L28 34.5L37 25"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </svg>
        </div>

        {/* Concise Feature Highlights */}
        <div className="space-y-3 pt-1">
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-lg bg-white/10 border border-white/15 shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#F3C7DC]" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Hybrid GAT + Autoencoder Scoring</p>
              <p className="text-[11px] text-white/75">
                Multi-head graph attention combined with deep reconstruction anomaly signals.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-lg bg-white/10 border border-white/15 shrink-0">
              <Activity className="w-4 h-4 text-[#F3C7DC]" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Real-Time Stream &amp; Graph Investigation</p>
              <p className="text-[11px] text-white/75">
                Inspect customer, merchant, device, and location links behind every flagged alert.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-lg bg-white/10 border border-white/15 shrink-0">
              <FileCheck2 className="w-4 h-4 text-[#F3C7DC]" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">JWT Auth &amp; Security Audit Trail</p>
              <p className="text-[11px] text-white/75">
                Every review, block, and dismissal action is recorded with actor traceability.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Disclaimer */}
      <div className="relative z-10 pt-5 border-t border-white/15 flex items-center justify-between gap-4 text-[11px] text-white/70">
        <span>Academic demonstration project using simulated transaction data.</span>
        <span className="shrink-0 font-semibold text-white/85">v1.0</span>
      </div>
    </div>
  );
};
