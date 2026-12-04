import { useCallback } from 'react';
import { useToast } from '@/store/ToastContext';

/**
 * Makes a state change undoable: `change(next, 'Entry deleted')` applies it and shows the app's toast with Undo.
 * Uses the same toast as the rest of the app, so every Undo looks and behaves the same.
 * `bar` is kept for older call sites and renders nothing.
 */
export function useUndoable<T>(value: T, setValue: (v: T) => void) {
  const toast = useToast();
  const change = useCallback(
    (next: T, msg: string) => {
      const prev = value;
      setValue(next);
      toast(msg, { undo: () => setValue(prev) });
    },
    [value, setValue, toast],
  );
  return { change, bar: null };
}
