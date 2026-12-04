import { useSyncExternalStore } from 'react';

/** Open/closed state of the ☰ navigation drawer, shared by every header without a context provider. */
let open = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const menu = {
  open: () => { open = true; emit(); },
  close: () => { open = false; emit(); },
};

export function useMenuOpen(): boolean {
  return useSyncExternalStore(
    (cb) => { subs.add(cb); return () => subs.delete(cb); },
    () => open,
    () => false,
  );
}
