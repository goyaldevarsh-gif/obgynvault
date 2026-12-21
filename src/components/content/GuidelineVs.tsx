import { ArrowLeftRight, ChevronRight, Scale } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getGuideline, getSource, getTopic } from '@/data';
import { compareGuidelines, guidelineCounts, PART_LABEL, type DigestItem } from '@/lib/guidelineDigest';
import { cx } from '@/lib/format';
import { Chip, Picker } from '@/components/ui';
import { SourceBadge } from './SourceBadge';
import { UnverifiedUpdate } from './CitedText';
import { SourceRef } from './SourceRef';
import { figureVerdict, markFigures } from '@/lib/sourceLink';

const short = (gid: string) => {
  const g = getGuideline(gid);
  if (!g) return gid;
  const ref = g.reference && !/ed\.?\)?$/.test(g.reference) ? g.reference : g.year;
  return `${getSource(g.sourceId).shortName.split(' ')[0]}${ref ? ` ${ref}` : ''}`;
};

/** The topic's guidelines with at least one statement, most-cited first. */
export function vsOptions(slug: string) {
  const t = getTopic(slug);
  if (!t) return [];
  const counts = guidelineCounts(t);
  return t.guidelineIds
    .filter((id) => counts.get(id) && getGuideline(id))
    .sort((x, y) => counts.get(y)! - counts.get(x)! || getSource(getGuideline(x)!.sourceId).priority - getSource(getGuideline(y)!.sourceId).priority);
}

/** Sensible first pair: the two most-cited guidelines from different bodies. */
export function defaultPair(slug: string): [string, string] | null {
  const ids = vsOptions(slug);
  if (ids.length < 2) return null;
  const a = ids[0];
  const b = ids.find((id) => getGuideline(id)!.sourceId !== getGuideline(a)!.sourceId) ?? ids[1];
  return [a, b];
}

function Line({ it, gid, slug }: { it: DigestItem; gid?: string; slug: string }) {
  const color = gid ? getSource(getGuideline(gid)!.sourceId).color : undefined;
  return (
    <li className={cx('rounded-xl px-3 py-2.5 ring-1', gid ? 'bg-surface ring-navy-100/80' : 'bg-teal-50/70 ring-teal/25')} style={color ? { boxShadow: `inset 3px 0 0 ${color}` } : undefined}>
      {it.update && <UnverifiedUpdate update={it.update} slug={slug} />}
      <p className="prose-read-sm text-navy-700">{it.text}</p>
      {(it.locators.length > 0 || gid) && gid ? <SourceRef guidelineId={gid} locators={it.locators} className="mt-1" /> : it.locators.length > 0 && <p className="mt-1 text-[11px] font-semibold text-navy-400">{it.locators.join('; ')}</p>}
    </li>
  );
}

const rank = (v: 'same' | 'differ' | null) => (v === 'differ' ? 0 : v === 'same' ? 2 : 1);

/** Statement text with its figures (doses, thresholds, timings) marked: amber if the other guideline does not state the same figure. */
function Figures({ text, other }: { text: string; other?: string }) {
  if (!other) return <>{text}</>;
  return (
    <>
      {markFigures(text, other).map((r, i) =>
        r.fig ? (
          <mark key={i} className={cx('rounded px-0.5 font-bold', r.fig === 'diff' ? 'bg-amber-100 text-amber-800' : 'bg-teal-50 text-teal-800 dark:text-teal-200')}>
            {r.t}
          </mark>
        ) : (
          <span key={i}>{r.t}</span>
        ),
      )}
    </>
  );
}

/** Two guidelines on one topic, side by side. Lines are matched only by what they cite. */
export function GuidelineVs({ slug, a, b, onChange }: { slug: string; a: string; b: string; onChange: (a: string, b: string) => void }) {
  const [diffOnly, setDiffOnly] = useState(true);
  const data = useMemo(() => compareGuidelines(slug, a, b), [slug, a, b]);
  const options = vsOptions(slug).map((id) => {
    const g = getGuideline(id)!;
    return { value: id, label: `${short(id)}: ${g.title}`, group: [g.documentType, g.year].filter(Boolean).join(' · ') };
  });
  const ga = getGuideline(a)!;
  const gb = getGuideline(b)!;
  const pick = (side: 'a' | 'b', v: string) => {
    if (side === 'a') onChange(v, v === b ? a : b);
    else onChange(v === a ? b : a, v);
  };
  const questions = data.questions
    .map((q) => ({ ...q, verdict: q.a && q.b ? figureVerdict(q.a.text, q.b.text) : null }))
    .sort((x, y) => rank(x.verdict) - rank(y.verdict));
  const nDiffer = questions.filter((q) => q.verdict === 'differ').length;
  const nSame = questions.filter((q) => q.verdict === 'same').length;
  const blocks = data.blocks.filter((x) => !diffOnly || x.onlyA.length || x.onlyB.length);

  return (
    <div className="space-y-4">
      <div className="grid gap-2">
        <Picker label="First guideline" value={a} options={options} onChange={(v) => pick('a', v)} />
        <button
          type="button"
          onClick={() => onChange(b, a)}
          className="mx-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-bold text-teal-700 ring-1 ring-teal/30 hover:bg-teal-50 dark:text-teal-200"
        >
          <ArrowLeftRight className="size-3.5" aria-hidden /> Swap
        </button>
        <Picker label="Second guideline" value={b} options={options} onChange={(v) => pick('b', v)} />
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { n: data.counts.both, label: 'cited by both', tone: 'bg-teal-50 text-teal-800 dark:text-teal-200' },
          { n: data.counts.onlyA, label: `only ${short(a)}`, color: getSource(ga.sourceId).color },
          { n: data.counts.onlyB, label: `only ${short(b)}`, color: getSource(gb.sourceId).color },
        ].map((c) => (
          <div key={c.label} className={cx('rounded-2xl px-2 py-2.5 ring-1 ring-navy-100/70', c.tone ?? 'bg-surface text-navy')} style={c.color ? { boxShadow: `inset 0 3px 0 ${c.color}` } : undefined}>
            <div className="text-xl font-extrabold tabular-nums">{c.n}</div>
            <div className="text-[11.5px] font-semibold leading-tight text-navy-500">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Chip active={diffOnly} onClick={() => setDiffOnly(true)}>Only differences</Chip>
        <Chip active={!diffOnly} onClick={() => setDiffOnly(false)}>Everything</Chip>
      </div>

      {questions.length > 0 && (
        <section className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-amber/30">
          <h3 className="flex items-center gap-2 border-b border-navy-100 bg-amber-50 px-4 py-2.5 text-[15px] font-extrabold text-navy">
            <Scale className="size-5 text-amber-700" aria-hidden /> Key questions side by side
          </h3>
          {(nDiffer > 0 || nSame > 0) && (
            <p className="border-b border-navy-100 px-4 py-2 text-[12.5px] leading-snug text-navy-500">
              {nDiffer > 0 && <b className="text-amber-700">{nDiffer} with different figures</b>}
              {nDiffer > 0 && nSame > 0 && ' · '}
              {nSame > 0 && <b className="text-teal-800 dark:text-teal-200">{nSame} with the same figures</b>}
              . <mark className="rounded bg-amber-100 px-0.5 font-bold text-amber-800">Amber</mark> = a figure the other guideline does not state.
            </p>
          )}
          <ul className="divide-y divide-navy-100">
            {questions.map((q) => (
              <li key={q.domain} className="space-y-2 px-4 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="text-[14.5px] font-bold text-navy">{q.domain}</h4>
                  {q.verdict === 'differ' && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">Figures differ</span>}
                  {q.verdict === 'same' && <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800 dark:text-teal-200">Same figures</span>}
                  {(!q.a || !q.b) && (
                    <span className="rounded-full bg-canvas px-2 py-0.5 text-[11px] font-bold text-navy-500 ring-1 ring-navy-100">
                      Only {short(q.a ? a : b)} addresses this
                    </span>
                  )}
                </div>
                {([['a', q.a, ga, q.b], ['b', q.b, gb, q.a]] as const).map(([side, it, g, other]) =>
                  it || q.a || q.b ? (
                    <div key={side} className="space-y-1 md:grid md:grid-cols-[110px_1fr] md:gap-2.5 md:space-y-0">
                      <span className="block md:pt-0.5"><SourceBadge id={g.sourceId} /></span>
                      <p className={cx('prose-read-sm', it ? 'text-navy-700' : 'text-navy-400')}>
                        {it ? <Figures text={it.text} other={other?.text} /> : 'Not addressed in the parts read.'}
                        {it && it.locators.length > 0 && <SourceRef guidelineId={g.id} locators={it.locators} className="ml-1.5 align-middle" />}
                      </p>
                    </div>
                  ) : null,
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {blocks.map((x) => (
        <section key={x.anchor + x.where} className="rounded-2xl bg-canvas p-3 ring-1 ring-navy-100/70">
          <div className="mb-2 flex items-start gap-2 px-1">
            <div className="min-w-0 flex-1">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-200">{PART_LABEL[x.part]}</p>
              {x.part !== 'key' && <h3 className="text-[15px] font-extrabold leading-snug text-navy">{x.where}</h3>}
            </div>
            <Link to={`/topics/${slug}#${x.anchor}`} className="inline-flex shrink-0 items-center gap-0.5 pt-1 text-[12px] font-bold text-teal-700 hover:underline dark:text-teal-200">
              In topic <ChevronRight className="size-3.5" aria-hidden />
            </Link>
          </div>
          {!diffOnly && x.both.length > 0 && (
            <div className="mb-2">
              <p className="mb-1 px-1 text-[11.5px] font-bold text-teal-800 dark:text-teal-200">Both cite</p>
              <ul className="space-y-1.5">{x.both.map((it, i) => <Line key={i} it={it} slug={slug} />)}</ul>
            </div>
          )}
          <div className="grid gap-2 md:grid-cols-2">
            {([[a, x.onlyA], [b, x.onlyB]] as const).map(([gid, list]) => (
              <div key={gid} className={cx(!list.length && 'hidden md:block')}>
                <p className="mb-1 flex items-center gap-1.5 px-1 text-[11.5px] font-bold text-navy-500">
                  Only <SourceBadge id={getGuideline(gid)!.sourceId} />
                </p>
                {list.length ? (
                  <ul className="space-y-1.5">{list.map((it, i) => <Line key={i} it={it} gid={gid} slug={slug} />)}</ul>
                ) : (
                  <p className="px-1 text-[12.5px] text-navy-400">Nothing extra here.</p>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
      {!blocks.length && !questions.length && <p className="py-6 text-center text-sm text-navy-500">No differences found between these two in this topic.</p>}

      <p className="text-xs leading-relaxed text-navy-400">
        Lines are matched by what they cite, not by meaning. Figure marking compares numbers and units only, so read both wordings before judging whether they really agree. &quot;Only&quot; means this topic quotes that guideline there and not the other one; the other guideline may still cover it in parts not read. Nothing is merged or averaged.
      </p>
    </div>
  );
}
