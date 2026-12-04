import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, Clock3, Copy, Plus, Trash2 } from 'lucide-react';
import { CitationChips } from '@/components/content';
import { InfoLabel, useUndoable } from '@/components/ui';
import { cx } from '@/lib/format';
import {
  LCG_DILATATION_LIMIT, LCG_SECOND_STAGE_LIMIT, NICE_PUSHING, lcgEntryAlerts, modifiedPartograph, partographSummary, type Parity, type PartoEntry,
} from '@/lib/labour';
import {
  FIELD, LCG_FIELDS, LCG_SECTIONS, PLAN_EXAMPLES, dueChecks, fieldAlert, lcgAlerts, type LcgField, type LcgObs, type LcgSection, type ObsKey,
} from '@/lib/lcg';

/**
 * Digital partograph built on the WHO Labour Care Guide (2020) User's Manual: all 7 sections, the Alert column
 * (Tables 3–7), Assess → Record → Check → Plan, and the paper layout as a sheet. Cervix (X) and descent (O) are
 * plotted against hours of active labour with each dilatation's lag-time window. NICE NG235 checks alongside.
 */
const KEY = 'obgynvault.labour-log.v1'; // same key as the old labour log, so existing entries carry over
const H = 3_600_000;

interface State {
  label: string;
  parity: Parity;
  entries: PartoEntry[];
  /** Also draw the older (modified WHO) partograph's alert and action lines, as on the MoHFW/Dakshata form. */
  oldLines?: boolean;
  // LCG Section 1
  onset?: 'spontaneous' | 'induced';
  /** datetime-local string, or 'U' for unknown time. */
  rom?: string;
  risk?: string;
}
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '') as Partial<State>;
    return { ...s, label: s.label ?? '', parity: s.parity ?? 'nulliparous', entries: Array.isArray(s.entries) ? s.entries : [], oldLines: !!s.oldLines };
  } catch {
    return { label: '', parity: 'nulliparous', entries: [] };
  }
}

const hhmm = (t: number) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
const dur = (h: number) => {
  const m = Math.max(0, Math.round(h * 60));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
};
/** "HH:MM" typed for an exam: today at that time; a time more than 5 min ahead of now is taken as yesterday. */
function timeFromInput(v: string, now: number) {
  const [h, m] = v.split(':').map(Number);
  const d = new Date(now);
  d.setHours(h, m, 0, 0);
  let t = d.getTime();
  if (t > now + 5 * 60_000) t -= 24 * H;
  return t;
}

const input = 'h-11 w-full rounded-xl bg-canvas px-3 text-[15px] font-semibold text-navy ring-1 ring-navy-100 outline-none focus:ring-teal';

function Card({ title, info, children }: { title: string; info?: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60">
      {info ? (
        <InfoLabel label={<span className="text-[15px] font-extrabold normal-case tracking-normal text-navy">{title}</span>} info={info} />
      ) : (
        <h2 className="text-[15px] font-extrabold text-navy">{title}</h2>
      )}
      {children}
    </section>
  );
}

/** Field label with its LCG "Alert" column value beside it. */
function FieldHead({ f, extra }: { f: LcgField; extra?: ReactNode }) {
  return (
    <span className="mb-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] font-bold text-navy-600">
      <span>
        {f.label}
        {f.unit && <span className="font-semibold text-navy-400"> ({f.unit})</span>}
        {extra}
      </span>
      {f.alertText && <span className="rounded bg-alert-50 px-1.5 py-0.5 text-[10px] font-extrabold text-alert">Alert {f.alertText}</span>}
    </span>
  );
}

function PlanHint({ f, v }: { f: LcgField; v: unknown }) {
  if (!fieldAlert(f, v)) return null;
  return (
    <p className="mt-1 flex gap-1.5 text-[12px] font-semibold leading-snug text-alert">
      <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {f.plan}
    </p>
  );
}

function ChoiceField({ f, value, onChange }: { f: LcgField; value?: string; onChange: (v: string | undefined) => void }) {
  const opts = f.options!;
  return (
    <div>
      <FieldHead f={f} />
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${opts.length}, minmax(0, 1fr))` }}>
        {opts.map((o) => {
          const on = value === o.v;
          const bad = fieldAlert(f, o.v);
          return (
            <button
              key={o.v}
              type="button"
              aria-pressed={on}
              title={o.hint}
              onClick={() => onChange(on ? undefined : o.v)}
              className={cx(
                'flex min-h-10 flex-col items-center justify-center rounded-xl px-1 py-1.5 text-[13px] font-extrabold leading-tight transition',
                on ? (bad ? 'bg-alert-solid text-white' : 'bg-teal-solid text-white') : cx('bg-canvas ring-1', bad ? 'text-alert ring-alert/30' : 'text-navy-600 ring-navy-100'),
              )}
            >
              {o.label}
              {o.hint && opts.length <= 4 && <span className={cx('text-[9px] font-semibold', on ? 'text-white' : 'text-navy-400')}>{o.hint}</span>}
            </button>
          );
        })}
      </div>
      <PlanHint f={f} v={value} />
    </div>
  );
}

function NumField({ f, value, onChange }: { f: LcgField; value?: string; onChange: (v: string) => void }) {
  const n = value === undefined || value === '' ? undefined : Number(value);
  const bad = fieldAlert(f, n);
  return (
    <label className="block">
      <FieldHead f={f} />
      <input
        type="number"
        inputMode="decimal"
        step={f.step ?? 1}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        className={cx(input, bad && 'text-alert ring-2 ring-alert')}
      />
      <PlanHint f={f} v={n} />
    </label>
  );
}

function Group({ n, title, info, open, onToggle, filled, alerts, children }: { n: number; title: string; info: ReactNode; open: boolean; onToggle: () => void; filled: number; alerts: number; children: ReactNode }) {
  return (
    <div className="rounded-xl ring-1 ring-navy-100">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left">
        <span className="grid size-6 shrink-0 place-items-center rounded-lg bg-teal-50 text-[11px] font-extrabold text-teal-700 dark:text-teal-200">{n}</span>
        <span className="flex-1 text-[14px] font-extrabold text-navy">{title}</span>
        {alerts > 0 && <span className="rounded-full bg-alert-solid px-2 py-0.5 text-[10px] font-extrabold text-white">{alerts} alert</span>}
        {filled > 0 && alerts === 0 && <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-extrabold text-teal-700 dark:text-teal-200">{filled} filled</span>}
        <ChevronDown className={cx('size-4 text-navy-400 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div className="space-y-3 border-t border-navy-100 px-3 pb-3 pt-2.5">
          <InfoLabel label="How often and what to do" info={info} />
          {children}
        </div>
      )}
    </div>
  );
}

const GROUP_INFO: Record<LcgSection, ReactNode> = {
  progress: 'Contractions and their duration every 30 min in the first stage, at least every 15 min in the second. Cervix (X) and descent (O) at each vaginal examination, every 4 h unless indicated; descent by abdominal palpation before the VE. Mark P when pushing begins. Alert for the cervix: time at the current dilatation reaches its limit with no progress.',
  baby: 'FHR for at least 1 minute, during a contraction and for 30 s after: every 30 min in the first stage, every 5 min in the second (record the most significant value in each 15 min). Liquor, position, caput and moulding at each VE (every 4 h unless indicated).',
  woman: 'Pulse, BP and temperature every 4 h if normal. Urine protein and acetone every 4 h or each time she voids.',
  supportive: 'Offered continuously; recorded every hour. Companion, pain relief and oral fluid: Y yes, N no (alert), D she declines. Posture: SP supine (alert), MO mobile or any non-supine position.',
  medication: 'Oxytocin: units per litre and drops per minute, recorded every 60 min while running (leave empty = N). Medicine: name, dose and route (e.g. pethidine 50 mg IM). IV fluids are not routine; only if indicated.',
  decision: 'After each assessment, record the overall assessment and the plan agreed with the woman. Any observation in the Alert column: alert the senior midwife or doctor and record the assessment and action taken.',
};

type Draft = Partial<Record<ObsKey, string>>;

function parseDraft(d: Draft, push: boolean, t: number): PartoEntry {
  const e: PartoEntry = { t };
  for (const f of LCG_FIELDS) {
    const v = d[f.key];
    if (v === undefined || v === '') continue;
    if (f.kind === 'num') {
      const n = Number(v);
      if (!Number.isNaN(n)) (e as unknown as Record<string, unknown>)[f.key] = n;
    } else if (f.kind === 'text') {
      if (v.trim()) (e as unknown as Record<string, unknown>)[f.key] = v.trim();
    } else (e as unknown as Record<string, unknown>)[f.key] = v;
  }
  if (push) e.push = true;
  return e;
}

const showVal = (k: ObsKey, v: unknown) => (k === 'cm' ? `X ${v}` : k === 'descent' ? `O ${v}/5` : String(v));

export function Partograph() {
  const [st, setStRaw] = useState<State>(load);
  const { change, bar } = useUndoable(st, setStRaw);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(st));
    } catch {
      /* private mode */
    }
  }, [st]);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const sum = useMemo(() => partographSummary(st.entries, st.parity, now), [st.entries, st.parity, now]);
  const mp = useMemo(() => (st.oldLines ? modifiedPartograph(st.entries, now) : null), [st.oldLines, st.entries, now]);
  const due = useMemo(() => dueChecks(st.entries, now, !!sum.second), [st.entries, now, sum.second]);
  /** Latest value of every field, and which of them meet the Alert column. */
  const latestAlerts = useMemo(() => {
    const latest: Partial<LcgObs> = { t: 0 };
    for (const e of [...st.entries].sort((a, b) => a.t - b.t)) for (const f of LCG_FIELDS) if (e[f.key] !== undefined) (latest as Record<string, unknown>)[f.key] = e[f.key];
    return lcgAlerts(latest);
  }, [st.entries]);

  // ---- entry form ----
  const [time, setTime] = useState(''); // '' = now
  const [d, setD] = useState<Draft>({});
  const [push, setPush] = useState(false);
  const [open, setOpen] = useState<LcgSection | null>('progress');
  const set = (k: ObsKey) => (v: string | undefined) => setD((p) => ({ ...p, [k]: v }));
  const draftEntry = parseDraft(d, push, 0);
  const canSave = Object.keys(draftEntry).length > 1;
  const fullReached = !!sum.second;

  const save = () => {
    const n = Date.now();
    const e = parseDraft(d, push, time ? timeFromInput(time, n) : n);
    change({ ...st, entries: [...st.entries, e].sort((a, b) => a.t - b.t) }, `Added at ${hhmm(e.t)}`);
    setTime('');
    setD({});
    setPush(false);
    setNow(n);
  };

  const sectionStats = (sec: LcgSection) => {
    const fs = LCG_FIELDS.filter((f) => f.section === sec);
    return { filled: fs.filter((f) => d[f.key] !== undefined && d[f.key] !== '').length + (sec === 'progress' && push ? 1 : 0), alerts: fs.filter((f) => fieldAlert(f, draftEntry[f.key])).length };
  };
  const fieldsOf = (sec: LcgSection) => LCG_FIELDS.filter((f) => f.section === sec);
  const renderField = (f: LcgField) =>
    f.kind === 'choice' ? (
      <ChoiceField key={f.key} f={f} value={d[f.key]} onChange={set(f.key)} />
    ) : f.kind === 'num' ? (
      <NumField key={f.key} f={f} value={d[f.key]} onChange={set(f.key)} />
    ) : (
      <label key={f.key} className="block">
        <FieldHead f={f} />
        <input value={d[f.key] ?? ''} onChange={(e) => set(f.key)(e.target.value)} className={input} />
      </label>
    );

  const copy = async () => {
    const lines = st.entries.map((e) => {
      const parts = LCG_FIELDS.filter((f) => e[f.key] !== undefined).map((f) => `${f.label} ${showVal(f.key, e[f.key])}${fieldAlert(f, e[f.key]) ? ' (ALERT)' : ''}`);
      if (e.push) parts.push('P (pushing began)');
      return `${hhmm(e.t)}  ${parts.join(', ')}`;
    });
    const head = [
      `WHO Labour Care Guide${st.label ? ` · ${st.label}` : ''} · ${st.parity}${st.onset ? ` · onset ${st.onset}` : ''}`,
      st.rom ? `Ruptured membranes: ${st.rom === 'U' ? 'unknown time' : st.rom.replace('T', ' ')}` : '',
      st.risk ? `Risk factors: ${st.risk}` : '',
      sum.activeStart ? `Active labour diagnosis: ${new Date(sum.activeStart).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })}` : '',
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText([...head, ...lines].join('\n'));
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      {/* ---- Section 1 ---- */}
      <section className="space-y-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60">
        <InfoLabel
          label="1 · Woman & labour at admission"
          info={
            <>
              This is the <b>WHO Labour Care Guide</b> (2020), WHO's current partograph, laid out in its 7 sections. Start it when active labour is diagnosed (<b>5 cm or
              more</b>), whatever the parity or membranes. Each observation has an <b>Alert</b> value: when one is met, the app marks it red (the paper form says circle it),
              alert the senior midwife or doctor and record the assessment and action. Saved only on this phone; use a bed number, not a name.
            </>
          }
        />
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <input value={st.label} onChange={(e) => setStRaw({ ...st, label: e.target.value })} placeholder="Bed / label (e.g. Bed 4)" className={input} />
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1 ring-1 ring-navy-100">
            {(['nulliparous', 'multiparous'] as const).map((p) => (
              <button key={p} type="button" onClick={() => setStRaw({ ...st, parity: p })} className={cx('rounded-lg px-2.5 text-[13px] font-bold', st.parity === p ? 'bg-teal-solid text-white' : 'text-navy-600')}>
                {p === 'nulliparous' ? 'Primi' : 'Multi'}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1 ring-1 ring-navy-100">
          {(['spontaneous', 'induced'] as const).map((o) => (
            <button key={o} type="button" onClick={() => setStRaw({ ...st, onset: st.onset === o ? undefined : o })} className={cx('rounded-lg py-2 text-[13px] font-bold', st.onset === o ? 'bg-teal-solid text-white' : 'text-navy-600')}>
              {o === 'spontaneous' ? 'Spontaneous onset' : 'Induced'}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-[1fr_auto] items-end gap-2">
          <label className="block">
            <span className="mb-1 block text-[12px] font-bold text-navy-600">Ruptured membranes (date, time)</span>
            <input type="datetime-local" value={st.rom && st.rom !== 'U' ? st.rom : ''} onChange={(e) => setStRaw({ ...st, rom: e.target.value || undefined })} className={input} />
          </label>
          <button type="button" onClick={() => setStRaw({ ...st, rom: st.rom === 'U' ? undefined : 'U' })} className={cx('h-11 rounded-xl px-3 text-sm font-bold', st.rom === 'U' ? 'bg-teal-solid text-white' : 'bg-canvas text-navy-600 ring-1 ring-navy-100')}>
            U
          </button>
        </div>
        <input value={st.risk ?? ''} onChange={(e) => setStRaw({ ...st, risk: e.target.value || undefined })} placeholder="Risk factors (e.g. anaemia, previous stillbirth)" className={input} />
        <p className="text-[12px] text-navy-500">
          Active labour diagnosis: <b className="text-navy">{sum.activeStart ? new Date(sum.activeStart).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'set by the first exam at ≥5 cm'}</b>
        </p>
        <div className="flex items-start gap-2.5 rounded-xl bg-canvas p-3 ring-1 ring-navy-100">
          <input id="old-lines" type="checkbox" checked={!!st.oldLines} onChange={(e) => setStRaw({ ...st, oldLines: e.target.checked })} className="mt-0.5 size-5 shrink-0 accent-teal" />
          <div className="min-w-0 flex-1">
            <label htmlFor="old-lines" className="text-sm font-bold text-navy">Also show old partograph lines (alert / action)</label>
            <InfoLabel
              className="mt-0.5"
              label={<span className="normal-case tracking-normal">As on the MoHFW / Dakshata form</span>}
              info={
                <>
                  Most Indian labour rooms still use the older (modified WHO) partograph. Turning this on adds its lines to the same chart, and lets you plot from 4 cm: the
                  first record sits <b>on the alert line</b>, which rises 1 cm per hour; the <b>action line</b> is 4 h to its right. On or left of the alert line is normal;
                  crossing it to the right means slow progress (Dakshata: refer to an FRU if you are not at one); birth should happen before the action line is crossed.
                  The LCG manual notes many women progress slower than 1 cm/h and still have normal births, so the LCG limits stay the main guide.
                </>
              }
            />
          </div>
        </div>
      </section>

      {/* ---- status ---- */}
      <Status sum={sum} parity={st.parity} now={now} hasEntries={st.entries.length > 0} />
      {mp && <OldRow mp={mp} />}

      {latestAlerts.length > 0 && (
        <section className="space-y-2 rounded-2xl bg-alert-50 p-4 ring-1 ring-alert/30">
          <p className="flex items-center gap-2 text-[14px] font-extrabold text-alert">
            <AlertTriangle className="size-4" aria-hidden /> Latest values in the Alert column
          </p>
          <ul className="space-y-1.5 text-[13px] text-navy-700">
            {latestAlerts.map((a) => (
              <li key={a.key}>
                <b className="text-alert">
                  {a.label} {showVal(a.key, a.value)}:
                </b>{' '}
                {a.plan}
              </li>
            ))}
          </ul>
          <p className="text-[12px] font-semibold text-navy-600">Alert the senior midwife or doctor and record the assessment and action (section 7).</p>
        </section>
      )}

      {due.length > 0 && (
        <section className="rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60">
          <InfoLabel
            label="Next checks"
            info="From the LCG Plan column: when the last value was normal, how soon to reassess. FHR every 30 min (5 min in second stage), contractions every 30 min (15 min in second stage), supportive care hourly, pulse/BP/temperature/urine and VE every 4 h unless indicated. Only items you have recorded at least once are tracked."
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {due.map((x) => (
              <span key={x.label} className={cx('rounded-full px-2.5 py-1 text-[12px] font-bold', x.overdue ? 'bg-amber-50 text-amber-700 ring-1 ring-amber/40' : 'bg-canvas text-navy-600 ring-1 ring-navy-100')}>
                {x.label} {x.overdue ? `due since ${hhmm(x.dueAt)}` : `at ${hhmm(x.dueAt)}`}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* ---- chart ---- */}
      {(sum.activeStart !== null || mp) && <Chart entries={st.entries} sum={sum} now={now} mp={mp} />}

      {/* ---- add assessment ---- */}
      <Card title="Add assessment" info="Assess → Record → Check → Plan. Fill only what you assessed at this time; every field is optional. Red chips and the red badge beside each item are the LCG Alert values.">
        <div className="grid grid-cols-[1fr_auto] items-end gap-2">
          <label className="block">
            <InfoLabel label="Time" info="The time the assessment was actually done (a VE at 14:30 written at 15:10 goes in at 14:30). Empty = now. A time later than now is taken as yesterday." />
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={cx(input, 'mt-1')} />
          </label>
          <button type="button" onClick={() => setTime('')} className={cx('h-11 rounded-xl px-4 text-sm font-bold', time === '' ? 'bg-teal-solid text-white' : 'bg-canvas text-navy-600 ring-1 ring-navy-100')}>
            Now
          </button>
        </div>

        {(['progress', 'baby', 'woman', 'supportive', 'medication', 'decision'] as LcgSection[]).map((sec) => {
          const meta = LCG_SECTIONS.find((x) => x.key === sec)!;
          const { filled, alerts } = sectionStats(sec);
          return (
            <Group key={sec} n={meta.n} title={meta.title} info={GROUP_INFO[sec]} open={open === sec} onToggle={() => setOpen(open === sec ? null : sec)} filled={filled} alerts={alerts}>
              {sec === 'progress' && (
                <>
                  <div className="grid grid-cols-2 items-end gap-2">{fieldsOf('progress').filter((f) => f.key === 'ctx' || f.key === 'ctxDur').map(renderField)}</div>
                  <div>
                    <FieldHead f={FIELD.cm} extra={<span className="font-semibold text-navy-400"> · alert time at each cm</span>} />
                    <div className={cx('grid gap-1', st.oldLines ? 'grid-cols-7' : 'grid-cols-6')}>
                      {(st.oldLines ? [4, 5, 6, 7, 8, 9, 10] : [5, 6, 7, 8, 9, 10]).map((c) => {
                        const on = d.cm === String(c);
                        return (
                          <button key={c} type="button" aria-pressed={on} onClick={() => set('cm')(on ? undefined : String(c))} className={cx('flex flex-col items-center rounded-xl py-2 transition', on ? 'bg-teal-solid text-white' : 'bg-canvas text-navy-600 ring-1 ring-navy-100')}>
                            <span className="text-[15px] font-extrabold">{c}</span>
                            <span className={cx('text-[10px] font-semibold', on ? 'text-white' : 'text-navy-400')}>{LCG_DILATATION_LIMIT[c] ? `≥${LCG_DILATATION_LIMIT[c]} h` : c === 10 ? 'full' : 'old'}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <FieldHead f={FIELD.descent} extra={<span className="font-semibold text-navy-400"> · fifths above the brim, no alert value</span>} />
                    <div className="grid grid-cols-6 gap-1">
                      {[5, 4, 3, 2, 1, 0].map((x) => {
                        const on = d.descent === String(x);
                        return (
                          <button key={x} type="button" aria-pressed={on} onClick={() => set('descent')(on ? undefined : String(x))} className={cx('rounded-xl py-2.5 text-sm font-extrabold', on ? 'bg-teal-solid text-white' : 'bg-canvas text-navy-600 ring-1 ring-navy-100')}>
                            {x}/5
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {(fullReached || d.cm === '10') && !sum.pushing && (
                    <label className="flex items-start gap-2.5 rounded-xl bg-canvas p-3 text-sm font-medium text-navy-700 ring-1 ring-navy-100">
                      <input type="checkbox" checked={push} onChange={(e) => setPush(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-teal" />
                      <span>
                        <b>P: pushing began</b> at this time. Starts the LCG active second stage clock ({LCG_SECOND_STAGE_LIMIT[st.parity]} h) and the NICE pushing clock.
                      </span>
                    </label>
                  )}
                </>
              )}
              {sec === 'baby' && (
                <>
                  {renderField(FIELD.fhr)}
                  {fieldsOf('baby').filter((f) => f.key !== 'fhr').map(renderField)}
                </>
              )}
              {sec === 'woman' && (
                <>
                  <div className="grid grid-cols-2 items-end gap-2">{fieldsOf('woman').filter((f) => f.kind === 'num').map(renderField)}</div>
                  {fieldsOf('woman').filter((f) => f.kind === 'choice').map(renderField)}
                </>
              )}
              {sec === 'supportive' && fieldsOf('supportive').map(renderField)}
              {sec === 'medication' && (
                <>
                  <div className="grid grid-cols-2 items-end gap-2">{[FIELD.oxyU, FIELD.oxyDrops].map(renderField)}</div>
                  {renderField(FIELD.medicine)}
                  {renderField(FIELD.iv)}
                </>
              )}
              {sec === 'decision' && (
                <>
                  {renderField(FIELD.note)}
                  <div>
                    <FieldHead f={FIELD.plan} />
                    <div className="mb-1.5 flex flex-wrap gap-1.5">
                      {PLAN_EXAMPLES.map((p) => (
                        <button key={p} type="button" onClick={() => set('plan')(d.plan === p ? '' : p)} className={cx('rounded-full px-2.5 py-1 text-[12px] font-bold', d.plan === p ? 'bg-teal-solid text-white' : 'bg-canvas text-navy-600 ring-1 ring-navy-100')}>
                          {p}
                        </button>
                      ))}
                    </div>
                    <input value={d.plan ?? ''} onChange={(e) => set('plan')(e.target.value)} className={input} placeholder="Plan agreed with the woman" />
                  </div>
                  {renderField(FIELD.initials)}
                </>
              )}
            </Group>
          );
        })}

        <button
          type="button"
          disabled={!canSave}
          onClick={save}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-3 text-[15px] font-bold text-white transition disabled:opacity-40 dark:bg-teal-600 dark:text-ink"
        >
          <Plus className="size-5" aria-hidden /> Add {time ? `at ${time}` : 'now'}
        </button>
        <CitationChips refs={[{ guidelineId: 'who-lcg-2020', locator: 'Tables 1, 3–8' }]} />
      </Card>

      {st.entries.length > 0 && <Sheet st={st} sum={sum} onDelete={(e) => change({ ...st, entries: st.entries.filter((x) => x !== e) }, `Deleted ${hhmm(e.t)} entry`)} onCopy={copy} onClear={() => change({ label: '', parity: st.parity, entries: [], oldLines: st.oldLines }, 'Cleared for a new labour')} />}

      <Limits parity={st.parity} />
      {bar}
    </>
  );
}

function OldRow({ mp }: { mp: NonNullable<ReturnType<typeof modifiedPartograph>> }) {
  return (
    <Row
      tone={mp.zoneAtExam === 'action' ? 'alert' : mp.zoneAtExam === 'alert' || mp.zoneNow !== 'left' ? 'warn' : 'ok'}
      title={
        mp.zoneAtExam === 'left'
          ? 'Old partograph: last exam on or left of the alert line'
          : mp.zoneAtExam === 'alert'
            ? `Old partograph: ${mp.maxCm} cm plotted right of the alert line`
            : `Old partograph: ${mp.maxCm} cm plotted past the action line`
      }
    >
      {mp.maxCm === 10
        ? 'Full dilatation reached.'
        : mp.zoneNow === mp.zoneAtExam
          ? mp.zoneNow === 'left'
            ? `If still ${mp.maxCm} cm, it crosses the alert line at ${hhmm(mp.crossesAlertAt)} and the action line at ${hhmm(mp.crossesActionAt)}.`
            : mp.zoneNow === 'alert'
              ? `Slow progress (Dakshata: refer to an FRU if not at one). Action line at ${hhmm(mp.crossesActionAt)} if still ${mp.maxCm} cm.`
              : 'Dakshata: birth should happen before the action line is crossed. Senior decision now.'
          : `If still ${mp.maxCm} cm now, it is past the ${mp.zoneNow} line (since ${hhmm(mp.zoneNow === 'action' ? mp.crossesActionAt : mp.crossesAlertAt)}). Re-examine.`}
    </Row>
  );
}

// ---------------- LCG sheet (the paper layout: rows by section, one column per assessment) ----------------
function Sheet({ st, sum, onDelete, onCopy, onClear }: { st: State; sum: ReturnType<typeof partographSummary>; onDelete: (e: PartoEntry) => void; onCopy: () => void; onClear: () => void }) {
  const [sel, setSel] = useState<number | null>(null);
  const cols = [...st.entries].sort((a, b) => a.t - b.t);
  const origin = sum.activeStart;
  const rows = LCG_SECTIONS.map((s) => ({ s, fields: LCG_FIELDS.filter((f) => f.section === s.key && cols.some((e) => e[f.key] !== undefined)) }));
  const anyPush = cols.some((e) => e.push);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [cols.length]);
  const selected = sel === null ? null : cols[sel];
  const inSecond = (t: number) => !!sum.second && t >= (sum.plateaus.find((p) => p.cm === 10)?.from ?? Infinity);
  return (
    <section className="space-y-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60">
      <InfoLabel
        label={`Labour Care Guide sheet (${cols.length})`}
        info="Same layout as the paper LCG: each row shows its Alert value on the left, then one column per assessment. Red circled = meets the Alert value. Shaded columns = second stage. Tap a time to delete that assessment (you can undo)."
      />
      <div ref={scroller} className="overflow-x-auto">
        <table className="border-separate border-spacing-0 text-[12px]">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 w-[8.5rem] min-w-[8.5rem] bg-surface pr-2 shadow-[1px_0_0_var(--color-navy-100)] text-left text-[10px] font-bold uppercase text-navy-400">
                Time <span className="text-alert">· Alert value</span>
              </th>
              {cols.map((e, i) => (
                <th key={i} className={cx('px-0.5', inSecond(e.t) && 'bg-teal-50')}>
                  <button type="button" onClick={() => setSel(sel === i ? null : i)} className={cx('min-w-11 rounded-lg px-1 py-1 text-[11px] font-extrabold', sel === i ? 'bg-teal-solid text-white' : 'text-navy')}>
                    {hhmm(e.t)}
                  </button>
                </th>
              ))}
            </tr>
            {origin !== null && (
              <tr>
                <th className="sticky left-0 z-10 w-[8.5rem] min-w-[8.5rem] bg-surface pr-2 shadow-[1px_0_0_var(--color-navy-100)] text-left text-[10px] font-bold uppercase text-navy-400">Hours</th>
                {cols.map((e, i) => (
                  <th key={i} className={cx('text-[10px] font-semibold text-navy-400', inSecond(e.t) && 'bg-teal-50')}>
                    {e.t >= origin ? ((e.t - origin) / H).toFixed(1) : '–'}
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody>
            {rows.map(({ s, fields }) => {
              const extra = s.key === 'progress' && anyPush;
              if (!fields.length && !extra) return null;
              return (
                <Fragment key={s.key}>
                  <tr>
                    <td className="sticky left-0 z-10 w-[8.5rem] min-w-[8.5rem] bg-surface pr-2 shadow-[1px_0_0_var(--color-navy-100)] pb-0.5 pt-3 text-[10px] font-extrabold uppercase tracking-wide text-teal-700 dark:text-teal-200">
                      {s.n} · {s.title}
                    </td>
                    <td colSpan={cols.length} />
                  </tr>
                  {fields.map((f) => (
                    <tr key={f.key}>
                      <td className="sticky left-0 z-10 w-[8.5rem] min-w-[8.5rem] bg-surface pr-2 shadow-[1px_0_0_var(--color-navy-100)] border-t border-navy-100 py-1 leading-tight">
                        <span className="block font-bold text-navy">{f.label}</span>
                        {(f.alertText || f.key === 'cm') && <span className="block text-[10px] font-extrabold text-alert">{f.key === 'cm' ? 'time at cm (see chart)' : f.alertText}</span>}
                      </td>
                      {cols.map((e, i) => {
                        const v = e[f.key];
                        const bad = fieldAlert(f, v);
                        return (
                          <td key={i} className={cx('border-t border-navy-100 px-0.5 py-1 text-center', inSecond(e.t) && 'bg-teal-50', sel === i && 'bg-teal-50')}>
                            {v !== undefined && (
                              <span className={cx('inline-block max-w-24 truncate rounded-full px-1.5 font-bold', bad ? 'text-alert ring-2 ring-alert' : 'text-navy')}>
                                {showVal(f.key, v)}
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {extra && (
                    <tr>
                      <td className="sticky left-0 z-10 w-[8.5rem] min-w-[8.5rem] bg-surface pr-2 shadow-[1px_0_0_var(--color-navy-100)] border-t border-navy-100 py-1 leading-tight">
                        <span className="block font-bold text-navy">Pushing (P)</span>
                        <span className="block text-[10px] font-extrabold text-alert">≥{LCG_SECOND_STAGE_LIMIT[st.parity]}h not born</span>
                      </td>
                      {cols.map((e, i) => (
                        <td key={i} className={cx('border-t border-navy-100 text-center font-extrabold text-teal-700 dark:text-teal-200', inSecond(e.t) && 'bg-teal-50')}>
                          {e.push ? 'P' : ''}
                        </td>
                      ))}
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {selected && (
        <div className="flex items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2 ring-1 ring-navy-100">
          <span className="text-sm font-bold text-navy">Assessment at {hhmm(selected.t)}</span>
          <button
            type="button"
            onClick={() => {
              onDelete(selected);
              setSel(null);
            }}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-bold text-alert ring-1 ring-alert/30"
          >
            <Trash2 className="size-4" aria-hidden /> Delete
          </button>
        </div>
      )}
      <p className="text-[11px] text-navy-500">If labour goes beyond 12 h, the paper LCG says to continue on a new form; here the sheet simply continues.</p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onCopy} className="flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-navy ring-1 ring-navy-100">
          <Copy className="size-4" aria-hidden /> Copy as text
        </button>
        <button type="button" onClick={onClear} className="flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-alert ring-1 ring-alert/30">
          <Trash2 className="size-4" aria-hidden /> New labour
        </button>
      </div>
    </section>
  );
}

// ---------------- Status card ----------------
function Row({ tone, icon, title, children }: { tone: 'ok' | 'warn' | 'alert' | 'info'; icon?: ReactNode; title: ReactNode; children?: ReactNode }) {
  const cls = { ok: 'bg-teal-50 text-teal-700 dark:text-teal-200', warn: 'bg-amber-50 text-amber-700', alert: 'bg-alert-50 text-alert', info: 'bg-canvas text-navy-700' }[tone];
  return (
    <div className={cx('flex gap-2.5 rounded-xl px-3 py-2.5', cls)}>
      <span className="mt-0.5 shrink-0">{icon ?? (tone === 'alert' ? <AlertTriangle className="size-4" /> : tone === 'ok' ? <CheckCircle2 className="size-4" /> : <Clock3 className="size-4" />)}</span>
      <div className="min-w-0 text-sm">
        <p className="font-bold">{title}</p>
        {children && <p className="mt-0.5 font-medium opacity-90">{children}</p>}
      </div>
    </div>
  );
}

function Bar({ frac, alert }: { frac: number; alert: boolean }) {
  return (
    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-navy-100">
      <span className={cx('block h-full rounded-full', alert ? 'bg-alert' : frac > 0.75 ? 'bg-amber' : 'bg-teal')} style={{ width: `${Math.min(100, frac * 100)}%` }} />
    </span>
  );
}

function Status({ sum, parity, now, hasEntries }: { sum: ReturnType<typeof partographSummary>; parity: Parity; now: number; hasEntries: boolean }) {
  if (sum.activeStart === null) {
    return (
      <Row tone="info" title={hasEntries ? 'No exam at 5 cm or more yet' : 'Start with the first exam that finds 5 cm or more'}>
        Add the cervix below. The clock for each dilatation starts at the exam that first found it.
      </Row>
    );
  }
  const c = sum.current;
  const m = NICE_PUSHING[parity];
  return (
    <section className="space-y-2 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60">
      <InfoLabel
        label={`Active labour since ${hhmm(sum.activeStart)} · ${dur((now - sum.activeStart) / H)}`}
        info="The clock for a dilatation starts at the exam that FIRST found it (not at admission or the start of pains) and stops when a later exam finds more. Example: 6 cm first found at 14:00, limit 5 h, so the alert is at 19:00 unless an exam before then finds 7 cm or more."
      />
      {c && c.limit !== undefined && c.alertAt !== undefined && (
        <Row
          tone={c.exceeded ? 'alert' : 'ok'}
          title={c.exceeded ? `LCG alert: no progress beyond ${c.cm} cm for ${dur((now - c.from) / H)}` : `${c.cm} cm since ${hhmm(c.from)} · ${dur((now - c.from) / H)} of ${c.limit} h`}
        >
          {c.exceeded ? 'Limit was ' + c.limit + ' h (reached at ' + hhmm(c.alertAt) + '). Senior review; assess and record the cause and plan.' : `Alert at ${hhmm(c.alertAt)} if an exam has not found more than ${c.cm} cm by then.`}
          {!c.exceeded && <Bar frac={(now - c.from) / (c.limit * H)} alert={false} />}
        </Row>
      )}
      {sum.niceDelay && (
        <Row tone="warn" title={`NICE: suspected delay (${sum.niceDelay.fromCm} → ${sum.niceDelay.toCm} cm in ${dur(sum.niceDelay.hours)})`}>
          Less than 2 cm in 4 h. {now >= sum.niceDelay.repeatAt ? `Repeat VE was due at ${hhmm(sum.niceDelay.repeatAt)}` : `Repeat the VE at about ${hhmm(sum.niceDelay.repeatAt)}`}: delay if less than 1 cm progress; then consider amniotomy. (WHO LCG judges by its own time limit above.)
        </Row>
      )}
      {sum.nextVeAt && !sum.niceDelay && <Row tone="info" title={`Next VE due about ${hhmm(sum.nextVeAt)}`}>Every 4 h unless indicated sooner (WHO LCG, NICE).</Row>}
      {sum.second && (
        <Row
          tone={sum.second.alert ? 'alert' : 'ok'}
          title={`Second stage: ${dur(sum.second.hours)} since ${sum.second.from === 'push' ? 'pushing began (P)' : 'full dilatation'} (${hhmm(sum.second.since)})`}
        >
          {sum.second.alert
            ? `WHO LCG alert: birth not completed ${sum.second.limit} h from the start of the active second stage. Alert a senior; record assessment and plan.`
            : `WHO LCG alert at ${hhmm(sum.second.alertAt)} (${sum.second.limit} h, ${parity}).${sum.second.from === 'full' ? ' Counted from full dilatation until you mark P; the LCG counts from the start of the active second stage.' : ''}`}
          {!sum.second.alert && <Bar frac={sum.second.hours / sum.second.limit} alert={false} />}
        </Row>
      )}
      {sum.second && !sum.pushing && (
        <Row tone="info" title="Pushing not marked yet">
          Mark P (pushing began) in a new entry: it starts the LCG active second stage clock and the NICE pushing clock. With an epidural, NICE allows a passive stage of up to {m.passiveEpidural} h first.
        </Row>
      )}
      {sum.pushing && (
        <Row tone={now >= sum.pushing.seniorAt ? 'alert' : now >= sum.pushing.reassessAt ? 'warn' : 'ok'} title={`Pushing for ${dur(sum.pushing.hours)} (since ${hhmm(sum.pushing.since)})`}>
          NICE: reassess at {hhmm(sum.pushing.reassessAt)} ({dur(m.reassess)}); if birth not imminent, senior review at {hhmm(sum.pushing.seniorAt)} ({dur(m.senior)}).
        </Row>
      )}
    </section>
  );
}

// ---------------- Chart ----------------
const MIN_W = 22; // px per hour (minimum; widens to fill the card)
const L = 62; // left gutter
const R = 18; // px per row
const TOP = 28;

function Chart({ entries, sum, now, mp }: { entries: PartoEntry[]; sum: ReturnType<typeof partographSummary>; now: number; mp: ReturnType<typeof modifiedPartograph> }) {
  const origin = Math.min(sum.activeStart ?? Infinity, mp?.t0 ?? Infinity);
  const minCm = mp ? 4 : 5;
  const cmRows = mp ? [10, 9, 8, 7, 6, 5, 4] : [10, 9, 8, 7, 6, 5];
  const lastT = Math.max(now, ...entries.map((e) => e.t));
  const hours = Math.min(24, Math.max(12, Math.ceil((lastT - origin) / H) + 1));
  const scroller = useRef<HTMLDivElement>(null);
  const [boxW, setBoxW] = useState(0);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const W = Math.max(MIN_W, (boxW - L - 12) / hours);
  const x = (t: number) => L + ((t - origin) / H) * W;
  const cxTop = TOP;
  const yCx = (c: number) => cxTop + (10 - c) * R;
  const dTop = yCx(minCm) + 34;
  const yD = (d: number) => dTop + (5 - d) * R;
  const obsY = yD(0) + 26;
  const width = L + hours * W + 12;
  const height = obsY + 34;
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = Math.max(0, x(now) - el.clientWidth + 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hours, W]);

  const cxPts = entries.filter((e) => e.cm !== undefined && e.cm >= minCm && e.t >= origin);
  const dPts = entries.filter((e) => e.descent !== undefined && e.t >= origin - H);
  const obs = entries.filter((e) => e.t >= origin && LCG_FIELDS.some((f) => f.key !== 'cm' && f.key !== 'descent' && e[f.key] !== undefined));
  const push = entries.find((e) => e.push);
  const clipX = (t: number) => Math.min(x(t), L + hours * W);

  return (
    <section className="rounded-2xl bg-surface p-3 shadow-card ring-1 ring-navy-100/60">
      <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[11px] font-semibold text-navy-500">
        <span><b className="text-navy">X</b> cervix</span>
        <span><b className="text-navy">O</b> descent</span>
        <span className="flex items-center gap-1"><i className="inline-block h-1.5 w-4 rounded bg-teal/40" /> time allowed</span>
        <span className="flex items-center gap-1"><i className="inline-block h-1.5 w-4 rounded bg-alert" /> over limit</span>
        <span className="flex items-center gap-1"><i className="inline-block h-3 w-0.5 bg-teal" /> now</span>
        {mp && <span className="flex items-center gap-1"><i className="inline-block h-0.5 w-4 bg-amber" /> alert / <i className="inline-block h-0.5 w-4 bg-alert" /> action (old)</span>}
      </div>
      <div ref={scroller} className="overflow-x-auto">
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="block text-navy" role="img" aria-label="Partograph chart: cervical dilatation and descent against hours of active labour">
          {/* second stage shading */}
          {sum.second && <rect x={x(sum.second.since)} y={cxTop - 6} width={Math.max(0, L + hours * W - x(sum.second.since))} height={obsY + 12 - cxTop} className="fill-teal-50" />}
          {/* hour grid + labels */}
          {Array.from({ length: hours + 1 }, (_, i) => (
            <g key={i}>
              <line x1={L + i * W} x2={L + i * W} y1={cxTop} y2={yD(0)} className="stroke-navy-100" strokeWidth={1} />
              <text x={L + i * W} y={cxTop - 8} textAnchor="middle" className="fill-navy-400 text-[9px] font-bold">{i}</text>
              {i % 2 === 0 && i < hours && (
                <text x={L + i * W} y={obsY + 26} textAnchor="middle" className="fill-navy-500 text-[9px] font-semibold">{hhmm(origin + i * H)}</text>
              )}
            </g>
          ))}
          <text x={4} y={cxTop - 8} className="fill-navy-400 text-[9px] font-bold">Hours</text>
          {/* cervix rows */}
          {cmRows.map((c) => (
            <g key={c}>
              <line x1={L} x2={L + hours * W} y1={yCx(c)} y2={yCx(c)} className="stroke-navy-100" />
              <text x={4} y={yCx(c) + 3} className="fill-navy text-[10px] font-extrabold">{c} cm</text>
              {LCG_DILATATION_LIMIT[c] && <text x={36} y={yCx(c) + 3} className="fill-navy-400 text-[9px] font-semibold">{LCG_DILATATION_LIMIT[c]}h</text>}
            </g>
          ))}
          {/* LCG windows per dilatation */}
          {sum.plateaus.map((p) =>
            p.alertAt === undefined ? null : (
              <g key={p.cm}>
                <line x1={x(p.from)} x2={clipX(Math.min(p.alertAt, p.to ?? Infinity))} y1={yCx(p.cm)} y2={yCx(p.cm)} className="stroke-teal" strokeOpacity={0.4} strokeWidth={6} strokeLinecap="round" />
                {p.to === null && !p.exceeded && <line x1={clipX(now)} x2={clipX(p.alertAt)} y1={yCx(p.cm)} y2={yCx(p.cm)} className="stroke-teal" strokeOpacity={0.4} strokeWidth={6} strokeDasharray="3 3" />}
                {p.exceeded && <line x1={x(p.alertAt)} x2={clipX(p.to ?? now)} y1={yCx(p.cm)} y2={yCx(p.cm)} className="stroke-alert" strokeWidth={6} strokeLinecap="round" />}
                {(p.to === null || p.exceeded) && (
                  <g>
                    <line x1={clipX(p.alertAt)} x2={clipX(p.alertAt)} y1={yCx(p.cm) - 8} y2={yCx(p.cm) + 8} className="stroke-alert" strokeWidth={2} />
                    {p.to === null && (
                      <text
                        x={clipX(p.alertAt) + (clipX(p.alertAt) + 58 > width ? -3 : 3)}
                        y={yCx(p.cm) - 6}
                        textAnchor={clipX(p.alertAt) + 58 > width ? 'end' : 'start'}
                        className="fill-alert text-[9px] font-bold"
                      >
                        alert {hhmm(p.alertAt)}
                      </text>
                    )}
                  </g>
                )}
              </g>
            ),
          )}
          {/* old (modified WHO) partograph lines */}
          {mp && (
            <g>
              <line x1={x(mp.t0)} y1={yCx(mp.c0)} x2={clipX(mp.alertAt(10))} y2={yCx(Math.min(10, mp.c0 + (clipX(mp.alertAt(10)) - x(mp.t0)) / W))} className="stroke-amber" strokeWidth={2} />
              <line x1={x(mp.t0 + 4 * H)} y1={yCx(mp.c0)} x2={clipX(mp.actionAt(10))} y2={yCx(Math.min(10, mp.c0 + (clipX(mp.actionAt(10)) - x(mp.t0 + 4 * H)) / W))} className="stroke-alert" strokeWidth={2} strokeDasharray="6 4" />
              <text x={x(mp.t0) + 4} y={yCx(mp.c0) + 12} className="fill-amber-700 text-[9px] font-bold">Alert</text>
              <text x={x(mp.t0 + 4 * H) + 4} y={yCx(mp.c0) + 12} className="fill-alert text-[9px] font-bold">Action</text>
            </g>
          )}
          {/* cervix line + X */}
          <polyline points={cxPts.map((e) => `${x(e.t)},${yCx(e.cm!)}`).join(' ')} fill="none" className="stroke-navy" strokeWidth={1.5} />
          {cxPts.map((e) => (
            <g key={`x${e.t}`} className="stroke-navy" strokeWidth={2.2} strokeLinecap="round">
              <line x1={x(e.t) - 4.5} x2={x(e.t) + 4.5} y1={yCx(e.cm!) - 4.5} y2={yCx(e.cm!) + 4.5} />
              <line x1={x(e.t) - 4.5} x2={x(e.t) + 4.5} y1={yCx(e.cm!) + 4.5} y2={yCx(e.cm!) - 4.5} />
            </g>
          ))}
          {/* P marker */}
          {push && push.t >= origin && (
            <g>
              <rect x={x(push.t) - 6} y={yCx(10) - 16} width={12} height={12} rx={3} className="fill-teal" />
              <text x={x(push.t)} y={yCx(10) - 7} textAnchor="middle" className="fill-white text-[9px] font-extrabold">P</text>
            </g>
          )}
          {/* second stage limit */}
          {sum.second && (
            <g>
              <line x1={clipX(sum.second.alertAt)} x2={clipX(sum.second.alertAt)} y1={cxTop} y2={yD(0)} className="stroke-alert" strokeWidth={1.5} strokeDasharray="4 3" />
              <text x={clipX(sum.second.alertAt) - 3} y={yD(0) + 12} textAnchor="end" className="fill-alert text-[9px] font-bold">2nd stage {sum.second.limit}h</text>
            </g>
          )}
          {/* descent rows */}
          <text x={4} y={dTop - 10} className="fill-navy-400 text-[9px] font-bold">Descent</text>
          {[5, 4, 3, 2, 1, 0].map((d) => (
            <g key={d}>
              <line x1={L} x2={L + hours * W} y1={yD(d)} y2={yD(d)} className="stroke-navy-100" />
              <text x={4} y={yD(d) + 3} className="fill-navy text-[10px] font-extrabold">{d}/5</text>
            </g>
          ))}
          <polyline points={dPts.map((e) => `${Math.max(L, x(e.t))},${yD(e.descent!)}`).join(' ')} fill="none" className="stroke-navy-400" strokeWidth={1.5} />
          {dPts.map((e) => (
            <circle key={`o${e.t}`} cx={Math.max(L, x(e.t))} cy={yD(e.descent!)} r={4.5} className="fill-surface stroke-navy" strokeWidth={2} />
          ))}
          {/* observations row */}
          <text x={4} y={obsY + 3} className="fill-navy-400 text-[9px] font-bold">Obs</text>
          <line x1={L} x2={L + hours * W} y1={obsY} y2={obsY} className="stroke-navy-100" />
          {obs.map((e) => (
            <circle key={`v${e.t}`} cx={x(e.t)} cy={obsY} r={4} className={lcgEntryAlerts(e).length ? 'fill-alert' : 'fill-teal'} />
          ))}
          {/* now */}
          {now <= origin + hours * H && (
            <g>
              <line x1={x(now)} x2={x(now)} y1={cxTop - 4} y2={obsY + 8} className="stroke-teal" strokeWidth={2} />
              <text x={x(now)} y={obsY + 16} textAnchor="middle" className="fill-teal-700 text-[9px] font-extrabold">now</text>
            </g>
          )}
        </svg>
      </div>
      <p className="mt-2 px-1 text-[11px] leading-snug text-navy-500">
        Hour 0 = first exam at ≥5 cm{mp ? ' (or 4 cm with old lines on)' : ''}. Numbers beside each cm = LCG time allowed there. Obs dots = other assessments; red when anything meets the LCG Alert column. Shaded = second stage.
      </p>
      <CitationChips refs={[{ guidelineId: 'who-lcg-2020', locator: 'Table 6; Fig. 7' }]} />
    </section>
  );
}

// ---------------- Reference ----------------
function Limits({ parity }: { parity: Parity }) {
  const [open, setOpen] = useState(false);
  const m = NICE_PUSHING[parity];
  return (
    <section className="rounded-2xl bg-surface shadow-card ring-1 ring-navy-100/60">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between px-4 py-3.5 text-left">
        <span className="text-[15px] font-extrabold text-navy">Time limits by stage (WHO vs NICE)</span>
        <ChevronDown className={cx('size-5 text-navy-400 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div className="space-y-3 border-t border-navy-100 px-4 pb-4 pt-3 text-sm text-navy-700">
          <div className="overflow-hidden rounded-xl ring-1 ring-navy-100">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-canvas text-[11px] uppercase tracking-wide text-navy-500">
                <tr>
                  <th className="px-2.5 py-2">Stage</th>
                  <th className="px-2.5 py-2">WHO LCG 2020</th>
                  <th className="px-2.5 py-2">NICE NG235</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100 align-top">
                <tr>
                  <td className="px-2.5 py-2 font-bold text-navy">Active 1st stage starts</td>
                  <td className="px-2.5 py-2">5 cm</td>
                  <td className="px-2.5 py-2">4 cm, with regular contractions</td>
                </tr>
                <tr>
                  <td className="px-2.5 py-2 font-bold text-navy">Slow 1st stage</td>
                  <td className="px-2.5 py-2">Alert if no progress at one cm for: 5 cm 6 h · 6 cm 5 h · 7 cm 3 h · 8 cm 2.5 h · 9 cm 2 h</td>
                  <td className="px-2.5 py-2">Suspect if &lt;2 cm in 4 h (later labours: or slowing). Repeat VE in 2 h; delay if &lt;1 cm</td>
                </tr>
                <tr>
                  <td className="px-2.5 py-2 font-bold text-navy">VE</td>
                  <td className="px-2.5 py-2" colSpan={2}>Every 4 h unless indicated sooner (LCG: an earlier VE only if it will add to the decision)</td>
                </tr>
                <tr>
                  <td className="px-2.5 py-2 font-bold text-navy">FHR / contractions</td>
                  <td className="px-2.5 py-2">FHR every 30 min (2nd stage every 5 min); contractions every 30 min (2nd stage at least every 15 min)</td>
                  <td className="px-2.5 py-2">–</td>
                </tr>
                <tr>
                  <td className="px-2.5 py-2 font-bold text-navy">2nd stage ({parity === 'nulliparous' ? 'primi' : 'multi'})</td>
                  <td className="px-2.5 py-2">Alert if birth not completed {LCG_SECOND_STAGE_LIMIT[parity]} h from the start of the active second stage (the app counts from P; from 10 cm until P is marked)</td>
                  <td className="px-2.5 py-2">
                    From active pushing: reassess at {dur(m.reassess)}; senior review if birth not imminent at {dur(m.senior)}; most born within {m.expected} h. Epidural: passive stage up to {m.passiveEpidural} h may come first
                  </td>
                </tr>
                <tr>
                  <td className="px-2.5 py-2 font-bold text-navy">3rd stage</td>
                  <td className="px-2.5 py-2">–</td>
                  <td className="px-2.5 py-2">Prolonged after 30 min (active management) or 60 min (physiological)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-navy-500">
            The older WHO partograph used a 1 cm/h alert line and an action line 4 h to its right. WHO (2018) found the 1 cm/h rate inaccurate for spotting poor outcomes, and the
            Labour Care Guide replaced those lines with the per-cm time limits above. Many Indian labour rooms still use the older partograph (MoHFW Dakshata): tick "old partograph lines" above to see them on the chart, and follow your unit's form for records.
          </p>
          <CitationChips
            refs={[
              { guidelineId: 'who-lcg-2020', locator: 'Tables 4 and 6' },
              { guidelineId: 'who-intrapartum-2018', locator: 'Executive summary' },
              { guidelineId: 'mohfw-dakshata-2015', locator: 'Session 1.11' },
              { guidelineId: 'nice-ng235', locator: 'Rec 1.8.1, 1.8.19, 1.8.42–1.8.49, 1.9.25–1.9.28, 1.10.20' },
            ]}
          />
        </div>
      )}
    </section>
  );
}
