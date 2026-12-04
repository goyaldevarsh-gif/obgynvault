import { Activity, ArrowRight, BookOpen, Newspaper, ChevronRight, Siren } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookmarkButton } from '@/components/content/BookmarkButton';
import { TOPIC_ICONS } from '@/components/content/topicIcons';
import { SPECIALTY } from '@/components/content/specialtyStyle';
import { cx } from '@/lib/format';
import { CALCULATORS } from '@/config/calculators';
import { Logo } from '@/components/brand/Logo';
import { ModuleTile } from '@/components/content';
import { SampleNotice, SearchField, SectionHeader } from '@/components/ui';
import { getModule } from '@/config/modules';
import { getGuideline, getTopic, PRIORITY_SOURCES, getSource, TOPICS } from '@/data';
import { greeting } from '@/lib/format';
import { salutation, useName } from '@/lib/profile';
import { useUnreadCount } from '@/lib/feed';
import { useVault } from '@/store/VaultContext';

/** Home carousel: the most-used topics, in bedside order of how often they come up. */
const KEY_TOPICS: Array<{ slug: string; title?: string; hint: string }> = [
  { slug: 'postpartum-haemorrhage', hint: 'Uterotonics, TXA and escalation' },
  { slug: 'preeclampsia', title: 'Preeclampsia & Eclampsia', hint: 'BP control, MgSO4, timing of birth' },
  { slug: 'gestational-diabetes', hint: 'Screening, targets, insulin/metformin' },
  { slug: 'preterm-labour', hint: 'Steroids, tocolysis, MgSO4 for neuroprotection' },
  { slug: 'induction-of-labour', hint: 'Bishop, ripening methods, oxytocin' },
  { slug: 'ectopic-pregnancy', hint: 'PUL, hCG, methotrexate vs surgery' },
  { slug: 'abnormal-uterine-bleeding', hint: 'PALM-COEIN work-up and treatment' },
];

const HOME_TILES = ['obstetrics', 'gynaecology', 'guidelines', 'drugs', 'calculators', 'vault'];

/** One row of the compact reading list: icon, title, bookmark, chevron. */
function ReadRow({ kind, id }: { kind: 'topic' | 'guideline'; id: string }) {
  if (kind === 'topic') {
    const t = getTopic(id);
    if (!t) return null;
    const sp = SPECIALTY[t.specialty];
    const Icon = TOPIC_ICONS[t.slug] ?? (t.emergency ? Siren : sp.icon);
    return (
      <Link to={`/topics/${t.slug}`} className="group flex items-center gap-3 px-3 py-2.5 transition hover:bg-teal-50/50">
        <span className={cx('grid size-9 shrink-0 place-items-center rounded-xl', t.emergency ? 'bg-alert-50 text-alert' : cx(sp.tint, sp.fg))}>
          <Icon className="size-[18px]" aria-hidden />
        </span>
        <span className="min-w-0 flex-1 line-clamp-2 text-[15px] font-bold leading-snug text-navy">{t.title}</span>
        <BookmarkButton kind="topic" id={t.slug} label={t.title} />
        <ChevronRight className="size-5 shrink-0 text-navy-300 group-hover:text-teal" aria-hidden />
      </Link>
    );
  }
  const g = getGuideline(id);
  if (!g) return null;
  return (
    <Link to={`/guidelines/${g.id}`} className="group flex items-center gap-3 px-3 py-2.5 transition hover:bg-teal-50/50">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-navy-50 text-navy-600">
        <BookOpen className="size-[18px]" aria-hidden />
      </span>
      <span className="min-w-0 flex-1 line-clamp-2 text-[15px] font-bold leading-snug text-navy">{g.title}</span>
      <ChevronRight className="size-5 shrink-0 text-navy-300 group-hover:text-teal" aria-hidden />
    </Link>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { history } = useVault();
  const name = useName();
  const unread = useUnreadCount();
  const recent = history.slice(0, 3);
  // Featured = the topics an OBG doctor opens most (news lives in What's new, not here).
  // Shoulder dystocia / sepsis sit in the Emergency card below, so they are not repeated.
  const featured = KEY_TOPICS.map((k) => ({ ...k, t: getTopic(k.slug) }))
    .filter((k) => k.t)
    .map((k) => ({ id: k.slug, to: `/topics/${k.slug}`, label: k.t!.specialty === 'gynaecology' ? 'Gynaecology' : 'Obstetrics', title: k.title ?? k.t!.title, subtitle: k.hint }));
  const popular = ['anaemia-in-pregnancy', 'prom-pprom', 'miscarriage-rpl', 'pcos'];
  const carousel = useRef<HTMLElement>(null);
  const [slide, setSlide] = useState(0);
  const onScroll = () => {
    const el = carousel.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (el && card) setSlide(Math.round(el.scrollLeft / (card.offsetWidth + 12)));
  };

  return (
    <div className="space-y-6 px-4 pt-4 md:px-6 md:pt-8">
      {/* Top bar */}
      <div className="flex items-center justify-between md:hidden">
        <Logo />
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

      {/* Greeting + search */}
      <section>
        <h1 className="text-2xl font-extrabold tracking-tight text-navy md:text-3xl">{greeting()}, {salutation(name)}</h1>
        <p className="mt-0.5 text-sm font-medium text-navy-500">Your clinical knowledge partner</p>
        <button type="button" onClick={() => navigate('/search', { state: { focus: true } })} className="mt-4 block w-full text-left" aria-label="Open clinical search">
          <SearchField value="" onChange={() => {}} placeholder="Search guidelines, topics, drugs…" readOnly tabIndex={-1} className="pointer-events-none" />
        </button>
      </section>

      {/* Featured carousel */}
      <div>
      <section ref={carousel} onScroll={onScroll} aria-label="Featured" className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 md:-mx-6 md:scroll-px-6 md:px-6">
        {featured.map((u) => (
          <Link
            key={u.id}
            to={u.to}
            className="relative flex min-h-32 w-[84%] shrink-0 snap-start flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-gradient-to-br from-ink via-ink-800 to-teal-700 p-4 text-white shadow-card sm:w-[60%]"
          >
            <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-white/5" />
            <img src={`${import.meta.env.BASE_URL}home-uterus.webp`} alt="" aria-hidden className="pointer-events-none absolute right-1 top-3 w-32 opacity-70 mix-blend-screen" style={{ maskImage: "radial-gradient(closest-side, #000 70%, transparent)", WebkitMaskImage: "radial-gradient(closest-side, #000 70%, transparent)" }} />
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
      {featured.length > 1 && (
        <div className="mt-2 flex justify-center gap-1.5" aria-hidden>
          {featured.map((u, i) => (
            <span key={u.id} className={cx('h-1.5 rounded-full transition-all', i === slide ? 'w-4 bg-teal' : 'w-1.5 bg-navy-200')} />
          ))}
        </div>
      )}
      </div>

      {/* Modules */}
      <section aria-label="Modules" className="grid grid-cols-3 gap-2.5">
        {HOME_TILES.map((k) => {
          const m = getModule(k)!;
          return <ModuleTile key={k} to={m.to} label={m.label} icon={m.icon} tint={m.tint} fg={m.fg} soon={m.phase > 1} />;
        })}
      </section>

      {/* Emergency quick access */}
      <section>
        <SectionHeader title="Quick access" to="/tools" />
        <div className="grid grid-cols-2 gap-2.5">
          <Link to="/tools/emergency" className="flex flex-col gap-2 rounded-2xl bg-alert-50 p-3.5 ring-1 ring-alert/20 transition hover:ring-alert/40">
            <span className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-xl bg-surface text-alert"><Siren className="size-[22px]" aria-hidden /></span>
              <ChevronRight className="size-5 text-alert/60" aria-hidden />
            </span>
            <span className="block text-[15px] font-bold leading-tight text-alert">Emergency protocols</span>
            <span className="block text-[11.5px] font-medium leading-snug text-navy-500">PPH · Eclampsia · Sepsis · Shoulder dystocia · Rupture · Ectopic</span>
          </Link>
          <Link to="/tools/labour-room" className="flex flex-col gap-2 rounded-2xl bg-teal-50 p-3.5 ring-1 ring-teal/20 transition hover:ring-teal/40">
            <span className="flex items-center justify-between">
              <span className="grid size-10 place-items-center rounded-xl bg-surface text-teal-700"><Activity className="size-[22px]" aria-hidden /></span>
              <ChevronRight className="size-5 text-teal/60" aria-hidden />
            </span>
            <span className="block text-[15px] font-bold leading-tight text-teal-700">Labour room</span>
            <span className="block text-[11.5px] font-medium leading-snug text-navy-500">CTG · Partograph · MEWS · Checklists</span>
          </Link>
        </div>
      </section>

      {/* Calculators */}
      <section>
        <SectionHeader title="Calculators" to="/tools/calculators" />
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
          {CALCULATORS.filter((c) => ['dates', 'bishop', 'oxytocin', 'shock', 'efw', 'mgso4', 'iron', 'vte'].includes(c.key)).map((c) => {
            const Icon = c.icon;
            return (
              <Link key={c.key} to={`/tools/calculators?c=${c.key}`} className="flex w-[104px] shrink-0 flex-col items-start gap-2 rounded-2xl bg-surface p-3 shadow-card ring-1 ring-navy-100/60 hover:ring-teal/50">
                <span className="grid size-9 place-items-center rounded-xl bg-teal-50 text-teal-700"><Icon className="size-[18px]" aria-hidden /></span>
                <span className="text-[12.5px] font-bold leading-tight text-navy">{c.label}</span>
              </Link>
            );
          })}
          <Link to="/tools/calculators" className="flex w-[104px] shrink-0 flex-col items-start justify-between gap-2 rounded-2xl bg-teal-50 p-3 ring-1 ring-teal/20">
            <span className="grid size-9 place-items-center rounded-xl bg-surface text-teal-700"><ChevronRight className="size-[18px]" aria-hidden /></span>
            <span className="text-[12.5px] font-bold leading-tight text-teal-700">All {CALCULATORS.length} calculators</span>
          </Link>
        </div>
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

      {/* Recently viewed / popular */}
      <section>
        <SectionHeader title={recent.length > 0 ? 'Continue reading' : 'Popular topics'} to={recent.length > 0 ? '/vault?tab=history' : '/library'} />
        <div className="divide-y divide-navy-100/70 overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-navy-100/60">
          {recent.length > 0
            ? recent.map((h) => <ReadRow key={`${h.kind}-${h.id}`} kind={h.kind} id={h.id} />)
            : popular.map((s) => <ReadRow key={s} kind="topic" id={s} />)}
        </div>
      </section>

      <SampleNotice compact status="draft" />
      <p className="pb-2 text-center text-[11px] text-navy-400">{TOPICS.filter((t) => t.status !== 'sample').length} draft reviews · {TOPICS.length} topics in the library</p>
    </div>
  );
}
