import { Activity, BellRing, ChevronRight, Search, Siren, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { LogoMark, Wordmark } from '@/components/brand/Logo';
import { VoiceButton } from '@/components/ui';
import { MenuButton } from '@/components/layout/NavDrawer';
import { FEED, getGuideline, getTopic, WATCH } from '@/data';
import { useUnreadCount } from '@/lib/feed';
import { useReviews } from '@/store/ReviewContext';
import { useVault } from '@/store/VaultContext';

/**
 * Home, UpToDate-style: logo, one search, Ask AI, the two bedside shortcuts, and (only once you have read something)
 * a compact What's new card (latest 3, unverified guideline changes flagged), then a quiet Recent list. Everything else
 * (Contents, calculators, Saved, notes, settings) lives in the ☰ menu, so nothing competes with the search box.
 */
export default function HomePage() {
  const navigate = useNavigate();
  const { history } = useVault();
  const unread = useUnreadCount();
  const recent = history
    .map((h) => {
      const t = h.kind === 'topic' ? getTopic(h.id) : undefined;
      const g = h.kind === 'guideline' ? getGuideline(h.id) : undefined;
      return t ? { key: `t-${t.slug}`, to: `/topics/${t.slug}`, title: t.title } : g ? { key: `g-${g.id}`, to: `/guidelines/${g.id}`, title: g.title } : null;
    })
    .filter((r): r is { key: string; to: string; title: string } => r !== null)
    .slice(0, 3);

  return (
    <div className="px-5 md:px-6">
      <div className="flex justify-end pt-3 md:pt-5">
        <MenuButton dot={unread > 0} label="always" hint />
      </div>

      <div className="mx-auto max-w-xl">
        {/* Brand */}
        <h1 className="flex flex-col items-center gap-2 pb-9 pt-8 md:pt-14">
          <LogoMark className="size-14" />
          <Wordmark className="text-[30px] leading-none md:text-[34px]" />
        </h1>

        {/* Search is the hero */}
        <div className="flex w-full items-center gap-1 rounded-2xl bg-surface py-1.5 pl-4 pr-2 shadow-card ring-1 ring-navy-100 transition focus-within:ring-2 focus-within:ring-teal hover:ring-teal/60">
          <button type="button" onClick={() => navigate('/search', { state: { focus: true } })} className="flex min-h-12 flex-1 items-center gap-3 text-left">
            <Search className="size-[22px] shrink-0 text-teal" aria-hidden />
            <span className="flex-1 text-[16px] font-medium text-navy-400">Search topics, drugs, tools</span>
          </button>
          <VoiceButton size="lg" onText={(t) => navigate(`/search?q=${encodeURIComponent(t)}`)} />
        </div>

        {/* Ask AI: one quiet line under the search */}
        <Link to="/tools/ai-assistant" className="ai-glow mt-3 flex min-h-12 items-center gap-3 rounded-2xl px-4 py-2">
          <Sparkles className="size-[18px] shrink-0 text-teal" aria-hidden />
          <span className="flex-1 text-[15px] font-bold text-navy">Ask ObGynVault AI</span>
          <ChevronRight className="size-5 shrink-0 text-teal" aria-hidden />
        </Link>

        {/* Bedside shortcuts: slim, still unmistakable */}
        <nav aria-label="Bedside" className="mt-8 grid grid-cols-2 gap-3">
          <Link to="/tools/emergency" className="flex min-h-14 items-center gap-2.5 rounded-2xl bg-alert-50 px-3 ring-1 ring-alert/25 transition hover:ring-alert/50">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-alert-solid text-white">
              <Siren className="size-[18px]" aria-hidden />
            </span>
            <span className="flex-1 text-[15px] font-extrabold text-alert">Emergency</span>
          </Link>
          <Link to="/tools/labour-room" className="flex min-h-14 items-center gap-2.5 rounded-2xl bg-teal-50 px-3 ring-1 ring-teal/30 transition hover:ring-teal/60">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-teal-solid text-white">
              <Activity className="size-[18px]" aria-hidden />
            </span>
            <span className="flex-1 text-[15px] font-extrabold text-teal-800 dark:text-white">Labour room</span>
          </Link>
        </nav>

        <WhatsNewCard unread={unread} />

        {/* Recent: only once there is something to show; plain text, no cards */}
        {recent.length > 0 && (
          <section aria-label="Recent" className="mt-12">
            <div className="mb-1 flex items-center justify-between px-1">
              <h2 className="text-[12px] font-bold uppercase tracking-wider text-navy-400">Recent</h2>
              <Link to="/vault?tab=history" className="-mr-1 inline-flex min-h-9 items-center px-1 text-[13px] font-bold text-teal-700 dark:text-teal-200">
                See all
              </Link>
            </div>
            <ul className="divide-y divide-navy-100/70">
              {recent.map((r) => (
                <li key={r.key}>
                  <Link to={r.to} className="flex min-h-12 items-center gap-2 px-1 py-2.5 text-[15px] font-semibold leading-snug text-navy hover:text-teal-700">
                    <span className="line-clamp-2 flex-1">{r.title}</span>
                    <ChevronRight className="size-4 shrink-0 text-navy-300" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      {/* Keep the footer well below the fold-line so Home reads as open space */}
      <div aria-hidden className="h-16 md:h-24" />
    </div>
  );
}

const KIND_DOT = { guideline: 'bg-amber', topic: 'bg-teal', app: 'bg-navy-300' } as const;
const KIND_LABEL = { guideline: 'Guideline', topic: 'New topic', app: 'App' } as const;
const shortDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/** Latest few What's new items. A guideline change whose topic is still awaiting an editor check carries the amber flag. */
function WhatsNewCard({ unread }: { unread: number }) {
  const { hasOpenUpdate } = useReviews();
  const items = FEED.slice(0, 3);
  if (!items.length) return null;
  const unverified = (to?: string) => {
    const slug = to?.startsWith('/topics/') ? to.slice('/topics/'.length) : undefined;
    return !!slug && hasOpenUpdate(slug);
  };

  return (
    <section aria-labelledby="home-whats-new" className="mt-8 overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-navy-100/70">
      <Link to="/updates" className="flex min-h-12 items-center gap-2.5 px-4 pb-1 pt-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-amber-50 text-amber-700">
          <BellRing className="size-4" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span id="home-whats-new" className="block text-[15px] font-extrabold text-navy">
            What's new
          </span>
          <span className="block text-[12px] font-medium text-navy-400">Guidelines checked {shortDate(WATCH.lastChecked)}</span>
        </span>
        {unread > 0 && (
          <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-700">{unread > 9 ? '9+' : unread} new</span>
        )}
      </Link>
      <ul className="divide-y divide-navy-100/70 px-4">
        {items.map((f) => {
          const flag = f.kind === 'guideline' && unverified(f.to);
          const inner = (
            <>
              <span aria-hidden className={`mt-[7px] size-2 shrink-0 rounded-full ${KIND_DOT[f.kind]}`} />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-[14.5px] font-semibold leading-snug text-navy group-hover:text-teal-700">{f.title}</span>
                <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-navy-400">
                  <span>
                    {KIND_LABEL[f.kind]} · {shortDate(f.date)}
                  </span>
                  {flag && (
                    <span className="rounded-full bg-amber-50 px-2 py-px text-[11px] font-bold text-amber-700 ring-1 ring-amber/30">Not yet verified</span>
                  )}
                </span>
              </span>
              {f.to && <ChevronRight className="mt-0.5 size-4 shrink-0 text-navy-300" aria-hidden />}
            </>
          );
          return (
            <li key={f.id}>
              {f.to ? (
                <Link to={f.to} className="group flex items-start gap-3 py-2.5">
                  {inner}
                </Link>
              ) : (
                <div className="flex items-start gap-3 py-2.5">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
      <Link
        to="/updates"
        className="flex min-h-11 items-center justify-center gap-1 border-t border-navy-100/70 text-[13px] font-bold text-teal-700 hover:bg-teal-50/50 dark:text-teal-200"
      >
        See all updates
        <ChevronRight className="size-4" aria-hidden />
      </Link>
    </section>
  );
}
