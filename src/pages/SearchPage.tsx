import { Activity, BookOpen, Calculator, ChevronRight, Clock, CornerDownRight, ListTree, Pill, SearchX, Siren, Sparkles, X, Layers } from 'lucide-react';
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { BookmarkButton, TopicRing } from '@/components/content';
import { Chip, SampleNotice, SearchField, StatusBadge, VoiceButton } from '@/components/ui';
import { matchSnippet, search, searchTools, sectionHits, suggestSpelling, TRENDING_SEARCHES, type ToolHit } from '@/lib/search';
import { useVault } from '@/store/VaultContext';
import { useToast } from '@/store/ToastContext';
import { DRUGS, getSource } from '@/data';
import { EMERGENCIES } from '@/data/emergencies';
import { CALCULATORS } from '@/config/calculators';
import { CLASSIFICATIONS, classificationAnchor } from '@/config/classifications';
import { locateTopic } from '@/config/contents';
import { cx } from '@/lib/format';
import type { Guideline, Topic } from '@/types/content';

type Filter = 'all' | 'topic' | 'tool' | 'guideline';

const CLASS_LINKS = CLASSIFICATIONS.map((c) => ({ ...c, to: `/topics/${c.topic}#${classificationAnchor(c)}` }));

const TOOL_META: Record<ToolHit['kind'], { label: string; icon: typeof Siren; tone: string }> = {
  emergency: { label: 'Emergency protocols', icon: Siren, tone: 'text-alert' },
  drug: { label: 'Drugs', icon: Pill, tone: 'text-amber-700' },
  calculator: { label: 'Calculators', icon: Calculator, tone: 'text-teal-700 dark:text-teal' },
  classification: { label: 'Classifications', icon: Layers, tone: 'text-teal-700 dark:text-teal' },
  labour: { label: 'Labour room', icon: Activity, tone: 'text-teal-700 dark:text-teal' },
};

/** Grey type heading inside the results list (UpToDate-style), with a count. */
function TypeHeading({ children, count }: { children: ReactNode; count: number }) {
  return (
    <li className="flex items-center justify-between bg-canvas/70 px-4 pb-1.5 pt-3 text-[11.5px] font-bold uppercase tracking-wider text-navy-400 dark:bg-navy-50">
      <span>{children}</span>
      <span className="tabular-nums">{count}</span>
    </li>
  );
}

function ToolRow({ hit }: { hit: ToolHit }) {
  const m = TOOL_META[hit.kind];
  const Icon = m.icon;
  return (
    <li>
      <Link to={hit.to} className="flex min-h-[52px] items-center gap-3 px-4 py-3 transition hover:bg-teal-50/60">
        <Icon className={cx('size-5 shrink-0', m.tone)} aria-hidden />
        <span className="min-w-0 flex-1">
          <span className={cx('block text-[15px] font-semibold leading-snug', hit.kind === 'emergency' ? 'text-alert' : 'text-navy')}>{hit.title}</span>
          <span className="mt-0.5 block text-[12.5px] leading-snug text-navy-500">{hit.hint}</span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-navy-300" aria-hidden />
      </Link>
    </li>
  );
}

function TopicResult({ topic, query }: { topic: Topic; query: string }) {
  const where = locateTopic(topic.slug);
  const snippet = matchSnippet(topic, query);
  const secs = sectionHits(topic, query).filter((s) => s.id !== snippet?.anchor);
  return (
    <li className="px-4 py-3 transition hover:bg-teal-50/40">
      <div className="flex items-start gap-3">
        <TopicRing slug={topic.slug} />
        <Link to={`/topics/${topic.slug}${snippet?.anchor ? `#${snippet.anchor}` : ''}`} className="min-w-0 flex-1">
          <span className="flex items-start gap-1.5">
            <span className="line-clamp-2 text-[15.5px] font-semibold leading-snug text-navy">{topic.title}</span>
            {topic.emergency && <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-alert" aria-label="Emergency topic" />}
          </span>
          <span className="mt-0.5 block line-clamp-1 text-[12px] font-medium text-navy-400">
            {where ? `${where.specialty.label} › ${where.category.label}` : topic.category}
          </span>
          {snippet && (
            <span className="mt-1.5 block text-[13px] leading-snug text-navy-600">
              <span className="font-bold text-teal-700 dark:text-teal-200">{snippet.where}: </span>
              <span className="line-clamp-2">{snippet.text}</span>
            </span>
          )}
        </Link>
        <BookmarkButton kind="topic" id={topic.slug} label={topic.title} />
      </div>
      {secs.length > 0 && (
        <ul className="ml-[34px] mt-1.5 space-y-0.5">
          {secs.map((s) => (
            <li key={s.id}>
              <Link to={`/topics/${topic.slug}#${s.id.split('--')[0]}`} className="flex items-start gap-1.5 rounded-md py-1 text-[13px] font-semibold text-teal-700 hover:underline dark:text-teal-200">
                <CornerDownRight className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span className="min-w-0">{s.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function GuidelineRow({ g }: { g: Guideline }) {
  const s = getSource(g.sourceId);
  return (
    <li className="flex items-start transition hover:bg-teal-50/40">
      <Link to={`/guidelines/${g.id}`} className="min-w-0 flex-1 py-3 pl-4">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] font-bold">
          <span className="inline-flex items-center gap-1 text-navy-600">
            <span className="size-1.5 rounded-full" style={{ backgroundColor: s.color }} aria-hidden />
            {s.shortName}
          </span>
          <span className="font-medium text-navy-400">
            {g.documentType}
            {g.reference ? ` ${g.reference}` : ''}
            {g.year ? ` · ${g.year}` : ''}
          </span>
          <StatusBadge status={g.status} />
        </span>
        <span className="mt-0.5 block text-[14.5px] font-semibold leading-snug text-navy">{g.title}</span>
      </Link>
      <span className="pr-2 pt-2">
        <BookmarkButton kind="guideline" id={g.id} label={g.title} />
      </span>
    </li>
  );
}

const SHOW = { topic: 8, guideline: 6 };

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const urlQuery = params.get('q') ?? '';
  const [query, setQuery] = useState(urlQuery);
  const [filter, setFilter] = useState<Filter>('all');
  const [more, setMore] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement>(null);
  const { recentSearches, addRecentSearch, clearRecentSearches, restore } = useVault();
  const toast = useToast();

  useEffect(() => {
    if ((location.state as { focus?: boolean } | null)?.focus || !urlQuery) inputRef.current?.focus({ preventScroll: true });
  }, []);

  // Keep URL in sync (shareable, back-button friendly), debounced; remember real searches.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const q = query.trim();
      setParams(q ? { q } : {}, { replace: true });
      if (q.length >= 3) addRecentSearch(q);
    }, 600);
    return () => window.clearTimeout(t);
  }, [query, setParams, addRecentSearch]);
  useEffect(() => setMore({}), [query]);

  const results = useMemo(() => search(query), [query]);
  const tools = useMemo(() => searchTools(query, { emergencies: EMERGENCIES, drugs: DRUGS, calcs: CALCULATORS, classes: CLASS_LINKS }), [query]);
  const topics = results.flatMap((r) => (r.kind === 'topic' ? [r.item] : []));
  const guidelines = results.flatMap((r) => (r.kind === 'guideline' ? [r.item] : []));
  const total = topics.length + guidelines.length + tools.length;
  const spelling = useMemo(() => {
    if (total > 0 || query.trim().length < 4) return null;
    const s = suggestSpelling(query, DRUGS.map((d) => d.name));
    return s && search(s).length ? s : null;
  }, [query, total]);

  const runSearch = (q: string) => {
    setQuery(q);
    setFilter('all');
    addRecentSearch(q);
  };
  const toolGroups = (['emergency', 'drug', 'calculator', 'classification', 'labour'] as const)
    .map((k) => ({ k, hits: tools.filter((t) => t.kind === k) }))
    .filter((g) => g.hits.length);
  const show = (f: Filter) => filter === 'all' || filter === f;
  // A tool whose name matches every word typed (e.g. "bishop", "mgso4 dose") is what was looked for: list it above topics.
  const qWords = query.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const strong = (title: string) => {
    const t = title.toLowerCase();
    return qWords.length > 0 && qWords.every((w) => t.includes(w) || (w === 'dose' && t.includes('doses')));
  };
  const leads = (g: { k: string; hits: { title: string }[] }) => g.k === 'emergency' || strong(g.hits[0].title);

  return (
    <div>
      <PageHeader
        title="Search"
        below={
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              addRecentSearch(query);
              inputRef.current?.blur();
            }}
          >
            <SearchField ref={inputRef} value={query} onChange={setQuery} placeholder="Topics, drugs, calculators, guidelines…" aria-label="Search ObGynVault" enterKeyHint="search"
              trailing={<VoiceButton className="-my-1.5 -mr-1.5" onInterim={setQuery} onText={(t) => { setQuery(t); addRecentSearch(t); }} />}
            />
          </form>
        }
      />
      <div className="space-y-4 px-4 md:px-6">

        {!query.trim() ? (
          <div className="space-y-6 pt-1">
            {recentSearches.length > 0 && (
              <section>
                <div className="mb-2 flex items-center justify-between px-1">
                  <h2 className="text-[11.5px] font-bold uppercase tracking-wider text-navy-400">Recent searches</h2>
                  <button
                    type="button"
                    onClick={() => {
                      const before = recentSearches;
                      clearRecentSearches();
                      toast('Recent searches cleared', { undo: () => restore({ recentSearches: before }) });
                    }}
                    className="text-xs font-semibold text-navy-400 hover:text-navy"
                  >
                    Clear
                  </button>
                </div>
                <ul className="divide-y divide-navy-100/80 overflow-hidden rounded-2xl bg-surface ring-1 ring-navy-100/70">
                  {recentSearches.map((r) => (
                    <li key={r}>
                      <button type="button" onClick={() => runSearch(r)} className="flex w-full items-center gap-3 px-4 py-3 text-left text-[15px] font-medium text-navy hover:bg-canvas">
                        <Clock className="size-4 shrink-0 text-navy-400" aria-hidden /> <span className="min-w-0 flex-1">{r}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section>
              <h2 className="mb-2 px-1 text-[11.5px] font-bold uppercase tracking-wider text-navy-400">Common searches</h2>
              <div className="flex flex-wrap gap-2">
                {[...TRENDING_SEARCHES, 'MgSO4', 'Bishop score'].map((t) => (
                  <Chip key={t} onClick={() => runSearch(t)}>
                    {t}
                  </Chip>
                ))}
              </div>
            </section>
            <p className="px-1 text-[13px] leading-relaxed text-navy-500">
              Search by condition (“preeclampsia”), abbreviation (“PPH”, “GDM”), drug (“carboprost”), calculator (“Bishop”), source (“RCOG”) or reference (“NG133”).
            </p>
          </div>
        ) : (
          <>
            <div role="group" aria-label="Result type" className="flex flex-wrap gap-2">
              <Chip active={filter === 'all'} count={total} onClick={() => setFilter('all')}>All</Chip>
              <Chip active={filter === 'topic'} count={topics.length} onClick={() => setFilter('topic')}>Topics</Chip>
              <Chip active={filter === 'tool'} count={tools.length} onClick={() => setFilter('tool')}>Tools &amp; drugs</Chip>
              <Chip active={filter === 'guideline'} count={guidelines.length} onClick={() => setFilter('guideline')}>Guidelines</Chip>
            </div>

            {total === 0 ? (
              <section className="rounded-2xl bg-surface px-5 py-6 text-center ring-1 ring-navy-100/70">
                <SearchX className="mx-auto size-8 text-navy-300" aria-hidden />
                <h2 className="mt-2 text-[16px] font-bold text-navy">No results for “{query.trim()}”</h2>
                {spelling ? (
                  <p className="mt-2 text-[14px] text-navy-600">
                    Did you mean{' '}
                    <button type="button" onClick={() => runSearch(spelling)} className="font-bold text-teal-700 underline dark:text-teal-200">
                      {spelling}
                    </button>
                    ?
                  </p>
                ) : (
                  <p className="mt-1 text-[13.5px] text-navy-500">Try an abbreviation (PPH, GDM), a drug name, or fewer words.</p>
                )}
                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <Link to={`/tools/ai-assistant?q=${encodeURIComponent(query.trim())}`} className="ai-glow flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-bold text-navy">
                    <Sparkles className="size-4 text-teal" aria-hidden /> Ask AI this question
                  </Link>
                  <Link to="/library" className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-bold text-teal-700 ring-1 ring-teal/30 dark:text-teal-200">
                    <ListTree className="size-4" aria-hidden /> Browse Contents
                  </Link>
                </div>
                <button type="button" onClick={() => setQuery('')} className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-navy-500">
                  <X className="size-4" aria-hidden /> Clear search
                </button>
              </section>
            ) : (
              <ul aria-label="Results" className="divide-y divide-navy-100/80 overflow-hidden rounded-2xl bg-surface ring-1 ring-navy-100/70">
                {show('tool') &&
                  toolGroups
                    .filter(leads)
                    .map((g) => (
                      <Fragment key={g.k}>
                        <TypeHeading count={g.hits.length}>{TOOL_META[g.k].label}</TypeHeading>
                        {(g.k === 'emergency' ? g.hits : g.hits.slice(0, 5)).map((h) => <ToolRow key={h.key} hit={h} />)}
                      </Fragment>
                    ))}
                {show('topic') && topics.length > 0 && (
                  <>
                    <TypeHeading count={topics.length}>Topics</TypeHeading>
                    {(more.topic ? topics : topics.slice(0, SHOW.topic)).map((t) => <TopicResult key={t.slug} topic={t} query={query} />)}
                    {topics.length > SHOW.topic && !more.topic && (
                      <li>
                        <button type="button" onClick={() => setMore((m) => ({ ...m, topic: true }))} className="w-full px-4 py-3 text-left text-[13.5px] font-bold text-teal-700 dark:text-teal-200">
                          Show all {topics.length} topics
                        </button>
                      </li>
                    )}
                  </>
                )}
                {show('tool') &&
                  toolGroups
                    .filter((g) => !leads(g))
                    .map((g) => (
                      <Fragment key={g.k}>
                        <TypeHeading count={g.hits.length}>{TOOL_META[g.k].label}</TypeHeading>
                        {g.hits.slice(0, 5).map((h) => <ToolRow key={h.key} hit={h} />)}
                      </Fragment>
                    ))}
                {show('guideline') && guidelines.length > 0 && (
                  <>
                    <TypeHeading count={guidelines.length}>
                      <span className="inline-flex items-center gap-1.5"><BookOpen className="size-3.5" aria-hidden /> Guidelines</span>
                    </TypeHeading>
                    {(more.guideline ? guidelines : guidelines.slice(0, SHOW.guideline)).map((g) => <GuidelineRow key={g.id} g={g} />)}
                    {guidelines.length > SHOW.guideline && !more.guideline && (
                      <li>
                        <button type="button" onClick={() => setMore((m) => ({ ...m, guideline: true }))} className="w-full px-4 py-3 text-left text-[13.5px] font-bold text-teal-700 dark:text-teal-200">
                          Show all {guidelines.length} guidelines
                        </button>
                      </li>
                    )}
                  </>
                )}
                {((filter === 'topic' && !topics.length) || (filter === 'tool' && !tools.length) || (filter === 'guideline' && !guidelines.length)) && (
                  <li className="px-4 py-5 text-center text-[13.5px] text-navy-500">Nothing of this type. Try “All”.</li>
                )}
              </ul>
            )}
            {total > 0 && (
              <Link to={`/tools/ai-assistant?q=${encodeURIComponent(query.trim())}`} className="flex items-center gap-2 px-1 text-[13.5px] font-bold text-teal-700 dark:text-teal-200">
                <Sparkles className="size-4" aria-hidden /> Ask AI: “{query.trim()}”
              </Link>
            )}
            <SampleNotice compact status="draft" />
          </>
        )}
      </div>
    </div>
  );
}
