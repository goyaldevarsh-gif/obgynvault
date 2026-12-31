import { Link } from 'react-router-dom';
import { getGuideline, getSource } from '@/data';
import { ArrowDown, ExternalLink, RefreshCcw } from 'lucide-react';
import { sourceHref } from '@/lib/sourceLink';
import { cx, formatDate } from '@/lib/format';
import { SOURCE_TINT, tintStyle } from '@/lib/sourceColor';
import type { Citation, CitedPoint, FlowChart, SectionLead } from '@/types/content';
import { useReviews } from '@/store/ReviewContext';

function citeParts(c: Citation) {
  const g = getGuideline(c.guidelineId);
  if (!g) return { color: '#64748B', source: c.guidelineId, rest: '' };
  const src = getSource(g.sourceId);
  const ref = g.reference ?? (g.year ? String(g.year) : '');
  return { color: src.color, source: src.shortName.split(' ')[0], rest: `${ref ? ` ${ref}` : ''}${c.locator ? ` · ${c.locator}` : ''}` };
}

/** Source line under a statement: each guideline body in its own pale colour, so the origin is obvious at a glance. */
export function CitationChips({ refs, inline = false }: { refs?: Citation[]; inline?: boolean }) {
  if (!refs?.length) return null;
  return (
    <span className={inline ? 'ml-1 inline-flex flex-wrap gap-1 align-middle' : 'mt-1.5 flex flex-wrap gap-1.5'}>
      {refs.map((c) => {
        const p = citeParts(c);
        const ext = sourceHref(c.guidelineId, c.locator);
        return (
          <span key={`${c.guidelineId}-${c.locator ?? ''}`} style={tintStyle(p.color)} className={`inline-flex items-center overflow-hidden rounded-md text-[11px] font-medium leading-4 ${SOURCE_TINT}`}>
            <Link to={`/guidelines/${c.guidelineId}`} className="inline-flex items-center gap-1 px-1.5 py-0.5 transition hover:brightness-95">
              <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: p.color }} aria-hidden />
              <span><b className="font-extrabold">{p.source}</b>{p.rest}</span>
            </Link>
            {ext && (
              <a
                href={ext.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${p.source} source${c.locator ? ` (${c.locator})` : ''}`}
                title={ext.exactPage ? 'Open the cited page' : `Open the guideline${c.locator ? `; look for ${c.locator}` : ''}`}
                className="grid place-items-center self-stretch border-l border-black/10 px-1 transition hover:brightness-95 dark:border-white/15"
              >
                <ExternalLink className="size-3" aria-hidden />
              </a>
            )}
          </span>
        );
      })}
    </span>
  );
}

/** Large figure or word on top, short label under it. An odd last tile takes the full width. */
function Tiles({ items }: { items: Array<{ value: string; label: string }> }) {
  return (
    <ul className="grid grid-cols-2 gap-2">
      {items.map((t) => (
        <li key={t.value + t.label} className="rounded-xl bg-surface px-3 py-2.5 ring-1 ring-navy-100 last:odd:col-span-2">
          <span className="block break-words font-display text-[18px] font-extrabold leading-tight text-teal-700 dark:text-teal-200">{t.value}</span>
          <span className="prose-read-sm mt-0.5 block leading-snug text-navy-700">{t.label}</span>
        </li>
      ))}
    </ul>
  );
}

const VISUAL_BOX = 'rounded-2xl bg-canvas p-3 ring-1 ring-navy-100/80';
const VISUAL_CAPTION = 'mb-2 px-1 text-[11px] font-bold uppercase tracking-wide text-teal-700';

/** Key figures that open a section with no image, flowchart or table of its own. */
export function SectionLeadCard({ lead }: { lead: SectionLead }) {
  return (
    <div className="mb-4">
      <figure className={VISUAL_BOX}>
        <figcaption className={VISUAL_CAPTION}>{lead.title}</figcaption>
        <Tiles items={lead.tiles} />
      </figure>
      <CitationChips refs={lead.refs} />
    </div>
  );
}

/** Rows from safe to dangerous: green, amber, light red, red. The words carry the meaning, colour only adds to it. */
const SCALE = ['bg-teal-solid text-white', 'bg-amber text-ink', 'bg-alert-50 text-alert ring-1 ring-inset ring-alert/50', 'bg-alert-solid text-white'];

/** A two-column table drawn as bars, a severity scale or tiles. */
function TableVisual({ table }: { table: NonNullable<CitedPoint['table']> }) {
  const caption = table.caption ?? table.columns.join(' · ');
  return (
    <figure className={VISUAL_BOX}>
      <figcaption className={VISUAL_CAPTION}>{caption}</figcaption>
      {table.look === 'tiles' && <Tiles items={table.rows.map(([value, label]) => ({ value, label }))} />}
      {table.look === 'bars' && (
        <ul className="space-y-2.5 px-1 pb-1">
          {table.rows.map(([label, value]) => (
            <li key={label}>
              <span className="flex items-baseline justify-between gap-3">
                <span className="prose-read-sm font-semibold text-navy">{label}</span>
                <span className="shrink-0 text-[15px] font-extrabold tabular-nums text-navy">{value}</span>
              </span>
              <span className="mt-1 block h-2.5 overflow-hidden rounded-full bg-navy-100" aria-hidden>
                <span className="block h-full rounded-full bg-teal" style={{ width: `${parseFloat(value.replace(/[^\d.]/g, ''))}%` }} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {table.look === 'scale' && (
        <ol className="space-y-1.5">
          {table.rows.map(([level, meaning], i) => (
            <li key={level} className="flex items-stretch overflow-hidden rounded-xl bg-surface ring-1 ring-navy-100">
              <span className={cx('grid w-24 shrink-0 place-items-center px-2 py-3 font-display text-[17px] font-extrabold tabular-nums', SCALE[Math.min(i, SCALE.length - 1)])}>{level}</span>
              <span className="prose-read-sm self-center px-3 py-2 font-semibold text-navy">{meaning}</span>
            </li>
          ))}
        </ol>
      )}
    </figure>
  );
}

function PointTable({ table }: { table: NonNullable<CitedPoint['table']> }) {
  if (table.look) return <TableVisual table={table} />;
  const rest = table.columns.slice(1);
  return (
    <>
      {/* Phone: each row becomes a small card, so nothing needs sideways scrolling. */}
      <div className={cx('space-y-2 md:hidden', table.compact && 'hidden')}>
        {table.caption && <p className="text-xs font-bold uppercase tracking-wide text-navy-400">{table.caption}</p>}
        {table.rows.map((r, i) => (
          <div key={i} className="rounded-xl bg-canvas px-3.5 py-3 ring-1 ring-navy-100/80">
            <p className="prose-read-sm font-semibold text-navy">{r[0]}</p>
            {rest.length > 0 && (
              <dl className="mt-1.5 space-y-1">
                {rest.map((col, j) => (
                  <div key={col} className="prose-read-sm">
                    {rest.length > 1 && <dt className="text-[11px] font-bold uppercase tracking-wide text-teal-700">{col}</dt>}
                    <dd className="text-navy-700">{r[j + 1]}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        ))}
      </div>
      {/* Tablet and desktop: a clean table. */}
      <div className={cx('overflow-x-auto rounded-xl ring-1 ring-navy-100', !table.compact && 'hidden md:block')}>
        <table className="prose-read-sm w-full border-collapse text-left">
          {table.caption && <caption className="bg-canvas px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wide text-navy-500">{table.caption}</caption>}
          <thead className="bg-teal-50">
            <tr>
              {table.columns.map((c) => (
                <th key={c} scope="col" className={cx('text-[12px] font-bold text-teal-700', table.compact ? 'px-2.5 py-2 align-bottom md:px-3.5' : 'px-3.5 py-2.5 uppercase tracking-wide')}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r, i) => (
              <tr key={i} className="border-t border-navy-100 bg-surface">
                {r.map((cell, j) => (
                  <td key={j} className={`align-top leading-relaxed ${table.compact ? 'px-2.5 py-2 md:px-3.5' : 'px-3.5 py-2.5'} ${j === 0 ? 'font-semibold text-navy' : 'text-navy-700'}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const TONE: Record<string, string> = {
  start: 'bg-ink text-white ring-ink dark:bg-teal-100 dark:ring-teal/30',
  action: 'bg-surface text-navy ring-navy-100',
  decision: 'bg-amber-50 text-navy ring-amber/40',
  urgent: 'bg-alert-50 text-navy ring-alert/40',
};

/** Vertical stepwise algorithm: one card per step, arrows between, optional yes/no style branches. */
export function FlowDiagram({ flow }: { flow: FlowChart }) {
  return (
    <figure className="rounded-2xl bg-canvas p-3 ring-1 ring-navy-100/80">
      {flow.caption && <figcaption className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wide text-teal-700">{flow.caption}</figcaption>}
      <ol className="flex flex-col items-stretch">
        {flow.steps.map((st, i) => {
          const tone = st.tone ?? (i === 0 ? 'start' : 'action');
          return (
            <li key={i} className="flex flex-col items-stretch">
              {i > 0 && <ArrowDown className="mx-auto my-1 size-4 text-navy-300" aria-hidden />}
              <div className={`rounded-xl px-3.5 py-2.5 ring-1 ${TONE[tone]}`}>
                <p className="prose-read-sm font-bold">{st.title}</p>
                {st.text && <p className={`prose-read-sm mt-0.5 ${tone === 'start' ? 'text-white' : 'text-navy-700'}`}>{st.text}</p>}
                {st.branches && (
                  <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                    {st.branches.map((b) => (
                      <li key={b.when} className="rounded-lg bg-surface/80 px-2.5 py-1.5 ring-1 ring-navy-100">
                        <span className="block text-[11px] font-bold uppercase tracking-wide text-teal-700">{b.when}</span>
                        <span className="prose-read-sm text-navy-700">{b.then}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

/**
 * Amber marker on a statement the Guideline Watch changed and no clinician has checked yet.
 * Disappears once an editor verifies the topic (`slug`) on or after the update date; Undo brings it back.
 */
export function UnverifiedUpdate({ update, slug }: { update: NonNullable<CitedPoint['update']>; slug?: string }) {
  const { isCleared } = useReviews();
  if (slug && isCleared(slug, update.date)) return null;
  return (
    <Link
      to={`/guidelines/${update.guidelineId}`}
      className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold leading-4 text-amber-700 ring-1 ring-amber/40"
    >
      <RefreshCcw className="size-3" aria-hidden />
      Updated {formatDate(update.date)} · not yet verified · check source
    </Link>
  );
}

/** `figureFirst` puts the image above the text; `visualFirst` also does that for a table or flowchart, unless the text introduces it. */
export function CitedParagraph({ point, anchorId, slug, figureFirst, visualFirst }: { point: CitedPoint; anchorId?: string; slug?: string; figureFirst?: boolean; visualFirst?: boolean }) {
  const textLast = visualFirst && !point.text.endsWith(':') && !!(point.table || point.flow);
  const text = point.text && (
    <div className="relative pl-4 before:absolute before:left-0 before:top-[0.72em] before:size-1.5 before:rounded-full before:bg-teal/70">
      <p className="prose-read">{point.text}</p>
      {!point.table && !point.flow && <CitationChips refs={point.refs} />}
    </div>
  );
  return (
    <div id={anchorId} className="scroll-mt-28 space-y-2">
      {point.update && <UnverifiedUpdate update={point.update} slug={slug} />}
      {point.heading && (
        <h4 className="flex items-center gap-2 pt-2 font-display text-[15px] font-bold text-navy">
          <span className="h-4 w-1 rounded-full bg-teal" aria-hidden />
          {point.heading}
        </h4>
      )}
      {figureFirst && point.figure && <FigureCard figure={point.figure} />}
      {!textLast && text}
      {point.table && (
        <>
          <PointTable table={point.table} />
          <CitationChips refs={point.refs} />
        </>
      )}
      {point.flow && (
        <>
          <FlowDiagram flow={point.flow} />
          {!point.table && <CitationChips refs={point.refs} />}
        </>
      )}
      {textLast && text}
      {!figureFirst && point.figure && <FigureCard figure={point.figure} />}
      {!point.text && !point.table && !point.flow && <CitationChips refs={point.refs} />}
    </div>
  );
}

/** Figure with an optional dark-mode drawing: the reader sees the version that matches the theme, tap opens it full size. */
function FigureCard({ figure }: { figure: NonNullable<CitedPoint['figure']> }) {
  const base = `${import.meta.env.BASE_URL}figures/`;
  const credits = figure.credit ? [figure.credit].flat() : [];
  const versions = figure.dark
    ? [
        { file: figure.src, cls: 'dark:hidden' },
        { file: figure.dark, cls: 'hidden dark:block' },
      ]
    : [{ file: figure.src, cls: '' }];
  return (
    <figure className={`overflow-hidden rounded-2xl ring-1 ring-navy-100 ${figure.dark ? 'bg-white dark:bg-surface' : 'bg-white'}`}>
      {versions.map((v) => (
        <a key={v.file} href={base + v.file} target="_blank" rel="noreferrer" aria-label="Open figure full size" className={`block ${v.cls}`}>
          <img src={base + v.file} alt={figure.alt} loading="lazy" className="w-full" />
        </a>
      ))}
      <figcaption className={`px-3 py-2 text-[12.5px] ${figure.dark ? 'border-t border-navy-100/70 text-[#334e68] dark:text-navy-600' : 'text-[#334e68]'}`}>
        {figure.caption ? `${figure.caption} ` : ''}
        <span className={figure.dark ? 'text-[#57708a] dark:text-navy-400' : 'text-[#57708a]'}>Tap to enlarge.</span>
        <span className={`mt-0.5 block text-[11.5px] leading-snug ${figure.dark ? 'text-[#57708a] dark:text-navy-400' : 'text-[#57708a]'}`}>
          {credits.length ? (
            <>
              {credits[0].url ? 'Courtesy: ' : 'Source: '}
              {credits.map((c, i) => (
                <span key={c.url ?? c.text}>
                  {i > 0 ? '; ' : ''}
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noreferrer" className="underline">
                      {c.text}
                    </a>
                  ) : (
                    c.text
                  )}
                  {c.licence ? ` (${c.licence})` : ''}
                </span>
              ))}
            </>
          ) : (
            'Made for ObGynVault from the sources cited here.'
          )}
        </span>
      </figcaption>
    </figure>
  );
}
