import { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const TONE_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-slate-900',
    icon: <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />,
  },
  error: {
    container: 'border-rose-200 bg-white text-slate-900',
    icon: <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />,
  },
  warning: {
    container: 'border-amber-200 bg-white text-slate-900',
    icon: <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />,
  },
  info: {
    container: 'border-sky-200 bg-white text-slate-900',
    icon: <Info className="h-4 w-4 text-sky-600 shrink-0" />,
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, type = 'info', duration = 4200 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ addToast, dismiss }}>
      {children}
      <div
        className="fixed bottom-4 right-4 z-[80] flex flex-col gap-2 w-full max-w-sm pointer-events-none px-4 sm:px-0"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const style = TONE_STYLES[toast.type] || TONE_STYLES.info;
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-lg border p-3.5 shadow-lg animate-fade-in ${style.container}`}
              role="status"
            >
              <div className="mt-0.5">{style.icon}</div>
              <div className="flex-1 min-w-0">
                {toast.title && <p className="text-sm font-semibold text-slate-900">{toast.title}</p>}
                {toast.message && <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{toast.message}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="text-slate-400 hover:text-slate-700 p-0.5 rounded"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside a ToastProvider.');
  return ctx;
}
