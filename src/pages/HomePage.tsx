import { Activity, ChevronRight, Search, Siren, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogoMark, Wordmark } from '@/components/brand/Logo';
import { VoiceButton } from '@/components/ui';
import { BookmarkButton } from '@/components/content/BookmarkButton';
import { MenuButton } from '@/components/layout/NavDrawer';
import { locateTopic } from '@/config/contents';
import { getGuideline, getTopic } from '@/data';
import { useUnreadCount } from '@/lib/feed';
import { cx } from '@/lib/format';
import { useVault } from '@/store/VaultContext';
import type { BookmarkKind } from '@/types/content';

/** Shown under "Recent" before anything has been read: the topics that come up most often. */
const STARTERS = ['postpartum-haemorrhage', 'preeclampsia', 'gestational-diabetes', 'abnormal-uterine-bleeding'];

/** One quiet list row: title, where it lives, bookmark, chevron. */
function ReadRow({ kind, id }: { kind: BookmarkKind; id: string }) {
  const t = kind === 'topic' ? getTopic(id) : undefined;
  const g = kind === 'guideline' ? getGuideline(id) : undefined;
  if (!t && !g) return null;
  const where = t ? locateTopic(t.slug) : null;
  const to = t ? `/topics/${t.slug}` : `/guidelines/${g!.id}`;
  const title = t ? t.title : g!.title;
  const path = t ? (where ? `${where.specialty.label} › ${where.category.label}` : t.category) : 'Guideline';
  return (
    <li className="flex items-center transition hover:bg-teal-50/60">
      <Link to={to} className="min-w-0 flex-1 py-3 pl-4">
        <span className="block line-clamp-2 text-[15px] font-semibold leading-snug text-navy">{title}</span>
        <span className="mt-0.5 block line-clamp-1 text-[12px] font-medium text-navy-400">{path}</span>
      </Link>
      {kind === 'topic' && <BookmarkButton kind="topic" id={id} label={title} />}
      <Link to={to} tabIndex={-1} aria-hidden className="pr-3">
        <ChevronRight className="size-5 text-navy-300" />
      </Link>
    </li>
  );
}

/**
 * Home, UpToDate-style: one search, one Ask AI, the two bedside shortcuts, and your reading. Nothing else competes.
 * Everything else lives in the ☰ menu.
 */
export default function HomePage() {
  const navigate = useNavigate();
  const { history, bookmarks } = useVault();
  const unread = useUnreadCount();
  const [list, setList] = useState<'recent' | 'saved'>('recent');
  const recent = history.slice(0, 4);
  const saved = bookmarks.slice(0, 4);
  const rows = list === 'recent' ? (recent.length ? recent : STARTERS.map((id) => ({ kind: 'topic' as const, id }))) : saved;

  return (
    <div className="px-4 md:px-6">
      {/* Top bar: just the menu; the brand sits centred below, UpToDate-style */}
      <div className="flex justify-end pt-3 md:pt-5">
        <MenuButton dot={unread > 0} />
      </div>

      <div className="mx-auto max-w-xl">
        {/* Brand, then search as the hero */}
        <section className="pb-5 pt-2 text-center md:pt-8">
          <h1 className="flex flex-col items-center gap-2">
            <LogoMark className="size-16" />
            <Wordmark className="text-[32px] leading-none md:text-[36px]" />
          </h1>
          <p className="mt-2 text-[14px] font-medium text-navy-500">Guideline-based answers for ObGyn</p>
          <div className="mt-6 flex w-full items-center gap-1 rounded-2xl bg-surface py-1.5 pl-4 pr-2 shadow-card ring-1 ring-navy-100 transition focus-within:ring-2 focus-within:ring-teal hover:ring-teal/60">
            <button type="button" onClick={() => navigate('/search', { state: { focus: true } })} className="flex min-h-12 flex-1 items-center gap-3 text-left">
              <Search className="size-[22px] shrink-0 text-teal" aria-hidden />
              <span className="flex-1 text-[16px] font-medium text-navy-400">Search topics, drugs, tools</span>
            </button>
            <VoiceButton size="lg" onText={(t) => navigate(`/search?q=${encodeURIComponent(t)}`)} />
          </div>
          <Link to="/tools/ai-assistant" className="ai-glow mt-3 flex items-center gap-3 rounded-2xl px-4 py-3 text-left">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-teal-solid text-white shadow-[0_0_18px_rgb(32_166_154/0.45)]">
              <Sparkles className="size-[18px]" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15.5px] font-extrabold text-navy">Ask ObGynVault AI</span>
              <span className="block text-[12.5px] font-medium leading-snug text-navy-500">Answers from the app's cited topics</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-teal" aria-hidden />
          </Link>
        </section>

        {/* Bedside shortcuts: big, unmistakable, one tap */}
        <section aria-label="Bedside" className="grid grid-cols-2 gap-3">
          <Link to="/tools/emergency" className="group flex flex-col gap-2.5 rounded-2xl bg-alert-50 p-3.5 ring-1 ring-alert/25 transition hover:ring-alert/50">
            <span className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-xl bg-alert-solid text-white shadow-[0_4px_12px_-4px_rgb(200_30_30/0.6)]">
                <Siren className="size-5" aria-hidden />
              </span>
              <ChevronRight className="size-4 text-alert/70" aria-hidden />
            </span>
            <span>
              <span className="block text-[16px] font-extrabold leading-tight text-alert">Emergency</span>
              <span className="mt-0.5 block text-[12px] font-medium leading-snug text-navy-600">PPH, eclampsia, dystocia: first steps</span>
            </span>
          </Link>
          <Link to="/tools/labour-room" className="group flex flex-col gap-2.5 rounded-2xl bg-teal-50 p-3.5 ring-1 ring-teal/30 transition hover:ring-teal/60">
            <span className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-xl bg-teal-solid text-white shadow-[0_4px_12px_-4px_rgb(26_127_117/0.6)]">
                <Activity className="size-5" aria-hidden />
              </span>
              <ChevronRight className="size-4 text-teal-700/70 dark:text-teal-200/70" aria-hidden />
            </span>
            <span>
              <span className="block text-[16px] font-extrabold leading-tight text-teal-800 dark:text-white">Labour room</span>
              <span className="mt-0.5 block text-[12px] font-medium leading-snug text-navy-600">CTG, partograph, MEWS, checklists</span>
            </span>
          </Link>
        </section>

        {/* Your reading */}
        <section className="pt-7">
          <div className="mb-2 flex items-end justify-between px-1">
            <div role="tablist" aria-label="Your reading" className="flex gap-4">
              {(['recent', 'saved'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={list === k}
                  onClick={() => setList(k)}
                  className={cx('border-b-2 pb-1 text-[14px] font-bold transition', list === k ? 'border-teal text-navy' : 'border-transparent text-navy-400 hover:text-navy')}
                >
                  {k === 'recent' ? (recent.length ? 'Recent' : 'Start here') : `Saved${bookmarks.length ? ` (${bookmarks.length})` : ''}`}
                </button>
              ))}
            </div>
            <Link to={list === 'recent' ? '/vault?tab=history' : '/vault'} className="pb-1 text-[13px] font-bold text-teal-700 dark:text-teal-200">
              See all
            </Link>
          </div>
          {rows.length > 0 ? (
            <ul className="divide-y divide-navy-100/80 overflow-hidden rounded-2xl bg-surface ring-1 ring-navy-100/70">
              {rows.map((r) => (
                <ReadRow key={`${r.kind}-${r.id}`} kind={r.kind} id={r.id} />
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl bg-surface px-4 py-4 text-[13.5px] text-navy-500 ring-1 ring-navy-100/70">
              Tap the bookmark on any topic to keep it here. <Link to="/library" className="font-bold text-teal-700 dark:text-teal-200">Open Contents</Link>
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
