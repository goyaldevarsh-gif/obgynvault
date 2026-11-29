import { Moon, Sun, Activity, ArrowRight, Bookmark as BookmarkIcon, CalendarDays, Gauge, HeartPulse, History, Newspaper, Pill, Siren, Timer, ClipboardList } from 'lucide-react';
import { TOPIC_ICONS } from '@/components/content/topicIcons';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { loadPrefs, savePrefs } from '@/lib/reading';
import { Logo } from '@/components/brand/Logo';
import { ModuleTile, TopicCard } from '@/components/content';
import { SampleNotice, SearchField, SectionHeader } from '@/components/ui';
import { getModule } from '@/config/modules';
import { getGuideline, getTopic, PRIORITY_SOURCES, getSource, TOPICS, FEED } from '@/data';
import { greeting } from '@/lib/format';
import { salutation, useName } from '@/lib/profile';
import { useUnreadCount } from '@/lib/feed';
import { useVault } from '@/store/VaultContext';
import { GuidelineCard } from '@/components/content';

const HOME_TILES = ['obstetrics', 'gynaecology', 'guidelines', 'drugs', 'calculators', 'vault'];

const BEDSIDE = [
  { label: 'Emergency', to: '/tools/emergency', icon: Siren, alert: true },
  { label: 'CTG', to: '/tools/labour-room?tab=ctg', icon: Activity },
  { label: 'Labour progress', to: '/tools/labour-room?tab=progress', icon: Timer },
  { label: 'MEWS', to: '/tools/labour-room?tab=mews', icon: HeartPulse },
  { label: 'EDD / GA', to: '/tools/calculators?c=dates', icon: CalendarDays },
  { label: 'Shock index', to: '/tools/calculators?c=shock', icon: Gauge },
  { label: 'Drug Vault', to: '/tools/drug-vault', icon: Pill },
  { label: 'Labour log', to: '/tools/labour-room?tab=log', icon: ClipboardList },
];

function TopicStrip({ title, icon: Icon, to, topics }: { title: string; icon: typeof Siren; to: string; topics: NonNullable<ReturnType<typeof getTopic>>[] }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wider text-navy-400">
          <Icon className="size-3.5" aria-hidden /> {title}
        </h2>
        <Link to={to} className="text-xs font-bold text-teal-700">See all</Link>
      </div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:-mx-6 md:px-6">
        {topics.map((t) => {
          const TI = TOPIC_ICONS[t.slug] ?? Siren;
          return (
            <Link key={t.slug} to={`/topics/${t.slug}`} className="flex max-w-[210px] shrink-0 items-center gap-2 rounded-xl bg-surface py-2 pl-2 pr-3 shadow-card ring-1 ring-navy-100/60 hover:ring-teal/50">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-teal-50 text-teal-700"><TI className="size-4" aria-hidden /></span>
              <span className="truncate text-[13.5px] font-bold text-navy">{t.title}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { history, bookmarks } = useVault();
  const name = useName();
  const unread = useUnreadCount();
  // Night duty: one tap to switch dark mode, without opening settings.
  const [night, setNight] = useState(() => document.documentElement.dataset.theme === 'dark');
  const toggleNight = () => {
    const next = !night;
    savePrefs({ ...loadPrefs(), theme: next ? 'dark' : 'light' });
    setNight(next);
  };
  const recentTopics = history.filter((h) => h.kind === 'topic').map((h) => getTopic(h.id)).filter(Boolean).slice(0, 8) as NonNullable<ReturnType<typeof getTopic>>[];
  const saved = bookmarks.filter((b) => b.kind === 'topic').map((b) => getTopic(b.id)).filter(Boolean).slice(0, 12) as NonNullable<ReturnType<typeof getTopic>>[];
  const recentGuidelines = history.filter((h) => h.kind !== 'topic').map((h) => getGuideline(h.id)).filter(Boolean).slice(0, 2);
  // Featured = the newest topics and tools from the What's new feed, so Home always shows what changed last.
  const featured = FEED.filter((f) => f.kind !== 'guideline' && f.to)
    .slice(0, 5)
    .map((f) => ({ id: f.id, to: f.to!, label: f.kind === 'topic' ? 'New topic' : 'New in app', title: f.title.replace(/^New:\s*/, ''), subtitle: f.body }));
  const popular = ['preeclampsia', 'postpartum-haemorrhage', 'gestational-diabetes', 'ectopic-pregnancy'].map((s) => getTopic(s)!);

  return (
    <div className="space-y-6 px-4 pt-4 md:px-6 md:pt-8">
      {/* Top bar */}
      <div className="flex items-center justify-between md:hidden">
        <Logo />
        <div className="flex items-center gap-2">
        <button type="button" onClick={toggleNight} aria-label={night ? 'Switch to day mode' : 'Switch to night mode'} className="grid size-10 place-items-center rounded-full bg-surface text-navy shadow-card ring-1 ring-navy-100/60">
          {night ? <Sun className="size-[18px]" aria-hidden /> : <Moon className="size-[18px]" aria-hidden />}
        </button>
        <Link to="/updates" aria-label={unread ? `What's new, ${unread} unread` : "What's new"} className="relative flex h-10 items-center gap-1.5 rounded-full bg-surface pl-3 pr-3.5 text-[13px] font-bold text-navy shadow-card ring-1 ring-navy-100/60">
          <Newspaper className="size-[18px]" aria-hidden />
          What's new
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-[18px] place-items-center rounded-full bg-amber px-1 text-[10px] font-bold leading-[18px] text-white ring-2 ring-canvas">
              {unread}
            </span>
          )}
        </Link>
        </div>
      </div>

      {/* Greeting + search */}
      <section>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy md:text-3xl">{greeting()}, {salutation(name)}</h1>
        <p className="mt-0.5 text-sm font-medium text-navy-500">Your clinical knowledge partner</p>
        <button type="button" onClick={() => navigate('/search', { state: { focus: true } })} className="mt-4 block w-full text-left" aria-label="Open clinical search">
          <SearchField value="" onChange={() => {}} placeholder="Search guidelines, topics, drugs…" readOnly tabIndex={-1} className="pointer-events-none" />
        </button>
      </section>

      {/* Bedside: the tools used on every shift, one tap away */}
      <section aria-label="Bedside tools">
        <h2 className="mb-2 text-[13px] font-bold uppercase tracking-wider text-navy-400">Bedside</h2>
        <div className="grid grid-cols-4 gap-2">
          {BEDSIDE.map((b) => (
            <Link
              key={b.label}
              to={b.to}
              className={`flex flex-col items-center gap-1.5 rounded-2xl px-1 py-3 text-center shadow-card ring-1 transition active:scale-95 ${b.alert ? 'bg-alert text-white ring-alert' : 'bg-surface text-navy ring-navy-100/60 hover:ring-teal/50'}`}
            >
              <b.icon className={`size-6 ${b.alert ? 'text-white' : 'text-teal-700'}`} aria-hidden />
              <span className="text-[11.5px] font-bold leading-tight">{b.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Saved and recent topics: horizontal chips, so they stay one tap away */}
      {(saved.length > 0 || recentTopics.length > 0) && (
        <section className="space-y-3">
          {saved.length > 0 && <TopicStrip title="Saved" icon={BookmarkIcon} to="/vault" topics={saved} />}
          {recentTopics.length > 0 && <TopicStrip title="Recent" icon={History} to="/vault?tab=history" topics={recentTopics} />}
        </section>
      )}

      {/* Modules */}
      <section aria-label="Modules" className="grid grid-cols-3 gap-2.5">
        {HOME_TILES.map((k) => {
          const m = getModule(k)!;
          return <ModuleTile key={k} to={m.to} label={m.label} icon={m.icon} tint={m.tint} fg={m.fg} soon={m.phase > 1} />;
        })}
      </section>

      {/* What's new in the app */}
      <section aria-label="Featured" className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 md:-mx-6 md:scroll-px-6 md:px-6">
        {featured.map((u) => (
          <Link
            key={u.id}
            to={u.to}
            className="relative flex min-h-32 w-[84%] shrink-0 snap-start flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-gradient-to-br from-ink via-ink-800 to-teal-700 p-4 text-white shadow-card sm:w-[60%]"
          >
            <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-white/5" />
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide">
              {u.label}
            </span>
            <span>
              <span className="block font-display text-lg font-extrabold leading-tight">{u.title}</span>
              <span className="mt-1 flex items-center justify-between gap-2 text-[12.5px] font-medium text-white/75">
                <span className="line-clamp-1">{u.subtitle}</span> <ArrowRight className="size-4 shrink-0" />
              </span>
            </span>
          </Link>
        ))}
      </section>


      {/* Priority sources */}
      <section>
        <SectionHeader title="Priority guideline sources" to="/guidelines" />
        <div className="grid grid-cols-4 gap-2">
          {PRIORITY_SOURCES.map((id) => {
            const s = getSource(id);
            return (
              <Link key={id} to={`/guidelines?source=${id}`} className="flex flex-col items-center gap-1 rounded-2xl bg-surface px-1 py-3 text-center shadow-card ring-1 ring-navy-100/60 hover:ring-teal/50">
                <span className="text-[15px] font-extrabold" style={{ color: s.color }}>
                  {s.shortName.split(' ')[0]}
                </span>
                <span className="text-[10px] font-semibold text-navy-400">{s.region}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {recentTopics.length === 0 && (
        <section>
          <SectionHeader title="Popular topics" to="/library" />
          <div className="space-y-2.5">
            {popular.map((t) => (
              <TopicCard key={t.slug} topic={t} />
            ))}
          </div>
        </section>
      )}
      {recentGuidelines.length > 0 && (
        <section>
          <SectionHeader title="Recent guidelines" to="/vault?tab=history" />
          <div className="space-y-2.5">
            {recentGuidelines.map((g) => (
              <GuidelineCard key={g!.id} guideline={g!} />
            ))}
          </div>
        </section>
      )}

      <SampleNotice compact status="draft" />
      <p className="pb-2 text-center text-[11px] text-navy-400">{TOPICS.filter((t) => t.status !== 'sample').length} draft reviews · {TOPICS.length} topics in the library</p>
    </div>
  );
}
