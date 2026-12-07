import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const TONE_ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const TONE_CLASSES = {
  success: 'border-accent/40 bg-surface text-text',
  error: 'border-danger/45 bg-surface text-danger',
  info: 'border-border bg-surface text-text',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const prefersReducedMotion = useReducedMotion();

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ message, tone = 'success', duration = 3500 }) => {
      if (!message) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      if (duration > 0) {
        window.setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-full max-w-sm flex-col gap-2 sm:bottom-6"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            const Icon = TONE_ICONS[toast.tone] || Info;
            const toneClass = TONE_CLASSES[toast.tone] || TONE_CLASSES.info;
            return (
              <motion.div
                key={toast.id}
                role="status"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto flex items-start gap-2.5 rounded-[10px] border px-4 py-3 text-sm font-medium shadow-md ${toneClass}`}
              >
                <Icon
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    toast.tone === 'success'
                      ? 'text-accent'
                      : toast.tone === 'error'
                      ? 'text-danger'
                      : 'text-info'
                  }`}
                  aria-hidden="true"
                />
                <span className="flex-1 text-text">{toast.message}</span>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[6px] text-muted hover:bg-surface-2 hover:text-text"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
