import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, CircleCheck, TriangleAlert } from 'lucide-react';
import { CitationChips } from '@/components/content';
import { DateField } from '@/components/calc/DateField';
import { InfoLabel } from '@/components/ui/InfoTip';
import { cx } from '@/lib/format';
import { Result, inputCls } from '@/pages/CalculatorsPage';
import { ClearUndo, useClearable } from '@/pages/MoreCalcs';
import {
  ACOG_CO700,
  addDays,
  compareLmpScan,
  cycleAdjust,
  datedMilestones,
  eddFromLmp,
  eddFromScan,
  eddFromTransfer,
  fmtIso,
  gaLong,
  gaOn,
  gaShort,
  lmpFromEdd,
  todayIso,
  trimester,
} from '@/lib/dates';

/**
 * Pregnancy dating (rebuilt 2026-12-04, ideas from bedside dating apps): type dates on the number pad,
 * work from LMP, a known EDD, a scan or an IVF transfer, see the arithmetic, and get the key dates of
 * the pregnancy (each from a cited topic). LMP-vs-scan redating uses ACOG CO 700 Table 1.
 */

const Seg = <T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) => (
  <div className={cx('grid gap-1.5', options.length === 2 ? 'grid-cols-2' : 'grid-cols-3')}>
    {options.map(([v, l]) => (
      <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={cx('rounded-xl py-2 text-sm font-semibold', value === v ? 'bg-teal-solid text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>
        {l}
      </button>
    ))}
  </div>
);

const Working = ({ children }: { children: React.ReactNode }) => (
  <p className="rounded-xl bg-bg px-3 py-2 text-xs leading-relaxed text-navy-500 ring-1 ring-navy-100">
    <span className="font-bold text-navy-600">How it was worked out: </span>
    {children}
  </p>
);

/** EDD, POG on the chosen day and trimester, shared by every dating calculator. */
function DatingResult({ edd, on, extra = [] }: { edd: string; on: string; extra?: [string, React.ReactNode][] }) {
  const ga = gaOn(edd, on);
  const isToday = on === todayIso();
  const inRange = ga !== null && ga >= 0 && ga < 315;
  return (
    <Result
      rows={[
        ['Expected date of delivery', fmtIso(edd, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })],
        [
          isToday ? 'POG today' : `POG on ${fmtIso(on)}`,
          inRange ? (
            <span>
              {gaLong(ga!)}
              <span className="block text-xs font-semibold text-navy-500">{trimester(ga!)}</span>
            </span>
          ) : ga !== null && ga < 0 ? (
            'Before LMP'
          ) : (
            'Past 45 weeks'
          ),
        ],
        ...extra,
      ]}
    />
  );
}

const KEY_DATES_PREF = 'obgynvault.keyDatesOpen';

/** Key dates of this pregnancy. Collapsed it still shows what is due now / next. */
export function KeyDates({ edd, on }: { edd: string; on: string }) {
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(KEY_DATES_PREF) === '1';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(KEY_DATES_PREF, open ? '1' : '0');
    } catch {
      /* private mode */
    }
  }, [open]);
  const rows = datedMilestones(edd, on);
  const focus = rows.filter((r) => r.status === 'now' || r.status === 'next');
  const range = (r: (typeof rows)[number]) => (r.end ? `${fmtIso(r.start, { day: 'numeric', month: 'short' })} – ${fmtIso(r.end, { day: 'numeric', month: 'short', year: 'numeric' })}` : fmtIso(r.start, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }));
  const gaRange = (r: (typeof rows)[number]) => (r.to !== undefined ? `${gaShort(r.from)} – ${gaShort(r.to)} wk` : `${gaShort(r.from)} wk`);
  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-navy-100">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 bg-bg px-3 py-2.5 text-left">
        <span className="min-w-0">
          <span className="block text-sm font-extrabold text-navy">Key dates in this pregnancy</span>
          {!open && focus.length > 0 && (
            <span className="mt-0.5 block text-xs font-semibold text-navy-500">
              {focus.map((r) => `${r.status === 'now' ? 'Now' : 'Next'}: ${r.label}, ${range(r)}`).join(' · ')}
            </span>
          )}
        </span>
        <ChevronDown className={cx('size-5 shrink-0 text-teal-700 transition-transform dark:text-teal-200', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <ol className="divide-y divide-navy-100/70">
          {rows.map((r) => (
            <li key={r.label} className={cx('px-3 py-2.5', r.status === 'past' && 'opacity-55', r.status === 'now' && 'bg-teal-50', r.status === 'next' && 'bg-amber-50/60')}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[13.5px] font-bold leading-snug text-navy">
                  {r.label}
                  {(r.status === 'now' || r.status === 'next') && (
                    <span className={cx('ml-1.5 rounded-md px-1.5 py-0.5 align-middle text-[10px] font-extrabold uppercase', r.status === 'now' ? 'bg-teal-solid text-white' : 'bg-amber-100 text-amber-800')}>
                      {r.status}
                    </span>
                  )}
                </span>
                <span className="shrink-0 text-xs font-bold text-navy-500 tabular-nums">{gaRange(r)}</span>
              </div>
              <p className="text-[13px] font-semibold text-teal-800 dark:text-teal-200">{range(r)}</p>
              {r.note && (
                <p className="text-xs leading-relaxed text-navy-500">
                  {r.note}
                  {r.refs && <CitationChips refs={r.refs} />}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}


function Card({ id, title, n, action, children, highlight }: { id: string; title: string; n: number; action?: ReactNode; children: ReactNode; highlight?: boolean }) {
  return (
    <section id={id} className={cx('scroll-mt-24 space-y-3 rounded-2xl bg-surface p-4 shadow-card ring-1 transition', highlight ? 'ring-teal/60' : 'ring-navy-100/60')}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[15px] font-extrabold leading-tight text-navy">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-teal-50 text-xs font-extrabold text-teal-700 dark:text-teal-200">{n}</span>
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function CycleSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <InfoLabel label="Cycle length" info="Naegele's rule assumes a 28-day cycle. For a longer or shorter regular cycle the EDD moves by the difference (e.g. 35-day cycle: +7 days). Irregular cycles: rely on the dating scan." />
        <span className="text-sm font-extrabold text-navy tabular-nums">{value} days</span>
      </div>
      <div className="mt-1 flex items-center gap-2">
        <button type="button" aria-label="One day shorter" onClick={() => onChange(Math.max(21, value - 1))} className="grid size-9 shrink-0 place-items-center rounded-lg bg-bg text-lg font-bold text-navy-600 ring-1 ring-navy-100">−</button>
        <input type="range" min={21} max={42} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label="Cycle length in days" className="h-9 w-full accent-[#20A69A]" />
        <button type="button" aria-label="One day longer" onClick={() => onChange(Math.min(42, value + 1))} className="grid size-9 shrink-0 place-items-center rounded-lg bg-bg text-lg font-bold text-navy-600 ring-1 ring-navy-100">+</button>
      </div>
    </div>
  );
}

type Source = 'lmp' | 'edd' | 'scan' | 'ivf';
const SOURCE_LABEL: Record<Source, string> = { lmp: 'LMP', edd: 'Known EDD', scan: 'Scan', ivf: 'IVF' };

/**
 * All dating on ONE screen (Devarsh, 2026-12-04, after showing a bedside dating app): stacked cards that
 * each answer one question, each with its own Clear (+Undo), results filling in as you type (no
 * Calculate button). One "POG on date" at the top drives every card; one Key dates list at the end.
 * Tiles 'dates', 'scan' and 'ivf' all open this page and scroll to their card.
 */
export function DatingPage({ focus }: { focus: 'dates' | 'scan' | 'ivf' }) {
  const [on, setOn] = useState(todayIso());
  const ref = on || todayIso();
  const L = useClearable({ lmp: '', cycle: 28 });
  const E = useClearable({ edd: '' });
  const S = useClearable({ date: '', w: '', d: '0', lmp: '' });
  const I = useClearable({ et: '', day: '5' as '3' | '5' });
  const [last, setLast] = useState<Source | null>(null);
  const touch = (src: Source) => setLast(src);

  const lmpEdd = L.value.lmp ? eddFromLmp(L.value.lmp, L.value.cycle) : null;
  const adj = cycleAdjust(L.value.cycle);
  const eddKnown = E.value.edd || null;
  const scanGa = Number(S.value.w) * 7 + Number(S.value.d || 0);
  const scanEdd = S.value.date && S.value.w !== '' && scanGa > 0 && scanGa < 300 ? eddFromScan(S.value.date, scanGa) : null;
  const scanLmpEdd = S.value.lmp ? eddFromLmp(S.value.lmp) : null;
  const cmp = scanEdd && scanLmpEdd ? compareLmpScan(scanLmpEdd, scanEdd, scanGa) : null;
  const ivfDay = Number(I.value.day) as 3 | 5;
  const ivfEdd = I.value.et ? eddFromTransfer(I.value.et, ivfDay) : null;

  const edds: Partial<Record<Source, string>> = { lmp: lmpEdd ?? undefined, edd: eddKnown ?? undefined, scan: scanEdd ?? undefined, ivf: ivfEdd ?? undefined };
  const available = (Object.keys(edds) as Source[]).filter((k) => edds[k]);
  const [pick, setPick] = useState<Source | null>(null);
  const keySrc = pick && edds[pick] ? pick : last && edds[last] ? last : available[0];

  const focusId = focus === 'dates' ? 'card-lmp' : focus === 'scan' ? 'card-scan' : 'card-ivf';
  const first = useRef(true);
  useEffect(() => {
    if (first.current && focus === 'dates') {
      first.current = false;
      return;
    }
    first.current = false;
    document.getElementById(focusId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [focusId, focus]);

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-surface px-4 pb-2 pt-3 shadow-card ring-1 ring-navy-100/60">
        <DateField label="POG calculated on" value={on} onChange={setOn} today info="Today, unless you pick another day (used by every card below)" />
      </div>

      <Card id="card-lmp" n={1} title="From LMP" highlight={focus === 'dates'} action={<ClearUndo dirty={!!L.value.lmp || L.value.cycle !== 28} onClear={L.clear} onUndo={L.undo} canUndo={L.canUndo} />}>
        <DateField label="First day of LMP" value={L.value.lmp} onChange={(lmp) => { L.set((o) => ({ ...o, lmp })); touch('lmp'); }} />
        <CycleSlider value={L.value.cycle} onChange={(cycle) => { L.set((o) => ({ ...o, cycle })); touch('lmp'); }} />
        {lmpEdd && (
          <>
            <DatingResult edd={lmpEdd} on={ref} />
            <Working>
              LMP {fmtIso(L.value.lmp)} + 280 days{adj !== 0 ? ` ${adj > 0 ? '+' : '−'} ${Math.abs(adj)} days for a ${L.value.cycle}-day cycle` : ''} = {fmtIso(lmpEdd)}.
            </Working>
          </>
        )}
      </Card>

      <Card id="card-edd" n={2} title="From a known EDD" action={<ClearUndo dirty={!!E.value.edd} onClear={E.clear} onUndo={E.undo} canUndo={E.canUndo} />}>
        <DateField label="EDD on the card" value={E.value.edd} onChange={(edd) => { E.set({ edd }); touch('edd'); }} info="Gives POG and the LMP it was worked from" />
        {eddKnown && (
          <>
            <DatingResult edd={eddKnown} on={ref} extra={[['LMP (EDD − 280 days)', fmtIso(lmpFromEdd(eddKnown)!)]]} />
          </>
        )}
      </Card>

      <Card id="card-scan" n={3} title="From a scan" highlight={focus === 'scan'} action={<ClearUndo dirty={!!S.value.date || S.value.w !== '' || !!S.value.lmp} onClear={S.clear} onUndo={S.undo} canUndo={S.canUndo} />}>
        <DateField label="Date of scan" value={S.value.date} onChange={(date) => { S.set((o) => ({ ...o, date })); touch('scan'); }} today />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <InfoLabel label="GA on scan: weeks" info="Gestational age the report gives for that day. CRL up to 13+6 weeks is the most accurate (ACOG CO 700)." />
            <input type="number" inputMode="numeric" min={4} max={42} value={S.value.w} onChange={(e) => { S.set((o) => ({ ...o, w: e.target.value })); touch('scan'); }} className={cx(inputCls, 'mt-1')} />
          </div>
          <div>
            <p className="mb-1 flex h-6 items-center text-xs font-bold uppercase tracking-wide text-navy-400">+ days</p>
            <input type="number" inputMode="numeric" min={0} max={6} value={S.value.d} onChange={(e) => S.set((o) => ({ ...o, d: e.target.value }))} className={inputCls} />
          </div>
        </div>
        <DateField label="LMP (optional: to compare)" value={S.value.lmp} onChange={(lmp) => S.set((o) => ({ ...o, lmp }))} info="Add it to see whether the scan should change the due date" />
        {scanEdd && (
          <>
            <DatingResult edd={scanEdd} on={ref} extra={scanLmpEdd ? [['EDD by LMP', fmtIso(scanLmpEdd)]] : []} />
            {cmp && (
              <div className={cx('rounded-xl px-3 py-2.5 ring-1', cmp.useScan ? 'bg-amber-50 ring-amber-200' : 'bg-teal-50 ring-teal/20')}>
                <p className={cx('flex items-start gap-2 text-sm font-extrabold', cmp.useScan ? 'text-amber-800' : 'text-teal-800 dark:text-white')}>
                  {cmp.useScan ? <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> : <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />}
                  {cmp.useScan ? `Use the scan EDD (${fmtIso(scanEdd)})` : `Keep the LMP EDD (${fmtIso(scanLmpEdd!)})`}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-navy-600 dark:text-white/80">
                  Scan and LMP differ by {Math.abs(cmp.diff)} day{Math.abs(cmp.diff) === 1 ? '' : 's'}{cmp.diff !== 0 ? ` (scan ${cmp.diff > 0 ? 'later' : 'earlier'})` : ''}. At {cmp.window}, ACOG changes the due date only if they differ by more than {cmp.limit} days.
                  <CitationChips refs={[ACOG_CO700]} />
                </p>
              </div>
            )}
            {scanGa >= 22 * 7 && (
              <p className="rounded-xl bg-bg px-3 py-2 text-xs leading-relaxed text-navy-600 ring-1 ring-navy-100">
                If this is the first scan: ACOG calls a pregnancy without a scan before 22+0 weeks <b>suboptimally dated</b>.
                <CitationChips refs={[{ guidelineId: 'acog-co-700', locator: 'Recommendations' }]} />
              </p>
            )}
            <Working>
              Scan {fmtIso(S.value.date)} at {gaShort(scanGa)} weeks: EDD = scan date + (280 − {scanGa}) days = {fmtIso(scanEdd)}.{scanLmpEdd ? ' LMP EDD uses a 28-day cycle.' : ''}
            </Working>
          </>
        )}
      </Card>

      <Card id="card-ivf" n={4} title="After IVF (embryo transfer)" highlight={focus === 'ivf'} action={<ClearUndo dirty={!!I.value.et || I.value.day !== '5'} onClear={I.clear} onUndo={I.undo} canUndo={I.canUndo} />}>
        <DateField label="Date of embryo transfer" value={I.value.et} onChange={(et) => { I.set((o) => ({ ...o, et })); touch('ivf'); }} />
        <div>
          <InfoLabel label="Embryo age at transfer" info="Day 3 = cleavage-stage embryo; Day 5 = blastocyst. Same for fresh and frozen transfers: what counts is the embryo's age on the day it was replaced." />
          <div className="mt-1">
            <Seg value={I.value.day} onChange={(day) => I.set((o) => ({ ...o, day }))} options={[['3', 'Day 3 embryo'], ['5', 'Day 5 blastocyst']]} />
          </div>
        </div>
        {ivfEdd && (
          <>
            <DatingResult edd={ivfEdd} on={ref} extra={[['LMP-equivalent date', fmtIso(addDays(ivfEdd, -280)!)]]} />
            <Working>Transfer {fmtIso(I.value.et)} + {266 - ivfDay} days (Day-{ivfDay} embryo) = {fmtIso(ivfEdd)}.</Working>
          </>
        )}
        <p className="text-xs leading-relaxed text-navy-500">
          ACOG: when pregnancy follows ART, use the ART-derived gestational age to assign the due date (Day 5 embryo: transfer + 261 days; Day 3: + 263 days).
          <CitationChips refs={[{ guidelineId: 'acog-co-700', locator: 'ART' }]} />
        </p>
      </Card>

      {keySrc && edds[keySrc] && (
        <section className="space-y-2">
          {available.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-navy-400">Key dates using</span>
              {available.map((k) => (
                <button key={k} type="button" aria-pressed={keySrc === k} onClick={() => setPick(k)} className={cx('rounded-full px-3 py-1 text-xs font-bold', keySrc === k ? 'bg-teal-solid text-white' : 'bg-surface text-navy-600 ring-1 ring-navy-100')}>
                  {SOURCE_LABEL[k]}
                </button>
              ))}
            </div>
          )}
          <div className="rounded-2xl bg-surface shadow-card">
            <KeyDates edd={edds[keySrc]!} on={ref} />
          </div>
        </section>
      )}
      <p className="text-xs text-navy-500">An early dating scan (CRL up to 13+6 weeks) is the most accurate way to date a pregnancy; after IVF, use the transfer date.</p>
    </div>
  );
}
