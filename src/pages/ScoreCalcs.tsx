import { Link } from 'react-router-dom';
import { CitationChips } from '@/components/content';
import { InfoLabel } from '@/components/ui/InfoTip';
import { cx } from '@/lib/format';
import { Panel, Result, inputCls } from '@/pages/CalculatorsPage';
import { ClearUndo, useClearable } from '@/pages/MoreCalcs';
import { SWEDE_ITEMS, bppBand, gtnAgePoints, gtnHcgPoints, gtnIntervalPoints, gtnRisk, swedeBand } from '@/lib/calcs';

/** Scores added 2026-12-04 on Devarsh's request: BPP, FIGO/WHO GTN prognostic score, Swede score. */

export const tone = { high: 'bg-alert-50 text-alert', intermediate: 'bg-amber-50 text-amber-700', low: 'bg-teal-50 text-teal-700 dark:text-white' } as const;

export function Pick<T extends string | number>({ label, value, options, onChange, info, stack }: { label: string; value: T | undefined; options: [T, string, number?][]; onChange: (v: T) => void; info?: string; stack?: boolean }) {
  return (
    <div>
      {info ? <InfoLabel label={label} info={info} /> : <p className="text-xs font-bold uppercase tracking-wide text-navy-400">{label}</p>}
      <div className={cx('mt-1.5 grid gap-1.5', stack ? 'grid-cols-1' : options.length === 2 ? 'grid-cols-2' : options.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3')}>
        {options.map(([v, l, pts]) => (
          <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={cx('flex items-center justify-between gap-1 rounded-lg px-2.5 py-2 text-left text-xs font-bold leading-tight', value === v ? 'bg-teal-solid text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>
            <span>{l}</span>
            {pts !== undefined && <span className={cx('shrink-0 rounded px-1 text-[11px] font-extrabold', value === v ? 'bg-white/20' : 'bg-navy-100/60 text-navy-500')}>{pts}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------------- BPP

const BPP_ITEMS: { id: string; label: string; normal: string }[] = [
  { id: 'nst', label: 'Non-stress test', normal: 'Reactive: 2 or more FHR accelerations in 20 minutes' },
  { id: 'breathing', label: 'Fetal breathing', normal: 'Rhythmic breathing for 30 seconds or more within 30 minutes' },
  { id: 'movement', label: 'Fetal movement', normal: '3 or more discrete body or limb movements within 30 minutes' },
  { id: 'tone', label: 'Fetal tone', normal: '1 or more extension of a limb with return to flexion' },
  { id: 'fluid', label: 'Amniotic fluid', normal: 'A single vertical pocket over 2 cm' },
];

export function BppCalc() {
  const s = useClearable<Record<string, boolean>>({});
  const v = s.value;
  const done = BPP_ITEMS.every((i) => v[i.id] !== undefined);
  const score = BPP_ITEMS.reduce((a, i) => a + (v[i.id] ? 2 : 0), 0);
  const band = bppBand(score);
  return (
    <Panel title="Biophysical profile (BPP)">
      <div className="flex items-center justify-between gap-2">
        <span className={cx('rounded-full px-3 py-1 text-xs font-extrabold', !done ? 'bg-bg text-navy-500' : tone[band === 'normal' ? 'low' : band === 'equivocal' ? 'intermediate' : 'high'])}>{done ? `${score}/10 · ${band}` : `${Object.keys(v).length} of 5 marked`}</span>
        <ClearUndo dirty={Object.keys(v).length > 0} onClear={s.clear} onUndo={s.undo} canUndo={s.canUndo} />
      </div>
      {BPP_ITEMS.map((i) => (
        <div key={i.id}>
          <p className="text-[13.5px] font-extrabold text-navy">{i.label}</p>
          <p className="mb-1.5 text-xs text-navy-500">Normal (2): {i.normal}</p>
          <div className="grid grid-cols-2 gap-1.5">
            {([true, false] as const).map((ok) => (
              <button key={String(ok)} type="button" aria-pressed={v[i.id] === ok} onClick={() => s.set((o) => ({ ...o, [i.id]: ok }))} className={cx('rounded-lg py-2 text-xs font-bold', v[i.id] === ok ? (ok ? 'bg-teal-solid text-white' : 'bg-alert-solid text-white') : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>
                {ok ? 'Normal · 2' : 'Absent / abnormal · 0'}
              </button>
            ))}
          </div>
        </div>
      ))}
      {done && (
        <>
          <Result rows={[['BPP score', `${score} / 10`]]} />
          <p className={cx('rounded-xl px-3 py-2 text-sm font-bold', tone[band === 'normal' ? 'low' : band === 'equivocal' ? 'intermediate' : 'high'])}>
            {band === 'normal' ? '8 or 10: normal' : band === 'equivocal' ? '6: equivocal' : '4 or less: abnormal'}
          </p>
          {v.fluid === false && <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-700">Oligohydramnios: evaluate further whatever the total score</p>}
        </>
      )}
      <p className="text-xs leading-relaxed text-navy-500">
        Criteria and bands from ACOG (Practice Bulletin 9, as summarised by AAFP). Oligohydramnios = no vertical pocket over 2 cm, or AFI 5 cm or less.
        <CitationChips refs={[{ guidelineId: 'acog-pb9-aafp' }]} />
      </p>
    </Panel>
  );
}

// ----------------------------------------------------------------------------------- GTN

interface GtnState {
  age: string;
  months: string;
  hcg: string;
  antecedent?: number;
  size?: number;
  site?: number;
  count?: number;
  chemo?: number;
}

export function GtnCalc() {
  const s = useClearable<GtnState>({ age: '', months: '', hcg: '' });
  const v = s.value;
  const set = (p: Partial<GtnState>) => s.set((o) => ({ ...o, ...p }));
  const typed = (x: string) => (x.trim() === '' ? null : Number(x));
  const age = typed(v.age);
  const months = typed(v.months);
  const hcg = typed(v.hcg);
  const parts = [age !== null ? gtnAgePoints(age) : null, months !== null ? gtnIntervalPoints(months) : null, hcg !== null ? gtnHcgPoints(hcg) : null, v.antecedent ?? null, v.size ?? null, v.site ?? null, v.count ?? null, v.chemo ?? null];
  const answered = parts.filter((x) => x !== null).length;
  const total = parts.reduce<number>((a, b) => a + (b ?? 0), 0);
  const risk = gtnRisk(total);
  const dirty = v.age !== '' || v.months !== '' || v.hcg !== '' || [v.antecedent, v.size, v.site, v.count, v.chemo].some((x) => x !== undefined);
  const pts = (n: number | null) => (n === null ? '' : `${n} pt${n === 1 ? '' : 's'}`);
  return (
    <Panel title="GTN prognostic score (FIGO / WHO)">
      <div className="flex items-center justify-between gap-2">
        <span className={cx('rounded-full px-3 py-1 text-xs font-extrabold', tone[risk.level])}>
          Score {total} · {total >= 7 ? 'High risk' : 'Low risk'}
          {answered < 8 ? ` (${answered}/8)` : ''}
        </span>
        <ClearUndo dirty={dirty} onClear={s.clear} onUndo={s.undo} canUndo={s.canUndo} />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <label className="block">
          <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-navy-400">Age (yr)</span>
          <input type="number" inputMode="numeric" value={v.age} onChange={(e) => set({ age: e.target.value })} className={inputCls} />
          <span className="mt-0.5 block text-[11px] font-bold text-teal-700 dark:text-teal-200">{pts(parts[0])}</span>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-navy-400">Interval (mo)</span>
          <input type="number" inputMode="decimal" value={v.months} onChange={(e) => set({ months: e.target.value })} className={inputCls} />
          <span className="mt-0.5 block text-[11px] font-bold text-teal-700 dark:text-teal-200">{pts(parts[1])}</span>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-navy-400">hCG (IU/L)</span>
          <input type="number" inputMode="numeric" value={v.hcg} onChange={(e) => set({ hcg: e.target.value })} className={inputCls} />
          <span className="mt-0.5 block text-[11px] font-bold text-teal-700 dark:text-teal-200">{pts(parts[2])}</span>
        </label>
      </div>
      <p className="-mt-1 text-xs text-navy-500">Interval = months from the index (antecedent) pregnancy to the start of treatment. hCG = pre-treatment serum level.</p>
      <Pick label="Antecedent pregnancy" value={v.antecedent} onChange={(antecedent) => set({ antecedent })} options={[[0, 'Mole', 0], [1, 'Abortion', 1], [2, 'Term', 2]]} />
      <Pick label="Largest tumour incl. uterus" value={v.size} onChange={(size) => set({ size })} options={[[0, 'Under 3 cm', 0], [1, '3–4 cm', 1], [2, '5 cm or more', 2]]} />
      <Pick label="Site of metastases" value={v.site} onChange={(site) => set({ site })} options={[[0, 'None / lung', 0], [1, 'Spleen, kidney', 1], [2, 'GI tract', 2], [4, 'Brain, liver', 4]]} info="Score the highest-scoring site present." />
      <Pick label="Number of metastases" value={v.count} onChange={(count) => set({ count })} options={[[0, 'None', 0], [1, '1–4', 1], [2, '5–8', 2], [4, 'Over 8', 4]]} />
      <Pick label="Previous failed chemotherapy" value={v.chemo} onChange={(chemo) => set({ chemo })} options={[[0, 'None', 0], [2, 'Single drug', 2], [4, '2 or more drugs', 4]]} />
      <Result rows={[['FIGO / WHO score', `${total}${answered < 8 ? ` (${8 - answered} item${8 - answered === 1 ? '' : 's'} left)` : ''}`]]} />
      <p className={cx('rounded-xl px-3 py-2 text-sm font-bold', tone[risk.level])}>{risk.text}</p>
      <p className="text-xs leading-relaxed text-navy-500">
        Report as FIGO stage:score (e.g. II:4). Placental-site and epithelioid trophoblastic tumours are not scored.
        <CitationChips refs={[{ guidelineId: 'figo-gtd-2021', locator: 'Table 2' }, { guidelineId: 'eottd-gtd-2020' }]} />
      </p>
      <Link to="/topics/gestational-trophoblastic-disease" className="block text-sm font-bold text-teal-700">Open GTD topic →</Link>
    </Panel>
  );
}

// ----------------------------------------------------------------------------------- Swede

export function SwedeCalc() {
  const s = useClearable<Record<string, number>>({});
  const v = s.value;
  const answered = Object.keys(v).length;
  const total = Object.values(v).reduce((a, b) => a + b, 0);
  const band = swedeBand(total);
  return (
    <Panel title="Swede score (colposcopy)">
      <div className="flex items-center justify-between gap-2">
        <span className={cx('rounded-full px-3 py-1 text-xs font-extrabold', answered < 5 ? 'bg-bg text-navy-500' : tone[band.level])}>
          Score {total}/10{answered < 5 ? ` (${answered}/5)` : ''}
        </span>
        <ClearUndo dirty={answered > 0} onClear={s.clear} onUndo={s.undo} canUndo={s.canUndo} />
      </div>
      {SWEDE_ITEMS.map((i) => (
        <Pick key={i.id} stack label={i.label} value={v[i.id]} onChange={(n) => s.set((o) => ({ ...o, [i.id]: n }))} options={i.options.map((l, n) => [n, l, n] as [number, string, number])} />
      ))}
      {answered === 5 && (
        <>
          <Result rows={[['Swede score', `${total} / 10`]]} />
          <p className={cx('rounded-xl px-3 py-2 text-sm font-bold', tone[band.level])}>{band.text}</p>
        </>
      )}
      <p className="text-xs leading-relaxed text-navy-500">
        Swede score (Strander 2005) as printed in a 2022 study; no society guideline prints cut-offs. That study took 5 or more as high-grade suspicion; at 8 or more, specificity for CIN2+ was 100% (sensitivity 60%). Always follow your colposcopy unit&apos;s protocol.
        <CitationChips refs={[{ guidelineId: 'swede-ifcpc-2022', locator: 'Chart 2' }]} />
      </p>
      <Link to="/topics/cervical-screening" className="block text-sm font-bold text-teal-700">Open Cervical screening topic →</Link>
    </Panel>
  );
}
