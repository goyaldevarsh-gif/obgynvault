import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CitationChips } from '@/components/content';
import { cx } from '@/lib/format';
import { Panel, Result, inputCls } from '@/pages/CalculatorsPage';
import { ClearUndo, useClearable } from '@/pages/MoreCalcs';
import { Pick, tone } from '@/pages/ScoreCalcs';
import { CARPREG_ITEMS, IOTA_B, IOTA_M, MFG_ITEMS, PUQE_ITEMS, carpreg2, flammScore, iotaResult, omqSofa, popqStage, puqeBand } from '@/lib/calcs';
import type { Citation } from '@/types/content';

/** Classification scores added 2026-12-25: omqSOFA, Flamm, POP-Q stage, PUQE-24, modified Ferriman–Gallwey, IOTA simple rules, CARPREG II. */

type Level = keyof typeof tone;

function Head({ badge, level, s, dirty }: { badge: string; level?: Level; s: { clear: () => void; undo: () => void; canUndo: boolean }; dirty: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className={cx('rounded-full px-3 py-1 text-xs font-extrabold', level ? tone[level] : 'bg-bg text-navy-500')}>{badge}</span>
      <ClearUndo dirty={dirty} onClear={s.clear} onUndo={s.undo} canUndo={s.canUndo} />
    </div>
  );
}

function Note({ text, refs, slug, topic }: { text: string; refs: Citation[]; slug: string; topic: string }) {
  return (
    <>
      <p className="text-xs leading-relaxed text-navy-500">
        {text} <span className="font-bold text-amber-700">Added 25 Dec 2026, not yet verified.</span>
        <CitationChips refs={refs} />
      </p>
      <Link to={`/topics/${slug}`} className="block text-sm font-bold text-teal-700 dark:text-teal-200">Open {topic} topic →</Link>
    </>
  );
}

const Verdict = ({ level, children }: { level: Level; children: string }) => <p className={cx('rounded-xl px-3 py-2 text-sm font-bold', tone[level])}>{children}</p>;

/** Tick list: each row toggles on and off. */
function Ticks({ label, items, on, toggle, bad }: { label?: string; items: { id: string; label: string; points?: number }[]; on: string[]; toggle: (id: string) => void; bad?: boolean }) {
  return (
    <div>
      {label && <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-navy-400">{label}</p>}
      <div className="grid gap-1.5">
        {items.map((i) => {
          const sel = on.includes(i.id);
          return (
            <button key={i.id} type="button" aria-pressed={sel} onClick={() => toggle(i.id)} className={cx('flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-[13.5px] font-semibold leading-tight', sel ? (bad ? 'bg-alert-solid text-white' : 'bg-teal-solid text-white') : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>
              <span>{i.label}</span>
              {i.points !== undefined && <span className={cx('shrink-0 rounded px-1.5 text-xs font-extrabold', sel ? 'bg-white/20' : 'bg-navy-100/60 text-navy-500')}>{i.points}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const flip = (id: string) => (o: string[]) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]);

// ------------------------------------------------------------------------------- omqSOFA

export function OmqSofaCalc() {
  const s = useClearable<{ sbp?: boolean; rr?: boolean; mental?: boolean }>({});
  const v = s.value;
  const n = Object.keys(v).length;
  const r = omqSofa({ sbp: !!v.sbp, rr: !!v.rr, mental: !!v.mental });
  const show = n === 3 || r.positive;
  const row = (k: 'sbp' | 'rr' | 'mental', label: string, no: string, yes: string) => (
    <Pick label={label} value={v[k] === undefined ? undefined : v[k] ? 1 : 0} onChange={(x) => s.set((o) => ({ ...o, [k]: x === 1 }))} options={[[0, no, 0], [1, yes, 1]]} />
  );
  return (
    <Panel title="omqSOFA (sepsis screen)">
      <Head badge={show ? `Score ${r.score}/3` : `${n} of 3 marked`} level={show ? (r.positive ? 'high' : 'low') : undefined} s={s} dirty={n > 0} />
      {row('sbp', 'Systolic BP', '90 mmHg or more', 'Under 90 mmHg')}
      {row('rr', 'Respiratory rate', 'Under 25 a minute', '25 or more a minute')}
      {row('mental', 'Mental state', 'Alert', 'Not alert')}
      {show && <Verdict level={r.positive ? 'high' : 'low'}>{r.positive ? 'Positive: call for senior review now' : 'Negative on this screen. Keep assessing if you suspect infection.'}</Verdict>}
      <Note text="Positive = 2 or more, or altered mentation alone. A quick screen only: it does not rule out sepsis." refs={[{ guidelineId: 'lit-omqsofa-2019', locator: 'Table 1' }]} slug="intrapartum-fever-sepsis" topic="Intrapartum fever and sepsis" />
    </Panel>
  );
}

// ------------------------------------------------------------------------------- Flamm

interface FlammState { age?: number; vb?: 'both' | 'after' | 'before' | 'none'; ind?: number; eff?: 'over75' | '25to75' | 'under25'; dil?: number }

export function FlammCalc() {
  const s = useClearable<FlammState>({});
  const v = s.value;
  const set = (p: Partial<FlammState>) => s.set((o) => ({ ...o, ...p }));
  const n = Object.keys(v).length;
  const total = flammScore({ under40: v.age === 2, vaginalBirth: v.vb ?? 'none', otherIndication: v.ind === 1, effacement: v.eff ?? 'under25', dilated4: v.dil === 1 });
  return (
    <Panel title="Flamm score (VBAC on admission)">
      <Head badge={`Score ${total}/10${n < 5 ? ` (${n}/5)` : ''}`} s={s} dirty={n > 0} />
      <Pick label="Age" value={v.age} onChange={(age) => set({ age })} options={[[2, 'Under 40', 2], [0, '40 or older', 0]]} />
      <Pick label="Previous vaginal birth" value={v.vb} onChange={(vb) => set({ vb })} options={[['both', 'Before and after the first caesarean', 4], ['after', 'After the first caesarean', 2], ['before', 'Before the first caesarean', 1], ['none', 'None', 0]]} />
      <Pick label="Reason for the first caesarean" value={v.ind} onChange={(ind) => set({ ind })} options={[[0, 'Failure to progress', 0], [1, 'Any other reason', 1]]} />
      <Pick label="Effacement now" value={v.eff} onChange={(eff) => set({ eff })} options={[['under25', 'Under 25%', 0], ['25to75', '25–75%', 1], ['over75', 'Over 75%', 2]]} />
      <Pick label="Dilatation now" value={v.dil} onChange={(dil) => set({ dil })} options={[[0, 'Under 4 cm', 0], [1, '4 cm or more', 1]]} />
      {n === 5 && <Result rows={[['Flamm score', `${total} / 10`]]} />}
      <Note text="A higher score means a better chance of vaginal birth; a total of 3 is about 60%. It helps counselling and does not decide who can have VBAC." refs={[{ guidelineId: 'lit-flamm-aafp-2007', locator: 'Table 2' }]} slug="vbac" topic="VBAC" />
    </Panel>
  );
}

// ------------------------------------------------------------------------------- CARPREG II

export function CarpregCalc() {
  const s = useClearable<string[]>([]);
  const { score, risk } = carpreg2(s.value);
  const level: Level = score > 4 ? 'high' : score >= 2 ? 'intermediate' : 'low';
  return (
    <Panel title="CARPREG II (heart disease)">
      <Head badge={`Score ${score}`} level={level} s={s} dirty={s.value.length > 0} />
      <Ticks label="Tick all that apply" items={CARPREG_ITEMS} on={s.value} toggle={(id) => s.set(flip(id))} />
      <Result rows={[['Score', String(score)], ['Risk of a cardiac event', `about ${risk}%`]]} />
      <Note text="0–1 point 5%, 2 points 10%, 3 points 15%, 4 points 22%, over 4 points 41%. Use with the mWHO class, not instead of it." refs={[{ guidelineId: 'lit-carpreg2', locator: 'Table 3' }]} slug="heart-disease-pregnancy" topic="Heart disease" />
    </Panel>
  );
}

// ------------------------------------------------------------------------------- PUQE

export function PuqeCalc() {
  const s = useClearable<Record<string, number>>({});
  const v = s.value;
  const n = Object.keys(v).length;
  const total = Object.values(v).reduce((a, b) => a + b, 0);
  const band = puqeBand(total);
  const level: Level = band === 'severe' ? 'high' : band === 'moderate' ? 'intermediate' : 'low';
  return (
    <Panel title="PUQE-24 (vomiting in pregnancy)">
      <Head badge={n === 3 ? `Score ${total}/15 · ${band}` : `${n} of 3 marked`} level={n === 3 ? level : undefined} s={s} dirty={n > 0} />
      <p className="text-[13.5px] text-navy-600">Think of the last 24 hours.</p>
      {PUQE_ITEMS.map((i) => (
        <Pick key={i.id} label={i.label} value={v[i.id]} onChange={(x) => s.set((o) => ({ ...o, [i.id]: x }))} options={i.options.map((l, k) => [k + 1, l, k + 1] as [number, string, number])} />
      ))}
      {n === 3 && <Verdict level={level}>{band === 'mild' ? '6 or less: mild' : band === 'moderate' ? '7–12: moderate' : '13–15: severe'}</Verdict>}
      <Note text="Bands from NHS Borders. FOGSI calls a score of 12 or more severe." refs={[{ guidelineId: 'nhs-borders-nvp-2026', locator: 'PUQE-24' }, { guidelineId: 'fogsi-nvp-gcpr', locator: 'Annexure 2, p.7' }]} slug="hyperemesis-gravidarum" topic="Hyperemesis" />
    </Panel>
  );
}

// ------------------------------------------------------------------------------- mFG

export function MfgCalc() {
  const s = useClearable<Record<string, number>>({});
  const v = s.value;
  const n = Object.keys(v).length;
  const total = Object.values(v).reduce((a, b) => a + b, 0);
  return (
    <Panel title="Modified Ferriman–Gallwey score">
      <Head badge={`Score ${total}/36${n < 9 ? ` (${n}/9)` : ''}`} s={s} dirty={n > 0} />
      {MFG_ITEMS.map((i) => (
        <Pick key={i.id} stack label={i.label} value={v[i.id]} onChange={(x) => s.set((o) => ({ ...o, [i.id]: x }))} options={[[0, 'No terminal hair', 0], ...i.options.map((l, k) => [k + 1, l, k + 1] as [number, string, number])]} />
      ))}
      {n === 9 && <Result rows={[['mFG score', `${total} / 36`], ['FOGSI grade', total === 0 ? 'None' : total < 4 ? 'Mild' : total < 8 ? 'Moderate' : 'Severe']]} />}
      <Note text="Count thick, dark (terminal) hair only. FOGSI: under 4 mild, 4–7 moderate, 8 or more severe. The International PCOS guideline takes 4–6 or more as hirsutism, by ethnicity." refs={[{ guidelineId: 'lit-mfg-india-2020', locator: 'Table 1' }, { guidelineId: 'fogsi-pcos', locator: '3.3' }]} slug="pcos" topic="PCOS" />
    </Panel>
  );
}

// ------------------------------------------------------------------------------- IOTA

export function IotaCalc() {
  const s = useClearable<string[]>([]);
  const b = s.value.filter((x) => x.startsWith('B')).length;
  const m = s.value.filter((x) => x.startsWith('M')).length;
  const r = iotaResult(b, m);
  const any = b + m > 0;
  const level: Level = r === 'benign' ? 'low' : r === 'malignant' ? 'high' : 'intermediate';
  return (
    <Panel title="IOTA simple rules (ovarian mass)">
      <Head badge={any ? `${b} B · ${m} M` : 'Tick what you see on scan'} level={any ? level : undefined} s={s} dirty={any} />
      <Ticks label="Benign (B) features" items={IOTA_B.map((l, i) => ({ id: `B${i + 1}`, label: l }))} on={s.value} toggle={(id) => s.set(flip(id))} />
      <Ticks bad label="Malignant (M) features" items={IOTA_M.map((l, i) => ({ id: `M${i + 1}`, label: l }))} on={s.value} toggle={(id) => s.set(flip(id))} />
      {any && <Verdict level={level}>{r === 'benign' ? 'Only B features: likely benign' : r === 'malignant' ? 'M features only: likely malignant, refer to gynae-oncology' : 'Both B and M features: cannot classify, refer to an expert in gynaecological ultrasound'}</Verdict>}
      <Note text="If no feature fits, the mass also cannot be classified. RCOG refers any woman with an M feature to gynae-oncology." refs={[{ guidelineId: 'iota-simple-rules', locator: 'Table 1' }, { guidelineId: 'rcog-gtg-62', locator: '5.2' }]} slug="ovarian-cyst-adnexal-mass" topic="Ovarian cyst" />
    </Panel>
  );
}

// ------------------------------------------------------------------------------- POP-Q

const POPQ: { k: 'Aa' | 'Ba' | 'C' | 'Ap' | 'Bp' | 'D' | 'tvl'; hint: string }[] = [
  { k: 'Aa', hint: 'Front wall' },
  { k: 'Ba', hint: 'Front, lowest' },
  { k: 'C', hint: 'Cervix / vault' },
  { k: 'Ap', hint: 'Back wall' },
  { k: 'Bp', hint: 'Back, lowest' },
  { k: 'D', hint: 'Fornix' },
  { k: 'tvl', hint: 'Vaginal length' },
];
const STAGE = ['Stage 0: no prolapse', 'Stage I: more than 1 cm above the hymen', 'Stage II: within 1 cm of the hymen', 'Stage III: more than 1 cm below the hymen', 'Stage IV: complete or nearly complete eversion'];

export function PopqCalc() {
  const s = useClearable<Partial<Record<(typeof POPQ)[number]['k'], string>>>({});
  const [focus, setFocus] = useState<string | null>(null);
  const v = s.value;
  const num = (k: keyof typeof v) => {
    const t = (v[k] ?? '').trim();
    return t === '' || Number.isNaN(Number(t)) ? undefined : Number(t);
  };
  const Aa = num('Aa'), Ba = num('Ba'), Ap = num('Ap'), Bp = num('Bp'), C = num('C'), D = num('D'), tvl = num('tvl');
  const complete = Aa !== undefined && Ba !== undefined && Ap !== undefined && Bp !== undefined && C !== undefined && tvl !== undefined;
  const bad =
    [Aa, Ap].some((x) => x !== undefined && (x < -3 || x > 3)) ? 'Aa and Ap can only be −3 to +3.' :
    tvl !== undefined && tvl <= 0 ? 'Vaginal length must be more than 0.' :
    tvl !== undefined && [Ba, Bp, C, D].some((x) => x !== undefined && Math.abs(x) > tvl) ? 'A point cannot be further than the vaginal length.' : null;
  const stage = complete && !bad ? popqStage({ Aa, Ba, Ap, Bp, C, D, tvl }) : null;
  const dirty = Object.values(v).some((x) => x);
  return (
    <Panel title="POP-Q stage">
      <Head badge={stage === null ? 'Enter the points in cm' : `Stage ${['0', 'I', 'II', 'III', 'IV'][stage]}`} level={stage === null ? undefined : stage >= 3 ? 'high' : stage === 2 ? 'intermediate' : 'low'} s={s} dirty={dirty} />
      <p className="text-[13.5px] text-navy-600">The hymen is 0. Above it is minus, below it is plus. Tap ± to change the sign.</p>
      <div className="grid grid-cols-3 gap-2">
        {POPQ.map(({ k, hint }) => (
          <div key={k}>
            <label htmlFor={`popq-${k}`} className="mb-1 block text-xs font-bold text-navy-500">{k} <span className="font-medium text-navy-400">{hint}</span></label>
            <div className="flex gap-1">
              {k !== 'tvl' && (
                <button type="button" aria-label={`Change sign of ${k}`} onClick={() => { const t = v[k] ?? ''; s.set((o) => ({ ...o, [k]: t.startsWith('-') ? t.slice(1) : `-${t}` })); document.getElementById(`popq-${k}`)?.focus(); }} className="w-8 shrink-0 rounded-lg bg-bg text-sm font-extrabold text-navy-600 ring-1 ring-navy-100">±</button>
              )}
              <input id={`popq-${k}`} type="text" inputMode="decimal" value={v[k] ?? ''} placeholder={focus === k ? '' : k === 'tvl' ? '9' : '−3'} onFocus={() => setFocus(k)} onBlur={() => setFocus(null)} onChange={(e) => { const t = e.target.value.replace('−', '-').replace(/[^\d.-]/g, ''); s.set((o) => ({ ...o, [k]: t })); }} className={cx(inputCls, 'min-w-0 px-2')} />
            </div>
          </div>
        ))}
      </div>
      {bad && <Verdict level="intermediate">{bad}</Verdict>}
      {stage !== null && <Verdict level={stage >= 3 ? 'high' : stage === 2 ? 'intermediate' : 'low'}>{STAGE[stage]}</Verdict>}
      <Note text="The lowest point sets the stage. Leave D empty after hysterectomy. Stage 0 = Aa, Ba, Ap and Bp all −3, with C or D within 2 cm of the vaginal length." refs={[{ guidelineId: 'iuga-ics-pop-2016', locator: 'pp.659–662' }]} slug="pelvic-organ-prolapse" topic="Prolapse" />
    </Panel>
  );
}
