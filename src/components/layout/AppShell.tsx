import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { SideNav } from './SideNav';
import { AppFooter } from './AppFooter';
import { WifiOff } from 'lucide-react';
import { useOnline } from '@/hooks/useOnline';

export function AppShell() {
  const { pathname } = useLocation();
  const online = useOnline();

  return (
    <div className="flex min-h-dvh">
      <SideNav />
      <main className="min-w-0 flex-1 pt-[env(safe-area-inset-top)] pb-24 md:pb-10">
        {/* Solid band behind the iPhone status bar so content never scrolls (or blurs) under it. */}
        <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[env(safe-area-inset-top)] bg-canvas" />
        {!online && (
          <div role="status" className="sticky top-[env(safe-area-inset-top)] z-40 flex items-center justify-center gap-2 bg-ink px-4 py-1.5 text-xs font-semibold text-white">
            <WifiOff className="size-3.5" aria-hidden /> You are offline. All topics, tools and your vault still work.
          </div>
        )}
        <div className="mx-auto w-full max-w-3xl">
          {/* Keyed by path so each screen fades in; Back restores the previous scroll position. */}
          <div key={pathname} className="page-in">
            <Outlet />
          </div>
          <AppFooter />
        </div>
      </main>
      <BottomNav />
      <ScrollRestoration />
    </div>
  );
}
