import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, Clock3, Copy, Plus, Trash2 } from 'lucide-react';
import { CitationChips } from '@/components/content';
import { InfoLabel, useUndoable } from '@/components/ui';
import { cx } from '@/lib/format';
import {
  LCG_DILATATION_LIMIT, LCG_SECOND_STAGE_LIMIT, NICE_PUSHING, lcgEntryAlerts, modifiedPartograph, partographSummary, type Parity, type PartoEntry,
} from '@/lib/labour';

/**
 * Digital partograph built on the WHO Labour Care Guide (2020), the current WHO partograph.
 * Cervix (X) and descent (O) are plotted against hours of active labour; each dilatation shows its LCG
 * "time at dilatation" window. NICE NG235 delay and pushing checks are shown alongside.
 */
const KEY = 'obgynvault.labour-log.v1'; // same key as the old labour log, so existing entries carry over
const H = 3_600_000;

interface State {
  label: string;
  parity: Parity;
  entries: PartoEntry[];
  /** Also draw the older (modified WHO) partograph's alert and action lines, as on the MoHFW/Dakshata form. */
  oldLines?: boolean;
}
function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '') as Partial<State>;
    return { label: s.label ?? '', parity: s.parity ?? 'nulliparous', entries: Array.isArray(s.entries) ? s.entries : [], oldLines: !!s.oldLines };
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

const VITALS: { key: 'fhr' | 'ctx' | 'pulse' | 'sbp' | 'dbp' | 'temp'; label: string; step?: number }[] = [
  { key: 'fhr', label: 'FHR' },
  { key: 'ctx', label: 'Contr./10 min' },
  { key: 'pulse', label: 'Pulse' },
  { key: 'sbp', label: 'Systolic' },
  { key: 'dbp', label: 'Diastolic' },
  { key: 'temp', label: 'Temp °C', step: 0.1 },
];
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

function Chips<T extends string | number>({ options, value, onChange, render }: { options: T[]; value: T | undefined; onChange: (v: T | undefined) => void; render: (v: T) => ReactNode }) {
  return (
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(value === o ? undefined : o)}
          className={cx('rounded-xl py-2.5 text-sm font-extrabold transition', value === o ? 'bg-teal text-white' : 'bg-canvas text-navy-600 ring-1 ring-navy-100')}
        >
          {render(o)}
        </button>
      ))}
    </div>
  );
}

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
  const fullReached = !!sum.second;
  const pushed = !!sum.pushing;

  // ---- entry form ----
  const [time, setTime] = useState(''); // '' = now
  const [cm, setCm] = useState<number | undefined>();
  const [descent, setDescent] = useState<number | undefined>();
  const [push, setPush] = useState(false);
  const [vit, setVit] = useState<Record<string, string>>({});
  const [note, setNote] = useState('');
  const [more, setMore] = useState(false);
  const canSave = cm !== undefined || descent !== undefined || push || note.trim() !== '' || Object.values(vit).some((v) => v !== '');

  const save = () => {
    const n = Date.now();
    const e: PartoEntry = { t: time ? timeFromInput(time, n) : n };
    if (cm !== undefined) e.cm = cm;
    if (descent !== undefined) e.descent = descent;
    if (push) e.push = true;
    for (const f of VITALS) if (vit[f.key] && !Number.isNaN(Number(vit[f.key]))) e[f.key] = Number(vit[f.key]);
    if (note.trim()) e.note = note.trim();
    change({ ...st, entries: [...st.entries, e].sort((a, b) => a.t - b.t) }, `Added at ${hhmm(e.t)}`);
    setTime('');
    setCm(undefined);
    setDescent(undefined);
    setPush(false);
    setVit({});
    setNote('');
    setNow(n);
  };

  const copy = async () => {
    const lines = st.entries.map((e) => {
      const parts = [
        e.cm !== undefined && `Cx ${e.cm} cm`,
        e.descent !== undefined && `descent ${e.descent}/5`,
        e.push && 'P (pushing)',
        ...VITALS.filter((f) => e[f.key] !== undefined).map((f) => `${f.label} ${e[f.key]}`),
      ].filter(Boolean);
      return `${hhmm(e.t)}  ${parts.join(', ')}${e.note ? `; ${e.note}` : ''}`;
    });
    try {
      await navigator.clipboard.writeText([`Partograph (WHO LCG)${st.label ? ` · ${st.label}` : ''} · ${st.parity}`, ...lines].join('\n'));
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      {/* ---- who / parity ---- */}
      <section className="space-y-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60">
        <InfoLabel
          label="How this partograph works"
          info={
            <>
              This is the <b>WHO Labour Care Guide</b> (2020), WHO's current partograph. It has no alert/action lines. Instead, each dilatation has a time limit: if the
              cervix stays at the same cm for that long with no progress, it alerts. Start at the first exam that finds <b>5 cm or more</b> (active first stage).
              Saved only on this phone; use a bed number, not a name.
            </>
          }
        />
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <input value={st.label} onChange={(e) => setStRaw({ ...st, label: e.target.value })} placeholder="Bed / label (e.g. Bed 4)" className={input} />
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1 ring-1 ring-navy-100">
            {(['nulliparous', 'multiparous'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setStRaw({ ...st, parity: p })}
                className={cx('rounded-lg px-2.5 text-[13px] font-bold', st.parity === p ? 'bg-teal text-white' : 'text-navy-600')}
              >
                {p === 'nulliparous' ? 'Primi' : 'Multi'}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-start gap-2.5 rounded-xl bg-canvas p-3 ring-1 ring-navy-100">
          <input
            id="old-lines"
            type="checkbox"
            checked={!!st.oldLines}
            onChange={(e) => setStRaw({ ...st, oldLines: e.target.checked })}
            className="mt-0.5 size-5 shrink-0 accent-teal"
          />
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
                  WHO (2018) no longer recommends the 1 cm/h rule, so the LCG limits stay the main guide.
                </>
              }
            />
          </div>
        </div>
      </section>

      {/* ---- status ---- */}
      <Status sum={sum} parity={st.parity} now={now} hasEntries={st.entries.length > 0} />
      {mp && (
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
      )}

      {/* ---- chart ---- */}
      {(sum.activeStart !== null || mp) && <Chart entries={st.entries} sum={sum} now={now} mp={mp} />}

      {/* ---- add exam ---- */}
      <Card title="Add exam / observation">
        <div className="grid grid-cols-[1fr_auto] items-end gap-2">
          <label className="block">
            <InfoLabel
              label="Time of exam"
              info="Enter the time the exam was actually done (so a VE done at 14:30 and written at 15:10 goes in at 14:30). Leave it empty for now. A time later than now is taken as yesterday."
            />
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className={cx(input, 'mt-1')} />
          </label>
          <button type="button" onClick={() => setTime('')} className={cx('h-11 rounded-xl px-4 text-sm font-bold', time === '' ? 'bg-teal text-white' : 'bg-canvas text-navy-600 ring-1 ring-navy-100')}>
            Now
          </button>
        </div>

        <div className="space-y-1.5">
          <InfoLabel
            label="Cervix (cm) · X"
            info="Plot from 5 cm (WHO LCG). Under 5 cm is the latent phase: the LCG is not started and these limits do not apply (NICE counts established labour from 4 cm; the old partograph also starts at 4 cm, so 4 cm appears when old lines are on). The number under each cm is the LCG time limit at that dilatation."
          />
          <div className={cx('grid gap-1.5', st.oldLines ? 'grid-cols-7' : 'grid-cols-6')}>
            {(st.oldLines ? [4, 5, 6, 7, 8, 9, 10] : [5, 6, 7, 8, 9, 10]).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cm === c}
                onClick={() => setCm(cm === c ? undefined : c)}
                className={cx('flex flex-col items-center rounded-xl py-2 transition', cm === c ? 'bg-teal text-white' : 'bg-canvas text-navy-600 ring-1 ring-navy-100')}
              >
                <span className="text-[15px] font-extrabold">{c}</span>
                <span className={cx('text-[10px] font-semibold', cm === c ? 'text-white/85' : 'text-navy-400')}>{LCG_DILATATION_LIMIT[c] ? `${LCG_DILATATION_LIMIT[c]} h` : c === 10 ? 'full' : 'old'}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <InfoLabel
            label="Descent (fifths palpable) · O"
            info="Abdominal palpation before the VE: how many fifths of the head are above the pelvic brim. 5/5 = whole head above; 0/5 = none palpable. No alert value; it shows whether the head is coming down."
          />
          <Chips options={[5, 4, 3, 2, 1, 0]} value={descent} onChange={setDescent} render={(d) => `${d}/5`} />
        </div>

        {(fullReached || cm === 10) && !pushed && (
          <label className="flex items-start gap-2.5 rounded-xl bg-canvas p-3 text-sm font-medium text-navy-700 ring-1 ring-navy-100">
            <input type="checkbox" checked={push} onChange={(e) => setPush(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-teal" />
            <span>
              <b>Pushing started</b> at this time (P on the LCG). Starts the NICE active-pushing clock.
            </span>
          </label>
        )}

        <button type="button" onClick={() => setMore((m) => !m)} aria-expanded={more} className="flex w-full items-center justify-between rounded-xl px-1 text-sm font-bold text-teal-700 dark:text-teal-200">
          FHR, contractions, vitals, note
          <ChevronDown className={cx('size-4 transition-transform', more && 'rotate-180')} aria-hidden />
        </button>
        {more && (
          <>
            <div className="grid grid-cols-3 gap-2">
              {VITALS.map((f) => (
                <label key={f.key} className="block">
                  <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-navy-400">{f.label}</span>
                  <input type="number" inputMode="decimal" step={f.step ?? 1} value={vit[f.key] ?? ''} onChange={(e) => setVit({ ...vit, [f.key]: e.target.value })} className={input} />
                </label>
              ))}
            </div>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (liquor, oxytocin, plan…)" className={input} />
            <p className="text-xs text-navy-500">Flagged against the LCG alert values (FHR &lt;110 or ≥160; contractions ≤2 or &gt;5/10 min; pulse &lt;60 or ≥120; SBP &lt;80 or ≥140; DBP ≥90; temp &lt;35 or ≥37.5 °C).</p>
          </>
        )}

        <button
          type="button"
          disabled={!canSave}
          onClick={save}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-3 text-[15px] font-bold text-white transition disabled:opacity-40 dark:bg-teal-600 dark:text-ink"
        >
          <Plus className="size-5" aria-hidden /> Add {time ? `at ${time}` : 'now'}
        </button>
      </Card>

      {/* ---- entries ---- */}
      {st.entries.length > 0 && (
        <Card title={`Entries (${st.entries.length})`}>
          <ol className="space-y-2">
            {[...st.entries].reverse().map((e) => {
              const alerts = lcgEntryAlerts(e);
              const parts = [
                e.cm !== undefined && (e.cm < 5 ? `Cx ${e.cm} cm (latent, not plotted)` : `Cx ${e.cm} cm`),
                e.descent !== undefined && `Descent ${e.descent}/5`,
                e.push && 'P: pushing started',
                ...VITALS.filter((f) => e[f.key] !== undefined).map((f) => `${f.label} ${e[f.key]}`),
              ].filter(Boolean);
              return (
                <li key={`${e.t}-${parts.join()}`} className={cx('flex items-start gap-2 rounded-xl p-3 text-sm ring-1', alerts.length ? 'bg-alert-50 ring-alert/30' : 'bg-canvas ring-navy-100')}>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-x-2 font-bold text-navy">
                      <span>{hhmm(e.t)}</span>
                      {alerts.length > 0 && <span className="text-xs font-bold text-alert">Alert: {alerts.join(', ')}</span>}
                    </p>
                    <p className="mt-0.5 text-navy-600">{parts.join(' · ')}</p>
                    {e.note && <p className="mt-0.5 text-navy-500">{e.note}</p>}
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete entry at ${hhmm(e.t)}`}
                    onClick={() => change({ ...st, entries: st.entries.filter((x) => x !== e) }, `Deleted ${hhmm(e.t)} entry`)}
                    className="rounded-lg p-1.5 text-navy-400 hover:bg-alert-50 hover:text-alert"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={copy} className="flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-navy ring-1 ring-navy-100">
              <Copy className="size-4" aria-hidden /> Copy as text
            </button>
            <button
              type="button"
              onClick={() => change({ label: '', parity: st.parity, entries: [] }, 'Cleared for a new labour')}
              className="flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-alert ring-1 ring-alert/30"
            >
              <Trash2 className="size-4" aria-hidden /> New labour
            </button>
          </div>
        </Card>
      )}

      <Limits parity={st.parity} />
      {bar}
    </>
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
        <Row tone={sum.second.alert ? 'alert' : 'ok'} title={`Second stage: ${dur(sum.second.hours)} since full dilatation (${hhmm(sum.second.since)})`}>
          {sum.second.alert ? `WHO LCG alert: not born within ${sum.second.limit} h. Senior review.` : `WHO LCG alert at ${hhmm(sum.second.alertAt)} (${sum.second.limit} h, ${parity}).`}
          {!sum.second.alert && <Bar frac={sum.second.hours / sum.second.limit} alert={false} />}
        </Row>
      )}
      {sum.second && !sum.pushing && (
        <Row tone="info" title="Pushing not marked yet">
          Mark “Pushing started” in a new entry to start the NICE clock. With an epidural, NICE allows a passive stage of up to {m.passiveEpidural} h first.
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
  const obs = entries.filter((e) => e.t >= origin && (['fhr', 'ctx', 'pulse', 'sbp', 'dbp', 'temp'] as const).some((k) => e[k] !== undefined));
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
        Hour 0 = first exam at ≥5 cm{mp ? ' (or 4 cm with old lines on)' : ''}. Numbers beside each cm = LCG time allowed there. Obs dots turn red when a vital sign meets an LCG alert value. Shaded = second stage.
      </p>
      <CitationChips refs={[{ guidelineId: 'who-lcg-2020', locator: 'Section 5; Labour progress' }]} />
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
                  <td className="px-2.5 py-2" colSpan={2}>Every 4 h unless indicated sooner</td>
                </tr>
                <tr>
                  <td className="px-2.5 py-2 font-bold text-navy">2nd stage ({parity === 'nulliparous' ? 'primi' : 'multi'})</td>
                  <td className="px-2.5 py-2">Alert if not born by {LCG_SECOND_STAGE_LIMIT[parity]} h of the active second stage (this app counts from the first exam at 10 cm)</td>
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
              { guidelineId: 'who-lcg-2020', locator: 'Section 5' },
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
