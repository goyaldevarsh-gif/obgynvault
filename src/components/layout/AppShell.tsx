import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { NavDrawer } from './NavDrawer';
import { AppFooter } from './AppFooter';
import { WifiOff } from 'lucide-react';
import { useOnline } from '@/hooks/useOnline';
import { cx } from '@/lib/format';

/**
 * One header pattern on every screen (back · title · search · ☰) and one ☰ menu for the whole app, UpToDate-style.
 * No bottom tab bar or side rail: reading gets the full screen. Topic pages use a wider frame for the Contents panel.
 */
export function AppShell() {
  const { pathname } = useLocation();
  const online = useOnline();
  const wide = pathname.startsWith('/topics/');

  return (
    <div className="min-h-dvh">
      <main className="min-w-0 pt-[env(safe-area-inset-top)] pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
        {/* Solid band behind the iPhone status bar so content never scrolls (or blurs) under it. */}
        <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[env(safe-area-inset-top)] bg-canvas" />
        {!online && (
          <div role="status" className="sticky top-[env(safe-area-inset-top)] z-40 flex items-center justify-center gap-2 bg-ink px-4 py-1.5 text-xs font-semibold text-white">
            <WifiOff className="size-3.5" aria-hidden /> You are offline. All topics, tools and your vault still work.
          </div>
        )}
        <div className={cx('mx-auto w-full', wide ? 'max-w-[1240px]' : 'max-w-3xl')}>
          {/* Keyed by path so each screen fades in; Back restores the previous scroll position. */}
          <div key={pathname} className="page-in">
            <Outlet />
          </div>
          <AppFooter />
        </div>
      </main>
      <NavDrawer />
      <ScrollRestoration />
    </div>
  );
}
