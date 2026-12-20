import React from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = usePortal();

  if (toasts.length === 0) return null;

  return (
    <div className="no-print fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2 pointer-events-none">
      {toasts.map((t) => {
        const icon =
          t.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-[#4cc38a]" strokeWidth={1.5} />
          ) : t.type === 'warning' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500 dark:text-amber-400" strokeWidth={1.5} />
          ) : t.type === 'error' ? (
            <XCircle className="h-4 w-4 shrink-0 text-red-600 dark:text-[#e5484d]" strokeWidth={1.5} />
          ) : (
            <Info className="h-4 w-4 shrink-0 text-accent-600 dark:text-accent-400" strokeWidth={1.5} />
          );

        return (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-float dark:border-white/10 dark:bg-navy-850 dark:text-slate-100"
          >
            {icon}
            <span className="flex-1 leading-snug">{t.message}</span>
            <button
              onClick={() => dismissToast(t.id)}
              className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
