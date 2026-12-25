import { ChevronRight, Images } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { ListPanel, NavRow, SpecialtyIcon, TallyRing, TopicRow } from '@/components/content';
import { SearchField } from '@/components/ui';
import { CONTENTS, categoryHref, categorySlugs, locateTopic, specialtySlugs } from '@/config/contents';
import { GUIDELINES, SOURCES, TOPICS } from '@/data';

/** Every figure in the library (from the topics themselves), so readers can browse visually. */
const FIGURES = TOPICS.flatMap((t) =>
  t.sections.flatMap((s) =>
    s.body.flatMap((p) => (p.figure ? [{ slug: t.slug, topic: t.title, sec: s.id, src: p.figure.src, dark: p.figure.dark, title: p.heading ?? s.title, alt: p.figure.alt }] : [])),
  ),
);

/**
 * Contents: the clinical library. Find a topic by typing, or browse: specialty card -> category chip -> topic.
 * Figures from the topics give a visual way in. Guidelines sit apart, below.
 */
export default function LibraryPage() {
  const [filter, setFilter] = useState('');
  const [allFigs, setAllFigs] = useState(false);
  const f = filter.trim().toLowerCase();
  const matches = useMemo(
    () =>
      f.length < 2
        ? []
        : TOPICS.filter((t) => [t.title, t.subtitle, ...t.tags].some((x) => x.toLowerCase().includes(f)) || locateTopic(t.slug)?.category.label.toLowerCase().includes(f)).sort(
            (a, b) => Number(b.title.toLowerCase().startsWith(f)) - Number(a.title.toLowerCase().startsWith(f)) || a.title.localeCompare(b.title),
          ),
    [f],
  );

  return (
    <div>
      <PageHeader title="Contents" />
      <div className="space-y-6 px-4 md:px-6">
        <SearchField value={filter} onChange={setFilter} placeholder={`Find among ${TOPICS.length} topics`} aria-label="Find a topic in Contents" />

        {f.length >= 2 ? (
          matches.length ? (
            <ListPanel>
              {matches.map((t) => (
                <TopicRow key={t.slug} topic={t} />
              ))}
            </ListPanel>
          ) : (
            <p className="rounded-2xl bg-surface px-4 py-5 text-center text-[14px] text-navy-500 ring-1 ring-navy-100/70">
              No topic called “{filter.trim()}”.{' '}
              <Link to={`/search?q=${encodeURIComponent(filter.trim())}`} className="font-bold text-teal-700 dark:text-teal-200">
                Search everything
              </Link>
            </p>
          )
        ) : (
          <>
            <section aria-label="Specialties" className="grid gap-3 md:grid-cols-2">
              {CONTENTS.map((s) => {
                return (
                  <article key={s.id} className="overflow-hidden rounded-2xl bg-surface ring-1 ring-navy-100/70">
                    <Link to={`/library/${s.id}`} className="group flex items-center gap-3.5 px-4 pb-3 pt-4">
                      <SpecialtyIcon id={s.id} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[17px] font-extrabold leading-tight text-navy">{s.label}</span>
                        <span className="mt-0.5 block text-[12.5px] font-medium leading-snug text-navy-500">
                          {specialtySlugs(s).length} topics · {s.categories.length} categories
                        </span>
                      </span>
                      <TallyRing slugs={specialtySlugs(s)} size={26} />
                      <ChevronRight className="size-5 shrink-0 text-navy-300 group-hover:text-teal" aria-hidden />
                    </Link>
                    <ul className="flex flex-wrap gap-1.5 border-t border-navy-100/70 px-4 py-3">
                      {s.categories.map((c) => (
                        <li key={c.id}>
                          <Link
                            to={categoryHref(s, c)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1.5 text-[13px] font-semibold text-navy-700 ring-1 ring-navy-100 transition hover:bg-teal-50 hover:text-teal-800 hover:ring-teal/40 dark:hover:text-white"
                          >
                            {c.label}
                            <span className="text-[11.5px] font-bold tabular-nums text-navy-400">{categorySlugs(c).length}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </section>

            {FIGURES.length > 0 && (
              <section aria-label="Figures">
                <h2 className="mb-2 flex items-center gap-1.5 px-1 text-[11.5px] font-bold uppercase tracking-wider text-navy-400">
                  <Images className="size-3.5" aria-hidden /> Figures in the library
                </h2>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                  {(allFigs ? FIGURES : FIGURES.slice(0, 4)).map((x) => (
                    <Link
                      key={x.src}
                      to={`/topics/${x.slug}#${x.sec}`}
                      className="group overflow-hidden rounded-2xl bg-surface ring-1 ring-navy-100/70 transition hover:ring-teal/50"
                    >
                      <span className={`block aspect-[4/3] p-1.5 ${x.dark ? 'bg-white dark:bg-surface' : 'bg-white'}`}>
                        <img src={`${import.meta.env.BASE_URL}figures/${x.src}`} alt={x.alt} loading="lazy" className={`size-full object-contain ${x.dark ? 'dark:hidden' : ''}`} />
                        {x.dark && <img src={`${import.meta.env.BASE_URL}figures/${x.dark}`} alt="" loading="lazy" className="hidden size-full object-contain dark:block" />}
                      </span>
                      <span className="block border-t border-navy-100/70 px-3 py-2">
                        <span className="block line-clamp-2 text-[13px] font-bold leading-snug text-navy">{x.title}</span>
                        <span className="mt-0.5 block line-clamp-1 text-[11.5px] font-medium text-navy-400">{x.topic}</span>
                      </span>
                    </Link>
                  ))}
                </div>
                {FIGURES.length > 4 && (
                  <button type="button" onClick={() => setAllFigs(!allFigs)} className="mt-2 inline-flex min-h-10 items-center px-1 text-[13.5px] font-bold text-teal-700 dark:text-teal-200">
                    {allFigs ? 'Show fewer' : `Show all ${FIGURES.length} figures`}
                  </button>
                )}
              </section>
            )}

            <section>
              <h2 className="mb-2 px-1 text-[11.5px] font-bold uppercase tracking-wider text-navy-400">Source documents</h2>
              <ListPanel>
                <NavRow to="/guidelines" label="Guidelines library" hint={`${GUIDELINES.length} documents from ${SOURCES.length} organisations`} />
              </ListPanel>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
