import { useEffect, useState } from 'react';
import { ChevronDown, CircleCheck, TriangleAlert } from 'lucide-react';
import { CitationChips } from '@/components/content';
import { DateField } from '@/components/calc/DateField';
import { InfoLabel } from '@/components/ui/InfoTip';
import { cx } from '@/lib/format';
import { Panel, Result, inputCls } from '@/pages/CalculatorsPage';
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
      <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={cx('rounded-xl py-2 text-sm font-semibold', value === v ? 'bg-teal text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>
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
                    <span className={cx('ml-1.5 rounded-md px-1.5 py-0.5 align-middle text-[10px] font-extrabold uppercase', r.status === 'now' ? 'bg-teal text-white' : 'bg-amber-100 text-amber-800')}>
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

function CycleField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <InfoLabel label="Cycle length (days)" info="Naegele's rule assumes a 28-day cycle. For a longer or shorter regular cycle the EDD moves by the difference (e.g. 35-day cycle: +7 days). Irregular cycles: rely on the dating scan." />
      <input type="number" inputMode="numeric" min={21} max={42} value={value} onChange={(e) => onChange(e.target.value)} className={cx(inputCls, 'mt-1')} />
    </div>
  );
}

function OnDateField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <DateField label="POG on date" value={value} onChange={onChange} today info="Today, unless you pick another day" />;
}

// ----------------------------------------------------------------------------------- From LMP / EDD

export function DatesCalc() {
  const [mode, setMode] = useState<'lmp' | 'edd'>('lmp');
  const [lmp, setLmp] = useState('');
  const [eddIn, setEddIn] = useState('');
  const [cycle, setCycle] = useState('28');
  const [on, setOn] = useState(todayIso());
  const cyc = Number(cycle) || 28;
  const adj = cycleAdjust(cyc);
  const edd = mode === 'lmp' ? (lmp ? eddFromLmp(lmp, cyc) : null) : eddIn || null;
  const lmpBack = mode === 'edd' && eddIn ? lmpFromEdd(eddIn, cyc) : null;
  const ref = on || todayIso();
  return (
    <Panel title="EDD and POG from LMP">
      <Seg value={mode} onChange={setMode} options={[['lmp', 'I know the LMP'], ['edd', 'I know the EDD']]} />
      <div className="grid gap-3 sm:grid-cols-2">
        {mode === 'lmp' ? <DateField label="First day of LMP" value={lmp} onChange={setLmp} /> : <DateField label="EDD on the card" value={eddIn} onChange={setEddIn} />}
        <CycleField value={cycle} onChange={setCycle} />
      </div>
      <OnDateField value={on} onChange={setOn} />
      {edd && (
        <>
          <DatingResult edd={edd} on={ref} extra={lmpBack ? [['LMP (worked back)', fmtIso(lmpBack)]] : []} />
          <Working>
            {mode === 'lmp' ? (
              <>
                LMP {fmtIso(lmp)} + 280 days{adj !== 0 ? ` ${adj > 0 ? '+' : '−'} ${Math.abs(adj)} days for a ${cyc}-day cycle` : ''} = {fmtIso(edd)}. POG = days since LMP{adj !== 0 ? ` ${adj > 0 ? '−' : '+'} ${Math.abs(adj)}` : ''}, in weeks + days.
              </>
            ) : (
              <>
                POG = 280 days − days left until the EDD ({fmtIso(edd)}). LMP = EDD − 280 days{adj !== 0 ? ` ${adj > 0 ? '−' : '+'} ${Math.abs(adj)} for the ${cyc}-day cycle` : ''}.
              </>
            )}
          </Working>
          <KeyDates edd={edd} on={ref} />
        </>
      )}
      <p className="text-xs text-navy-500">An early dating scan is more accurate than LMP. Have a scan? Use &ldquo;POG from scan&rdquo; and add the LMP there to see which EDD to keep.</p>
    </Panel>
  );
}

// ----------------------------------------------------------------------------------- From scan (+ LMP check)

export function ScanCalc() {
  const [date, setDate] = useState('');
  const [w, setW] = useState('');
  const [dd, setDd] = useState('0');
  const [lmp, setLmp] = useState('');
  const [on, setOn] = useState(todayIso());
  const gaDays = Number(w) * 7 + Number(dd || 0);
  const valid = !!date && w !== '' && gaDays > 0 && gaDays < 300;
  const edd = valid ? eddFromScan(date, gaDays) : null;
  const lmpEdd = lmp ? eddFromLmp(lmp) : null;
  const cmp = edd && lmpEdd ? compareLmpScan(lmpEdd, edd, gaDays) : null;
  const ref = on || todayIso();
  return (
    <Panel title="POG from a scan">
      <DateField label="Date of scan" value={date} onChange={setDate} today />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <InfoLabel label="GA on scan: weeks" info="Gestational age the scan report gives for that day (CRL up to 13+6 weeks is the most accurate; ACOG CO 700). Enter weeks here and days in the next box." />
          <input type="number" inputMode="numeric" min={4} max={42} value={w} onChange={(e) => setW(e.target.value)} className={cx(inputCls, 'mt-1')} />
        </div>
        <div>
          <p className="mb-1 flex h-6 items-center text-xs font-bold uppercase tracking-wide text-navy-400">+ days</p>
          <input type="number" inputMode="numeric" min={0} max={6} value={dd} onChange={(e) => setDd(e.target.value)} className={inputCls} />
        </div>
      </div>
      <DateField label="LMP (optional: to compare)" value={lmp} onChange={setLmp} info="Add it to see whether the scan should change the due date" />
      <OnDateField value={on} onChange={setOn} />
      {edd && (
        <>
          <DatingResult edd={edd} on={ref} extra={lmpEdd ? [['EDD by LMP', fmtIso(lmpEdd)]] : []} />
          {cmp && (
            <div className={cx('rounded-xl px-3 py-2.5 ring-1', cmp.useScan ? 'bg-amber-50 ring-amber-200' : 'bg-teal-50 ring-teal/20')}>
              <p className={cx('flex items-start gap-2 text-sm font-extrabold', cmp.useScan ? 'text-amber-800' : 'text-teal-800 dark:text-white')}>
                {cmp.useScan ? <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> : <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden />}
                {cmp.useScan ? `Use the scan EDD (${fmtIso(edd)})` : `Keep the LMP EDD (${fmtIso(lmpEdd!)})`}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-navy-600 dark:text-white/80">
                Scan and LMP differ by {Math.abs(cmp.diff)} day{Math.abs(cmp.diff) === 1 ? '' : 's'} (scan {cmp.diff > 0 ? 'later' : cmp.diff < 0 ? 'earlier' : 'same'}). At {cmp.window}, ACOG changes the due date only if they differ by more than {cmp.limit} days.
                <CitationChips refs={[ACOG_CO700]} />
              </p>
            </div>
          )}
          {gaDays >= 22 * 7 && (
            <p className="rounded-xl bg-bg px-3 py-2 text-xs leading-relaxed text-navy-600 ring-1 ring-navy-100">
              If this is the first scan: ACOG calls a pregnancy without a scan before 22+0 weeks <b>suboptimally dated</b>.
              <CitationChips refs={[{ guidelineId: 'acog-co-700', locator: 'Recommendations' }]} />
            </p>
          )}
          <Working>
            Scan {fmtIso(date)} at {gaShort(gaDays)} weeks: EDD = scan date + (280 − {gaDays}) days = {fmtIso(edd)}.
            {lmpEdd ? ' LMP EDD uses a 28-day cycle.' : ''}
          </Working>
          <KeyDates edd={edd} on={ref} />
        </>
      )}
    </Panel>
  );
}

// ----------------------------------------------------------------------------------- IVF

export function IvfCalc() {
  const [et, setEt] = useState('');
  const [day, setDay] = useState<'3' | '5'>('5');
  const [on, setOn] = useState(todayIso());
  const d = Number(day) as 3 | 5;
  const edd = et ? eddFromTransfer(et, d) : null;
  const ref = on || todayIso();
  return (
    <Panel title="EDD after IVF (embryo transfer)">
      <DateField label="Date of embryo transfer" value={et} onChange={setEt} />
      <div>
        <InfoLabel label="Embryo age at transfer" info="Day 3 = cleavage-stage embryo; Day 5 = blastocyst. Same rule for fresh and frozen transfers: what counts is the embryo's age on the day it was replaced." />
        <div className="mt-1">
          <Seg value={day} onChange={setDay} options={[['3', 'Day 3 embryo'], ['5', 'Day 5 blastocyst']]} />
        </div>
      </div>
      <OnDateField value={on} onChange={setOn} />
      {edd && (
        <>
          <DatingResult edd={edd} on={ref} extra={[['LMP-equivalent date', fmtIso(addDays(edd, -280)!)]]} />
          <Working>
            Transfer {fmtIso(et)} + {266 - d} days (Day-{d} embryo) = {fmtIso(edd)}.
          </Working>
          <KeyDates edd={edd} on={ref} />
        </>
      )}
      <p className="text-xs leading-relaxed text-navy-500">
        ACOG: when pregnancy follows ART, use the ART-derived gestational age to assign the due date (Day 5 embryo: transfer + 261 days; Day 3: + 263 days).
        <CitationChips refs={[{ guidelineId: 'acog-co-700', locator: 'ART' }]} />
      </p>
    </Panel>
  );
}
