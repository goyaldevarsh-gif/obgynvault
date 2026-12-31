import { ArrowRight, BookOpen, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, GitCompareArrows, Image as ImageIcon, Info, Layers, ListChecks, ListTree, NotebookPen, Rows3, ShieldCheck, Table2, Workflow, GalleryHorizontalEnd, Zap } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Breadcrumbs, PageHeader } from '@/components/layout/PageHeader';
import { BookmarkButton, CitationChips, CitedParagraph, FlowDiagram, GuidelineCard, GuidelineSummary, MarkComplete, NoteEditor, PartBar, SummaryShareButtons, PositionsTable, ReaderCheckCard, SectionLeadCard, SourceBadge, TopicRing, UnverifiedUpdate, type TopicPart } from '@/components/content';
import { Sheet, SampleNotice, StatusBadge } from '@/components/ui';
import { getGuideline, getSource, getTopic, WATCH } from '@/data';
import { useVault } from '@/store/VaultContext';
import { useReviews } from '@/store/ReviewContext';
import { TopicShareButton } from '@/components/content/ShareSheet';
import { cx, formatDate } from '@/lib/format';
import { ReadingSettingsButton } from '@/components/settings/ReadingSettings';
import { useReadParts } from '@/hooks/useReadParts';
import { KEY_STEPS } from '@/lib/progress';
import NotFoundPage from './NotFoundPage';
import { calcsForTopic } from '@/config/calculators';
import { classificationAnchor, classificationsForTopic } from '@/config/classifications';
import { categorySlugs, locateTopic } from '@/config/contents';
import { readJSON, writeJSON } from '@/lib/storage';
import type { TopicSection } from '@/types/content';
import { AFTER_ICONS, BG_ICONS, guidelineCounts, MGMT_ICONS } from '@/lib/guidelineDigest';

const CONTENTS_KEY = 'obgynvault.jumpMenuOpen';
const LAYOUT_KEY = 'obgynvault.topicLayout';
type Mode = 'short' | 'full';
/** Full topic: one part on screen at a time (default), or everything on one page. */
type Layout = 'parts' | 'page';
/** Part on screen per visit (history entry), so Back returns to the same part. */
const partByVisit = new Map<string, string>();

/** Bottom sheet on phones, centred dialog on desktop. Portalled to <body> so no page wrapper can trap it. */

/** One tint per part of the article, shared by the Contents boxes and the article's part dividers. */
const PART_TONE: Record<string, { box: string; label: string; line: string }> = {
  bg: { box: 'bg-navy-50/80 ring-navy-100 dark:bg-navy-50/60', label: 'text-navy-500', line: 'bg-navy-100' },
  clin: { box: 'bg-sky-50 ring-sky-200/70 dark:bg-sky-950/40 dark:ring-sky-900/70', label: 'text-sky-800 dark:text-sky-200', line: 'bg-sky-300/60 dark:bg-sky-800' },
  mgmt: { box: 'bg-teal-50 ring-teal/25', label: 'text-teal-800 dark:text-teal-200', line: 'bg-teal/40' },
  after: { box: 'bg-violet-50 ring-violet-200/70 dark:bg-violet-950/40 dark:ring-violet-900/70', label: 'text-violet-800 dark:text-violet-200', line: 'bg-violet-300/60 dark:bg-violet-800' },
  more: { box: 'bg-amber-50 ring-amber/25', label: 'text-amber-800', line: 'bg-amber/40' },
};

export default function TopicDetailPage() {
  const { slug = '' } = useParams();
  const topic = getTopic(slug);
  const { hash, key: visit } = useLocation();
  const { recordView, noteFor, progress, markRead } = useVault();
  const { statusFor, hasOpenUpdate } = useReviews();
  useReadParts(topic?.slug);

  const [mode, setMode] = useState<Mode>('full');
  const [layout, setLayout] = useState<Layout>(() => (readJSON<Layout>(LAYOUT_KEY, 'parts') === 'page' ? 'page' : 'parts'));
  const byPart = mode === 'full' && layout === 'parts';
  const [partId, setPartId] = useState(() => partByVisit.get(visit) ?? KEY_STEPS);
  const [headerBottom, setHeaderBottom] = useState(64);
  const partTop = useRef<HTMLDivElement>(null);
  // Where the reader stopped on an earlier visit. Read once, so it does not move while reading.
  const [readBefore] = useState(() => progress.find((p) => p.slug === slug));
  const scrollByMode = useRef<Record<Mode, number | null>>({ short: null, full: null });
  const switchRow = useRef<HTMLDivElement>(null);
  const [contentsOpen, setContentsOpen] = useState(() => readJSON<boolean>(CONTENTS_KEY, false));
  const [sheet, setSheet] = useState<'outline' | 'notes' | 'classes' | null>(null);
  /** Guideline whose summary sheet is open. */
  const [gSheet, setGSheet] = useState<string | null>(null);
  const [figuresOpen, setFiguresOpen] = useState(false);
  const [flowOpen, setFlowOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [statusInfo, setStatusInfo] = useState(false);
  const [stickyTop, setStickyTop] = useState<number | null>(null);
  const [scrolledTo, setScrolledTo] = useState('');
  const activeId = byPart ? partId : scrolledTo;

  // Reset per topic.
  useEffect(() => {
    if (topic) recordView('topic', topic.slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic?.slug]);
  useEffect(() => {
    setMode('full');
    scrollByMode.current = { short: null, full: null };
    setStatusInfo(false);
    setFlowOpen(false);
    setOverviewOpen(false);
    setSheet(null);
    setGSheet(null);
  }, [topic?.slug]);

  // Mobile: once the inline Contents block has scrolled away, a slim "Contents · current section" bar sticks under
  // the header. Desktop has the side panel instead. Also tracks which section is being read.
  useEffect(() => {
    const onScroll = () => {
      const header = document.querySelector<HTMLElement>('[data-page-header]');
      const hb = header ? header.getBoundingClientRect().bottom : 64;
      const map = document.getElementById('contents');
      setStickyTop(map && map.getBoundingClientRect().bottom < hb ? hb : null);
      let cur = '';
      document.querySelectorAll<HTMLElement>('[data-sec]').forEach((el) => {
        if (el.getBoundingClientRect().top < hb + 64) cur = el.dataset.sec ?? '';
      });
      setScrolledTo(cur);
      setHeaderBottom(Math.round(hb));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [mode, layout, slug]);

  // Switching modes keeps each mode's own reading position.
  useLayoutEffect(() => {
    const y = scrollByMode.current[mode];
    if (y != null) window.scrollTo({ top: y });
    else if (switchRow.current && switchRow.current.getBoundingClientRect().top < 0) switchRow.current.scrollIntoView({ block: 'start' });
  }, [mode]);
  const changeMode = (m: Mode) => {
    if (m === mode) return;
    scrollByMode.current[mode] = window.scrollY;
    setMode(m);
  };

  const scrollToId = (id: string) =>
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (!el) return;
      // Land below the header and the part bar, whatever height they have on this screen.
      const bar = document.querySelector('[data-part-bar]')?.getBoundingClientRect().height ?? 48;
      const header = document.querySelector('[data-page-header]')?.getBoundingClientRect().height ?? 64;
      const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - inset - header - bar - 12, behavior: 'smooth' });
    }, 60);
  /** Opens one part, at its top. */
  const openPart = (id: string) => {
    partByVisit.set(visit, id);
    setPartId(id);
    window.setTimeout(() => {
      const el = partTop.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
    });
  };
  const jumpTo = (id: string) => {
    setSheet(null);
    setGSheet(null);
    if (mode !== 'full') {
      scrollByMode.current[mode] = window.scrollY;
      scrollByMode.current.full = null;
      setMode('full');
    }
    if (layout === 'parts') {
      // Section ids and "section--line" ids open their part; guideline table and references sit after the last part.
      const sec = id.split('--')[0];
      if (sec === KEY_STEPS || ordered.some((x) => x.id === sec)) {
        openPart(sec);
        if (sec === id) return;
      } else openPart(ordered[ordered.length - 1]?.id ?? KEY_STEPS);
    }
    scrollToId(id);
  };
  const changeLayout = (to: Layout) => {
    writeJSON(LAYOUT_KEY, to);
    setLayout(to);
    // Stay at the section being read.
    if (to === 'parts') openPart(scrolledTo || KEY_STEPS);
    else if (partId !== KEY_STEPS) scrollToId(partId);
  };

  // Deep link: /topics/:slug#section-id scrolls to that section (used by Emergency).
  useEffect(() => {
    const id = decodeURIComponent(hash.slice(1));
    if (id && (topic?.sections.some((x) => x.id === id.split('--')[0]) || id === 'key-steps' || (id === 'positions' && topic?.positions?.length))) jumpTo(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash, topic?.slug]);

  const guidelines = useMemo(
    () =>
      (topic?.guidelineIds ?? [])
        .map((id) => getGuideline(id)!)
        .filter(Boolean)
        .sort((a, b) => getSource(a.sourceId).priority - getSource(b.sourceId).priority),
    [topic],
  );
  // Summary by guideline: each guideline this topic quotes, with how many statements it supports.
  const byGuideline = useMemo(() => {
    if (!topic) return [];
    const counts = guidelineCounts(topic);
    return guidelines.filter((g) => counts.get(g.id)).map((g) => ({ g, n: counts.get(g.id)! }));
  }, [topic, guidelines]);
  const sourceIds = useMemo(() => Array.from(new Set(guidelines.filter((g) => g.sourceId !== 'BOOK').map((g) => g.sourceId))), [guidelines]);

  // The topic's main algorithm: first flowchart in a management section (else any section).
  const glance = useMemo(() => {
    const secs = [...(topic?.sections ?? [])].sort((a, b) => Number(MGMT_ICONS.has(b.icon)) - Number(MGMT_ICONS.has(a.icon)));
    for (const sec of secs) {
      const p = sec.body.find((x) => x.flow);
      if (p) return { sec, p };
    }
    return null;
  }, [topic]);

  // Clinical reading order (Devarsh, 29 Nov 2026): background, assessment, management, then follow-up.
  const ordered = useMemo(() => {
    const rank = (icon: string) => (BG_ICONS.has(icon) ? 0 : MGMT_ICONS.has(icon) ? 2 : AFTER_ICONS.has(icon) ? 3 : 1);
    return [...(topic?.sections ?? [])].sort((a, b) => rank(a.icon) - rank(b.icon));
  }, [topic]);
  const groups = useMemo(() => {
    const g = [
      { key: 'bg', label: 'Background', secs: ordered.filter((x) => BG_ICONS.has(x.icon)) },
      { key: 'clin', label: 'Assessment & diagnosis', secs: ordered.filter((x) => !MGMT_ICONS.has(x.icon) && !BG_ICONS.has(x.icon) && !AFTER_ICONS.has(x.icon)) },
      { key: 'mgmt', label: 'Management', secs: ordered.filter((x) => MGMT_ICONS.has(x.icon)) },
      { key: 'after', label: 'Follow-up & counselling', secs: ordered.filter((x) => AFTER_ICONS.has(x.icon)) },
    ];
    return g.filter((x) => x.secs.length);
  }, [ordered]);
  const numberOf = useMemo(() => new Map(ordered.map((s, i) => [s.id, i + 1])), [ordered]);

  // Every flowchart, table and figure, in page order.
  const graphics = useMemo(
    () =>
      ordered.flatMap((sec) =>
        sec.body.flatMap((p) => {
          const out: { kind: 'flow' | 'table' | 'figure'; title: string; secId: string }[] = [];
          if (p.flow) out.push({ kind: 'flow', title: p.heading ?? sec.title, secId: sec.id });
          if (p.table) out.push({ kind: 'table', title: p.table.caption ?? (p.heading && p.heading.length > 8 ? p.heading : sec.title), secId: sec.id });
          if (p.figure) out.push({ kind: 'figure', title: p.heading ?? p.figure.alt, secId: sec.id });
          return out;
        }),
      ),
    [ordered],
  );

  if (!topic) return <NotFoundPage />;
  const status = statusFor(topic.slug, topic.status);
  const where = locateTopic(topic.slug);
  const crumbs = where
    ? [{ label: 'Contents', to: '/library' }, { label: where.specialty.label, to: `/library/${where.specialty.id}` }, { label: where.category.label, to: categorySlugs(where.category).length > 1 ? `/library/${where.specialty.id}/${where.category.id}` : undefined }]
    : [{ label: 'Contents', to: '/library' }];
  const related = where ? categorySlugs(where.category).filter((s) => s !== topic.slug).map(getTopic).filter(Boolean) : [];
  const calcs = calcsForTopic(topic.slug);
  const classes = classificationsForTopic(topic.slug);
  const hasNote = !!noteFor('topic', topic.slug)?.text;
  const shortLabel = topic.status === 'sample' ? 'Key points' : 'Management in short';
  const activeSec = ordered.find((s) => s.id === activeId);
  const parts: TopicPart[] = [
    { id: KEY_STEPS, title: shortLabel, group: 'Summary', tone: 'text-teal-700 dark:text-teal-200' },
    ...groups.flatMap((g) => g.secs.map((x) => ({ id: x.id, title: x.title, group: g.label, tone: PART_TONE[g.key].label }))),
  ];
  const at = Math.max(0, parts.findIndex((p) => p.id === partId));
  /** Part by part counts the summary as part 1, so section numbers match "Part n of m". */
  const secNo = (id: string) => (numberOf.get(id) ?? 0) + (byPart ? 1 : 0);
  const figureCount = graphics.length;
  const nextPart = parts[at + 1];
  const readNow = new Set(progress.find((p) => p.slug === topic.slug)?.read);
  const resumeAt = readBefore && !readBefore.completedAt && readBefore.read.length > 1 ? parts.findIndex((p) => !readBefore.read.includes(p.id)) : -1;

  /** The article's outline: same list in the desktop panel, the mobile sheet and the inline Contents block. */
  const outline = (variant: 'panel' | 'sheet' | 'inline') => {
    const row = (active: boolean) =>
      cx(
        'flex w-full items-start gap-2 rounded-xl bg-surface text-left shadow-card ring-1 transition active:scale-[0.99] hover:ring-teal/40',
        variant === 'panel' ? 'px-2 py-1.5 text-[13.5px]' : 'min-h-12 px-3 py-3 text-[15px]',
        active ? 'font-bold text-teal-800 ring-2 ring-teal/60 dark:text-white' : 'font-semibold text-navy-700 ring-navy-100/80',
      );
    const sub = cx('flex w-full gap-1.5 rounded-md px-1.5 text-left text-navy-500 hover:bg-surface/80 hover:text-navy', variant === 'panel' ? 'py-1 text-[12.5px]' : 'py-1.5 text-[14px]');
    const label = cx('px-2 pb-1 font-bold uppercase tracking-wider', variant === 'panel' ? 'text-[10.5px]' : 'text-[11px]');
    const box = (k: string) => cx('rounded-xl ring-1', PART_TONE[k].box, variant === 'panel' ? 'p-1.5 pt-2' : 'p-2 pt-2.5');
    return (
      <div className={variant === 'panel' ? 'space-y-2' : 'space-y-2.5'}>
        <button type="button" onClick={() => (mode === 'full' ? jumpTo(KEY_STEPS) : changeMode('short'))} className={cx(row(false), 'bg-surface ring-1 ring-teal/30')}>
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal" aria-hidden />
          <span className="min-w-0 text-teal-800 dark:text-teal-200">{shortLabel}</span>
        </button>
        {groups.map((g) => (
          <section key={g.key} className={box(g.key)} aria-label={g.label}>
            <p className={cx(label, PART_TONE[g.key].label)}>{g.label}</p>
            <ol className={variant === 'panel' ? 'space-y-1' : 'space-y-1.5'}>
              {g.secs.map((s) => {
                const subs = s.body.flatMap((p, pi) => (p.heading ? [{ id: `${s.id}--${pi}`, title: p.heading }] : []));
                const showSubs = subs.length > 0 && (variant !== 'panel' || activeId === s.id);
                return (
                  <li key={s.id}>
                    <button type="button" onClick={() => jumpTo(s.id)} aria-current={activeId === s.id ? 'location' : undefined} className={row(activeId === s.id && mode === 'full')}>
                      <span className="w-5 shrink-0 tabular-nums text-navy-400">{secNo(s.id)}</span>
                      <span className="min-w-0 flex-1">{s.title}</span>
                      {readNow.has(s.id) && <Check className="mt-0.5 size-4 shrink-0 text-teal" strokeWidth={3} aria-label="Read" />}
                      {variant !== 'panel' && <ChevronRight className="mt-0.5 size-4 shrink-0 text-navy-300" aria-hidden />}
                    </button>
                    {showSubs && variant !== 'inline' && (
                      <ol className="mb-1 ml-7 border-l border-navy-100 pl-2">
                        {subs.map((x, j) => (
                          <li key={x.id}>
                            <button type="button" onClick={() => jumpTo(x.id)} className={sub}>
                              <span className="shrink-0 tabular-nums text-navy-400">{secNo(s.id)}.{j + 1}</span>
                              <span className="min-w-0">{x.title}</span>
                            </button>
                          </li>
                        ))}
                      </ol>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
        <section className={cx(box('more'), variant === 'panel' ? 'space-y-1' : 'space-y-1.5')} aria-label="More">
        <p className={cx(label, PART_TONE.more.label)}>More</p>
        {topic.positions?.length ? (
          <button type="button" onClick={() => jumpTo('positions')} className={row(false)}>
            <GitCompareArrows className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden />
            <span className="min-w-0">What each guideline says</span>
          </button>
        ) : null}
        {graphics.length > 0 && (
          <>
            <button type="button" onClick={() => setFiguresOpen(!figuresOpen)} aria-expanded={figuresOpen} className={row(false)}>
              <ImageIcon className="mt-0.5 size-4 shrink-0 text-navy-400" aria-hidden />
              <span className="min-w-0 flex-1">Figures &amp; tables ({graphics.length})</span>
              <ChevronDown className={cx('mt-0.5 size-4 shrink-0 text-navy-400 transition', figuresOpen && 'rotate-180')} aria-hidden />
            </button>
            {figuresOpen && (
              <ol className="mb-1 ml-7 border-l border-navy-100 pl-2">
                {graphics.map((g, i) => {
                  const Icon = g.kind === 'flow' ? Workflow : g.kind === 'table' ? Table2 : ImageIcon;
                  return (
                    <li key={`${g.secId}-${i}`}>
                      <button type="button" onClick={() => jumpTo(g.secId)} className={sub}>
                        <Icon className="mt-0.5 size-3.5 shrink-0 text-teal-700" aria-hidden />
                        <span className="min-w-0">{g.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </>
        )}
        <button type="button" onClick={() => jumpTo('references')} className={row(false)}>
          <ListTree className="mt-0.5 size-4 shrink-0 text-navy-400" aria-hidden />
          <span className="min-w-0">References ({guidelines.length})</span>
        </button>
        <button type="button" onClick={() => setSheet('notes')} className={row(false)}>
          <NotebookPen className="mt-0.5 size-4 shrink-0 text-navy-400" aria-hidden />
          <span className="min-w-0">My notes{hasNote ? ' (1)' : ''}</span>
        </button>
        </section>
      </div>
    );
  };

  const keySteps = (
    <section id="key-steps" data-part={KEY_STEPS} className="scroll-mt-32 overflow-hidden rounded-2xl bg-surface ring-1 ring-teal/30">
      <h2 className="flex items-center gap-2 bg-ink px-4 py-3 text-[16.5px] font-extrabold text-white dark:bg-teal-900">
        <CheckCircle2 className="size-5 fill-teal text-ink dark:text-teal-900" aria-hidden />
        {shortLabel}
      </h2>
      <ol className="divide-y divide-navy-100/70">
        {topic.keyPoints.map((k, i) => (
          <li key={k.text} className="flex gap-3 px-4 py-3">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-teal-solid text-[12px] font-bold text-white tabular-nums">{i + 1}</span>
            <div className="min-w-0">
              {k.update && <UnverifiedUpdate update={k.update} slug={topic.slug} />}
              <p className="prose-read font-medium text-navy">{k.text}</p>
              <CitationChips refs={k.refs} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );

  const flowchart = (open: boolean) =>
    glance && (
      <section className="overflow-hidden rounded-2xl bg-surface ring-1 ring-navy-100/70">
        <button type="button" onClick={() => setFlowOpen(!flowOpen)} aria-expanded={open} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[15px] font-bold text-navy">
          <Workflow className="size-5 shrink-0 text-teal-700 dark:text-teal" aria-hidden />
          <span className="min-w-0 flex-1">Flowchart: {glance.sec.title}</span>
          <ChevronDown className={cx('size-4 shrink-0 text-navy-400 transition', open && 'rotate-180')} aria-hidden />
        </button>
        {open && (
          <div className="space-y-2 px-3 pb-3">
            <FlowDiagram flow={glance.p.flow!} />
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <CitationChips refs={glance.p.refs} />
              <button type="button" onClick={() => jumpTo(glance.sec.id)} className="text-xs font-bold text-teal-700 hover:text-teal dark:text-teal-200">
                Full details →
              </button>
            </div>
          </div>
        )}
      </section>
    );

  const guideList = (
    <div className="-mx-3">
      <p className="px-4 pb-2 pt-1 text-[13.5px] leading-snug text-navy-500">Pick a guideline to read or share only what it says in this topic.</p>
      <ul className="divide-y divide-navy-100/70 border-y border-navy-100/70">
        {byGuideline.map(({ g, n }) => (
          <li key={g.id}>
            <button type="button" onClick={() => setGSheet(g.id)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-canvas">
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <SourceBadge id={g.sourceId} />
                  <span className="text-[12px] font-semibold text-navy-400">{[g.reference, g.year].filter(Boolean).join(' · ')}</span>
                </span>
                <span className="mt-1 block text-[15px] font-semibold leading-snug text-navy">{g.title}</span>
                <span className="mt-0.5 block text-[12.5px] text-navy-400">{n} {n === 1 ? 'point' : 'points'} in this topic</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-navy-300" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {byGuideline.length >= 2 && (
        <Link to={`/tools/compare?topic=${topic.slug}&view=vs`} className="mx-3 mt-3 flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3.5 ring-1 ring-amber/30">
          <GitCompareArrows className="size-5 shrink-0 text-amber-700" aria-hidden />
          <span className="min-w-0 flex-1">
            <strong className="block text-[15px] font-bold text-navy">Compare two guidelines</strong>
            <span className="block text-[12.5px] text-navy-500">Side by side, differences marked</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-navy-300" aria-hidden />
        </Link>
      )}
    </div>
  );
  const openGuide = gSheet && gSheet !== 'list' ? getGuideline(gSheet) : undefined;

  const calcLinks = calcs.length + classes.length > 0 && (
    <div className="flex flex-wrap gap-2">
      {classes.length > 0 && (
        <button
          type="button"
          onClick={() => (classes.length === 1 ? jumpTo(classificationAnchor(classes[0])) : setSheet('classes'))}
          className="flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-2 text-left text-[13px] font-bold text-teal-700 ring-1 ring-teal/30 hover:bg-teal-100 dark:text-teal-200"
        >
          <Layers className="size-4 shrink-0" aria-hidden /> {classes.length === 1 ? classes[0].name : `Classifications (${classes.length})`}
        </button>
      )}
      {calcs.map((c) => {
        const CIcon = c.icon;
        return (
          <Link key={c.key} to={`/tools/calculators?c=${c.key}`} className="flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-bold text-teal-700 ring-1 ring-teal/30 hover:bg-teal-50 dark:text-teal-200">
            <CIcon className="size-4" aria-hidden /> {c.label}
          </Link>
        );
      })}
    </div>
  );

  const relatedList = related.length > 0 && (
    <ul className="divide-y divide-navy-100/70">
      {related.map((t) => (
        <li key={t!.slug}>
          <Link to={`/topics/${t!.slug}`} className="flex items-center gap-2 py-2.5 text-[14.5px] font-semibold text-teal-700 hover:underline dark:text-teal-200">
            <TopicRing slug={t!.slug} size={18} />
            <span className="min-w-0 flex-1">{t!.title}</span>
            <ChevronRight className="size-4 shrink-0 text-navy-300" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );

  const section = (s: TopicSection) => (
    <section key={s.id} id={s.id} data-sec={s.id} data-part={s.id} className={cx('scroll-mt-32', !byPart && 'border-t border-navy-100 pt-6 first:border-t-0 first:pt-0')}>
      <h3 className="mb-3 flex gap-2 font-display text-[19px] font-extrabold leading-snug text-navy">
        {!byPart && <span className="shrink-0 tabular-nums text-navy-400">{numberOf.get(s.id)}.</span>}
        <span className="min-w-0">{s.title}</span>
      </h3>
      {s.lead && <SectionLeadCard lead={s.lead} />}
      <div className="space-y-4 text-navy-700">
        {s.body.map((p, pi) => (
          <CitedParagraph key={`${pi}-${p.text}`} point={p} slug={topic.slug} figureFirst={topic.pictureFirst} visualFirst={topic.pictureFirst && pi === 0} anchorId={p.heading ? `${s.id}--${pi}` : undefined} />
        ))}
      </div>
    </section>
  );

  const overview = topic.overview && (
    <div>
      <p className={cx('prose-read', !overviewOpen && 'line-clamp-3')}>{topic.overview}</p>
      <button type="button" onClick={() => setOverviewOpen(!overviewOpen)} className="mt-1 text-sm font-bold text-teal-700 dark:text-teal-200">
        {overviewOpen ? 'Show less' : 'Read more'}
      </button>
    </div>
  );

  /** After the last part: guideline table, references, Mark complete, related topics. */
  const endMatter = (
    <>
      {topic.positions && (
        <div id="positions" className="scroll-mt-32 pt-2">
          <PositionsTable positions={topic.positions} />
        </div>
      )}
      {topic.positions?.length ? (
        <Link to={`/tools/compare?topic=${topic.slug}`} className="flex items-center gap-3 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber/30">
          <GitCompareArrows className="size-6 shrink-0 text-amber-700" aria-hidden />
          <span className="flex-1 text-sm">
            <strong className="block font-bold text-navy">Compare FOGSI · ACOG · RCOG · NICE</strong>
            <span className="text-navy-500">See every source side by side for this topic.</span>
          </span>
        </Link>
      ) : null}

      {topic.editorNote && (
        <p className="flex gap-2 rounded-xl bg-navy-100/40 p-3.5 text-[13.5px] leading-relaxed text-navy-600">
          <Info className="mt-px size-4 shrink-0 text-navy-400" aria-hidden />
          {topic.editorNote}
        </p>
      )}

      <section id="references" className="scroll-mt-32 border-t border-navy-100 pt-6">
        <h3 className="mb-3 font-display text-[19px] font-extrabold text-navy">References</h3>
        <div className="space-y-2.5">
          {guidelines.length ? guidelines.map((g) => <GuidelineCard key={g.id} guideline={g} />) : <p className="text-sm text-navy-500">No guidelines linked yet.</p>}
        </div>
      </section>

      <MarkComplete slug={topic.slug} />

      {related.length > 0 && (
        <section className="border-t border-navy-100 pt-6 xl:hidden">
          <h3 className="mb-1 font-display text-[19px] font-extrabold text-navy">Related topics</h3>
          {relatedList}
        </section>
      )}

      <p className="text-xs text-navy-400">
        Last updated {formatDate(topic.updatedAt)}
        {topic.status === 'sample' ? ' (sample date)' : ''} · Guidelines last checked {formatDate(WATCH.lastChecked)}
      </p>
    </>
  );

  return (
    <div>
      <PageHeader title={topic.title} />
      <div className="px-4 md:px-6 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[250px_minmax(0,1fr)_230px]">
        {/* Desktop: the article's Contents, always visible beside the text. */}
        <aside aria-label="Topic contents" className="hidden lg:block">
          <div className="sticky top-[calc(env(safe-area-inset-top)+4.75rem)] max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-2xl bg-surface p-2 ring-1 ring-navy-100/70">
            <p className="px-2 pb-1 pt-1.5 text-[12px] font-extrabold uppercase tracking-wider text-navy">Contents</p>
            {outline('panel')}
          </div>
        </aside>

        <article className="min-w-0 max-w-[740px]">
          {/* Header: where it lives, what it is, how far to trust it. */}
          <Breadcrumbs items={crumbs} className="mb-1" />
          <div className="flex items-start gap-1">
            <p className="min-w-0 flex-1 pt-1.5 text-[15px] font-medium leading-snug text-navy-500">{topic.subtitle}</p>
            <ReadingSettingsButton />
            <TopicShareButton topic={topic} sourceIds={sourceIds} />
            <button type="button" onClick={() => setSheet('notes')} aria-label={hasNote ? 'My note (saved)' : 'Add a note'} className="relative grid size-9 shrink-0 place-items-center rounded-full text-navy hover:bg-surface">
              <NotebookPen className="size-5" />
              {hasNote && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-teal ring-2 ring-canvas" aria-hidden />}
            </button>
            <BookmarkButton kind="topic" id={topic.slug} label={topic.title} className="text-navy" />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-navy-400">
            <StatusBadge status={status} />
            <span>Guidelines checked {formatDate(WATCH.lastChecked)}</span>
            {byGuideline.length === 0 && <span aria-hidden>·</span>}
            {byGuideline.length > 0 ? (
              <button
                type="button"
                onClick={() => setGSheet('list')}
                className="inline-flex items-center gap-1.5 rounded-full bg-surface py-1 pl-2 pr-1.5 text-[12.5px] font-bold text-teal-700 ring-1 ring-teal/35 transition hover:bg-teal-50 active:scale-95 dark:text-teal-200"
              >
                <ListChecks className="size-4" aria-hidden /> Guideline summary
                <span className="flex gap-1 pl-0.5" aria-hidden>
                  {sourceIds.slice(0, 5).map((id) => (
                    <span key={id} className="size-1.5 rounded-full" style={{ backgroundColor: getSource(id).color }} />
                  ))}
                </span>
                <ChevronRight className="size-3.5" aria-hidden />
              </button>
            ) : (
            <span className="flex flex-wrap gap-x-1.5" aria-label="Sources">
              {sourceIds.map((id) => {
                const s = getSource(id);
                return (
                  <span key={id} className="inline-flex items-center gap-1 font-bold text-navy-600">
                    <span className="size-1.5 rounded-full" style={{ backgroundColor: s.color }} aria-hidden />
                    {s.shortName.split(' ')[0].split('/')[0]}
                  </span>
                );
              })}
            </span>
            )}
          </div>

          <SampleNotice
            compact
            className="mt-3"
            status={status}
            action={
              topic.status !== 'sample' ? (
                <button
                  type="button"
                  onClick={() => setStatusInfo((o) => !o)}
                  aria-expanded={statusInfo}
                  className={cx('inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ring-1 transition', statusInfo ? 'bg-teal-solid text-white ring-teal' : 'bg-surface text-teal-700 ring-teal/30')}
                >
                  <ShieldCheck className="size-3.5" aria-hidden /> Verify
                </button>
              ) : undefined
            }
          />
          {statusInfo && status !== 'verified' && topic.status !== 'sample' && <div className="mt-3"><ReaderCheckCard slug={topic.slug} /></div>}
          {WATCH.pending[topic.slug] && hasOpenUpdate(topic.slug) && (
            <Link to={`/guidelines/${WATCH.pending[topic.slug].guidelineId}`} className="mt-3 block rounded-2xl bg-amber-50 px-4 py-3 text-sm ring-1 ring-amber/30">
              <strong className="block font-bold text-amber-800">Updated {formatDate(WATCH.pending[topic.slug].detected)} {WATCH.pending[topic.slug].kind === 'addition' ? '· classification or figure added' : 'from a new guideline'}: not yet verified</strong>
              <span className="block text-navy-600">{WATCH.pending[topic.slug].note}</span>
              <span className="mt-1 block text-xs font-semibold text-amber-700">Changed lines are marked. Please check them against the original guideline before relying on them.</span>
            </Link>
          )}

          {/* Reading mode + actions */}
          <div ref={switchRow} className="mt-4 scroll-mt-24">
            <div role="tablist" aria-label="Reading mode" className="flex flex-1 rounded-xl bg-navy-100/50 p-1 dark:bg-navy-50">
              {(['short', 'full'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => changeMode(m)}
                  className={cx(
                    'flex-1 rounded-lg px-2 py-2 text-[14px] font-bold leading-tight transition',
                    mode === m ? 'bg-surface text-navy shadow-sm ring-1 ring-navy-100' : 'text-navy-500 hover:text-navy',
                  )}
                >
                  <span className="flex items-center justify-center gap-1.5">
                    {m === 'short' ? <Zap className="hidden size-4 shrink-0 sm:block text-teal" aria-hidden /> : <BookOpen className="hidden size-4 shrink-0 sm:block text-teal" aria-hidden />}
                    {m === 'short' ? shortLabel : 'Full topic'}
                  </span>
                  <span className="mt-0.5 block text-[11.5px] font-medium text-navy-500">
                    {m === 'short' ? 'One short page' : `${parts.length} parts${figureCount ? `, ${figureCount} figures & tables` : ''}`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {mode === 'short' && (
            <div className="mt-4 space-y-4">
              {keySteps}
              {flowchart(true)}
              <button
                type="button"
                onClick={() => changeMode('full')}
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-surface px-4 py-3 text-sm font-bold text-teal-700 ring-1 ring-navy-100/70 dark:text-teal-200"
              >
                Read the full topic <ChevronRight className="size-4" aria-hidden />
              </button>
              <MarkComplete slug={topic.slug} />
            </div>
          )}

          {mode === 'full' && (
            <button
              type="button"
              onClick={() => changeLayout(byPart ? 'page' : 'parts')}
              className="ml-auto mt-1.5 flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-[12.5px] font-bold text-teal-700 hover:bg-surface dark:text-teal-200"
            >
              {byPart ? <Rows3 className="size-4" aria-hidden /> : <GalleryHorizontalEnd className="size-4" aria-hidden />}
              {byPart ? 'Show all on one page' : 'Read part by part'}
            </button>
          )}

          {byPart && (
            <div ref={partTop} className="mt-1 space-y-5" style={{ scrollMarginTop: headerBottom }}>
              <PartBar
                parts={parts}
                at={at}
                read={readNow}
                extras={[...(topic.positions?.length ? [{ id: 'positions', title: 'What each guideline says' }] : []), { id: 'references', title: 'References' }]}
                top={headerBottom}
                onGo={(i) => openPart(parts[i].id)}
                onJump={jumpTo}
              />
              {at === 0 ? (
                <>
                  {resumeAt > 1 && (
                    <button type="button" onClick={() => openPart(parts[resumeAt].id)} className="flex w-full items-center gap-3 rounded-2xl bg-teal-50 px-4 py-3 text-left ring-1 ring-teal/30">
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12px] font-semibold text-navy-500">Continue where you left off</span>
                        <span className="block text-[15px] font-bold leading-snug text-navy">{parts[resumeAt].title}</span>
                      </span>
                      <ArrowRight className="size-5 shrink-0 text-teal-700 dark:text-teal" aria-hidden />
                    </button>
                  )}
                  {keySteps}
                  {flowchart(flowOpen)}
                  {calcLinks && <div className="xl:hidden">{calcLinks}</div>}
                  {overview}
                </>
              ) : (
                section(ordered[at - 1])
              )}
              {nextPart ? (
                <button
                  type="button"
                  onClick={() => {
                    // The button sits after the end of the part, so reaching it means the part was read.
                    markRead(topic.slug, [parts[at].id]);
                    openPart(nextPart.id);
                  }}
                  className="flex min-h-16 w-full items-center gap-3 rounded-2xl bg-teal-solid px-4 py-3 text-left text-white transition hover:brightness-95 active:scale-[0.99]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-semibold">Next part</span>
                    <span className="block text-[16px] font-extrabold leading-snug">{nextPart.title}</span>
                  </span>
                  <ArrowRight className="size-5 shrink-0" aria-hidden />
                </button>
              ) : (
                endMatter
              )}
            </div>
          )}

          {mode === 'full' && !byPart && (
            <div className="mt-4 space-y-5">
              {/* Mobile: the article's Contents, collapsed by default (choice remembered). */}
              <nav id="contents" aria-label="Topic contents" className="overflow-hidden rounded-2xl bg-surface ring-1 ring-navy-100/70 lg:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setContentsOpen(!contentsOpen);
                    writeJSON(CONTENTS_KEY, !contentsOpen);
                  }}
                  aria-expanded={contentsOpen}
                  className="flex w-full items-center gap-2.5 px-4 py-3 text-left"
                >
                  <ListTree className="size-5 shrink-0 text-teal-700 dark:text-teal" aria-hidden />
                  <span className="flex-1 text-[15px] font-extrabold text-navy">Contents</span>
                  <span className="text-[12px] font-semibold text-navy-400">{ordered.length} sections</span>
                  <ChevronDown className={cx('size-5 shrink-0 text-navy-400 transition', contentsOpen && 'rotate-180')} aria-hidden />
                </button>
                {contentsOpen && <div className="border-t border-navy-100 px-2 pb-2">{outline('inline')}</div>}
              </nav>

              {keySteps}
              {flowchart(flowOpen)}
              {calcLinks && <div className="xl:hidden">{calcLinks}</div>}

              {overview}

              {groups.map((g) => (
                <div key={g.key} className="space-y-6">
                  <p className={cx('flex items-center gap-2 pt-2 text-[11.5px] font-bold uppercase tracking-wider', PART_TONE[g.key].label)}>
                    <span className={cx('h-px flex-1', PART_TONE[g.key].line)} aria-hidden />
                    {g.label}
                    <span className={cx('h-px flex-1', PART_TONE[g.key].line)} aria-hidden />
                  </p>
                  {g.secs.map(section)}
                </div>
              ))}

              {endMatter}
            </div>
          )}
        </article>

        {/* Wide desktop: tools and related reading for this topic. */}
        {(calcLinks || related.length > 0) && (
          <aside aria-label="For this topic" className="hidden xl:block">
            <div className="sticky top-[calc(env(safe-area-inset-top)+4.75rem)] space-y-5">
              {calcLinks && (
                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-navy-400">Classifications &amp; calculators</p>
                  {calcLinks}
                </div>
              )}
              {related.length > 0 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-navy-400">Related topics</p>
                  {relatedList}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Mobile: slim bar under the header once the Contents block has scrolled away. Shows where you are. */}
      {mode === 'full' && !byPart && stickyTop !== null && (
        <div style={{ top: stickyTop }} className="fixed inset-x-0 z-20 border-b border-navy-100 bg-canvas shadow-[0_6px_12px_-8px_rgb(16_42_67/0.18)] lg:hidden">
          <button type="button" onClick={() => setSheet('outline')} className="mx-auto flex w-full max-w-3xl items-center gap-2 px-4 py-2.5 text-left">
            <ListTree className="size-4 shrink-0 text-teal-700 dark:text-teal" aria-hidden />
            <span className="shrink-0 text-[13.5px] font-extrabold text-navy">Contents</span>
            {activeSec && (
              <span className="min-w-0 flex-1 line-clamp-2 text-[13.5px] font-medium leading-tight text-navy-500">
                · {numberOf.get(activeSec.id)}. {activeSec.title}
              </span>
            )}
            <ChevronDown className="ml-auto size-4 shrink-0 text-navy-400" aria-hidden />
          </button>
        </div>
      )}

      {sheet === 'outline' && (
        <Sheet title="Contents" onClose={() => setSheet(null)}>
          {outline('sheet')}
        </Sheet>
      )}
      {gSheet === 'list' && (
        <Sheet title="Guideline summary" onClose={() => setGSheet(null)}>
          {guideList}
        </Sheet>
      )}
      {openGuide && (
        <Sheet title="Guideline summary" onClose={() => setGSheet(null)}>
          <div className="px-1 pb-3">
            <button type="button" onClick={() => setGSheet('list')} className="-ml-1 mb-2 inline-flex items-center gap-0.5 rounded-lg px-1 py-1 text-[13px] font-bold text-teal-700 hover:bg-canvas dark:text-teal-200">
              <ChevronLeft className="size-4" aria-hidden /> All guidelines
            </button>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <SourceBadge id={openGuide.sourceId} />
              <span className="text-[12px] font-semibold text-navy-400">{[openGuide.reference, openGuide.year].filter(Boolean).join(' · ')}</span>
            </div>
            <p className="mt-1.5 text-[16px] font-bold leading-snug text-navy">{openGuide.title}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
              <SummaryShareButtons guidelineId={openGuide.id} slug={topic.slug} />
              <Link to={`/guidelines/${openGuide.id}`} className="inline-flex items-center gap-0.5 text-[12.5px] font-bold text-teal-700 hover:underline dark:text-teal-200">
                All topics <ChevronRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>
          <div className="border-t border-navy-100">
            <GuidelineSummary key={openGuide.id} guidelineId={openGuide.id} slug={topic.slug} limit={10} onJump={jumpTo} bare />
          </div>
        </Sheet>
      )}
      {sheet === 'classes' && (
        <Sheet title="Classifications" onClose={() => setSheet(null)}>
          <ul className="-mx-3 divide-y divide-navy-100/70">
            {classes.map((c) => (
              <li key={c.name}>
                <button type="button" onClick={() => jumpTo(classificationAnchor(c))} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-canvas">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold leading-snug text-navy">{c.name}</span>
                    <span className="mt-0.5 block text-[12.5px] text-navy-500">{c.hint}</span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-navy-300" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
      {sheet === 'notes' && (
        <Sheet title="My notes" onClose={() => setSheet(null)}>
          <div className="p-1">
            <NoteEditor kind="topic" targetId={topic.slug} />
          </div>
        </Sheet>
      )}
    </div>
  );
}
