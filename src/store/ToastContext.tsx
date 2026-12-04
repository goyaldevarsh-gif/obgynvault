import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, RotateCcw, X } from 'lucide-react';

/** Pass `undo` for any action a reader might tap by mistake: the toast then shows an Undo button for a few seconds. */
export interface ToastOptions {
  undo?: () => void;
}

interface Toast {
  id: number;
  message: string;
  undo?: () => void;
}

type ShowToast = (message: string, opts?: ToastOptions) => void;
const ToastCtx = createContext<ShowToast>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback<ShowToast>((message, opts) => {
    window.clearTimeout(timer.current);
    setToast({ id: Date.now(), message, undo: opts?.undo });
    // Give more time when there is something to undo.
    timer.current = window.setTimeout(() => setToast(null), opts?.undo ? 6000 : 2600);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4 md:bottom-8">
        {toast && (
          <div key={toast.id} className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-teal-50 px-4 py-3 text-sm font-semibold text-navy shadow-float ring-1 ring-teal/30">
            <CheckCircle2 className="size-6 shrink-0 fill-teal text-white" aria-hidden />
            <span className="flex-1">{toast.message}</span>
            {toast.undo && (
              <button
                type="button"
                onClick={() => {
                  const fn = toast.undo;
                  window.clearTimeout(timer.current);
                  fn?.();
                  setToast({ id: Date.now(), message: 'Undone' });
                  timer.current = window.setTimeout(() => setToast(null), 1800);
                }}
                className="flex items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white dark:bg-teal-600 dark:text-ink"
              >
                <RotateCcw className="size-3.5" aria-hidden /> Undo
              </button>
            )}
            <button type="button" onClick={() => setToast(null)} aria-label="Dismiss" className="rounded-full p-1 text-navy-500 hover:bg-white">
              <X className="size-4" />
            </button>
          </div>
        )}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);
