import { ChevronRight, CloudOff, CheckCircle2, Download, X } from 'lucide-react';
import { Fragment, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { useOnline } from '@/hooks/useOnline';
import { useUnreadCount } from '@/lib/feed';
import { cx } from '@/lib/format';
import { salutation, useName } from '@/lib/profile';
import { useAuth } from '@/store/AuthContext';
import { menu, useMenuOpen } from './menuStore';
import { NAV_GROUPS, isNavActive } from './navItems';
import { ContentsTree } from './ContentsTree';
import { openInstallGuide, useInstalled } from '@/lib/install';
import { dismissMenuHint, useMenuHint } from '@/lib/menuHint';

/**
 * The ☰ menu: one place for every screen (UpToDate-style), sliding in from the right on phones and desktop.
 * Rendered in a portal on <body> so no page wrapper can trap it; closes on route change, Esc or backdrop tap.
 */
export function NavDrawer() {
  const open = useMenuOpen();
  const { pathname, search, key } = useLocation();
  const unread = useUnreadCount();
  const online = useOnline();
  const installed = useInstalled();
  const name = useName();
  const { role, email } = useAuth();
  const isStaff = role === 'admin' || role === 'editor';
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  // Keep the closed panel out of the tab order and away from screen readers.
  useEffect(() => {
    panel.current?.toggleAttribute('inert', !open);
  }, [open]);

  // Any navigation closes the menu.
  useEffect(() => menu.close(), [key]);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') menu.close();
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a, button');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      (opener.current as HTMLElement | null)?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return createPortal(
    <div className={cx('fixed inset-0 z-[60]', open ? 'pointer-events-auto' : 'pointer-events-none')} aria-hidden={!open}>
      <div
        className={cx('absolute inset-0 bg-ink/40 transition-opacity duration-200', open ? 'opacity-100' : 'opacity-0')}
        onClick={() => menu.close()}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className={cx(
          'absolute inset-y-0 right-0 flex w-[min(86vw,340px)] flex-col bg-surface shadow-float transition-transform duration-200 ease-out motion-reduce:transition-none',
          open ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-navy-100 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.875rem)]">
          <span className="min-w-0">
            <Logo size="sm" />
            <span className="mt-0.5 block truncate text-xs font-medium text-navy-500">{email ? email : salutation(name)}</span>
          </span>
          <button type="button" data-autofocus onClick={() => menu.close()} aria-label="Close menu" className="grid size-10 shrink-0 place-items-center rounded-full text-navy-500 hover:bg-canvas">
            <X className="size-5" />
          </button>
        </div>
        <nav aria-label="All screens" className="flex-1 overflow-y-auto overscroll-contain px-2 pb-4">
          {NAV_GROUPS.map((g, gi) => {
            const items = g.items.filter((i) => !i.staffOnly || isStaff);
            if (!items.length) return null;
            return (
              <Fragment key={gi}>
              {gi === 1 && (
                <div className="mt-1 border-t border-navy-100/70 pt-1">
                  <p className="flex items-center justify-between px-3 pb-1 pt-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-navy-400">Contents</span>
                    <Link to="/library" onClick={() => menu.close()} className="-my-2 inline-flex min-h-9 items-center gap-0.5 rounded-full px-2 text-[12.5px] font-bold text-teal-700 hover:bg-canvas dark:text-teal-200">
                      Open Contents <ChevronRight className="size-3.5" aria-hidden />
                    </Link>
                  </p>
                  <ContentsTree pathname={pathname} onNavigate={() => menu.close()} />
                </div>
              )}
              <div className={cx(gi > 0 && 'mt-1 border-t border-navy-100/70 pt-1')}>
                {g.label && <p className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-navy-400">{g.label}</p>}
                <ul>
                  {items.map((item) => {
                    const active = isNavActive(pathname, search, item);
                    const Icon = item.icon;
                    return (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => menu.close()}
                          className={cx(
                            'flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 transition',
                            active ? 'bg-teal-50 text-teal-700 dark:text-white' : 'text-navy hover:bg-canvas',
                          )}
                        >
                          <Icon
                            className={cx('size-5 shrink-0', item.tone === 'alert' ? 'text-alert' : item.tone === 'ai' ? 'text-teal' : active ? 'text-teal-700 dark:text-white' : 'text-navy-500')}
                            aria-hidden
                          />
                          <span className="min-w-0 flex-1">
                            <span className={cx('block text-[15px] font-semibold leading-tight', item.tone === 'alert' && 'text-alert')}>{item.label}</span>
                            {item.hint && <span className="mt-0.5 block text-xs font-medium text-navy-400">{item.hint}</span>}
                          </span>
                          {item.badge === 'unread' && unread > 0 && (
                            <span className="rounded-full bg-amber px-1.5 text-[11px] font-bold leading-[18px] text-[#102a43]">{unread}</span>
                          )}
                          <ChevronRight className="size-4 shrink-0 text-navy-300" aria-hidden />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
              </Fragment>
            );
          })}
        </nav>
        {!installed && (
          <button
            type="button"
            onClick={() => { menu.close(); openInstallGuide(); }}
            className="flex min-h-12 items-center gap-3 border-t border-navy-100 px-5 py-2.5 text-left hover:bg-canvas"
          >
            <Download className="size-5 shrink-0 text-teal" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold leading-tight text-navy">Install app</span>
              <span className="mt-0.5 block text-xs font-medium text-navy-400">Add it to your home screen</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-navy-300" aria-hidden />
          </button>
        )}
        <p className="flex items-center gap-1.5 border-t border-navy-100 px-5 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 text-xs font-medium text-navy-400">
          {online ? <CheckCircle2 className="size-3.5 text-teal" aria-hidden /> : <CloudOff className="size-3.5" aria-hidden />}
          {online ? 'Works offline: all topics and tools are saved on this device' : 'Offline: everything still works'}
        </p>
      </div>
    </div>,
    document.body,
  );
}

/**
 * The ☰ button used in every header. `label` adds the word "Menu" so new users know what the three lines do
 * ('always', or 'wide' = only from the sm breakpoint, for headers that are short of room on phones).
 * `hint` shows the one-time "what's in the menu" bubble under it (Home only); opening the menu also dismisses it.
 */
export function MenuButton({
  className,
  dot,
  label,
  hint,
}: {
  className?: string;
  /** Small amber dot, e.g. unread What's new items. */
  dot?: boolean;
  label?: 'always' | 'wide';
  hint?: boolean;
}) {
  const open = useMenuOpen();
  const showHint = useMenuHint() && !!hint && !open;
  const onOpen = () => {
    if (showHint) dismissMenuHint();
    menu.open();
  };
  return (
    <span className={cx('relative shrink-0', className)}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={dot ? 'Open menu, new updates' : 'Open menu'}
        aria-expanded={open}
        aria-describedby={showHint ? 'menu-hint' : undefined}
        className={cx(
          'relative flex h-10 items-center rounded-full text-navy transition hover:bg-surface',
          label ? 'gap-1.5 pl-2.5 pr-3.5 ring-1 ring-navy-100 bg-surface/70 hover:ring-navy-200' : 'w-10 justify-center',
          label === 'wide' && 'max-sm:w-10 max-sm:justify-center max-sm:bg-transparent max-sm:px-0 max-sm:ring-0',
          showHint && 'ring-2 ring-teal',
        )}
      >
        <span className="relative">
          <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          {dot && <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-amber ring-2 ring-canvas" aria-hidden />}
        </span>
        {label && <span className={cx('text-[14px] font-bold leading-none', label === 'wide' && 'max-sm:hidden')}>Menu</span>}
      </button>
      {showHint && (
        <div
          id="menu-hint"
          role="note"
          onClick={dismissMenuHint}
          className="page-in absolute right-0 top-full z-40 mt-3 w-[min(272px,calc(100vw-2.5rem))] cursor-pointer rounded-2xl bg-ink p-3.5 text-left text-white shadow-float dark:bg-ink-800 dark:ring-1 dark:ring-navy-200"
        >
          <span aria-hidden className="absolute -top-1.5 right-6 size-3 rotate-45 rounded-[2px] bg-ink dark:border-l dark:border-t dark:border-navy-200 dark:bg-ink-800" />
          <p className="text-[14px] font-bold leading-snug">Everything else is in the Menu</p>
          <p className="mt-1 text-[13px] leading-snug text-white/80">Contents, Calculators, Saved and Settings all open from here.</p>
          <button type="button" onClick={(e) => { e.stopPropagation(); dismissMenuHint(); }} className="mt-2.5 inline-flex min-h-9 items-center rounded-full bg-teal-solid px-4 text-[13px] font-bold text-white">
            Got it
          </button>
        </div>
      )}
    </span>
  );
}
