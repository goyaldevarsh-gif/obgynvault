import { useEffect, useState, type ReactNode } from 'react';
import { Activity, AlertTriangle, HeartPulse, LineChart, ListChecks, RotateCcw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { CHECKLISTS } from '@/data';
import { PageHeader } from '@/components/layout/PageHeader';
import { CitationChips } from '@/components/content';
import { InfoLabel, SampleNotice, useUndoable } from '@/components/ui';
import { Partograph } from '@/components/labour/Partograph';
import { cx } from '@/lib/format';
import {
  classifyCtg, CTG_FEATURES, MEWS_PARAMS, MEWS_PULSE_POSTNATAL_48H, mewsLevel, mewsParamScore, type CtgCategory, type Grade, type MewsLevel,
} from '@/lib/labour';

/** Labour room toolkit: CTG classifier, WHO LCG partograph, maternal early warning score and IOL/VBAC checklists. Draft, cited. */
type Tab = 'ctg' | 'parto' | 'mews' | 'checks';
const TABS: { key: Tab; label: string; icon: typeof Activity }[] = [
  { key: 'ctg', label: 'CTG', icon: Activity },
  { key: 'parto', label: 'Partograph', icon: LineChart },
  { key: 'mews', label: 'MEWS', icon: HeartPulse },
  { key: 'checks', label: 'Checklist', icon: ListChecks },
];
/** Old links (?tab=progress, ?tab=log) now open the partograph, which replaced both. */
const TAB_ALIAS: Record<string, Tab> = { progress: 'parto', log: 'parto' };

export default function LabourRoomPage() {
  const [params] = useSearchParams();
  const raw = params.get('tab') ?? '';
  const initial = (TAB_ALIAS[raw] ?? raw) as Tab;
  const [tab, setTab] = useState<Tab>(TABS.some((t) => t.key === initial) ? initial : 'ctg');
  return (
    <div>
      <PageHeader title="Labour room" />
      <div className="space-y-4 px-4 md:px-6">
        <SampleNotice compact status="draft" />
        <div className="grid grid-cols-4 gap-1 rounded-2xl bg-surface p-1 ring-1 ring-navy-100/60">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cx('flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-[12px] font-bold transition', tab === t.key ? 'bg-teal-solid text-white' : 'text-navy-600')}
            >
              <t.icon className="size-4" aria-hidden /> {t.label}
            </button>
          ))}
        </div>
        {tab === 'ctg' && <CtgTool />}
        {tab === 'parto' && <Partograph />}
        {tab === 'mews' && <MewsTool />}
        {tab === 'checks' && <ChecklistTool />}
        <p className="pb-2 text-xs leading-relaxed text-navy-400">
          Decision aids for trained staff. They support, and never replace, clinical judgement, the whole clinical picture and your unit protocol.
        </p>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60">
      <h2 className="text-[15px] font-extrabold text-navy">{title}</h2>
      {children}
    </section>
  );
}

const DOT: Record<Grade, string> = { white: 'bg-navy-100 ring-navy-200', amber: 'bg-amber ring-amber', red: 'bg-alert ring-alert' };

function Choice({ label, grade, active, onClick }: { label: string; grade?: Grade; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        'flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition',
        active ? 'bg-teal-50 text-navy ring-2 ring-teal' : 'bg-bg text-navy-600 ring-1 ring-navy-100',
      )}
    >
      {grade && <span className={cx('mt-1 size-2.5 shrink-0 rounded-full ring-1', DOT[grade])} aria-hidden />}
      <span>{label}</span>
    </button>
  );
}

// ---------------- CTG ----------------
const CTG_RESULT: Record<CtgCategory, { title: string; tone: string; action: string; locator: string }> = {
  normal: {
    title: 'Normal',
    tone: 'bg-teal-50 text-teal-700 ring-teal/30',
    action: 'Continue CTG (if indicated) and usual care. Review at least hourly.',
    locator: 'Rec 1.4.32, 1.5.4',
  },
  suspicious: {
    title: 'Suspicious',
    tone: 'bg-amber-50 text-amber-700 ring-amber/30',
    action:
      'Full risk assessment including maternal observations, and conservative measures as indicated. If there is also slow progress, sepsis or meconium: urgent review by an obstetrician or senior midwife; consider scalp stimulation or expediting birth.',
    locator: 'Rec 1.5.5–1.5.6',
  },
  pathological: {
    title: 'Pathological',
    tone: 'bg-alert-50 text-alert ring-alert/30',
    action:
      'Urgent review by an obstetrician and a senior midwife. Exclude acute events (cord prolapse, abruption, uterine rupture) and start conservative measures. If still pathological, consider expediting birth, with a very low threshold if risk factors are evolving.',
    locator: 'Rec 1.5.7–1.5.8',
  },
};

function CtgTool() {
  const [sel, setSel] = useState<Record<string, string>>({});
  const ctgUndo = useUndoable(sel, setSel);
  const r = classifyCtg(sel);
  const res = CTG_RESULT[r.category];
  // Hide the floating bar while the full result card is already on screen.
  const [resultInView, setResultInView] = useState(false);
  useEffect(() => {
    const el = document.getElementById('ctg-result');
    if (!el) return setResultInView(false);
    const io = new IntersectionObserver(([e]) => setResultInView(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [r.complete]);
  return (
    <>
      <span id="ctg-top" className="block scroll-mt-28" />
      <Panel title="CTG classification (NICE NG229)">
        <p className="text-xs text-navy-500">Pick one finding for each of the 4 features. Colour dot = NICE grade.</p>
        {CTG_FEATURES.map((f) => (
          <div key={f.key} className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wide text-navy-400">{f.label}</p>
            {f.options.map((o) => (
              <Choice key={o.key} label={o.label} grade={o.grade} active={sel[f.key] === o.key} onClick={() => setSel({ ...sel, [f.key]: o.key })} />
            ))}
          </div>
        ))}
        {r.acuteBradycardia && (
          <div className="flex gap-2.5 rounded-xl bg-alert-solid p-3 text-sm font-semibold text-white">
            <AlertTriangle className="size-5 shrink-0" aria-hidden />
            <span>
              Acute bradycardia / prolonged deceleration: urgent obstetric review, prepare for urgent birth with neonatal support, and expedite the birth if it persists for 9 minutes (sooner with significant risk
              factors). If the FHR recovers before 9 minutes, reassess.
            </span>
          </div>
        )}
        {r.complete ? (
          <div id="ctg-result" className={cx('scroll-mt-28 rounded-xl p-3 ring-1', res.tone)}>
            <p className="text-lg font-extrabold">{res.title}</p>
            <p className="text-xs font-semibold opacity-80">
              {r.red} red · {r.amber} amber
            </p>
            <p className="mt-1.5 text-sm font-medium text-navy-700">{res.action}</p>
            <CitationChips refs={[{ guidelineId: 'nice-ng229', locator: res.locator }]} />
          </div>
        ) : (
          <p className="rounded-xl bg-bg px-3 py-2.5 text-sm text-navy-500">Select all 4 features to see the category.</p>
        )}
        <button type="button" onClick={() => ctgUndo.change({}, 'CTG selections cleared')} className="text-sm font-semibold text-teal-700">
          Reset
        </button>
      </Panel>

      {/* Live result bar: the category is visible while picking, without scrolling to the bottom. */}
      {Object.keys(sel).length > 0 && !resultInView && (
        <button
          type="button"
          onClick={() => document.getElementById(r.complete ? 'ctg-result' : 'ctg-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          className={cx(
            'fixed inset-x-4 bottom-24 z-30 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left shadow-lg ring-1 md:bottom-6',
            r.complete ? res.tone : 'bg-ink text-white ring-ink',
          )}
        >
          <span className="min-w-0">
            <span className="block text-[11px] font-bold uppercase tracking-wider opacity-70">CTG (NICE NG229)</span>
            <span className="block text-[16px] font-extrabold">{r.complete ? res.title : `${Object.keys(sel).length} of 4 features selected`}</span>
          </span>
          <span className="shrink-0 text-xs font-bold">{r.complete ? `${r.red} red · ${r.amber} amber` : 'Keep going'}</span>
        </button>
      )}

      <Panel title="Conservative measures">
        <ul className="list-disc space-y-1 pl-5 text-sm text-navy-700">
          <li>Change maternal position; avoid lying supine.</li>
          <li>IV fluids only if the woman is hypotensive or has signs of sepsis.</li>
          <li>Reduce or stop oxytocin; consider a tocolytic for excessive contractions.</li>
          <li>Do not offer maternal facial oxygen or amnioinfusion.</li>
          <li>Absent variability is a very concerning feature: review the whole picture with a low threshold for expedited birth.</li>
        </ul>
        <CitationChips refs={[{ guidelineId: 'nice-ng229', locator: 'Rec 1.4.17, 1.5.11–1.5.13' }]} />
      </Panel>

      <Panel title="How FIGO and ACOG differ">
        <div className="-mx-1 overflow-x-auto" tabIndex={0} role="region" aria-label="Scrollable table">
          <table className="w-full min-w-[520px] text-left text-[13px]">
            <thead className="text-xs uppercase tracking-wide text-navy-400">
              <tr>
                <th className="p-1.5"> </th>
                <th className="p-1.5">NICE NG229</th>
                <th className="p-1.5">FIGO 2015</th>
                <th className="p-1.5">ACOG 2025</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100 text-navy-700">
              {[
                ['Categories', 'Normal / suspicious / pathological', 'Normal / suspicious / pathological', 'Category I / II / III'],
                ['Normal variability', '5–25 bpm', '5–25 bpm', 'Moderate 6–25 bpm'],
                ['Late decelerations', 'Red at any duration', 'Pathological if repetitive >30 min (20 min with reduced variability)', 'Category II; III if recurrent with absent variability'],
                ['Prolonged deceleration', '≥3 min = red; expedite by 9 min', '>3 min; >5 min = pathological', '≥2 to <10 min; Category II'],
                ['Tachysystole', '≥5 in 10 min (amber)', '>5 in 10 min over 2 periods or 30-min average', '>5 in 10 min averaged over 30 min'],
              ].map((row) => (
                <tr key={row[0]}>
                  <th className="p-1.5 font-bold text-navy">{row[0]}</th>
                  {row.slice(1).map((c, i) => (
                    <td key={i} className="p-1.5">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-navy-500">FIGO cut-offs were read from text with garbled symbols; confirm against the printed paper.</p>
        <CitationChips
          refs={[
            { guidelineId: 'nice-ng229', locator: 'Rec 1.4' },
            { guidelineId: 'figo-ctg-2015', locator: 'Table 1, 4.1' },
            { guidelineId: 'acog-cpg-10', locator: 'Table 1, Box 1' },
          ]}
        />
      </Panel>

      <Panel title="Intermittent auscultation (low risk)">
        <ul className="list-disc space-y-1 pl-5 text-sm text-navy-700">
          <li>Established first stage: listen for at least 1 minute immediately after a contraction, at least every 15 minutes. Maternal pulse hourly.</li>
          <li>Second stage: at least every 5 minutes, palpating the maternal pulse at the same time.</li>
          <li>Baseline rise of 20 bpm or more, or a deceleration heard: auscultate more often and review; advise CTG if concerns continue.</li>
        </ul>
        <CitationChips refs={[{ guidelineId: 'nice-ng229', locator: 'Rec 1.2.9–1.2.12' }]} />
      </Panel>
    </>
  );
}

// ---------------- shared ----------------
const inputCls = 'h-11 w-full rounded-xl bg-bg px-3 text-[15px] font-semibold text-navy ring-1 ring-navy-100 outline-none focus:ring-teal';

// ---------------- MEWS ----------------
const LEVEL: Record<MewsLevel, { title: string; tone: string; obs: string }> = {
  low: { title: 'Low', tone: 'bg-teal-50 text-teal-700', obs: 'Continue the current observation frequency (a score of 1 prompts contact with the midwife).' },
  'low-medium': { title: 'Low-medium', tone: 'bg-amber-50 text-amber-700', obs: 'Review by the midwife in charge and a doctor; reassess observations within 30 minutes.' },
  medium: { title: 'Medium', tone: 'bg-alert-50 text-alert', obs: 'Urgent senior medical review; reassess observations within 15 minutes.' },
  high: { title: 'High', tone: 'bg-alert-solid text-white', obs: 'Immediate senior review including consultant and anaesthetic team; continuous observations.' },
};

function MewsTool() {
  const [v, setV] = useState<Record<string, string>>({});
  const [post48, setPost48] = useState(false);
  const [concern, setConcern] = useState(false);
  const scores = MEWS_PARAMS.map((p) => {
    const raw = v[p.key];
    if (raw === undefined || raw === '' || Number.isNaN(Number(raw))) return null;
    const bands = p.key === 'hr' && post48 ? MEWS_PULSE_POSTNATAL_48H : p.bands;
    return mewsParamScore(bands, Number(raw));
  });
  const complete = scores.every((s) => s !== null);
  const total = scores.reduce<number>((a, s) => a + (s ?? 0), 0);
  const lvl = LEVEL[mewsLevel(total, concern)];
  return (
    <Panel title="Maternity early warning score (NHS England MEWS)">
      <p className="text-xs text-navy-500">Each vital sign scores 0, 1 or 2. A score is needed for every sign at each entry.</p>
      <div className="grid grid-cols-2 gap-3">
        {MEWS_PARAMS.map((p, i) => (
          <label key={p.key} className="block">
            <span className="mb-1 flex items-center justify-between text-xs font-bold uppercase tracking-wide text-navy-400">
              <span>
                {p.label} <span className="normal-case">({p.unit})</span>
              </span>
              {scores[i] !== null && <span className={cx('rounded px-1.5 text-[11px]', scores[i] === 0 ? 'bg-teal-50 text-teal-700' : scores[i] === 1 ? 'bg-amber-50 text-amber-700' : 'bg-alert-50 text-alert')}>+{scores[i]}</span>}
            </span>
            <input type="number" inputMode="decimal" step={p.key === 'temp' ? 0.1 : 1} value={v[p.key] ?? ''} onChange={(e) => setV({ ...v, [p.key]: e.target.value })} className={inputCls} />
          </label>
        ))}
      </div>
      <label className="flex items-center gap-2.5 text-sm font-medium text-navy-700">
        <input type="checkbox" checked={post48} onChange={(e) => setPost48(e.target.checked)} className="size-5 accent-teal" /> More than 48 hours after birth (postnatal pulse bands)
      </label>
      <label className="flex items-start gap-2.5 text-sm font-medium text-navy-700">
        <input type="checkbox" checked={concern} onChange={(e) => setConcern(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-teal" />
        Additional concern: staff or woman/family worried, new oxygen or other therapy, more pain or analgesia, significant bleeding, reduced urine output, or altered consciousness
      </label>
      {complete ? (
        <div className={cx('rounded-xl p-3', lvl.tone)}>
          <p className="flex items-baseline justify-between">
            <span className="text-lg font-extrabold">{lvl.title} concern</span>
            <span className="text-2xl font-extrabold">{total}</span>
          </p>
          <p className="mt-1 text-sm font-medium">{lvl.obs}</p>
        </div>
      ) : (
        <p className="rounded-xl bg-bg px-3 py-2.5 text-sm text-navy-500">Enter all 6 vital signs to see the total.</p>
      )}
      <p className="flex gap-2 rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800">
        <AlertTriangle className="size-4 shrink-0" aria-hidden />
        Temperature bands differ between the BMJ Medicine paper (used here) and the printed chart, and the exact responder at each level should be checked against the chart your unit uses. The 2007 CEMACH MEOWS
        and any Indian early warning tool could not be verified, so they are not included.
      </p>
      <CitationChips refs={[{ guidelineId: 'nhs-mews-2024', locator: 'Table 2–3; chart escalation levels' }]} />
    </Panel>
  );
}

/** IOL and VBAC bedside checklists: tick as you go; ticks are not saved (start fresh each case). */
const CHECK_INFO: Record<string, { tab: string; when: string }> = {
  iol: { tab: 'Induction', when: 'Use before you start an induction and while it runs: safety checks before the first dose, then what to watch and when to stop.' },
  vbac: { tab: 'VBAC', when: 'Use when a woman with a previous caesarean is planned for, or is in, labour: is she eligible, and what must be in place during labour.' },
};
function ChecklistTool() {
  const [which, setWhich] = useState(CHECKLISTS[0].id);
  const [done, setDone] = useState<Set<string>>(new Set());
  const { change, bar } = useUndoable(done, setDone);
  const list = CHECKLISTS.find((c) => c.id === which)!;
  const total = list.groups.reduce((n, g) => n + g.items.length, 0);
  const ticked = list.groups.reduce((n, g, gi) => n + g.items.filter((_, i) => done.has(`${which}-${gi}-${i}`)).length, 0);
  const toggle = (k: string) => setDone((prev) => { const next = new Set(prev); if (next.has(k)) next.delete(k); else next.add(k); return next; });
  const reset = () => change(new Set([...done].filter((k) => !k.startsWith(`${which}-`))), 'Ticks cleared');
  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60">
        <InfoLabel
          label="What this is"
          info="A bedside tick-list, so nothing is missed before and during an induction or a VBAC labour. Each line is condensed from the cited guideline text in the full topic. Ticks are not saved: they reset when you leave this page, so each woman starts fresh."
        />
        <div className="mt-2 flex gap-2">
          {CHECKLISTS.map((c) => (
            <button key={c.id} type="button" onClick={() => setWhich(c.id)} className={cx('flex-1 rounded-xl px-3 py-2 text-[13px] font-bold ring-1', which === c.id ? 'bg-ink text-white ring-ink dark:bg-teal-600 dark:text-ink' : 'bg-surface text-navy-600 ring-navy-100')}>
              {CHECK_INFO[c.id]?.tab ?? c.title}
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[13px] leading-snug text-navy-600">{CHECK_INFO[list.id]?.when}</p>
        <div className="mt-2.5 flex items-center gap-3">
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-navy-100">
            <span className="block h-full rounded-full bg-teal transition-all" style={{ width: `${(ticked / total) * 100}%` }} />
          </span>
          <span className="text-xs font-bold text-navy">{ticked}/{total} done</span>
          <button type="button" onClick={reset} disabled={ticked === 0} className="flex items-center gap-1 text-xs font-bold text-teal-700 disabled:opacity-40 dark:text-teal-200"><RotateCcw className="size-3.5" aria-hidden /> Clear ticks</button>
        </div>
      </div>
      {list.groups.map((g, gi) => (
        <Panel key={g.title} title={g.title}>
          <ul className="space-y-2">
            {g.items.map((it, i) => {
              const k = `${which}-${gi}-${i}`;
              return (
                <li key={k}>
                  <label className={cx('flex cursor-pointer gap-3 rounded-xl p-2.5 ring-1 transition', done.has(k) ? 'bg-teal-50 ring-teal/30' : 'ring-navy-100')}>
                    <input type="checkbox" checked={done.has(k)} onChange={() => toggle(k)} className="mt-1 size-4 shrink-0 accent-teal" />
                    <span className="min-w-0">
                      <span className={cx('prose-read-sm block', done.has(k) ? 'text-navy-500' : 'text-navy')}>{it.text}</span>
                      <CitationChips refs={it.refs} />
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </Panel>
      ))}
      <Link to={`/topics/${list.topicSlug}`} className="block text-center text-sm font-bold text-teal-700 dark:text-teal-200">Open full topic</Link>
      {bar}
    </div>
  );
}
