import { useEffect, useState } from 'react';

/**
 * One-time "everything is in the ☰ Menu" tip on Home. Shown once, after the welcome tour; dismissed by "Got it",
 * by tapping the bubble or by opening the menu. Replaying the tour (Profile & settings) shows it again.
 */
const KEY = 'obgynvault.menuHintSeen.v1';
const ONBOARDED = 'obgynvault.onboarded.v1';
const EVT = 'obgynvault:menu-hint';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return '1'; // storage blocked: never nag
  }
}

export function dismissMenuHint() {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVT));
}

export function resetMenuHint() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVT));
}

const shouldShow = () => read(KEY) !== '1' && read(ONBOARDED) === '1';

/** True while the tip should be visible. Re-checks when the tour finishes or the tip is dismissed/reset. */
export function useMenuHint(): boolean {
  const [show, setShow] = useState(shouldShow);
  useEffect(() => {
    const on = () => setShow(shouldShow());
    window.addEventListener(EVT, on);
    window.addEventListener('obgynvault:onboarding-done', on);
    window.addEventListener('storage', on);
    return () => {
      window.removeEventListener(EVT, on);
      window.removeEventListener('obgynvault:onboarding-done', on);
      window.removeEventListener('storage', on);
    };
  }, []);
  return show;
}
