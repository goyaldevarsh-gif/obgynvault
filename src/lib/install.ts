import { useSyncExternalStore } from 'react';

/**
 * Installing the web app on a phone. Android browsers offer a one-tap prompt (`beforeinstallprompt`), which is caught
 * here at start-up and kept until the reader taps Install. iPhone has no such prompt, so the guide shows the steps.
 */
export type Platform = 'android' | 'ios' | 'desktop';
/** chrome/safari = the browser the steps are written for; in-app = a link opened inside WhatsApp, Instagram etc. */
export type Browser = 'chrome' | 'samsung' | 'safari' | 'in-app' | 'other';

export interface Device {
  platform: Platform;
  browser: Browser;
}

const IN_APP = /WhatsApp|Instagram|FBAN|FBAV|FB_IAB|LinkedInApp|Telegram|Snapchat|Twitter|\bLine\/|MicroMessenger|GSA\//i;

export function detectDevice(ua: string, touchPoints = 0): Device {
  // iPads report themselves as a Mac; only the touch screen gives them away.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1);
  if (ios) {
    // Every full iOS browser says "Safari/"; views embedded inside another app usually do not.
    if (IN_APP.test(ua) || !/Safari\//.test(ua)) return { platform: 'ios', browser: 'in-app' };
    if (/CriOS/.test(ua)) return { platform: 'ios', browser: 'chrome' };
    return { platform: 'ios', browser: /FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|Brave/.test(ua) ? 'other' : 'safari' };
  }
  if (/Android/.test(ua)) {
    if (IN_APP.test(ua) || /; wv\)/.test(ua)) return { platform: 'android', browser: 'in-app' };
    if (/SamsungBrowser/.test(ua)) return { platform: 'android', browser: 'samsung' };
    return { platform: 'android', browser: /Firefox|EdgA|OPR\//.test(ua) ? 'other' : 'chrome' };
  }
  return { platform: 'desktop', browser: 'other' };
}

export const device = (): Device => detectDevice(navigator.userAgent, navigator.maxTouchPoints);

/** Link that makes Android leave the in-app browser and open the same address in Chrome. */
export function chromeIntent(href: string): string {
  const u = new URL(href);
  return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=${u.protocol.replace(':', '')};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(href)};end`;
}

/** The app's front door, for copying into another browser. */
export const appUrl = () => new URL(import.meta.env.BASE_URL, window.location.origin).href;

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// Set once installed from this browser; cleared if the browser offers installation again (the app was removed).
const KEY = 'obgynvault.installed.v1';
let deferred: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function setInstalled(v: boolean) {
  installed = v;
  try {
    if (v) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    /* storage blocked: only remembered until the page closes */
  }
}

/** Running from the home screen icon, not in a browser tab. */
export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

export const isInstalled = () => installed || isStandalone();

/** Call before the app renders: the browser fires its event early and only once. */
export function setupInstall() {
  try {
    installed = localStorage.getItem(KEY) === '1';
  } catch {
    /* ignore */
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallPromptEvent;
    setInstalled(false);
    emit();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    setInstalled(true);
    emit();
  });
}

/** Opens the browser's own install dialog. The event works once, so after "Cancel" the guide falls back to the steps. */
export async function promptInstall() {
  const e = deferred;
  if (!e) return;
  deferred = null;
  try {
    await e.prompt();
    await e.userChoice;
  } finally {
    emit();
  }
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useInstalled = () => useSyncExternalStore(subscribe, isInstalled);
export const useCanPrompt = () => useSyncExternalStore(subscribe, () => deferred !== null);

// The guide as a sheet, opened from the menu and Help.
const SHOW = 'obgynvault:show-install';
export const openInstallGuide = () => window.dispatchEvent(new Event(SHOW));
export function onOpenInstallGuide(cb: () => void) {
  window.addEventListener(SHOW, cb);
  return () => window.removeEventListener(SHOW, cb);
}
