import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { CitationChips } from '@/components/content';
import { cx } from '@/lib/format';
import { CALCULATORS, CALC_GROUPS, type CalcKey } from '@/config/calculators';

/**
 * Phase 4 calculators. Only standard arithmetic or scores; any interpretation, formula or limit
 * shown is taken from a cited ObGynVault topic (oxytocin rate and Ganzoni iron are arithmetic on
 * cited regimens, not new dose advice).
 */

const DAY = 86_400_000;
const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
const parse = (s: string) => (s ? new Date(s + 'T00:00:00') : null);
const fmt = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const ga = (days: number) => `${Math.floor(days / 7)} weeks ${days % 7} days`;

export default function CalculatorsPage() {
  const [params, setParams] = useSearchParams();
  const c = params.get('c') as CalcKey | null;
  const calc = c && CALCULATORS.some((x) => x.key === c) ? c : null;
  const open = (k: CalcKey | null) => setParams(k ? { c: k } : {}, { replace: !!calc && !!k });
  useEffect(() => {
    if (calc) document.getElementById(`calc-${calc}`)?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [calc]);
  return (
    <div>
      <PageHeader title="Calculators" subtitle={calc ? undefined : 'Quick bedside maths, each linked to its guideline source.'} />
      <div className="space-y-4 px-4 md:px-6">
        {!calc ? (
          <>
            {CALC_GROUPS.map((g) => (
              <section key={g}>
                <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-navy-400">{g}</h2>
                <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
                  {CALCULATORS.filter((x) => x.group === g).map((x) => {
                    const Icon = x.icon;
                    return (
                      <button key={x.key} type="button" onClick={() => open(x.key)} className="group flex flex-col gap-2.5 rounded-2xl bg-surface p-3.5 text-left shadow-card ring-1 ring-navy-100/60 transition hover:ring-teal/50">
                        <span className="flex items-center justify-between">
                          <span className="grid size-10 place-items-center rounded-xl bg-teal-50 text-teal-700"><Icon className="size-5" aria-hidden /></span>
                          <ChevronRight className="size-4 text-navy-300 group-hover:text-teal" aria-hidden />
                        </span>
                        <span>
                          <span className="block text-[14.5px] font-bold leading-tight text-navy">{x.label}</span>
                          <span className="mt-0.5 block text-xs text-navy-500">{x.hint}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
          </>
        ) : (
          <>
            <button type="button" onClick={() => open(null)} className="flex items-center gap-1 text-sm font-bold text-teal-700">
              <ChevronLeft className="size-4" aria-hidden /> All calculators
            </button>
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
              {CALCULATORS.map((x) => {
                const Icon = x.icon;
                return (
                  <button
                    key={x.key}
                    id={`calc-${x.key}`}
                    type="button"
                    onClick={() => open(x.key)}
                    className={cx(
                      'flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold transition',
                      calc === x.key ? 'bg-teal text-white' : 'bg-surface text-navy-600 ring-1 ring-navy-100',
                    )}
                  >
                    <Icon className="size-4" aria-hidden /> {x.label}
                  </button>
                );
              })}
            </div>
            {calc === 'dates' && <DatesCalc />}
            {calc === 'scan' && <ScanCalc />}
            {calc === 'ogtt' && <OgttCalc />}
            {calc === 'oxytocin' && <OxytocinCalc />}
            {calc === 'iron' && <IronCalc />}
            {calc === 'shock' && <ShockCalc />}
            {calc === 'bishop' && <BishopCalc />}
            {calc === 'rmi' && <RmiCalc />}
            {calc === 'bmi' && <BmiCalc />}
            {calc === 'efw' && <EfwCalc />}
            {calc === 'apgar' && <ApgarCalc />}
          </>
        )}
        <p className="text-xs leading-relaxed text-navy-400">Calculators support, and do not replace, clinical judgement. Check every result before acting on it.</p>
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

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-navy-400">{label}</span>
      {children}
    </label>
  );
}

const inputCls = 'h-11 w-full rounded-xl bg-bg px-3 text-[15px] font-semibold text-navy ring-1 ring-navy-100 outline-none focus:ring-teal';

function Result({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-teal/15 overflow-hidden rounded-xl bg-teal-50 ring-1 ring-teal/20">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-baseline justify-between gap-3 px-3 py-2.5">
          <dt className="text-sm text-navy-600">{k}</dt>
          <dd className="whitespace-nowrap text-right text-[15px] font-extrabold text-navy">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function OnDate({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Field label="POG on date (leave blank for today)">
      <input type="date" value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} />
    </Field>
  );
}

function DatesCalc() {
  const [lmp, setLmp] = useState('');
  const [cycle, setCycle] = useState('28');
  const [on, setOn] = useState('');
  const ref = parse(on) ?? today();
  const d = parse(lmp);
  const adj = Math.max(-7, Math.min(14, (Number(cycle) || 28) - 28));
  const edd = d ? new Date(d.getTime() + (280 + adj) * DAY) : null;
  const days = d ? Math.round((ref.getTime() - d.getTime()) / DAY) - adj : 0;
  return (
    <Panel title="Due date from last menstrual period">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="First day of LMP">
          <input type="date" value={lmp} onChange={(e) => setLmp(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Usual cycle length (days)">
          <input type="number" inputMode="numeric" min={21} max={42} value={cycle} onChange={(e) => setCycle(e.target.value)} className={inputCls} />
        </Field>
      </div>
      <OnDate value={on} onChange={setOn} />
      {edd && (
        <Result
          rows={[
            ['Expected date of delivery', fmt(edd)],
            [on ? `POG on ${fmt(ref)}` : 'POG today', days >= 0 && days < 315 ? ga(days) : '—'],
            ['37 weeks (term) on', fmt(new Date(edd.getTime() - 21 * DAY))],
          ]}
        />
      )}
      <p className="text-xs text-navy-500">Naegele&apos;s rule: LMP + 280 days, adjusted by (cycle length − 28) days. An early dating scan, when available, is more accurate.</p>
    </Panel>
  );
}

function ScanCalc() {
  const [date, setDate] = useState('');
  const [w, setW] = useState('');
  const [dd, setDd] = useState('0');
  const [on, setOn] = useState('');
  const ref = parse(on) ?? today();
  const d = parse(date);
  const gaDays = Number(w) * 7 + Number(dd || 0);
  const valid = d && w !== '' && gaDays > 0 && gaDays < 300;
  const now = valid ? Math.round((ref.getTime() - d!.getTime()) / DAY) + gaDays : 0;
  const edd = valid ? new Date(d!.getTime() + (280 - gaDays) * DAY) : null;
  return (
    <Panel title="Gestational age from a dating scan">
      <Field label="Date of scan">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="GA on scan: weeks">
          <input type="number" inputMode="numeric" min={4} max={42} value={w} onChange={(e) => setW(e.target.value)} className={inputCls} />
        </Field>
        <Field label="+ days">
          <input type="number" inputMode="numeric" min={0} max={6} value={dd} onChange={(e) => setDd(e.target.value)} className={inputCls} />
        </Field>
      </div>
      <OnDate value={on} onChange={setOn} />
      {edd && <Result rows={[[on ? `POG on ${fmt(ref)}` : 'POG today', now >= 0 && now < 315 ? ga(now) : '—'], ['Expected date of delivery', fmt(edd)]]} />}
    </Panel>
  );
}

function ShockCalc() {
  const [hr, setHr] = useState('');
  const [sbp, setSbp] = useState('');
  const si = Number(hr) > 0 && Number(sbp) > 0 ? Number(hr) / Number(sbp) : null;
  const band =
    si === null ? null : si >= 1.7 ? ['High risk of adverse outcome', 'bg-alert-50 text-alert'] : si >= 1.4 ? ['Needs urgent aggressive treatment', 'bg-alert-50 text-alert'] : si >= 0.9 ? ['Risk of needing transfusion', 'bg-amber-50 text-amber-700'] : ['Within the normal range in pregnancy (0.7–0.9)', 'bg-teal-50 text-teal-700'];
  return (
    <Panel title="Obstetric shock index">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Heart rate (/min)">
          <input type="number" inputMode="numeric" value={hr} onChange={(e) => setHr(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Systolic BP (mmHg)">
          <input type="number" inputMode="numeric" value={sbp} onChange={(e) => setSbp(e.target.value)} className={inputCls} />
        </Field>
      </div>
      {si !== null && band && (
        <>
          <Result rows={[['Shock index (HR ÷ SBP)', si.toFixed(2)]]} />
          <p className={cx('rounded-xl px-3 py-2 text-sm font-bold', band[1])}>{band[0]}</p>
        </>
      )}
      <p className="text-xs text-navy-500">
        Thresholds from the FOGSI PPH protocol, as summarised in the Postpartum Haemorrhage review. A heart rate over 100/min is the earliest warning sign.
        <CitationChips refs={[{ guidelineId: 'fogsi-pph', locator: 'Shock classification' }]} />
      </p>
    </Panel>
  );
}

const BISHOP: { key: string; label: string; options: string[] }[] = [
  { key: 'dil', label: 'Cervical dilatation (cm)', options: ['Closed', '1–2', '3–4', '≥5'] },
  { key: 'eff', label: 'Effacement (%)', options: ['0–30', '40–50', '60–70', '≥80'] },
  { key: 'stn', label: 'Station', options: ['−3', '−2', '−1 / 0', '+1 / +2'] },
  { key: 'con', label: 'Consistency', options: ['Firm', 'Medium', 'Soft'] },
  { key: 'pos', label: 'Position', options: ['Posterior', 'Mid', 'Anterior'] },
];

function BishopCalc() {
  const [v, setV] = useState<Record<string, number>>({});
  const total = Object.values(v).reduce((a, b) => a + b, 0);
  const done = Object.keys(v).length === BISHOP.length;
  return (
    <Panel title="Bishop score">
      {BISHOP.map((row) => (
        <div key={row.key}>
          <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-navy-400">{row.label}</p>
          <div className="grid grid-cols-4 gap-1.5">
            {row.options.map((o, i) => (
              <button
                key={o}
                type="button"
                onClick={() => setV((s) => ({ ...s, [row.key]: i }))}
                className={cx('rounded-lg px-1 py-2 text-xs font-bold', v[row.key] === i ? 'bg-teal text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}
              >
                {o}
                <span className="block text-[10px] font-semibold opacity-70">{i}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <Result rows={[['Total score', done ? `${total} / 13` : `${total} (incomplete)`]]} />
      <p className="text-xs text-navy-500">
        Standard Bishop score (0–13). NICE uses a score of 6 or less vs more than 6 to choose the induction method; ACOG notes thresholds of 3 to 8 have been used.
        <CitationChips refs={[{ guidelineId: 'nice-ng207', locator: '1.3.4, 1.3.7–1.3.9' }, { guidelineId: 'acog-cpg-9' }]} />
      </p>
    </Panel>
  );
}

function BmiCalc() {
  const [wt, setWt] = useState('');
  const [ht, setHt] = useState('');
  const m = Number(ht) / 100;
  const bmi = Number(wt) > 0 && m > 0.5 ? Number(wt) / (m * m) : null;
  return (
    <Panel title="Body mass index">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Weight (kg)">
          <input type="number" inputMode="decimal" value={wt} onChange={(e) => setWt(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Height (cm)">
          <input type="number" inputMode="decimal" value={ht} onChange={(e) => setHt(e.target.value)} className={inputCls} />
        </Field>
      </div>
      {bmi !== null && <Result rows={[['BMI', `${bmi.toFixed(1)} kg/m²`]]} />}
      <p className="text-xs text-navy-500">
        Thresholds used in ObGynVault reviews: FOGSI PCOS lists BMI &gt;23 kg/m² as a risk factor in Indian adults and uses ≥25 kg/m² for metformin.
        <CitationChips refs={[{ guidelineId: 'fogsi-pcos', locator: 'Table 3, 7.2' }]} />
      </p>
    </Panel>
  );
}

const RMI_FEATURES = ['Multilocular', 'Solid areas', 'Metastases', 'Ascites', 'Bilateral'];

/** RMI I = U × M × CA-125 (scoring as in NHS GG&C 549 / 514, which follow RCOG). */
export function rmiScore(features: number, postmenopausal: boolean, ca125: number) {
  const u = features === 0 ? 0 : features === 1 ? 1 : 3;
  return u * (postmenopausal ? 3 : 1) * ca125;
}

function RmiCalc() {
  const [f, setF] = useState<Set<string>>(new Set());
  const [post, setPost] = useState<boolean | null>(null);
  const [ca, setCa] = useState('');
  const ready = post !== null && ca !== '' && Number(ca) >= 0;
  const rmi = ready ? rmiScore(f.size, post!, Number(ca)) : null;
  const toggle = (k: string) => setF((p) => { const n = new Set(p); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  return (
    <Panel title="Risk of Malignancy Index (RMI I)">
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-navy-400">Ultrasound features (1 point each)</p>
        <div className="flex flex-wrap gap-1.5">
          {RMI_FEATURES.map((k) => (
            <button key={k} type="button" onClick={() => toggle(k)} className={cx('rounded-lg px-3 py-2 text-xs font-bold', f.has(k) ? 'bg-teal text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>{k}</button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-navy-400">Menopausal status</p>
        <div className="grid grid-cols-2 gap-1.5">
          {[['Premenopausal (M = 1)', false], ['Postmenopausal (M = 3)', true]].map(([l, v]) => (
            <button key={String(l)} type="button" onClick={() => setPost(v as boolean)} className={cx('rounded-lg px-2 py-2 text-xs font-bold', post === v ? 'bg-teal text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>{l as string}</button>
          ))}
        </div>
      </div>
      <Field label="CA-125 (IU/mL)">
        <input type="number" inputMode="decimal" value={ca} onChange={(e) => setCa(e.target.value)} className={inputCls} />
      </Field>
      {rmi !== null && (
        <>
          <Result rows={[['U score', `${f.size === 0 ? 0 : f.size === 1 ? 1 : 3} (${f.size} feature${f.size === 1 ? '' : 's'})`], ['RMI I', Math.round(rmi).toString()]]} />
          <p className={cx('rounded-xl px-3 py-2 text-sm font-bold', rmi >= 250 ? 'bg-alert-50 text-alert' : rmi >= 200 ? 'bg-amber-50 text-amber-700' : 'bg-teal-50 text-teal-700')}>
            {rmi >= 250 ? '250 or more: NICE refers to a specialist MDT (also above the 200 cut-off)' : rmi >= 200 ? '200 or more: high risk by the RCOG / NHS GG&C cut-off (below NICE 250)' : 'Under 200: low risk by RMI; follow the cyst pathway by size and features'}
          </p>
        </>
      )}
      <p className="text-xs text-navy-500">
        RMI I = U × M × CA-125. U = 0 (no features), 1 (one feature) or 3 (two or more). Any IOTA M-rule feature needs gynae-oncology referral whatever the RMI.
        <CitationChips refs={[{ guidelineId: 'nhs-ggc-549' }, { guidelineId: 'nice-cg122', locator: 'Ch. 1' }, { guidelineId: 'rcog-gtg-62', locator: '5.1–5.2' }]} />
      </p>
    </Panel>
  );
}

function OgttCalc() {
  const [v, setV] = useState('');
  const n = Number(v);
  const ok = v !== '' && n > 0;
  return (
    <Panel title="GDM: 75 g OGTT (single step, India)">
      <Field label="2-hour plasma glucose (mg/dL)">
        <input type="number" inputMode="numeric" value={v} onChange={(e) => setV(e.target.value)} className={inputCls} />
      </Field>
      {ok && (
        <p className={cx('rounded-xl px-3 py-2 text-sm font-bold', n >= 140 ? 'bg-alert-50 text-alert' : 'bg-teal-50 text-teal-700')}>
          {n >= 140 ? 'GDM (2-h ≥140 mg/dL): start MNT and exercise; see the GDM topic' : 'Not GDM by this test. If tested at the first visit, repeat at 24–28 weeks'}
        </p>
      )}
      <p className="text-xs text-navy-500">
        75 g glucose in the fasting or non-fasting state; venous plasma glucose 2 hours later. Targets once diagnosed: fasting under 95, 1-h after meals under 140, 2-h under 120 mg/dL.
        <CitationChips refs={[{ guidelineId: 'mohfw-gdm', locator: '§4.4–4.5, p.4–5' }, { guidelineId: 'fogsi-gdm', locator: 'p.6–7' }]} />
      </p>
    </Panel>
  );
}

const DROP_SETS = [
  { df: '20', name: 'Standard', sub: '20 drops/mL' },
  { df: '15', name: 'Macro', sub: '15 drops/mL' },
  { df: '60', name: 'Micro', sub: '60 drops/mL' },
] as const;

const OXY_MIXES = [
  { iu: '2.5', ml: '500' },
  { iu: '5', ml: '500' },
  { iu: '10', ml: '500' },
] as const;

function OxytocinCalc() {
  const [iu, setIu] = useState('5');
  const [ml, setMl] = useState('500');
  const [df, setDf] = useState('20');
  const [mode, setMode] = useState<'mu' | 'drops'>('mu');
  const [val, setVal] = useState('');
  const d = Number(df);
  const conc = Number(iu) > 0 && Number(ml) > 0 ? (Number(iu) * 1000) / Number(ml) : 0; // mU per mL
  const v = Number(val);
  const ok = conc > 0 && d > 0 && val !== '' && v > 0;
  // mL/min = drops/min ÷ drop factor; mU/min = mL/min × mU/mL
  const mu = mode === 'mu' ? v : (v / d) * conc;
  const mlMin = mu / conc;
  const mlh = mlMin * 60;
  const dpm = mlMin * d;
  const perDrop = conc > 0 && d > 0 ? conc / d : 0; // mU/min added by each 1 drop/min
  const fmt = (n: number) => (n >= 10 ? n.toFixed(0) : n.toFixed(1).replace(/\.0$/, ''));
  return (
    <Panel title="Oxytocin infusion rate">
      <div>
        <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-navy-400">Quick mix (IU / mL)</span>
        <div className="grid grid-cols-3 gap-1.5">
          {OXY_MIXES.map((m) => {
            const on = iu === m.iu && ml === m.ml;
            return (
              <button key={m.iu} type="button" onClick={() => { setIu(m.iu); setMl(m.ml); }} className={cx('h-9 rounded-full text-[13px] font-bold', on ? 'bg-navy text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>
                {m.iu} IU / {m.ml}
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid grid-cols-2 items-end gap-3">
        <Field label="Oxytocin (IU)">
          <input type="number" inputMode="decimal" value={iu} onChange={(e) => setIu(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Fluid (mL)">
          <input type="number" inputMode="numeric" value={ml} onChange={(e) => setMl(e.target.value)} className={inputCls} />
        </Field>
      </div>
      <div>
        <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-navy-400">IV set drop factor</span>
        <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="IV set drop factor">
          {DROP_SETS.map((s) => {
            const on = df === s.df;
            return (
              <button key={s.df} type="button" role="radio" aria-checked={on} onClick={() => setDf(s.df)} className={cx('flex h-14 flex-col items-center justify-center rounded-xl leading-tight', on ? 'bg-teal text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>
                <span className="text-sm font-extrabold">{s.sub}</span>
                <span className={cx('text-[11px] font-semibold', on ? 'text-white/85' : 'text-navy-400')}>{s.name}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs text-navy-500">Printed on the drip-set pack. Most adult sets are 20; micro (burette) sets are 60.</p>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {(['mu', 'drops'] as const).map((m) => (
          <button key={m} type="button" onClick={() => { setMode(m); setVal(''); }} className={cx('h-10 rounded-xl text-sm font-semibold', mode === m ? 'bg-teal text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>
            {m === 'mu' ? 'I know mU/min' : 'I know drops/min'}
          </button>
        ))}
      </div>
      <Field label={mode === 'mu' ? 'Dose (mU/min)' : 'Drip rate (drops/min)'}>
        <input type="number" inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} className={inputCls} />
      </Field>
      {ok && (
        <>
          <Result
            rows={[
              ['Dose', `${fmt(mu)} mU/min`],
              ['Drip rate', `${fmt(dpm)} drops/min`],
              ['Pump rate', `${mlh.toFixed(1)} mL/h`],
              ['Concentration', `${fmt(conc)} mU/mL`],
            ]}
          />
          {mu > 40 && <p className="rounded-xl bg-alert-50 px-3 py-2 text-sm font-bold text-alert">Above the FOGSI upper limit of 40 mU/min</p>}
        </>
      )}
      {perDrop > 0 && (
        <p className="rounded-xl bg-bg px-3 py-2 text-sm text-navy-600 ring-1 ring-navy-100">
          With this mix and set, <b className="text-navy">1 drop/min = {Number(perDrop.toFixed(2))} mU/min</b>
          {d === 60 && <> (on a micro set, drops/min = mL/h)</>}.
        </p>
      )}
      <p className="text-xs text-navy-500">
        Arithmetic only: drops/min = mU/min ÷ mU per mL × drop factor. FOGSI: low dose 1–2 mU/min, increase by 1–2 mU every 30 min; high dose 4–6 mU/min; upper limit 40 mU/min. MoHFW: 2.5 IU in 500 mL at 10 drops/min, increase by 10 drops every 30 min.
        <CitationChips refs={[{ guidelineId: 'fogsi-iol-gcpr', locator: '§6.1' }, { guidelineId: 'mohfw-uterotonics-2015', locator: 'pp. 7–8' }]} />
      </p>
    </Panel>
  );
}

function IronCalc() {
  const [wt, setWt] = useState('');
  const [hb, setHb] = useState('');
  const w = Number(wt);
  const h = Number(hb);
  const ok = w > 0 && h > 0 && h < 11;
  const base = 2.4 * w * (11 - h);
  const mohfw = base + (w < 35 ? 15 * w : 500);
  const fogsi = base + 1000;
  return (
    <Panel title="Total iron dose (Ganzoni)">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Weight (kg)">
          <input type="number" inputMode="decimal" value={wt} onChange={(e) => setWt(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Haemoglobin (g/dL)">
          <input type="number" inputMode="decimal" step="0.1" value={hb} onChange={(e) => setHb(e.target.value)} className={inputCls} />
        </Field>
      </div>
      {ok && (
        <Result
          rows={[
            ['MoHFW: wt × (11 − Hb) × 2.4 + ' + (w < 35 ? '15 mg/kg' : '500 mg'), `${Math.round(mohfw)} mg`],
            ['FOGSI: 2.4 × (11 − Hb) × wt + 1000 mg', `${Math.round(fogsi)} mg`],
          ]}
        />
      )}
      {h >= 11 && <p className="rounded-xl bg-teal-50 px-3 py-2 text-sm font-bold text-teal-700">Hb is 11 g/dL or more: no iron deficit by this formula</p>}
      <p className="text-xs text-navy-500">
        Target Hb 11 g/dL. FOGSI uses pre-pregnancy weight. The two Indian sources differ in the allowance for stores: use one consistently, and split the total by the product&apos;s maximum single dose. Not in the first trimester.
        <CitationChips refs={[{ guidelineId: 'mohfw-amb-training', locator: 'p.41' }, { guidelineId: 'fogsi-ida-gcpr', locator: '2.7' }]} />
      </p>
    </Panel>
  );
}

/** Hadlock 1985 (Am J Obstet Gynecol 151:333, Table II). Inputs in cm, result in grams. */
export function hadlockEfw(m: { bpd?: number; hc?: number; ac: number; fl: number }) {
  const { bpd, hc, ac, fl } = m;
  if (bpd && hc) return { model: 'BPD/HC/AC/FL', g: 10 ** (1.3596 - 0.00386 * ac * fl + 0.0064 * hc + 0.00061 * bpd * ac + 0.0424 * ac + 0.174 * fl) };
  if (hc) return { model: 'HC/AC/FL', g: 10 ** (1.326 - 0.00326 * ac * fl + 0.0107 * hc + 0.0438 * ac + 0.158 * fl) };
  if (bpd) return { model: 'BPD/AC/FL', g: 10 ** (1.335 - 0.0034 * ac * fl + 0.0316 * bpd + 0.0457 * ac + 0.1623 * fl) };
  return { model: 'AC/FL', g: 10 ** (1.304 + 0.05281 * ac + 0.1938 * fl - 0.004 * ac * fl) };
}

function EfwCalc() {
  const [v, setV] = useState({ bpd: '', hc: '', ac: '', fl: '' });
  const n = (k: keyof typeof v) => (Number(v[k]) > 0 ? Number(v[k]) : undefined);
  const ac = n('ac');
  const fl = n('fl');
  const r = ac && fl ? hadlockEfw({ bpd: n('bpd'), hc: n('hc'), ac, fl }) : null;
  const fields: [keyof typeof v, string][] = [['bpd', 'BPD (cm)'], ['hc', 'HC (cm)'], ['ac', 'AC (cm) *'], ['fl', 'FL (cm) *']];
  return (
    <Panel title="Estimated fetal weight (Hadlock)">
      <div className="grid grid-cols-2 gap-3">
        {fields.map(([k, label]) => (
          <Field key={k} label={label}>
            <input type="number" inputMode="decimal" step="0.1" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} className={inputCls} />
          </Field>
        ))}
      </div>
      {r && <Result rows={[['Estimated fetal weight', `${Math.round(r.g)} g`], ['Model used', r.model]]} />}
      <p className="text-xs text-navy-500">
        Enter measurements in centimetres (divide mm by 10). AC and FL are required; adding HC and BPD uses the fuller model. Ultrasound weight estimates carry an error of roughly 10–15%. Formula: Hadlock FP et al. Am J Obstet Gynecol 1985;151:333–337, Table II.
      </p>
    </Panel>
  );
}

const APGAR: [string, [string, string, string]][] = [
  ['Appearance (colour)', ['All blue or pale', 'Pink body, blue extremities', 'All pink']],
  ['Pulse (heart rate)', ['Absent', 'Below 100/min', 'Above 100/min']],
  ['Grimace (reflex)', ['None', 'Grimace', 'Sneeze or cough']],
  ['Activity (tone)', ['Limp', 'Some flexion', 'Active']],
  ['Respiration', ['Absent', 'Slow, irregular', 'Good, crying']],
];

function ApgarCalc() {
  const [s, setS] = useState<(number | null)[]>(APGAR.map(() => null));
  const done = s.every((x) => x !== null);
  const total = s.reduce<number>((a, b) => a + (b ?? 0), 0);
  return (
    <Panel title="Apgar score">
      {APGAR.map(([label, opts], i) => (
        <div key={label}>
          <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-navy-400">{label}</span>
          <div className="grid grid-cols-3 gap-1.5">
            {opts.map((o, j) => (
              <button key={o} type="button" onClick={() => setS(s.map((x, k) => (k === i ? j : x)))} className={cx('rounded-xl px-2 py-2 text-[12.5px] font-semibold leading-tight', s[i] === j ? 'bg-teal text-white' : 'bg-bg text-navy-600 ring-1 ring-navy-100')}>
                {o} <span className="opacity-70">({j})</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      {done && (
        <>
          <Result rows={[['Apgar score', `${total} / 10`]]} />
          <p className={cx('rounded-xl px-3 py-2 text-sm font-bold', total >= 7 ? 'bg-teal-50 text-teal-700' : total >= 4 ? 'bg-amber-50 text-amber-700' : 'bg-alert-50 text-alert')}>
            {total >= 7 ? 'Normal (7–10)' : total >= 4 ? 'Intermediate (4–6)' : 'Low (0–3)'}
          </p>
        </>
      )}
      <p className="text-xs text-navy-500">Bands as applied at 5 minutes. Do not delay resuscitation to score. The colour item may be less useful in babies with darker skin. Source: MSD Manual Professional, Apgar score table.</p>
    </Panel>
  );
}
