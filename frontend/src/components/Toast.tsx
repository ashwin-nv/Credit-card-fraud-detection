import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

type ToastVariant = 'success' | 'warning' | 'error' | 'info';

interface ToastItem {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextType {
  showToast: (title: string, variant?: ToastVariant, description?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

let nextId = 1;

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, variant: ToastVariant = 'info', description?: string) => {
      const id = nextId++;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        dismiss(id);
      }, 4200);
    },
    [dismiss]
  );

  const variantStyles: Record<ToastVariant, { container: string; icon: React.ReactNode }> = {
    success: {
      container: 'border-emerald-200 bg-white text-[#1A2433]',
      icon: <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />,
    },
    warning: {
      container: 'border-amber-200 bg-white text-[#1A2433]',
      icon: <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />,
    },
    error: {
      container: 'border-red-200 bg-white text-[#1A2433]',
      icon: <XCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />,
    },
    info: {
      container: 'border-[#F3C7DC] bg-white text-[#1A2433]',
      icon: <Info className="w-4 h-4 text-[#97144D] shrink-0 mt-0.5" />,
    },
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((toast) => {
          const style = variantStyles[toast.variant];
          return (
            <div
              key={toast.id}
              role="status"
              className={`pointer-events-auto animate-toast-in flex items-start gap-3 p-3.5 rounded-xl border shadow-lg ${style.container}`}
            >
              {style.icon}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1A2433] leading-snug">{toast.title}</p>
                {toast.description && (
                  <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="text-slate-400 hover:text-slate-600 p-0.5 rounded transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
};
