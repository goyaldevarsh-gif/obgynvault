import { CalendarDays } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { cx } from '@/lib/format';
import { fmtIso, isoToTyped, parseTypedDate, smartMaskDate, todayIso } from '@/lib/dates';

const inputCls = 'h-11 w-full rounded-xl bg-bg px-3 text-[15px] font-semibold text-navy ring-1 ring-navy-100 outline-none focus:ring-teal';

/**
 * Date entry that is fast on a phone: type the digits (dd mm yyyy, slashes are added for you) on
 * the number pad, or tap the calendar for the native picker. Value is an ISO 'YYYY-MM-DD' string
 * ('' when empty or not a real date). The parsed date is echoed back in words so a typo shows at once.
 */
export function DateField({ label, value, onChange, today = false, info }: { label: string; value: string; onChange: (iso: string) => void; today?: boolean; info?: string }) {
  const id = useId();
  const [text, setText] = useState(isoToTyped(value));
  useEffect(() => {
    const shown = parseTypedDate(text);
    if (value !== '' && shown !== value) setText(isoToTyped(value));
    if (value === '' && shown !== null) setText('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const digits = text.replace(/\D/g, '');
  const parsed = parseTypedDate(text);
  const bad = digits.length === 8 && !parsed;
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
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="dd/mm/yyyy"
          value={text}
          onChange={(e) => {
            const next = smartMaskDate(e.target.value);
            setText(next);
            onChange(parseTypedDate(next) ?? '');
          }}
          className={cx(inputCls, 'pr-12 tabular-nums', bad && 'ring-alert')}
        />
        <span className="absolute right-1 top-1 grid size-9 place-items-center rounded-lg text-teal-700 dark:text-teal-200">
          <CalendarDays className="size-5" aria-hidden />
          <input
            type="date"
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
