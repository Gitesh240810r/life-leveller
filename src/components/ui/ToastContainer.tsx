import React from 'react';
import { Award, CheckCircle2, Info, Sparkles, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const icon =
          toast.type === 'levelup' ? (
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          ) : toast.type === 'achievement' ? (
            <Award className="w-4 h-4 text-violet-400 shrink-0" />
          ) : toast.type === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : toast.type === 'info' ? (
            <Info className="w-4 h-4 text-sky-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          );

        const borderClass =
          toast.type === 'levelup'
            ? 'border-amber-500/40 bg-titanium-900/95 shadow-glow-amber'
            : toast.type === 'achievement'
            ? 'border-violet-500/40 bg-titanium-900/95 shadow-glow-violet'
            : 'border-systemCyan/40 bg-titanium-900/95 shadow-glow-cyan';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border backdrop-blur-md animate-toast-in transition-all duration-300 ease-smooth hover:-translate-y-0.5 ${borderClass}`}
          >
            <div className="mt-0.5">{icon}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-titanium-50 leading-tight">
                {toast.title}
              </p>
              {toast.subtitle && (
                <p className="text-xs text-titanium-300 mt-0.5 truncate">
                  {toast.subtitle}
                </p>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-titanium-500 hover:text-titanium-200 hover:rotate-90 transition-all duration-300 ease-smooth"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
