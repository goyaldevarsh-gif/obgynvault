import { CheckCircle2, ChevronDown, ChevronRight, ListTree, ShieldCheck, GitCompareArrows, Image as ImageIcon, Info, ListOrdered, Table2, Workflow, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { BookmarkButton, CitationChips, CitedParagraph, FlowDiagram, ReaderCheckCard, UnverifiedUpdate, GuidelineCard, NoteEditor, PositionsTable, SECTION_ICONS, SPECIALTY, SourceBadge } from '@/components/content';
import { AccordionItem, Chip, SampleNotice, StatusBadge } from '@/components/ui';
import { getGuideline, getSource, getTopic, WATCH } from '@/data';
import { useVault } from '@/store/VaultContext';
import { useReviews } from '@/store/ReviewContext';
import { TopicShareButton } from '@/components/content/ShareSheet';
import { TOPIC_ICONS } from '@/components/content/topicIcons';
import { formatDate } from '@/lib/format';
import { ReadingSettingsButton } from '@/components/settings/ReadingSettings';
import NotFoundPage from './NotFoundPage';
import { calcsForTopic } from '@/config/calculators';
import { readJSON, writeJSON } from '@/lib/storage';

const JUMP_KEY = 'obgynvault.jumpMenuOpen';
type Tab = 'short' | 'overview' | 'graphics' | 'guidelines' | 'notes';

/** Section types that hold management: shown first in a quick bar and the first one opens by default. */
const MGMT_ICONS = new Set(['management', 'emergency', 'drug', 'injection', 'delivery', 'fluids', 'surgery']);
/** Theory sections: shown last, under a Background label, so management leads the page. */
const BG_ICONS = new Set(['definition', 'epidemiology']);
/** After management: follow-up, counselling and records. */
const AFTER_ICONS = new Set(['followup', 'counselling', 'documentation']);

export default function TopicDetailPage() {
  const { slug = '' } = useParams();
  const topic = getTopic(slug);
  const [tab, setTab] = useState<Tab>('overview');
  const mgmtIds = (topic?.sections ?? []).filter((x) => MGMT_ICONS.has(x.icon)).map((x) => x.id);
  const [openSections, setOpenSections] = useState<Set<string>>(() => new Set(mgmtIds.slice(0, 1)));
  const toggleSection = (id: string) =>
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const jumpTo = (id: string, sub?: string) => {
    setOutlineOpen(false);
    setOpenSections((prev) => new Set(prev).add(id));
    window.setTimeout(() => document.getElementById(sub ?? id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };
  const [outlineOpen, setOutlineOpen] = useState(false);
  // "Jump to section" menu: closed by default so the topic starts compact; the choice is remembered.
  const [jumpOpen, setJumpOpen] = useState(() => readJSON<boolean>(JUMP_KEY, false));
  const toggleJump = (o: boolean) => {
    setJumpOpen(o);
    writeJSON(JUMP_KEY, o);
  };
  const [showJump, setShowJump] = useState(false);
  const [activeId, setActiveId] = useState('');
  const [allKeys, setAllKeys] = useState(false);
  const [bgOpen, setBgOpen] = useState(false);
  const [statusInfo, setStatusInfo] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const map = document.getElementById('contents');
      setShowJump(!!map && map.getBoundingClientRect().bottom < 60);
      // Which section is under the sticky bar: the last one whose top has passed it.
      let cur = '';
      document.querySelectorAll<HTMLElement>('[data-sec]').forEach((el) => {
        if (el.getBoundingClientRect().top < 140) cur = el.dataset.sec ?? '';
      });
      setActiveId(cur);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  // Keep the active chip visible in the sticky bar. Scroll only the bar sideways: scrollIntoView on a chip
  // inside the fixed bar also scrolls the page, which threw readers back to the top while scrolling down.
  useEffect(() => {
    const chip = activeId ? document.getElementById(`chip-${activeId}`) : null;
    const bar = chip?.parentElement;
    if (!chip || !bar) return;
    const left = chip.offsetLeft - (bar.clientWidth - chip.offsetWidth) / 2;
    bar.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [activeId]);
  const { hash } = useLocation();
  const { recordView } = useVault();
  const { statusFor } = useReviews();

  useEffect(() => {
    if (topic) recordView('topic', topic.slug);
    setTab('overview');
    setStatusInfo(false);
    setAllKeys(false);
    setBgOpen(false);
    // Open the first management section by default: management is what clinicians come for.
    setOpenSections(new Set((topic?.sections ?? []).filter((x) => MGMT_ICONS.has(x.icon)).slice(0, 1).map((x) => x.id)));
  }, [topic, recordView]);

  // Deep link: /topics/:slug#section-id opens and scrolls to that section (used by Emergency).
  useEffect(() => {
    const id = decodeURIComponent(hash.slice(1));
    if (id && topic?.sections.some((x) => x.id === id)) jumpTo(id);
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

  // The topic's main algorithm: first flowchart in a management section (else any section), shown at the top.
  const glance = useMemo(() => {
    const secs = [...(topic?.sections ?? [])].sort((a, b) => Number(MGMT_ICONS.has(b.icon)) - Number(MGMT_ICONS.has(a.icon)));
    for (const sec of secs) {
      const p = sec.body.find((x) => x.flow);
      if (p) return { sec, p };
    }
    return null;
  }, [topic]);

  // Section order on the page: management first, then other clinical sections, then background.
  const ordered = useMemo(() => {
    const secs = topic?.sections ?? [];
    // Clinical reading order (Devarsh, 29 Nov 2026): background, then assessment, then management last.
    const rank = (icon: string) => (BG_ICONS.has(icon) ? 0 : MGMT_ICONS.has(icon) ? 2 : AFTER_ICONS.has(icon) ? 3 : 1);
    return [...secs].sort((a, b) => rank(a.icon) - rank(b.icon));
  }, [topic]);
  // Sections grouped by what a clinician is looking for, so the page reads as a map, not a wall of text.
  const groups = useMemo(() => {
    const g = [
      { key: 'bg', label: 'Background', secs: ordered.filter((x) => BG_ICONS.has(x.icon)) },
      { key: 'clin', label: 'Assessment & diagnosis', secs: ordered.filter((x) => !MGMT_ICONS.has(x.icon) && !BG_ICONS.has(x.icon) && !AFTER_ICONS.has(x.icon)) },
      { key: 'mgmt', label: 'Management', secs: ordered.filter((x) => MGMT_ICONS.has(x.icon)) },
      { key: 'after', label: 'Follow-up & counselling', secs: ordered.filter((x) => AFTER_ICONS.has(x.icon)) },
    ];
    return g.filter((x) => x.secs.length);
  }, [ordered]);
  const groupStart = useMemo(() => {
    const m = new Map<number, string>();
    let i = 0;
    for (const g of groups) {
      m.set(i, g.label);
      i += g.secs.length;
    }
    return m;
  }, [groups]);

  // Every flowchart, table and figure in the topic, in page order (like a "Graphics" list in a textbook review).
  const graphics = useMemo(
    () =>
      ordered.flatMap((sec, si) =>
        sec.body.flatMap((p) => {
          const out: { kind: 'flow' | 'table' | 'figure'; title: string; secId: string; secNo: number; secTitle: string }[] = [];
          const base = { secId: sec.id, secNo: si + 1, secTitle: sec.title };
          if (p.flow) out.push({ kind: 'flow', title: p.heading ?? sec.title, ...base });
          if (p.table) out.push({ kind: 'table', title: p.table.caption ?? (p.heading && p.heading.length > 8 ? p.heading : sec.title), ...base });
          if (p.figure) out.push({ kind: 'figure', title: p.heading ?? p.figure.alt, ...base });
          return out;
        }),
      ),
    [ordered],
  );

  // UpToDate-style outline: numbered sections with their sub-headings (1.1, 1.2 ...).
  const outline = useMemo(
    () =>
      ordered.map((sec, i) => ({
        sec,
        no: i + 1,
        subs: sec.body.flatMap((p, pi) => (p.heading ? [{ id: `${sec.id}--${pi}`, title: p.heading }] : [])),
      })),
    [ordered],
  );
  const outlineList = (compact: boolean) => (
    <ol className={compact ? 'space-y-0.5 text-[13px]' : 'space-y-1 text-[14.5px]'}>
      <li>
        <button type="button" onClick={() => { setOutlineOpen(false); document.getElementById('key-steps')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="w-full rounded-lg px-2 py-1.5 text-left font-bold text-teal-800 hover:bg-teal-50 dark:text-teal-200">
          Management in short
        </button>
      </li>
      {outline.map((o, i) => (
        <li key={o.sec.id}>
          {groupStart.has(i) && <p className="mt-2 px-2 pb-0.5 text-[10.5px] font-bold uppercase tracking-wider text-navy-400">{groupStart.get(i)}</p>}
          <button
            type="button"
            onClick={() => jumpTo(o.sec.id)}
            className={`flex w-full gap-2 rounded-lg px-2 py-1.5 text-left font-semibold hover:bg-teal-50 ${activeId === o.sec.id ? 'bg-teal-50 text-teal-800 dark:bg-teal-900/40 dark:text-white' : 'text-navy-700'}`}
          >
            <span className="w-5 shrink-0 tabular-nums text-navy-300">{o.no}</span>
            <span className="min-w-0">{o.sec.title}</span>
          </button>
          {o.subs.length > 0 && (
            <ol className="mb-1 ml-7 border-l border-navy-100 pl-2">
              {o.subs.map((x, j) => (
                <li key={x.id}>
                  <button type="button" onClick={() => jumpTo(o.sec.id, x.id)} className="flex w-full gap-1.5 rounded-md px-1.5 py-1 text-left text-[0.92em] text-navy-500 hover:bg-teal-50 hover:text-teal-800">
                    <span className="shrink-0 tabular-nums text-navy-300">{o.no}.{j + 1}</span>
                    <span className="min-w-0">{x.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </li>
      ))}
      {topic?.positions?.length ? (
        <li>
          <button type="button" onClick={() => { setOutlineOpen(false); document.getElementById('positions')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="mt-2 w-full rounded-lg px-2 py-1.5 text-left font-semibold text-amber-800 hover:bg-amber-50">
            What each guideline says
          </button>
        </li>
      ) : null}
    </ol>
  );

  const sourceIds = useMemo(() => Array.from(new Set(guidelines.map((g) => g.sourceId))), [guidelines]);

  if (!topic) return <NotFoundPage />;
  const sp = SPECIALTY[topic.specialty];
  const TopicIcon = TOPIC_ICONS[topic.slug] ?? sp.icon;
  const status = statusFor(topic.slug, topic.status);

  const keySteps = (
    <section id="key-steps" className="scroll-mt-28 overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-teal/25">
      <h3 className="flex items-center gap-2 bg-ink px-4 py-3 text-[17px] font-extrabold text-white dark:bg-teal-900">
        <CheckCircle2 className="size-5 fill-teal text-ink dark:text-teal-900" aria-hidden />
        {topic.status === 'sample' ? 'Key points' : 'Management in short'}
      </h3>
      <ol className="divide-y divide-navy-100/70">
        {topic.keyPoints.map((k, i) => (
          <li key={k.text} className="flex gap-3 px-4 py-3">
            <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-teal text-[12px] font-bold text-white tabular-nums">{i + 1}</span>
            <div className="min-w-0">
              {k.update && <UnverifiedUpdate update={k.update} />}
              <p className="prose-read font-medium text-navy">{k.text}</p>
              <CitationChips refs={k.refs} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );

  return (
    <div>
      <PageHeader
        title={topic.title}
        actions={
          <>
            <ReadingSettingsButton />
            <TopicShareButton topic={topic} sourceIds={sourceIds} />
            <BookmarkButton kind="topic" id={topic.slug} label={topic.title} className="text-navy" />
          </>
        }
      />
      <div className="space-y-4 px-4 md:px-6">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0" role="tablist" aria-label="Topic sections">
          <Chip role="tab" active={tab === 'short'} onClick={() => setTab('short')}>{topic.status === 'sample' ? 'Key points' : 'Management in short'}</Chip>
          <Chip role="tab" active={tab === 'overview'} onClick={() => setTab('overview')}>Full topic</Chip>
          {graphics.length > 0 && <Chip role="tab" active={tab === 'graphics'} count={graphics.length} onClick={() => setTab('graphics')}>Graphics</Chip>}
          <Chip role="tab" active={tab === 'guidelines'} count={guidelines.length} onClick={() => setTab('guidelines')}>Society guidelines</Chip>
          <Chip role="tab" active={tab === 'notes'} onClick={() => setTab('notes')}>My notes</Chip>
        </div>

        <header>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Link to={`/library/${topic.specialty}`} className="text-xs font-bold uppercase tracking-wide text-teal-700">{sp.label}</Link>
            <span className="text-xs text-navy-300">/</span>
            <span className="text-xs font-semibold text-navy-500">{topic.category}</span>
            <StatusBadge status={status} />
          </div>
          <div className="flex items-start gap-3">
            <span className={`mt-0.5 grid size-11 shrink-0 place-items-center rounded-2xl ${topic.emergency ? 'bg-alert-50 text-alert' : `${sp.tint} ${sp.fg}`}`}>
              <TopicIcon className="size-6" aria-hidden />
            </span>
            <h2 className="min-w-0 text-[26px] font-extrabold leading-[1.15] tracking-tight text-navy">{topic.title}</h2>
          </div>
          <p className="mt-0.5 text-[15px] font-medium text-navy-500">{topic.subtitle}</p>
          <p className="mt-1.5 text-xs text-navy-400">Guidelines last checked {formatDate(WATCH.lastChecked)} · {guidelines.length} source documents</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {Array.from(new Set(guidelines.map((g) => g.sourceId))).map((id) => (
              <SourceBadge key={id} id={id} />
            ))}
          </div>
        </header>

        <SampleNotice
          compact
          status={status}
          action={
            topic.status !== 'sample' ? (
              <button
                type="button"
                onClick={() => setStatusInfo((o) => !o)}
                aria-expanded={statusInfo}
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ring-1 transition ${statusInfo ? 'bg-teal text-white ring-teal' : 'bg-surface text-teal-700 ring-teal/30'}`}
              >
                <ShieldCheck className="size-3.5" aria-hidden /> Verify
              </button>
            ) : undefined
          }
        />
        {statusInfo && status !== 'verified' && topic.status !== 'sample' && <ReaderCheckCard slug={topic.slug} />}
        {WATCH.pending[topic.slug] && (
          <Link to={`/guidelines/${WATCH.pending[topic.slug].guidelineId}`} className="block rounded-2xl bg-amber-50 px-4 py-3 text-sm ring-1 ring-amber/30">
            <strong className="block font-bold text-amber-800">Updated {formatDate(WATCH.pending[topic.slug].detected)} from a new guideline: not yet verified</strong>
            <span className="block text-navy-600">{WATCH.pending[topic.slug].note}</span>
            <span className="mt-1 block text-xs font-semibold text-amber-700">Changed lines are marked. Please check them against the original guideline before relying on them.</span>
          </Link>
        )}

        {tab === 'overview' && (
          <>
            {/* Contents panel: a clearly separate navigation menu (navy header, list rows with chevrons),
                so readers see at once that it jumps to sections and is not part of the topic text. */}
            <nav id="contents" aria-label="In this topic" className="scroll-mt-20 overflow-hidden rounded-2xl bg-teal-50/70 ring-1 ring-teal/25 dark:bg-teal-50 dark:ring-teal/30">
              <div className="flex items-center gap-2 py-1.5 pl-1.5 pr-3">
                <button
                  type="button"
                  onClick={() => toggleJump(!jumpOpen)}
                  aria-expanded={jumpOpen}
                  className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 py-1.5 text-left"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-teal text-white"><ListOrdered className="size-4" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-extrabold leading-tight text-teal-900 dark:text-white">Jump to section</span>
                    <span className="block text-[11.5px] font-medium text-teal-700 dark:text-teal-200">{topic.sections.length} · {jumpOpen ? 'tap one to go there' : 'tap to open'}</span>
                  </span>
                  <ChevronDown className={`size-5 shrink-0 text-teal-700 transition dark:text-teal-200 ${jumpOpen ? 'rotate-180' : ''}`} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const all = openSections.size === topic.sections.length;
                    setOpenSections(all ? new Set() : new Set(topic.sections.map((x) => x.id)));
                    // The sections sit below this card: take the reader there so the tap visibly does something.
                    if (!all) window.setTimeout(() => document.getElementById(ordered[0]?.id ?? '')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
                  }}
                  className="shrink-0 rounded-full bg-surface px-3 py-1.5 text-xs font-bold text-teal-700 ring-1 ring-teal/30 dark:text-teal-200"
                >
                  {openSections.size === topic.sections.length ? 'Collapse all' : 'Expand all'}
                </button>
              </div>
              {jumpOpen && (
              <div className="border-t border-teal/20 bg-surface">
              <button
                type="button"
                onClick={() => document.getElementById('key-steps')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="flex w-full items-center gap-3 border-b border-navy-100 bg-teal-50 px-4 py-3 text-left hover:bg-teal-100 dark:bg-teal-900/40"
              >
                <CheckCircle2 className="size-5 shrink-0 fill-teal text-white dark:text-ink" aria-hidden />
                <span className="min-w-0 flex-1 text-[14.5px] font-bold text-teal-900 dark:text-white">{topic.status === 'sample' ? 'Key points' : 'Management in short'}</span>
                <span className="rounded-full bg-teal px-2 py-0.5 text-[11px] font-bold text-white">{topic.keyPoints.length} steps</span>
                <ChevronRight className="size-4 shrink-0 text-teal-700 dark:text-teal-200" aria-hidden />
              </button>
              {groups.map((g) => (
                <div key={g.key}>
                  <p
                    className={`flex items-center gap-2 bg-canvas/70 px-4 pb-1.5 pt-3 text-[11px] font-bold uppercase tracking-wider ${
                      g.key === 'mgmt' ? 'text-teal-700 dark:text-teal-200' : 'text-navy-500'
                    }`}
                  >
                    <span className={`h-3 w-1 rounded-full ${g.key === 'mgmt' ? 'bg-teal' : g.key === 'after' ? 'bg-amber' : 'bg-navy-300'}`} aria-hidden />
                    {g.label}
                  </p>
                  <ul className="divide-y divide-navy-100">
                    {g.secs.map((x) => {
                      const Icon = SECTION_ICONS[x.icon];
                      const n = x.body.filter((p) => p.flow || p.table || p.figure).length;
                      const mgmt = g.key === 'mgmt';
                      return (
                        <li key={x.id}>
                          <button
                            type="button"
                            onClick={() => jumpTo(x.id)}
                            className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-navy-50 active:bg-navy-50"
                          >
                            <span className={`grid size-7 shrink-0 place-items-center rounded-lg ${mgmt ? 'bg-teal-50 text-teal-700 dark:text-teal-200' : 'bg-navy-50 text-navy-500'}`}>
                              {Icon && <Icon className="size-4" aria-hidden />}
                            </span>
                            <span className={`min-w-0 flex-1 text-[14px] font-semibold leading-snug ${mgmt ? 'text-teal-900 dark:text-white' : 'text-navy-700'}`}>{x.title}</span>
                            {n > 0 && (
                              <span className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-navy-400" title={`${n} ${n === 1 ? 'table/chart' : 'tables/charts'}`}>
                                <Table2 className="size-3.5" aria-hidden />
                                {n}
                              </span>
                            )}
                            <ChevronRight className="size-4 shrink-0 text-navy-300" aria-hidden />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setOutlineOpen(true)}
                className="flex w-full items-center justify-center gap-1.5 border-t border-navy-100 px-4 py-2.5 text-[13px] font-bold text-teal-700 hover:bg-teal-50 dark:text-teal-200"
              >
                <ListTree className="size-4" aria-hidden /> Full outline with sub-headings
              </button>
              </div>
              )}
            </nav>

            {keySteps}

            {glance && (
              <section className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-navy-100/60">
                <button
                  type="button"
                  onClick={() => setAllKeys(!allKeys)}
                  aria-expanded={allKeys}
                  className="flex w-full items-center gap-2 px-4 py-3 text-left text-[15px] font-extrabold text-navy"
                >
                  <Workflow className="size-5 text-teal-700" aria-hidden />
                  <span className="min-w-0 flex-1">Flowchart: {glance.sec.title}</span>
                  <ChevronDown className={`size-4 text-navy-400 transition ${allKeys ? 'rotate-180' : ''}`} aria-hidden />
                </button>
                {allKeys && (
                  <div className="space-y-2 px-3 pb-3">
                    <FlowDiagram flow={glance.p.flow!} />
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                      <CitationChips refs={glance.p.refs} />
                      <button type="button" onClick={() => jumpTo(glance.sec.id)} className="text-xs font-bold text-teal-700 hover:text-teal">
                        Full details →
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            {topic.overview && (
              <section className="rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60">
                <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-navy-400">Overview</h3>
                <p className={`prose-read text-navy-700 ${bgOpen ? '' : 'line-clamp-3'}`}>{topic.overview}</p>
                <button type="button" onClick={() => setBgOpen(!bgOpen)} className="mt-1 text-sm font-bold text-teal-700">
                  {bgOpen ? 'Show less' : 'Read more'}
                </button>
              </section>
            )}

            {calcsForTopic(topic.slug).length > 0 && (
              <div className="flex flex-wrap gap-2">
                {calcsForTopic(topic.slug).map((c) => {
                  const CIcon = c.icon;
                  return (
                    <Link key={c.key} to={`/tools/calculators?c=${c.key}`} className="flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-2 text-[13px] font-bold text-teal-700 ring-1 ring-teal/20 hover:ring-teal/50">
                      <CIcon className="size-4" aria-hidden /> {c.label} calculator
                    </Link>
                  );
                })}
              </div>
            )}

            <section className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-navy-100/60">
              {ordered.map((s, idx) => {
                const Icon = SECTION_ICONS[s.icon];
                return (
                  <div key={s.id} data-sec={s.id}>
                  {groupStart.has(idx) && (
                    <p className={`border-t border-navy-100 px-4 py-2 text-[11px] font-bold uppercase tracking-wider first:border-t-0 ${MGMT_ICONS.has(s.icon) ? 'bg-teal-50 text-teal-700 dark:bg-teal-900/40 dark:text-teal-200' : 'bg-canvas text-navy-400'}`}>{groupStart.get(idx)}</p>
                  )}
                  <AccordionItem id={s.id} title={`${idx + 1}. ${s.title}`} icon={Icon ? <Icon className="size-5" /> : undefined} open={openSections.has(s.id)} onToggle={() => toggleSection(s.id)}>
                    {s.body.map((p, pi) => (
                      <CitedParagraph key={p.text} point={p} anchorId={p.heading ? `${s.id}--${pi}` : undefined} />
                    ))}
                  </AccordionItem>
                  </div>
                );
              })}
            </section>

            {topic.positions && (
              <div id="positions" className="scroll-mt-28">
                <PositionsTable positions={topic.positions} />
              </div>
            )}


            {topic.editorNote && (
              <p className="flex gap-2 rounded-xl bg-navy-100/40 p-3.5 text-[13.5px] leading-relaxed text-navy-600">
                <Info className="mt-px size-4 shrink-0 text-navy-400" aria-hidden />
                {topic.editorNote}
              </p>
            )}

            {topic.positions?.length ? (<Link to={`/tools/compare?topic=${topic.slug}`} className="flex items-center gap-3 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber/30">
              <GitCompareArrows className="size-6 shrink-0 text-amber-700" aria-hidden />
              <span className="flex-1 text-sm">
                <strong className="block font-bold text-navy">Compare FOGSI · ACOG · RCOG · NICE</strong>
                <span className="text-navy-500">See every source side by side for this topic.</span>
              </span>
            </Link>) : null}
                        <p className="text-xs text-navy-400">Last updated {formatDate(topic.updatedAt)}{topic.status === 'sample' ? ' (sample date)' : ''} · Guidelines last checked {formatDate(WATCH.lastChecked)}</p>
          </>
        )}

        {tab === 'short' && (
          <>
            {keySteps}
            {glance && (
              <section className="space-y-2 rounded-2xl bg-surface p-3 shadow-card ring-1 ring-navy-100/60">
                <h3 className="flex items-center gap-2 px-1 pt-1 text-[15px] font-extrabold text-navy">
                  <Workflow className="size-5 text-teal-700" aria-hidden /> Flowchart: {glance.sec.title}
                </h3>
                <FlowDiagram flow={glance.p.flow!} />
                <CitationChips refs={glance.p.refs} />
              </section>
            )}
            <button
              type="button"
              onClick={() => {
                setTab('overview');
                window.scrollTo({ top: 0 });
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-surface px-4 py-3 text-sm font-bold text-teal-700 shadow-card ring-1 ring-navy-100/60"
            >
              Read the full topic <ChevronDown className="size-4 -rotate-90" aria-hidden />
            </button>
          </>
        )}

        {tab === 'graphics' && (
          <section className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-navy-100/60">
            <ol className="divide-y divide-navy-100/70">
              {graphics.map((g, i) => {
                const Icon = g.kind === 'flow' ? Workflow : g.kind === 'table' ? Table2 : ImageIcon;
                return (
                  <li key={`${g.secId}-${i}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('overview');
                        jumpTo(g.secId);
                      }}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-teal-50"
                    >
                      <Icon className="mt-0.5 size-5 shrink-0 text-teal-700" aria-hidden />
                      <span className="min-w-0">
                        <span className="block text-[14.5px] font-semibold text-navy">{g.title}</span>
                        <span className="block text-xs text-navy-400">
                          {g.kind === 'flow' ? 'Flowchart' : g.kind === 'table' ? 'Table' : 'Figure'} · Section {g.secNo}: {g.secTitle}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {tab === 'guidelines' && (
          <section className="space-y-2.5">
            {guidelines.length ? guidelines.map((g) => <GuidelineCard key={g.id} guideline={g} />) : <p className="py-6 text-center text-sm text-navy-500">No guidelines linked yet.</p>}
          </section>
        )}

        {tab === 'notes' && <NoteEditor kind="topic" targetId={topic.slug} />}

        {tab === 'overview' && showJump && topic.sections.length > 1 && (
          <nav aria-label="Jump to section" className="no-scrollbar fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] md:top-[3.75rem] z-20 flex gap-2 overflow-x-auto border-b border-navy-100/70 bg-canvas px-4 py-2 shadow-[0_6px_12px_-8px_rgb(16_42_67/0.18)] md:left-auto md:right-auto md:mx-auto md:max-w-3xl">
            <button
              type="button"
              onClick={() => setOutlineOpen(true)}
              className="flex shrink-0 items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-[13px] font-bold text-white"
            >
              <ListOrdered className="size-3.5" aria-hidden />
              Outline
            </button>
            {ordered.map((x) => (
              <button
                key={x.id}
                id={`chip-${x.id}`}
                type="button"
                onClick={() => jumpTo(x.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] font-semibold ring-1 ${
                  activeId === x.id ? 'bg-teal text-white ring-teal' : MGMT_ICONS.has(x.icon) ? 'bg-teal-50 text-teal-800 ring-teal/20' : 'bg-surface text-navy-600 ring-navy-100'
                }`}
              >
                {x.title}
              </button>
            ))}
          </nav>
        )}
        {tab === 'overview' && outlineOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 md:items-center" onClick={() => setOutlineOpen(false)}>
            <div role="dialog" aria-label="Topic outline" className="max-h-[82vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface p-4 pb-8 shadow-xl md:rounded-3xl" onClick={(e) => e.stopPropagation()}>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-[17px] font-extrabold text-navy">Outline</h3>
                <button type="button" onClick={() => setOutlineOpen(false)} aria-label="Close outline" className="grid size-9 place-items-center rounded-full bg-canvas text-navy-500">
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              {outlineList(false)}
            </div>
          </div>
        )}

        {tab === 'overview' && (
          <aside aria-label="Topic outline" className="fixed right-6 top-24 hidden max-h-[calc(100vh-8rem)] w-60 overflow-y-auto rounded-2xl bg-surface p-3 shadow-card ring-1 ring-navy-100/60 2xl:block">
            <p className="mb-1 px-2 text-xs font-bold uppercase tracking-wider text-navy-400">Outline</p>
            {outlineList(true)}
          </aside>
        )}
      </div>
    </div>
  );
}
