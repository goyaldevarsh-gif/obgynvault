import { registerSW } from 'virtual:pwa-register';

/**
 * Keeps the installed app current without the user reinstalling or reopening it:
 * - checks for a new version on launch, whenever the app comes back to the foreground, and every 30 minutes;
 * - applies it at once if it arrives while the app is starting, resuming after a while away, or in the background;
 * - if it arrives mid-reading, waits until the user leaves the screen (or taps "Refresh") so nothing jumps under them;
 * - Profile has a manual "Check for update" button and a "Force reload" escape hatch.
 */
export const UPDATE_READY_EVENT = 'obgynvault:update-ready';
const CHECK_EVERY_MS = 30 * 60 * 1000;
const GRACE_MS = 10000; // after launch or resume, apply silently
const AWAY_MS = 60 * 1000; // a resume after this long counts as a fresh open

let apply: ((reload?: boolean) => Promise<void>) | null = null;
let registration: ServiceWorkerRegistration | undefined;
let pending = false;
let applyWhenReady = false;

let applying = false;

/**
 * Switch to the new version and reload. iOS sometimes never activates the waiting worker after the
 * normal "skip waiting" message (the app then sat on "Updating…" forever), so this has fallbacks:
 * reload as soon as the new worker takes control; re-send skip-waiting after 2.5 s; and after 6 s
 * drop the old worker and caches and reload from the network, which always lands on the latest version.
 */
export function applyUpdate() {
  if (applying) return;
  applying = true;
  let reloaded = false;
  const reload = () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  };
  navigator.serviceWorker?.addEventListener('controllerchange', reload);
  if (apply) void apply(true).catch(() => {});
  else reload();
  window.setTimeout(() => {
    if (!reloaded) registration?.waiting?.postMessage({ type: 'SKIP_WAITING' });
  }, 2500);
  window.setTimeout(() => {
    if (!reloaded) {
      reloaded = true;
      void forceReload();
    }
  }, 6000);
}

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, rej) => window.setTimeout(() => rej(new Error('timeout')), ms))]);

export function isUpdateReady() {
  return pending;
}

export type CheckResult = 'updating' | 'latest' | 'offline' | 'failed' | 'unsupported';

/** Manual check from Profile. Applies a new version straight away if one is found. */
export async function checkForUpdate(): Promise<CheckResult> {
  if (!('serviceWorker' in navigator) || !registration) return 'unsupported';
  if (!navigator.onLine) return 'offline';
  if (pending || registration.waiting) {
    applyUpdate();
    return 'updating';
  }
  applyWhenReady = true;
  try {
    // iOS can leave update() pending forever: never wait more than 10 s.
    await withTimeout(registration.update(), 10000);
  } catch {
    applyWhenReady = false;
    return navigator.onLine ? 'failed' : 'offline';
  }
  // A new worker may still be downloading: wait while it installs (up to ~10 s).
  for (let i = 0; i < 20; i++) {
    if (pending || registration.waiting) {
      applyUpdate();
      return 'updating';
    }
    if (!registration.installing && i >= 4) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  // Still apply a version that finishes downloading a little later, without another tap.
  window.setTimeout(() => (applyWhenReady = false), 30000);
  return 'latest';
}

/** Last resort if the app seems stuck on an old version: drop caches and the service worker, then reload. */
export async function forceReload() {
  try {
    const regs = await navigator.serviceWorker?.getRegistrations();
    await Promise.all((regs ?? []).map((r) => r.unregister()));
    const keys = await caches?.keys();
    await Promise.all((keys ?? []).map((k) => caches.delete(k)));
  } finally {
    window.location.reload();
  }
}

export function setupAutoUpdate() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  let freshAt = Date.now();
  let hiddenAt = 0;

  apply = registerSW({
    immediate: true,
    onNeedRefresh() {
      if (applyWhenReady || document.visibilityState === 'hidden' || Date.now() - freshAt < GRACE_MS) {
        applyUpdate();
        return;
      }
      pending = true;
      window.dispatchEvent(new Event(UPDATE_READY_EVENT));
    },
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      registration = reg;
      const check = () => {
        if (navigator.onLine) reg.update().catch(() => {});
      };
      window.setInterval(check, CHECK_EVERY_MS);
      window.addEventListener('online', check);
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          // Coming back after a while is like opening the app: an update found now applies silently.
          if (hiddenAt && Date.now() - hiddenAt > AWAY_MS) {
            freshAt = Date.now();
            if (pending || reg.waiting) {
              applyUpdate();
              return;
            }
          }
          check();
        } else {
          hiddenAt = Date.now();
          if (pending) applyUpdate();
        }
      });
    },
  });
}
