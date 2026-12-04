import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { MOTION_EASE } from '../components/animations/MotionPrimitives';

export type ToastVariant = 'success' | 'info' | 'error';

interface ToastState {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  const dismiss = useCallback(() => {
    setToast(null);
  }, []);

  const showToast = useCallback((message: string, variant: ToastVariant = 'success') => {
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current);
    }
    const id = Date.now();
    setToast({ id, message, variant });
    timerRef.current = window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 4500);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-5 start-5 z-[9990] pointer-events-none max-w-[calc(100vw-5.5rem)] sm:max-w-sm"
      >
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              data-testid="global-toast"
              role="status"
              initial={reducedMotion ? false : { opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.22, ease: MOTION_EASE }}
              className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-[#D98E2B]/40 bg-[#1A1A1A]/95 backdrop-blur-md text-[#F7F3EC] px-4 py-3 shadow-2xl"
            >
              <span className="shrink-0 text-[#D98E2B]">
                {toast.variant === 'error' ? (
                  <AlertCircle className="w-4 h-4 text-red-400" />
                ) : toast.variant === 'info' ? (
                  <Info className="w-4 h-4 text-[#D98E2B]" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#D98E2B]" />
                )}
              </span>

              <span className="text-xs sm:text-sm font-medium leading-snug flex-1">
                {toast.message}
              </span>

              <button
                type="button"
                onClick={dismiss}
                aria-label="Close notification"
                className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[#8A8378] hover:text-[#F7F3EC] hover:bg-[#F7F3EC]/10 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
