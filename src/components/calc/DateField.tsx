import { CalendarDays } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { cx } from '@/lib/format';
import { fmtIso, parseTypedDate, todayIso } from '@/lib/dates';

/**
 * Date entry built for the number pad (Devarsh, 2026-12-04: "simple type karne ka, kuch select nahi
 * karna"): three boxes dd / mm / yyyy. Each box jumps to the next once it is full (or once the digit
 * can't start a longer number, e.g. day 4–9), backspace in an empty box goes back, and pasting a full
 * date into any box fills all three. A two-digit year means 20yy. The calendar icon is optional.
 * Value is ISO 'YYYY-MM-DD' ('' while incomplete or not a real date). The date is echoed in words.
 */
type Parts = { d: string; m: string; y: string };
const fromIso = (iso: string): Parts => (iso ? { d: iso.slice(8, 10), m: iso.slice(5, 7), y: iso.slice(0, 4) } : { d: '', m: '', y: '' });
const toIso = (p: Parts) => (!p.d || !p.m || !(p.y.length === 4 || p.y.length === 2) ? null : parseTypedDate(`${p.d}/${p.m}/${p.y}`));

const box = 'h-11 min-w-0 rounded-xl bg-bg text-center text-[17px] font-bold text-navy tabular-nums ring-1 ring-navy-100 outline-none placeholder:font-semibold placeholder:text-navy-300 focus:ring-2 focus:ring-teal';

export function DateField({ label, value, onChange, today = false, info }: { label: string; value: string; onChange: (iso: string) => void; today?: boolean; info?: string }) {
  const id = useId();
  const [p, setP] = useState<Parts>(fromIso(value));
  const r0 = useRef<HTMLInputElement>(null);
  const r1 = useRef<HTMLInputElement>(null);
  const r2 = useRef<HTMLInputElement>(null);
  const refs = [r0, r1, r2];
  // Latest parts, so a blur fired while jumping boxes never works on a stale copy.
  const cur = useRef(p);
  cur.current = p;
  const commitLocal = (next: Parts) => {
    cur.current = next;
    setP(next);
  };
  useEffect(() => {
    const shown = toIso(cur.current);
    if (value !== '' && shown !== value) commitLocal(fromIso(value));
    if (value === '' && shown !== null) commitLocal({ d: '', m: '', y: '' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const commit = (next: Parts) => {
    commitLocal(next);
    onChange(toIso(next) ?? '');
  };
  const go = (i: number) => {
    const el = refs[i]?.current;
    if (el) {
      el.focus();
      el.select();
    }
  };
  const pasteWhole = (raw: string) => {
    const iso = raw.replace(/\D/g, '').length > 4 ? parseTypedDate(raw.trim()) : null;
    if (!iso) return false;
    commit(fromIso(iso));
    r2.current?.blur();
    return true;
  };
  const onDay = (raw: string) => {
    if (pasteWhole(raw)) return;
    const v = raw.replace(/\D/g, '').slice(0, 2);
    commit({ ...cur.current, d: v });
    if (v.length === 2 || (v.length === 1 && +v > 3)) go(1);
  };
  const onMonth = (raw: string) => {
    if (pasteWhole(raw)) return;
    const v = raw.replace(/\D/g, '').slice(0, 2);
    commit({ ...cur.current, m: v });
    if (v.length === 2 || (v.length === 1 && +v > 1)) go(2);
  };
  const onYear = (raw: string) => {
    if (pasteWhole(raw)) return;
    const v = raw.replace(/\D/g, '').slice(0, 4);
    commit({ ...cur.current, y: v });
    if (v.length === 4) r2.current?.blur();
  };
  const back = (i: number) => (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && e.currentTarget.value === '' && i > 0) {
      e.preventDefault();
      go(i - 1);
    }
  };
  /** "3" → "03" when leaving the box; a two-digit year becomes 20yy. */
  const pad = (k: 'd' | 'm') => () => {
    const c = cur.current;
    if (c[k].length === 1 && c[k] !== '0') commit({ ...c, [k]: c[k].padStart(2, '0') });
  };
  const padYear = () => {
    const c = cur.current;
    if (c.y.length === 2) commit({ ...c, y: `20${c.y}` });
  };

  const complete = p.d !== '' && p.m !== '' && p.y.length === 4;
  const bad = complete && !toIso(p);
  const common = { type: 'text', inputMode: 'numeric' as const, autoComplete: 'off', onFocus: (e: React.FocusEvent<HTMLInputElement>) => e.currentTarget.select() };
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-bold uppercase tracking-wide text-navy-400">
          {label}
        </label>
        {today && value !== todayIso() && (
          <button type="button" onClick={() => onChange(todayIso())} className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-700 ring-1 ring-teal/20 dark:text-teal-200">
            Today
          </button>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <input {...common} id={id} ref={r0} aria-label={`${label}: day`} placeholder="dd" enterKeyHint="next" value={p.d} onChange={(e) => onDay(e.target.value)} onBlur={pad('d')} className={cx(box, 'w-14', bad && 'ring-alert')} />
        <span className="text-lg font-bold text-navy-300" aria-hidden>/</span>
        <input {...common} ref={r1} aria-label={`${label}: month`} placeholder="mm" enterKeyHint="next" value={p.m} onChange={(e) => onMonth(e.target.value)} onKeyDown={back(1)} onBlur={pad('m')} className={cx(box, 'w-14', bad && 'ring-alert')} />
        <span className="text-lg font-bold text-navy-300" aria-hidden>/</span>
        <input {...common} ref={r2} aria-label={`${label}: year`} placeholder="yyyy" enterKeyHint="done" value={p.y} onChange={(e) => onYear(e.target.value)} onKeyDown={back(2)} onBlur={padYear} className={cx(box, 'w-[5.5rem]', bad && 'ring-alert')} />
        <span className="relative ml-auto grid size-11 shrink-0 place-items-center rounded-xl text-teal-700 ring-1 ring-navy-100 dark:text-teal-200">
          <CalendarDays className="size-5" aria-hidden />
          <input
            type="date"
            tabIndex={-1}
            aria-label={`${label}: pick from calendar`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onClick={(e) => {
              try {
                (e.currentTarget as HTMLInputElement & { showPicker?: () => void }).showPicker?.();
              } catch {
                /* some browsers only allow it on a direct tap */
              }
            }}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </span>
      </div>
      <p className={cx('mt-1 min-h-4 text-xs font-semibold', bad ? 'text-alert' : 'text-navy-500')}>
        {bad ? 'Not a real date: check day and month' : value ? fmtIso(value, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }) : info ?? ''}
      </p>
    </div>
  );
}
