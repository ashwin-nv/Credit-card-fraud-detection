import React from 'react';
import {
  LayoutDashboard,
  CreditCard,
  AlertTriangle,
  Network,
  BarChart3,
  History,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  CheckCircle2,
  FlaskConical,
} from 'lucide-react';
import { AegisLogo } from './AegisLogo';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingAlertsCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  pendingAlertsCount,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const menuGroups = [
    {
      label: 'Monitoring',
      items: [
        { id: 'dashboard', label: 'SOC Dashboard', icon: LayoutDashboard },
        { id: 'transactions', label: 'Transaction Stream', icon: CreditCard },
        { id: 'alerts', label: 'Fraud Alert Center', icon: AlertTriangle, badge: pendingAlertsCount },
      ],
    },
    {
      label: 'Investigation & Analytics',
      items: [
        { id: 'investigator', label: 'Graph Investigator', icon: Network },
        { id: 'metrics', label: 'Model Baselines', icon: BarChart3 },
        { id: 'audit', label: 'Security Audit Logs', icon: History },
      ],
    },
  ];

  const handleSelect = (id: string) => {
    setActiveTab(id);
    onCloseMobile();
  };

  const renderSidebarContent = (isMobile: boolean) => {
    const isNarrow = collapsed && !isMobile;
    return (
      <div className="flex flex-col h-full bg-white">
        {/* Brand Header inside Sidebar */}
        <div
          className={`flex items-center border-b border-[#E2E8F0] min-h-[68px] py-2.5 px-4 gap-2 ${
            isNarrow ? 'justify-center' : 'justify-between'
          }`}
        >
          {isNarrow ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <AegisLogo variant="compact" />
            </button>
          ) : (
            <AegisLogo />
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            !isNarrow && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="p-1.5 rounded-lg text-slate-400 hover:text-[#10233F] hover:bg-slate-100 transition-colors"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Main navigation">
          {menuGroups.map((group) => (
            <div key={group.label}>
              {!isNarrow && (
                <p className="px-3 mb-2 text-[10px] font-bold tracking-widest text-[#64748B] uppercase">
                  {group.label}
                </p>
              )}
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        title={isNarrow ? item.label : undefined}
                        aria-current={isActive ? 'page' : undefined}
                        className={`relative w-full flex items-center rounded-lg text-[13px] font-semibold transition-all duration-150 ${
                          isNarrow ? 'justify-center p-2.5' : 'justify-between px-3 py-2.5'
                        } ${
                          isActive
                            ? 'bg-[#FDF0F6] text-[#97144D]'
                            : 'text-[#475569] hover:text-[#10233F] hover:bg-slate-50'
                        }`}
                      >
                        {isActive && (
                          <span
                            className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#97144D]"
                            aria-hidden="true"
                          />
                        )}
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-[18px] h-[18px] shrink-0 ${
                              isActive ? 'text-[#97144D]' : 'text-[#64748B]'
                            }`}
                            aria-hidden="true"
                          />
                          {!isNarrow && <span className="truncate">{item.label}</span>}
                        </div>

                        {!isNarrow && item.badge !== undefined && item.badge > 0 && (
                          <span className="ml-2 px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#DC2626] text-white tabular-nums">
                            {item.badge}
                          </span>
                        )}
                        {isNarrow && item.badge !== undefined && item.badge > 0 && (
                          <span
                            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#DC2626]"
                            aria-label={`${item.badge} pending alerts`}
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom System Status & Expand Toggle */}
        <div className="p-3 border-t border-[#E2E8F0] space-y-2.5">
          {!isNarrow ? (
            <>
              <div className="p-3 rounded-xl bg-[#F7F9FC] border border-[#E2E8F0] space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#64748B] font-medium">GNN Engine</span>
                  <span className="inline-flex items-center gap-1 text-[#15803D] font-semibold">
                    <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                    Online (GAT)
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#64748B] font-medium">Autoencoder</span>
                  <span className="inline-flex items-center gap-1 text-[#15803D] font-semibold">
                    <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                    Calibrated
                  </span>
                </div>
              </div>
              <div className="px-2.5 py-2 rounded-lg bg-[#FDF0F6]/70 border border-[#F3C7DC]/80 flex items-start gap-2 text-[10px] text-[#650D35] leading-snug">
                <FlaskConical className="w-3.5 h-3.5 text-[#97144D] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Academic Demo:</strong> Simulated environment for credit card fraud
                  detection monitoring.
                </span>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="w-full flex justify-center p-2 rounded-lg text-slate-400 hover:text-[#10233F] hover:bg-slate-100 transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 border-r border-[#E2E8F0] transition-[width] duration-200 ease-in-out sticky top-0 h-screen ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#10233F]/45 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl border-r border-[#E2E8F0]">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
