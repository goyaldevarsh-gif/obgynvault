import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Undo2 } from 'lucide-react';
import { CitationChips } from '@/components/content';
import { cx } from '@/lib/format';
import { Panel, Field, Result, inputCls } from '@/pages/CalculatorsPage';
import {
  VTE_FACTORS,
  vteScore,
  vteAdvice,
  lmwhProphylaxis,
  antiDForFmh,
  hcg48h,
  hcgMtx,
  robsonGroup,
  mlFor,
  infusionRate,
  GESTOSIS_FACTORS,
  gestosisScore,
  meanArterialPressure,
  type GestosisAge,
  type GestosisBmi,
  type GestosisArt,
  type BmiBand,
  type VtePhase,
  type RobsonInput,
} from '@/lib/calcs';

/**
 * Calculators added 2026-12-04. All thresholds, scores and regimens are copied from the cited
 * ObGynVault topics; the code only adds them up or converts units.
 */

const toneCls = { high: 'bg-alert-50 text-alert', intermediate: 'bg-amber-50 text-amber-700', low: 'bg-teal-50 text-teal-700' } as const;

function Chips<T extends string | number | boolean>({ label, value, options, onChange, cols = 3 }: { label: string; value: T | undefined; options: [T, string][]; onChange: (v: T) => void; cols?: 2 | 3 | 4 }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-navy-400">{label}</p>
      <div className={cx('grid gap-1.5', cols === 2 ? 'grid-cols-2' : cols === 4 ? 'grid-cols-4' : 'grid-cols-3')}>
        {options.map(([v, l]) => (
          <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={cx('rounded-lg px-2 py-2 text-xs font-bold leading-tight', value === v ? 'bg-teal-solid text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}

/** "Clear" that turns into "Undo" so a mis-tap never loses what was entered. */
export function ClearUndo({ dirty, onClear, onUndo, canUndo }: { dirty: boolean; onClear: () => void; onUndo: () => void; canUndo: boolean }) {
  if (canUndo)
    return (
      <button type="button" onClick={onUndo} className="flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 ring-1 ring-amber-200">
        <Undo2 className="size-3.5" aria-hidden /> Undo clear
      </button>
    );
  if (!dirty) return null;
  return (
    <button type="button" onClick={onClear} className="flex items-center gap-1 rounded-full bg-bg px-3 py-1.5 text-xs font-bold text-navy-500 ring-1 ring-navy-100">
      <RotateCcw className="size-3.5" aria-hidden /> Clear
    </button>
  );
}

export function useClearable<T>(initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [saved, setSaved] = useState<T | null>(null);
  return {
    value,
    set: (v: T | ((p: T) => T)) => {
      setSaved(null);
      setValue(v);
    },
    clear: () => {
      setSaved(value);
      setValue(initial);
    },
    undo: () => {
      if (saved !== null) setValue(saved);
      setSaved(null);
    },
    canUndo: saved !== null,
  };
}

function Note({ children }: { children: ReactNode }) {
  return <p className="text-xs leading-relaxed text-navy-500">{children}</p>;
}

// ----------------------------------------------------------------------------------- VTE

interface VteState {
  phase: VtePhase;
  bmi: BmiBand;
  picked: string[];
  antenatalLmwh: boolean;
  kg: string;
}

export function VteCalc() {
  const s = useClearable<VteState>({ phase: 'ante', bmi: 'lt30', picked: [], antenatalLmwh: false, kg: '' });
  const v = s.value;
  const set = (p: Partial<VteState>) => s.set((o) => ({ ...o, ...p }));
  const toggle = (id: string) => set({ picked: v.picked.includes(id) ? v.picked.filter((x) => x !== id) : [...v.picked, id] });
  const score = vteScore(v.picked, v.phase, v.bmi);
  const prevVte = v.phase === 'ante' ? v.picked.includes('prevVte') : v.picked.includes('prevVte') || v.picked.includes('prevVteSurg');
  const advice = vteAdvice(score, v.phase, { prevVte, antenatalLmwh: v.antenatalLmwh });
  const dose = lmwhProphylaxis(Number(v.kg));
  const firstTri = v.phase === 'ante' && (v.picked.includes('hyperemesis') || v.picked.includes('ohss'));
  const dirty = v.picked.length > 0 || v.bmi !== 'lt30' || v.kg !== '' || v.antenatalLmwh;
  const groups = ['Pre-existing', 'Obstetric', 'Transient'] as const;
  return (
    <Panel title="VTE risk score (RCOG)">
      <div className="flex items-center justify-between gap-2">
        <div className="grid flex-1 grid-cols-2 gap-1.5">
          {(['ante', 'post'] as const).map((p) => (
            <button key={p} type="button" onClick={() => set({ phase: p })} className={cx('rounded-xl py-2 text-sm font-semibold', v.phase === p ? 'bg-teal-solid text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>
              {p === 'ante' ? 'Antenatal' : 'After birth'}
            </button>
          ))}
        </div>
        <ClearUndo dirty={dirty} onClear={s.clear} onUndo={s.undo} canUndo={s.canUndo} />
      </div>
      <Chips label="BMI (kg/m²)" value={v.bmi} cols={4} onChange={(b) => set({ bmi: b })} options={[['lt30', 'Under 30'], ['30', '30–39 (1)'], ['40', '40–49 (2)'], ['50', '50+ (2)']]} />
      {groups.map((g) => {
        const rows = VTE_FACTORS.filter((f) => f.group === g && (f.phase === 'both' || f.phase === v.phase));
        return (
          <div key={g}>
            <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-navy-400">{g} risk factors</p>
            <div className="space-y-1.5">
              {rows.map((f) => {
                const on = v.picked.includes(f.id);
                return (
                  <button key={f.id} type="button" aria-pressed={on} onClick={() => toggle(f.id)} className={cx('flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2 text-left text-[13px] font-semibold leading-snug', on ? 'bg-teal-solid text-white' : 'bg-bg text-navy-700 ring-1 ring-navy-100')}>
                    <span>{f.label}</span>
                    <span className={cx('shrink-0 rounded-md px-1.5 text-xs font-extrabold', on ? 'bg-white/20' : 'bg-navy-100/60 text-navy-500')}>{f.score}</span>
                  </button>
                );
              })}
              {g === 'Transient' && v.phase === 'post' && (
                <button type="button" aria-pressed={v.antenatalLmwh} onClick={() => set({ antenatalLmwh: !v.antenatalLmwh })} className={cx('flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2 text-left text-[13px] font-semibold leading-snug', v.antenatalLmwh ? 'bg-teal-solid text-white' : 'bg-bg text-navy-700 ring-1 ring-navy-100')}>
                  <span>Needed antenatal LMWH this pregnancy</span>
                  <span className="shrink-0 text-xs font-extrabold opacity-70">high risk</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
      <Result rows={[[v.phase === 'ante' ? 'Antenatal score' : 'Postnatal score', String(score)]]} />
      <p className={cx('rounded-xl px-3 py-2 text-sm font-bold', toneCls[advice.level])}>{advice.text}</p>
      {firstTri && <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-700">Hyperemesis or OHSS: RCOG advises starting LMWH in the first trimester (also IVF with three other risk factors)</p>}
      {v.bmi === '50' && <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-700">BMI 50 or more: the RCOG 2026 interim statement offers LMWH throughout pregnancy and for 6 weeks after birth (not yet verified)</p>}
      <Field label="Booking weight for LMWH dose (kg)">
        <input type="number" inputMode="decimal" value={v.kg} onChange={(e) => set({ kg: e.target.value })} className={inputCls} />
      </Field>
      {dose && (
        <Result
          rows={[
            ['Weight band', dose.band],
            ['Enoxaparin', dose.enox],
            ['Dalteparin', dose.dalte],
            ['Tinzaparin', dose.tinza],
          ]}
        />
      )}
      <Note>
        Prophylactic doses (RCOG Table 3). *May be split into two doses. Reduce if creatinine clearance is under 30 mL/min (enoxaparin, dalteparin) or under 20 mL/min (tinzaparin). Score at booking, every admission and after birth. RCOG issued an interim statement in September 2026 (revised risk assessment and dosing, aligned with the NHS England Maternal Care Bundle); the full new GTG 37a is due in 2027, so this tool still follows the 2015 edition.
        <CitationChips refs={[{ guidelineId: 'rcog-gtg-37a', locator: 'App. I/III, 4.2, 7.1–7.2, Table 3' }, { guidelineId: 'rcog-vte-interim-2026' }]} />
      </Note>
      <Link to="/topics/vte-in-pregnancy" className="block text-sm font-bold text-teal-700">Open VTE in Pregnancy topic →</Link>
    </Panel>
  );
}

// ----------------------------------------------------------------------------------- Anti-D

export function AntiDCalc() {
  const [unit, setUnit] = useState<'rbc' | 'whole'>('rbc');
  const [ml, setMl] = useState('');
  const n = Number(ml);
  const rbc = unit === 'rbc' ? n : n / 2;
  const r = ml !== '' && n >= 0 ? antiDForFmh(rbc) : null;
  return (
    <Panel title="Anti-D dose for a large bleed (FMH)">
      <p className="rounded-xl bg-bg px-3 py-2 text-[13px] leading-snug text-navy-600">
        Standard doses: <b>150 mcg (750 IU)</b> for events before 20 weeks; <b>300 mcg (1500 IU)</b> after 20 weeks, at 28 weeks and after birth (FOGSI). Use this only when Kleihauer or flow cytometry shows a bigger bleed.
      </p>
      <Chips label="Lab reports FMH as" value={unit} cols={2} onChange={(u) => { setUnit(u); setMl(''); }} options={[['rbc', 'mL fetal red cells'], ['whole', 'mL fetal whole blood']]} />
      <Field label={unit === 'rbc' ? 'Fetal red cells (mL)' : 'Fetal whole blood (mL)'}>
        <input type="number" inputMode="decimal" step="0.5" value={ml} onChange={(e) => setMl(e.target.value)} className={inputCls} />
      </Field>
      {r && (
        <>
          <Result
            rows={[
              ['Fetal red cells', `${rbc.toFixed(1)} mL`],
              ['Anti-D needed', `${r.mcg} mcg (${r.iu} IU)`],
              ['300 mcg vials (rounded up)', String(r.vials300)],
            ]}
          />
          <p className={cx('rounded-xl px-3 py-2 text-sm font-bold', rbc > 15 ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700')}>
            {rbc > 15 ? 'More than one standard dose: involve the haematologist / blood bank; extra doses IM at separate sites every 12 h, or IV' : 'Covered by a single 300 mcg dose'}
          </p>
        </>
      )}
      <Note>
        300 mcg covers about 15 mL of fetal red cells (30 mL fetal whole blood); add 10 mcg for every extra 0.5 mL of fetal red cells (ICOG). 1 mcg = 5 IU. In India a routine Kleihauer is not required; FOGSI advises a haematologist&apos;s input when a large bleed is suspected.
        <CitationChips refs={[{ guidelineId: 'icog-antid-gcpr', locator: '§7–9' }, { guidelineId: 'acog-pb-181', locator: 'FMH' }, { guidelineId: 'fogsi-antid-2022', locator: 'Doses, FMH' }]} />
      </Note>
      <Link to="/topics/rh-isoimmunisation" className="block text-sm font-bold text-teal-700">Open Rh Isoimmunisation topic →</Link>
    </Panel>
  );
}

// ----------------------------------------------------------------------------------- hCG

export function HcgCalc() {
  const [mode, setMode] = useState<'pul' | 'mtx'>('pul');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const x = Number(a);
  const y = Number(b);
  const ready = a !== '' && b !== '';
  const pul = ready && mode === 'pul' ? hcg48h(x, y) : null;
  const mtx = ready && mode === 'mtx' ? hcgMtx(x, y) : null;
  const PUL = {
    rise: ['Rise over 63%: developing intrauterine pregnancy likely (ectopic not excluded)', 'TVS in 7–14 days, earlier if hCG ≥1500 IU/L; senior review if no IUP seen', 'bg-teal-50 text-teal-700'],
    fall: ['Fall over 50%: failing pregnancy likely', 'Urine pregnancy test at 14 days; return within 24 h if positive', 'bg-amber-50 text-amber-700'],
    uncertain: ['Rise under 63% or fall under 50%: uncertain, ectopic possible', 'Clinical review in the early pregnancy unit within 24 h', 'bg-alert-50 text-alert'],
  } as const;
  return (
    <Panel title="hCG change">
      <div className="grid grid-cols-2 gap-1.5">
        {(['pul', 'mtx'] as const).map((m) => (
          <button key={m} type="button" onClick={() => { setMode(m); setA(''); setB(''); }} className={cx('rounded-xl py-2 text-sm font-semibold leading-tight', mode === m ? 'bg-teal-solid text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>
            {m === 'pul' ? 'PUL: 0 h vs 48 h' : 'After methotrexate: day 4 vs 7'}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label={mode === 'pul' ? 'First hCG (IU/L)' : 'Day 4 hCG (IU/L)'}>
          <input type="number" inputMode="decimal" value={a} onChange={(e) => setA(e.target.value)} className={inputCls} />
        </Field>
        <Field label={mode === 'pul' ? 'hCG 48 h later' : 'Day 7 hCG (IU/L)'}>
          <input type="number" inputMode="decimal" value={b} onChange={(e) => setB(e.target.value)} className={inputCls} />
        </Field>
      </div>
      {pul && (
        <>
          <Result rows={[['Change in 48 h', `${pul.pct > 0 ? '+' : ''}${pul.pct.toFixed(0)}%`]]} />
          <div className={cx('rounded-xl px-3 py-2 text-sm', PUL[pul.band][2])}>
            <p className="font-bold">{PUL[pul.band][0]}</p>
            <p className="mt-0.5 font-semibold opacity-90">{PUL[pul.band][1]}</p>
          </div>
        </>
      )}
      {mtx && (
        <>
          <Result rows={[['Fall from day 4 to 7', `${mtx.fall.toFixed(0)}%`]]} />
          <p className={cx('rounded-xl px-3 py-2 text-sm font-bold', mtx.ok ? 'bg-teal-50 text-teal-700' : 'bg-alert-50 text-alert')}>
            {mtx.ok ? 'Fall of 15% or more: weekly hCG until negative' : 'Fall under 15%: second methotrexate dose or surgery (senior review)'}
          </p>
        </>
      )}
      <Note>
        {mode === 'pul'
          ? 'Take the two serum hCG levels as close to 48 hours apart as possible. Do not use hCG to locate the pregnancy, and give more weight to symptoms than to hCG. Every woman needs written advice and a 24-hour contact number.'
          : 'Check hCG on days 4 and 7 after methotrexate.'}
        <CitationChips refs={mode === 'pul' ? [{ guidelineId: 'nice-ng126', locator: '1.4.24–1.4.32' }, { guidelineId: 'fogsi-ectopic', locator: 'Diagnosis' }] : [{ guidelineId: 'fogsi-ectopic', locator: 'Follow-up' }, { guidelineId: 'nice-ng126', locator: '1.6.11' }]} />
      </Note>
      <Link to="/topics/ectopic-pregnancy" className="block text-sm font-bold text-teal-700">Open Ectopic Pregnancy topic →</Link>
    </Panel>
  );
}

// ----------------------------------------------------------------------------------- MgSO4

export function MgCalc() {
  const [pct, setPct] = useState('50');
  const [g, setG] = useState('');
  const [vol, setVol] = useState('');
  const p = Number(pct) || 50;
  const ml = (grams: number) => `${+mlFor(grams, p).toFixed(1)} mL`;
  const load20 = mlFor(4, 20); // total volume of 4 g as 20%
  const rate = infusionRate(1, Number(g), Number(vol));
  const rateLow = infusionRate(0.5, Number(g), Number(vol));
  return (
    <Panel title="Magnesium sulphate: doses in mL">
      <Field label="Ampoule strength (% w/v)">
        <select value={pct} onChange={(e) => setPct(e.target.value)} className={inputCls}>
          <option value="50">50% (0.5 g per mL)</option>
          <option value="25">25% (0.25 g per mL)</option>
        </select>
      </Field>
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-navy-400">Pritchard (FOGSI preferred)</p>
        <Result
          rows={[
            ['Loading 4 g IV as 20%', `${ml(4)} + ${+(load20 - mlFor(4, p)).toFixed(1)} mL water = ${load20} mL`],
            ['Plus 5 g deep IM each buttock', `${ml(5)} each side`],
            ['Maintenance 5 g IM 4-hourly', `${ml(5)}, alternate buttocks`],
            ['Reduced dose 2.5 g IM', ml(2.5)],
            ['Fit again: 2 g IV over 10 min', ml(2)],
          ]}
        />
      </div>
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-navy-400">Zuspan (4 g IV, then 1 g/h)</p>
        <Result rows={[['Loading 4 g IV over 5–10 min', ml(4)]]} />
        <div className="mt-2 grid grid-cols-2 gap-3">
          <Field label="MgSO4 in the bag (g)">
            <input type="number" inputMode="decimal" value={g} onChange={(e) => setG(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Total bag volume (mL)">
            <input type="number" inputMode="decimal" value={vol} onChange={(e) => setVol(e.target.value)} className={inputCls} />
          </Field>
        </div>
        {rate !== null && rateLow !== null && (
          <div className="mt-2">
            <Result rows={[['1 g/h', `${+rate.toFixed(1)} mL/h`], ['Reduced 0.5 g/h', `${+rateLow.toFixed(1)} mL/h`]]} />
          </div>
        )}
      </div>
      <div className="rounded-xl bg-amber-50 px-3 py-2 text-[13px] leading-snug text-amber-800">
        <p className="font-bold">Before every dose</p>
        <p>RR over 16/min, patellar reflexes present, urine over 100 mL in the last 4 h (infusion: 30 mL/h or more). Low urine with normal breathing and reflexes: reduce to 2.5 g IM or 0.5 g/h. No reflex: withhold until it returns. Respiratory depression: stop, calcium gluconate 10 mL of 10% IV over 10 min. Continue 24 h after delivery or the last fit.</p>
      </div>
      <Note>
        Volumes are arithmetic on the ampoule strength; the regimens are FOGSI&apos;s (NICE: 4 g IV over 5–15 min then 1 g/h for 24 h). Check the strength printed on your ampoule.
        <CitationChips refs={[{ guidelineId: 'fogsi-hdp', locator: '§10.2–10.4' }, { guidelineId: 'nice-ng133', locator: '1.8.1–1.8.5' }]} />
      </Note>
      <Link to="/topics/preeclampsia" className="block text-sm font-bold text-teal-700">Open Preeclampsia topic →</Link>
    </Panel>
  );
}

// ----------------------------------------------------------------------------------- Robson

const ROBSON_TEXT: Record<string, string> = {
  '1': 'Nulliparous, single cephalic, ≥37 weeks, spontaneous labour',
  '2a': 'Nulliparous, single cephalic, ≥37 weeks, induced labour',
  '2b': 'Nulliparous, single cephalic, ≥37 weeks, CS before labour',
  '3': 'Multiparous without previous CS, single cephalic, ≥37 weeks, spontaneous labour',
  '4a': 'Multiparous without previous CS, single cephalic, ≥37 weeks, induced labour',
  '4b': 'Multiparous without previous CS, single cephalic, ≥37 weeks, CS before labour',
  '5.1': 'Previous CS (one), single cephalic, ≥37 weeks',
  '5.2': 'Previous CS (two or more), single cephalic, ≥37 weeks',
  '6': 'Nulliparous, single breech',
  '7': 'Multiparous, single breech (including previous CS)',
  '8': 'Multiple pregnancy (including previous CS)',
  '9': 'Single pregnancy, transverse or oblique lie (including previous CS)',
  '10': 'Single cephalic under 37 weeks (including previous CS)',
};

export function RobsonCalc() {
  const s = useClearable<Partial<RobsonInput>>({});
  const r = s.value;
  const set = (p: Partial<RobsonInput>) => s.set((o) => ({ ...o, ...p }));
  const group = robsonGroup(r);
  const single = r.fetuses === 'single';
  const ceph = single && r.lie === 'cephalic';
  return (
    <Panel title="Robson ten-group classification">
      <div className="flex justify-end">
        <ClearUndo dirty={Object.keys(r).length > 0} onClear={s.clear} onUndo={s.undo} canUndo={s.canUndo} />
      </div>
      <Chips label="Number of fetuses" value={r.fetuses} cols={2} onChange={(v) => set({ fetuses: v })} options={[['single', 'Single'], ['multiple', 'Multiple']]} />
      {single && <Chips label="Presentation / lie" value={r.lie} onChange={(v) => set({ lie: v })} options={[['cephalic', 'Cephalic'], ['breech', 'Breech'], ['transverse', 'Transverse / oblique']]} />}
      {ceph && <Chips label="Gestational age" value={r.term} cols={2} onChange={(v) => set({ term: v })} options={[[true, '37 weeks or more'], [false, 'Under 37 weeks']]} />}
      {single && (r.lie === 'breech' || (ceph && r.term)) && <Chips label="Parity" value={r.parous} cols={2} onChange={(v) => set({ parous: v })} options={[[false, 'Nulliparous'], [true, 'Multiparous']]} />}
      {ceph && r.term && r.parous && <Chips label="Previous caesarean" value={r.previousCs} onChange={(v) => set({ previousCs: v })} options={[[0, 'None'], [1, 'One'], [2, 'Two or more']]} />}
      {ceph && r.term && r.parous !== undefined && (!r.parous || r.previousCs === 0) && (
        <Chips label="Onset of labour" value={r.onset} onChange={(v) => set({ onset: v })} options={[['spontaneous', 'Spontaneous'], ['induced', 'Induced'], ['prelabour-cs', 'CS before labour']]} />
      )}
      {group && (
        <>
          <Result rows={[['Robson group', group]]} />
          <p className="rounded-xl bg-teal-50 px-3 py-2 text-sm font-bold text-teal-700">{ROBSON_TEXT[group]}</p>
        </>
      )}
      <Note>
        Classify every woman who gives birth (not only caesareans) and read all ten groups together. Group 5 usually makes up about half of all caesareans. CS audit by Robson group is part of LaQshya in India.
        <CitationChips refs={[{ guidelineId: 'who-robson-2017', locator: 'Tables 1–3, pp.11–17, 36–47' }]} />
      </Note>
      <Link to="/topics/caesarean-section" className="block text-sm font-bold text-teal-700">Open Caesarean Section topic →</Link>
    </Panel>
  );
}

// ----------------------------------------------------------------------------------- HDP Gestosis score

interface GestosisState {
  age: GestosisAge;
  bmi: GestosisBmi;
  art: GestosisArt;
  picked: string[];
  sbp: string;
  dbp: string;
}

export function GestosisCalc() {
  const s = useClearable<GestosisState>({ age: 'none', bmi: 'none', art: 'none', picked: [], sbp: '', dbp: '' });
  const v = s.value;
  const set = (p: Partial<GestosisState>) => s.set((o) => ({ ...o, ...p }));
  const map = meanArterialPressure(Number(v.sbp), Number(v.dbp));
  // When BP is entered, the MAP item follows it; otherwise it is ticked by hand.
  const picked = map === null ? v.picked : [...v.picked.filter((x) => x !== 'map'), ...(map > 85 ? ['map'] : [])];
  const toggle = (id: string) => set({ picked: v.picked.includes(id) ? v.picked.filter((x) => x !== id) : [...v.picked, id] });
  const score = gestosisScore(picked, v.age, v.bmi, v.art);
  const atRisk = score >= 3;
  const dirty = v.picked.length > 0 || v.age !== 'none' || v.bmi !== 'none' || v.art !== 'none' || v.sbp !== '' || v.dbp !== '';
  const verdict = (
    <span className={cx('rounded-full px-3 py-1 text-xs font-extrabold', atRisk ? 'bg-alert-50 text-alert' : 'bg-teal-50 text-teal-700 dark:text-white')}>
      Score {score} · {atRisk ? 'At risk' : 'Below 3'}
    </span>
  );
  return (
    <Panel title="HDP Gestosis score (FOGSI)">
      <div className="flex items-center justify-between gap-2">
        {verdict}
        <ClearUndo dirty={dirty} onClear={s.clear} onUndo={s.undo} canUndo={s.canUndo} />
      </div>
      <Note>Tick every risk factor present. Score at the first visit, then at every antenatal visit until 32 weeks (at least once each trimester) and whenever a new risk factor appears.</Note>
      <Chips label="Age" value={v.age} onChange={(age) => set({ age })} options={[['none', '19–35'], ['under19', 'Under 19 (1)'], ['over35', 'Over 35 (1)']]} />
      <Chips label="BMI (kg/m²)" value={v.bmi} onChange={(bmi) => set({ bmi })} options={[['none', '30 or less'], ['over30', 'Over 30 (1)'], ['over35', 'Over 35 (2)']]} />
      <Chips label="Conceived by ART" value={v.art} onChange={(art) => set({ art })} options={[['none', 'No'], ['ivf', 'IVF / ICSI (1)'], ['donor', 'Ovum donation / surrogacy (3)']]} />
      {([1, 2, 3] as const).map((pts) => (
        <div key={pts}>
          <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-navy-400">
            {pts === 1 ? 'Mild' : pts === 2 ? 'Moderate' : 'Severe'} risk factors · {pts} point{pts > 1 ? 's' : ''} each
          </p>
          <div className="space-y-1.5">
            {GESTOSIS_FACTORS.filter((f) => f.points === pts).map((f) => {
              const on = picked.includes(f.id);
              const fromBp = f.id === 'map' && map !== null;
              return (
                <div key={f.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    disabled={fromBp}
                    onClick={() => toggle(f.id)}
                    className={cx('flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2 text-left text-[13px] font-semibold leading-snug', on ? 'bg-teal-solid text-white' : 'bg-bg text-navy-700 ring-1 ring-navy-100', fromBp && 'cursor-default')}
                  >
                    <span>
                      {f.label}
                      {fromBp && <span className="block text-xs font-bold opacity-80">From BP below: MAP {map!.toFixed(0)}</span>}
                    </span>
                    <span className={cx('shrink-0 rounded-md px-1.5 text-xs font-extrabold', on ? 'bg-white/20' : 'bg-navy-100/60 text-navy-500')}>{f.points}</span>
                  </button>
                  {f.id === 'map' && (
                    <div className="mt-1.5 grid grid-cols-[1fr_1fr_auto] items-end gap-2 pl-3">
                      <Field label="SBP">
                        <input type="number" inputMode="numeric" value={v.sbp} onChange={(e) => set({ sbp: e.target.value })} className={inputCls} />
                      </Field>
                      <Field label="DBP">
                        <input type="number" inputMode="numeric" value={v.dbp} onChange={(e) => set({ dbp: e.target.value })} className={inputCls} />
                      </Field>
                      <p className="pb-3 text-xs font-bold text-navy-500">{map !== null ? `MAP ${map.toFixed(0)}` : 'MAP = (S + 2D) ÷ 3'}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <Result rows={[['HDP Gestosis score', String(score)]]} />
      <div className={cx('rounded-xl px-3 py-2.5', atRisk ? 'bg-alert-50' : 'bg-teal-50')}>
        <p className={cx('text-sm font-extrabold', atRisk ? 'text-alert' : 'text-teal-700 dark:text-white')}>{atRisk ? 'Score 3 or more: “At risk” for preeclampsia' : 'Score under 3: not in the at-risk group today'}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-navy-700 dark:text-white/85">
          {atRisk
            ? 'FOGSI: start aspirin 75 mg once daily at bedtime as early as possible, ideally before 16 weeks (can be started up to 20 weeks); continue at least until 36 completed weeks. Aim for more than 90% compliance. 150 mg/day may be offered after a positive multimodal screen.'
            : 'Repeat the score at every visit until 32 weeks and whenever a new risk factor appears.'}
        </p>
      </div>
      <Note>
        Scoring table and cut-off from the FOGSI–Gestosis–ICOG HDP recommendations (3rd ed. 2026, Table 2). Calcium 1.5–2 g elemental per day is advised for prevention in general, not only for a positive score.
        <CitationChips refs={[{ guidelineId: 'fogsi-hdp', locator: 'Table 2, p.12; aspirin and calcium p.14' }]} />
      </Note>
      <Link to="/topics/preeclampsia" className="block text-sm font-bold text-teal-700">Open Preeclampsia topic →</Link>
    </Panel>
  );
}
