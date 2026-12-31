import { Baby, ChevronRight, Dna, HeartPulse, Hourglass, Ribbon, Venus, type LucideIcon } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { ListPanel, SourceBadge } from '@/components/content';
import { SampleNotice, SearchField } from '@/components/ui';
import {
  CLASS_SPECIALTIES, CLASSIFICATIONS, classificationAnchor, classificationSources, searchClassifications, type ClassGroup, type ClassificationInfo,
} from '@/config/classifications';
import { getTopic } from '@/data';

const GROUP_ICON: Record<ClassGroup, LucideIcon> = {
  Pregnancy: HeartPulse,
  'Labour & birth': Hourglass,
  'Fetus & twins': Baby,
  Gynaecology: Venus,
  'Cancer & pre-cancer': Ribbon,
  'Fertility & hormones': Dna,
};

const groupId = (g: ClassGroup) => `g-${g.toLowerCase().replace(/[^a-z]+/g, '-')}`;

/** Scrolls a group to just below the sticky header, whatever its height on this device. */
const jumpTo = (g: ClassGroup) => {
  const el = document.getElementById(groupId(g));
  if (!el) return;
  const header = document.querySelector('[data-page-header]')?.getBoundingClientRect();
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - (header?.height ?? 0) - 16, behavior: calm ? 'auto' : 'smooth' });
  el.focus({ preventScroll: true });
};

function ClassificationRow({ c }: { c: ClassificationInfo }) {
  return (
    <li>
      <Link to={`/topics/${c.topic}#${classificationAnchor(c)}`} className="group flex min-h-[52px] items-center gap-3 px-4 py-3 transition hover:bg-teal-50/60">
        <span className="min-w-0 flex-1">
          <span className="block text-[15.5px] font-semibold leading-snug text-navy">{c.name}</span>
          <span className="mt-0.5 block text-[13px] leading-snug text-navy-500">{c.hint}</span>
          <span className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1">
            {classificationSources(c).map((id) => <SourceBadge key={id} id={id} />)}
            <span className="text-xs font-medium text-navy-400">in {getTopic(c.topic)?.title}</span>
          </span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-navy-300 group-hover:text-teal" aria-hidden />
      </Link>
    </li>
  );
}

/** Every classification and grading system in the app, one tap from its table. */
export default function ClassificationsPage() {
  // The search lives in the address, so Back from a topic returns to the same results.
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const setQ = (v: string) => {
    setParams(v ? { q: v } : {}, { replace: true });
    window.scrollTo({ top: 0 }); // results start at the top, not wherever the full list was scrolled to
  };
  const list = useMemo(() => searchClassifications(q), [q]);
  const searching = q.trim().length > 0;

  return (
    <div>
      <PageHeader
        title="Classifications"
        below={<SearchField value={q} onChange={setQ} placeholder="Find a classification" aria-label="Find a classification" />}
      />
      <div className="space-y-6 px-4 pt-1 md:px-6">
        {searching ? (
          <p className="text-sm text-navy-500" aria-live="polite">
            {list.length ? `${list.length} of ${CLASSIFICATIONS.length} classifications` : `No classification matches “${q.trim()}”. Try a shorter word, or the topic name.`}
          </p>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-navy-500">{CLASSIFICATIONS.length} staging, grading and scoring systems. Tap one to open its table in the topic.</p>
            <SampleNotice compact status="draft" />
            <nav aria-label="Jump to a group" className="grid gap-4 md:grid-cols-2">
              {CLASS_SPECIALTIES.map((s) => (
                <div key={s.label}>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-navy-400">{s.label}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {s.groups.map((g) => {
                      const Icon = GROUP_ICON[g.key];
                      return (
                        <button key={g.key} type="button" onClick={() => jumpTo(g.key)} className="flex flex-col items-start gap-2 rounded-2xl bg-surface p-3 text-left max-[359px]:p-2.5 shadow-card ring-1 ring-navy-100/60 transition hover:ring-teal/50">
                          <span className="flex w-full items-center justify-between">
                            <Icon className="size-5 text-teal-700 dark:text-teal-200" aria-hidden />
                            <span className="text-[13px] font-semibold tabular-nums text-navy-400">{CLASSIFICATIONS.filter((c) => c.group === g.key).length}</span>
                          </span>
                          <span className="text-[13px] font-bold leading-tight text-navy max-[359px]:text-[12px]">{g.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </div>
        )}
        {CLASS_SPECIALTIES.flatMap((s) => s.groups.map((g) => ({ ...g, specialty: s.label }))).map((g) => {
          const items = list.filter((c) => c.group === g.key);
          if (!items.length) return null;
          const Icon = GROUP_ICON[g.key];
          return (
            <section key={g.key} id={groupId(g.key)} tabIndex={-1} aria-label={g.label} className="focus:outline-none">
              <h2 className="mb-2 flex items-center gap-2 text-[15px] font-bold text-navy">
                <Icon className="size-[18px] shrink-0 text-teal-700 dark:text-teal-200" aria-hidden />
                <span className="flex-1">{g.label}</span>
                <span className="text-xs font-semibold text-navy-400">{g.specialty}</span>
              </h2>
              <ListPanel>{items.map((c) => <ClassificationRow key={c.name} c={c} />)}</ListPanel>
            </section>
          );
        })}
      </div>
    </div>
  );
}
