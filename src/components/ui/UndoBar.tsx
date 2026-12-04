import { RotateCcw } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Makes a state change undoable: `change(next, 'Entry deleted')` applies it and shows a bar with Undo for 6 s.
 * Render `bar` anywhere in the component.
 */
export function useUndoable<T>(value: T, setValue: (v: T) => void) {
  const [pending, setPending] = useState<{ prev: T; msg: string; id: number } | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const change = useCallback(
    (next: T, msg: string) => {
      setPending({ prev: value, msg, id: Date.now() });
      setValue(next);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setPending(null), 6000);
    },
    [value, setValue],
  );

  const bar = pending ? (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-8">
      <div key={pending.id} className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white shadow-float dark:bg-ink-800 dark:ring-1 dark:ring-navy-200">
        <span className="flex-1">{pending.msg}</span>
        <button
          type="button"
          onClick={() => {
            setValue(pending.prev);
            setPending(null);
          }}
          className="flex items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-bold"
        >
          <RotateCcw className="size-3.5" aria-hidden /> Undo
        </button>
      </div>
    </div>
  ) : null;

  return { change, bar };
}
