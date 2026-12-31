import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpenCheck, ChevronDown, ChevronRight, Images, MapPin, ShieldCheck, Sparkles, TrendingUp, Wrench, type LucideIcon } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { FEED, getTopic, WATCH, type FeedItem, type UpdatePlace } from '@/data';
import { formatDate } from '@/lib/format';
import { dayLabel, groupByDay, markFeedSeen, type FeedDay } from '@/lib/feed';
import { useReviews } from '@/store/ReviewContext';

type Tab = 'app' | 'guidelines';

const LOOK: Record<string, { icon: LucideIcon; label: string; tint: string }> = {
  feature: { icon: Sparkles, label: 'New feature', tint: 'bg-teal-50 text-teal-700 dark:text-teal-200' },
  content: { icon: Images, label: 'Added to topics', tint: 'bg-navy-100/60 text-navy-600' },
  improved: { icon: TrendingUp, label: 'Improved', tint: 'bg-navy-100/60 text-navy-600' },
  fixed: { icon: Wrench, label: 'Fixed', tint: 'bg-navy-100/60 text-navy-600' },
  guideline: { icon: BookOpenCheck, label: 'Guideline change', tint: 'bg-amber-50 text-amber-700' },
};
const look = (f: FeedItem) => LOOK[f.tag ?? (f.kind === 'guideline' ? 'guideline' : f.kind === 'app' ? 'feature' : 'content')];

/** Kept while the app is open, so Back from a topic returns to the same tab with the same lists open. */
const view = { tab: 'app' as Tab, open: new Set<string>(), older: false };

export default function UpdatesPage() {
  const { hash } = useLocation();
  return <Updates key={hash} target={decodeURIComponent(hash.slice(1))} />;
}

function Updates({ target }: { target: string }) {
  // Arriving from the bell with #item: show that item, opened.
  const [tab, setTabState] = useState<Tab>(() => {
    const f = FEED.find((x) => x.id === target);
    if (f) {
      view.tab = f.kind === 'guideline' ? 'guidelines' : 'app';
      if (f.places) view.open.add(f.id);
    }
    return view.tab;
  });
  const setTab = (t: Tab) => {
    view.tab = t;
    setTabState(t);
  };

  useEffect(() => markFeedSeen(), []);
  useEffect(() => {
    if (target) document.getElementById(target)?.scrollIntoView({ block: 'start' });
  }, [target]);

  return (
    <div>
      <PageHeader title="What's new" />
      <div className="space-y-5 px-4 md:px-6">
        <div role="tablist" aria-label="Show" className="flex rounded-xl bg-navy-100/50 p-1 dark:bg-navy-50">
          {([['app', 'App updates'], ['guidelines', 'Guideline changes']] as const).map(([v, label]) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={tab === v}
              onClick={() => setTab(v)}
              className={`min-h-11 flex-1 rounded-lg px-2 py-2 text-[14px] font-bold leading-tight transition ${tab === v ? 'bg-surface text-navy shadow-sm ring-1 ring-navy-100' : 'text-navy-500 hover:text-navy'}`}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === 'app' ? <Days key="app" items={FEED.filter((f) => f.kind !== 'guideline')} /> : <Guidelines />}
      </div>
    </div>
  );
}

function Guidelines() {
  const { hasOpenUpdate } = useReviews();
  // Once an editor verifies a topic, it leaves this list (and its tags leave the topic). Undo puts it back.
  const pending = Object.entries(WATCH.pending).filter(([slug]) => hasOpenUpdate(slug));
  const [open, setOpen] = useState(view.open.has('pending'));

  return (
    <>
      <div className="flex items-start gap-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:text-teal-200">
          <ShieldCheck className="size-5" aria-hidden />
        </span>
        <div className="text-sm">
          <p className="font-bold text-navy">Guideline Watch</p>
          <p className="mt-0.5 text-navy-500">
            Every cited guideline is checked twice a month (2nd and 16th) against FOGSI, NICE, RCOG, ACOG, WHO and FIGO. Last checked{' '}
            <strong className="font-semibold text-navy-700">{formatDate(WATCH.lastChecked)}</strong>.
          </p>
        </div>
      </div>

      {pending.length > 0 && (
        <section className="overflow-hidden rounded-2xl bg-amber-50 ring-1 ring-amber/30">
          <button
            type="button"
            aria-expanded={open}
            onClick={() => {
              remember('pending', !open);
              setOpen(!open);
            }}
            className="flex w-full items-center gap-3 p-4 text-left"
          >
            <span className="flex-1 text-sm">
              <span className="block font-bold text-navy">
                {pending.length} topic{pending.length > 1 ? 's' : ''} updated, not yet verified
              </span>
              <span className="mt-0.5 block text-navy-600">New lines are marked in each topic. Check them against the source before relying on them.</span>
            </span>
            <ChevronDown className={`size-5 shrink-0 text-amber-700 transition ${open ? 'rotate-180' : ''}`} aria-hidden />
          </button>
          {open && (
            <ul className="divide-y divide-amber/25 border-t border-amber/25">
              {pending.map(([slug, p]) => (
                <li key={slug}>
                  <Link to={`/topics/${slug}`} className="flex items-center gap-3 px-4 py-3">
                    <span className="flex-1 text-sm">
                      <span className="block font-bold text-navy">{getTopic(slug)?.title ?? slug}</span>
                      <span className="block text-navy-600">{p.note}</span>
                      {p.changes?.length ? (
                        <span className="mt-1 block text-xs text-navy-500">
                          {p.changes.length} change{p.changes.length > 1 ? 's' : ''} · {formatDate(p.detected)}
                        </span>
                      ) : null}
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-amber-700" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <Days key="guidelines" items={FEED.filter((f) => f.kind === 'guideline')} all />
    </>
  );
}

const remember = (id: string, open: boolean) => (open ? view.open.add(id) : view.open.delete(id));

/** One heading and one card per day. App updates keep the last 20 days in view and the rest behind one button. */
function Days({ items, all = false }: { items: FeedItem[]; all?: boolean }) {
  const { recent, older } = groupByDay(items, all ? Infinity : 20);
  const [showOlder, setShowOlder] = useState(view.older);
  return (
    <>
      {recent.map((d) => (
        <Day key={d.date} day={d} />
      ))}
      {showOlder && older.map((d) => <Day key={d.date} day={d} />)}
      {older.length > 0 && (
        <button
          type="button"
          aria-expanded={showOlder}
          onClick={() => {
            view.older = !showOlder;
            setShowOlder(!showOlder);
          }}
          className="flex min-h-12 w-full items-center justify-center gap-1.5 rounded-2xl bg-surface text-[14px] font-bold text-teal-700 ring-1 ring-navy-100 dark:text-teal-200"
        >
          {showOlder ? 'Hide older updates' : 'Show older updates'}
          <ChevronDown className={`size-4 transition ${showOlder ? 'rotate-180' : ''}`} aria-hidden />
        </button>
      )}
    </>
  );
}

function Day({ day }: { day: FeedDay }) {
  return (
    <section aria-label={dayLabel(day.date)}>
      <h2 className="mb-2 px-1 text-[15px] font-extrabold text-navy">{dayLabel(day.date)}</h2>
      <ul className="divide-y divide-navy-100/70 overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-navy-100/60">
        {day.items.map((f) => (
          <li key={f.id} id={f.id} className="scroll-mt-20">
            <Item f={f} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Item({ f }: { f: FeedItem }) {
  const k = look(f);
  const places = f.places ?? [];
  const [open, setOpen] = useState(view.open.has(f.id));
  const topics = new Set(places.map((p) => p.topic)).size;
  const body = (
    <>
      <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${k.tint}`}>
        <k.icon className="size-[18px]" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] font-semibold text-navy-500">{k.label}</span>
        <span className="block text-[15px] font-bold leading-snug text-navy">{f.title}</span>
        <span className="mt-0.5 block text-[14px] leading-relaxed text-navy-600">{f.body}</span>
        {f.where && places.length === 0 && (
          <span className="mt-1.5 flex items-start gap-1.5 text-[13px] font-semibold text-teal-700 dark:text-teal-200">
            <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            {f.where}
          </span>
        )}
      </span>
    </>
  );

  if (places.length === 0)
    return f.to ? (
      <Link to={f.to} className="flex items-start gap-3 p-4 hover:bg-canvas/60">
        {body}
        <ChevronRight className="mt-2 size-4 shrink-0 text-navy-300" aria-hidden />
      </Link>
    ) : (
      <div className="flex items-start gap-3 p-4">{body}</div>
    );

  // One or two spots: show them straight away. More: behind one tap.
  const short = places.length <= 2;
  return (
    <div>
      <div className="flex items-start gap-3 px-4 pt-4">{body}</div>
      {!short && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => {
            remember(f.id, !open);
            setOpen(!open);
          }}
          className="ml-16 flex min-h-11 items-center gap-1.5 pr-4 text-[13px] font-bold text-teal-700 dark:text-teal-200"
        >
          <MapPin className="size-3.5" aria-hidden />
          {open ? 'Hide the list' : `See where: ${topics} topics`}
          <ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
      )}
      {(short || open) && (
        <ul className="mb-3 ml-16 mr-4 divide-y divide-navy-100/70">
          {places.map((p) => (
            <li key={`${p.topic}-${p.section}-${p.what}`}>
              <Place p={p} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** "What it is", then "Topic › Section". Opens the topic at that section. */
function Place({ p }: { p: UpdatePlace }) {
  const topic = getTopic(p.topic);
  const section = topic?.sections.find((s) => s.id === p.section);
  return (
    <Link to={`/topics/${p.topic}#${p.section}`} className="group flex items-center gap-2 py-2.5">
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-semibold leading-snug text-navy group-hover:text-teal-700">{p.what}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-navy-500">
          {topic?.title} › {section?.title}
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-navy-300" aria-hidden />
    </Link>
  );
}
