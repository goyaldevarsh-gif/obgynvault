import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TallyRing, TopicRing, useProgress } from '@/components/content';
import { CONTENTS, specialtySlugs } from '@/config/contents';
import { getTopic, TOPICS } from '@/data';

const ALL = TOPICS.map((t) => t.slug);

/** Profile: one line with the overall total; opens to the totals by specialty and the topics in progress or completed. */
export function ProgressCard() {
  const [open, setOpen] = useState(false);
  const { view, tally } = useProgress();
  const all = tally(ALL);
  const started = ALL.filter((s) => !view(s).completedAt && view(s).read > 0);
  const completed = ALL.filter((s) => view(s).completedAt);

  const list = (label: string, slugs: string[]) =>
    slugs.length > 0 && (
      <section aria-label={label} className="border-t border-navy-100 pb-1 pt-3">
        <h3 className="px-4 pb-1 text-[11.5px] font-bold uppercase tracking-wider text-navy-400">{label} ({slugs.length})</h3>
        <ul>
          {slugs.map((s) => (
            <li key={s}>
              <Link to={`/topics/${s}`} className="flex min-h-11 items-center gap-3 px-4 py-2 hover:bg-canvas">
                <TopicRing slug={s} />
                <span className="min-w-0 flex-1 text-[14.5px] font-semibold leading-snug text-navy">{getTopic(s)?.title}</span>
                <ChevronRight className="size-4 shrink-0 text-navy-300" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <div className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-navy-100/60">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 p-3 text-left hover:bg-canvas">
        <span className="grid size-10 shrink-0 place-items-center"><TallyRing slugs={ALL} size={36} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-bold text-navy">{all.done} of {all.total} topics completed</span>
          <span className="block text-xs text-navy-500">{started.length ? `${started.length} in progress` : 'Tap Mark complete at the end of a topic'}</span>
        </span>
        <ChevronDown className={`size-5 shrink-0 text-navy-400 transition ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && (
        <>
          <ul className="border-t border-navy-100 py-1">
            {CONTENTS.map((s) => {
              const t = tally(specialtySlugs(s));
              return (
                <li key={s.id}>
                  <Link to={`/library/${s.id}`} className="flex min-h-11 items-center gap-3 px-4 py-2 hover:bg-canvas">
                    <TallyRing slugs={specialtySlugs(s)} />
                    <span className="min-w-0 flex-1 text-[14.5px] font-semibold leading-snug text-navy">{s.label}</span>
                    <span className="shrink-0 text-[13px] font-semibold tabular-nums text-navy-400">{t.done}/{t.total}</span>
                    <ChevronRight className="size-4 shrink-0 text-navy-300" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
          {list('In progress', started)}
          {list('Completed', completed)}
        </>
      )}
    </div>
  );
}
