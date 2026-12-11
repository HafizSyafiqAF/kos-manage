import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, type, message }]);
      setTimeout(() => {
        removeToast(id);
      }, 4200);
    },
    [removeToast]
  );

  const success = useCallback((msg: string) => showToast(msg, 'success'), [showToast]);
  const error = useCallback((msg: string) => showToast(msg, 'error'), [showToast]);
  const info = useCallback((msg: string) => showToast(msg, 'info'), [showToast]);

  return (
    <ToastContext.Provider value={{ showToast, success, error, info }}>
      {children}
      {/* Crisp Warm Toast Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none">
        {toasts.map((toast) => {
          const borderAccent =
            toast.type === 'success'
              ? 'border-l-sage'
              : toast.type === 'error'
              ? 'border-l-crimson'
              : toast.type === 'warning'
              ? 'border-l-ochre'
              : 'border-l-accent';

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-ivory border border-hairline border-l-[3px] ${borderAccent} shadow-popover animate-slide-in`}
            >
              {toast.type === 'success' && (
                <CheckCircle2 className="w-4 h-4 text-sage shrink-0 mt-0.5" strokeWidth={1.8} />
              )}
              {toast.type === 'error' && (
                <AlertCircle className="w-4 h-4 text-crimson shrink-0 mt-0.5" strokeWidth={1.8} />
              )}
              {toast.type === 'warning' && (
                <AlertCircle className="w-4 h-4 text-ochre shrink-0 mt-0.5" strokeWidth={1.8} />
              )}
              {toast.type === 'info' && (
                <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" strokeWidth={1.8} />
              )}

              <div className="flex-1 text-xs font-medium text-ink leading-relaxed">
                {toast.message}
              </div>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="text-ink-faint hover:text-ink p-0.5 rounded transition-colors shrink-0"
                aria-label="Tutup notifikasi"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
