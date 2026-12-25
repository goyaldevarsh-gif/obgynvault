import { ChevronDown, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TallyRing, TopicRing } from '@/components/content/ProgressRing';
import { SpecialtyIcon } from '@/components/content/SpecialtyIcon';
import { CONTENTS, categorySlugs, getSpecialty, locateTopic, specialtySlugs } from '@/config/contents';
import { getTopic } from '@/data';
import { cx } from '@/lib/format';

/** Where the reader is now, so the tree opens on it. */
function here(pathname: string): { s?: string; c?: string; t?: string } {
  const topic = pathname.match(/^\/topics\/([^/]+)/)?.[1];
  if (topic) {
    const at = locateTopic(topic);
    return { s: at?.specialty.id, c: at?.category.id, t: topic };
  }
  const lib = pathname.match(/^\/library\/([^/]+)(?:\/([^/]+))?/);
  return lib ? { s: lib[1], c: lib[2] } : {};
}

/**
 * The whole library inside the ☰ menu: Specialty › Category › Topic, each level opening in place,
 * so a topic is two or three taps away from any screen, on phones as on desktop.
 */
export function ContentsTree({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  const now = here(pathname);
  const [openS, setOpenS] = useState<string | undefined>(now.s);
  const [openC, setOpenC] = useState<string | undefined>(now.c);
  useEffect(() => {
    const h = here(pathname);
    setOpenS(h.s);
    setOpenC(h.c);
  }, [pathname]);

  return (
    <ul>
      {CONTENTS.map((s) => {
        const sOpen = openS === s.id;
        return (
          <li key={s.id}>
            <button
              type="button"
              aria-expanded={sOpen}
              onClick={() => { setOpenS(sOpen ? undefined : s.id); setOpenC(undefined); }}
              className={cx('flex min-h-12 w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left transition hover:bg-canvas', sOpen && 'bg-canvas')}
            >
              <SpecialtyIcon id={s.id} size="sm" />
              <span className="min-w-0 flex-1 text-[15px] font-semibold leading-tight text-navy">{s.label}</span>
              <span className="text-[12px] font-bold tabular-nums text-navy-400">{specialtySlugs(s).length}</span>
              <TallyRing slugs={specialtySlugs(s)} size={20} />
              <ChevronDown className={cx('size-4 shrink-0 text-navy-400 transition-transform', sOpen && 'rotate-180')} aria-hidden />
            </button>
            {sOpen && (
              <ul className="mb-1 ml-[1.375rem] border-l-2 border-navy-100 pl-2">
                {s.categories.map((c) => {
                  const slugs = categorySlugs(c);
                  const cOpen = openC === c.id;
                  if (slugs.length === 1) {
                    const t = getTopic(slugs[0]);
                    return t ? (
                      <li key={c.id}>
                        <TopicLink slug={t.slug} label={c.label} active={now.t === t.slug} onNavigate={onNavigate} strong />
                      </li>
                    ) : null;
                  }
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        aria-expanded={cOpen}
                        onClick={() => setOpenC(cOpen ? undefined : c.id)}
                        className="flex min-h-11 w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-canvas"
                      >
                        <span className="min-w-0 flex-1 text-[14px] font-semibold leading-snug text-navy-700">{c.label}</span>
                        <span className="text-[11.5px] font-bold tabular-nums text-navy-400">{slugs.length}</span>
                        <TallyRing slugs={slugs} size={18} />
                        <ChevronDown className={cx('size-4 shrink-0 text-navy-300 transition-transform', cOpen && 'rotate-180')} aria-hidden />
                      </button>
                      {cOpen && (
                        <ul className="mb-1 pl-2">
                          {c.groups.map((g, gi) => (
                            <li key={gi}>
                              {g.heading && <p className="px-2 pb-0.5 pt-2 text-[10.5px] font-bold uppercase tracking-wider text-navy-400">{g.heading}</p>}
                              <ul>
                                {g.slugs.map((slug) => (
                                  <li key={slug}>
                                    <TopicLink slug={slug} active={now.t === slug} onNavigate={onNavigate} />
                                  </li>
                                ))}
                              </ul>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
                <li>
                  <Link to={`/library/${s.id}`} onClick={onNavigate} className="flex min-h-10 items-center gap-1 rounded-lg px-2 text-[13px] font-bold text-teal-700 hover:bg-canvas dark:text-teal-200">
                    All {getSpecialty(s.id)?.label.toLowerCase()} <ChevronRight className="size-3.5" aria-hidden />
                  </Link>
                </li>
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function TopicLink({ slug, label, active, strong, onNavigate }: { slug: string; label?: string; active: boolean; strong?: boolean; onNavigate: () => void }) {
  const t = getTopic(slug);
  if (!t) return null;
  return (
    <Link
      to={`/topics/${slug}`}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cx(
        'flex min-h-10 items-center gap-2.5 rounded-lg px-2 py-1.5 text-[14px] leading-snug transition',
        strong ? 'font-semibold text-navy-700' : 'font-medium text-navy-600',
        active ? 'bg-teal-50 font-bold text-teal-700 dark:text-white' : 'hover:bg-canvas',
      )}
    >
      <TopicRing slug={slug} size={18} />
      <span className="min-w-0 flex-1">{label ?? t.title}</span>
    </Link>
  );
}
