import { Check, ChevronDown } from 'lucide-react';
import { Fragment, useState } from 'react';
import { cx } from '@/lib/format';
import { SearchField } from './SearchField';
import { Sheet } from './Sheet';

export interface PickerOption {
  value: string;
  label: string;
  hint?: string;
  /** Grey group heading the option sits under (e.g. "Obstetrics › Labour & delivery"). */
  group?: string;
}

/**
 * A tappable field that shows the chosen option's FULL name and opens a searchable, grouped list.
 * Used instead of sideways-scrolling chip rows, which cut long clinical names at the screen edge.
 */
export function Picker({ label, value, options, onChange }: { label: string; value: string; options: PickerOption[]; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const current = options.find((o) => o.value === value);
  const f = q.trim().toLowerCase();
  const list = f ? options.filter((o) => `${o.label} ${o.hint ?? ''} ${o.group ?? ''}`.toLowerCase().includes(f)) : options;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${label}: ${current?.label ?? ''}. Change`}
        className="flex min-h-12 w-full items-center gap-3 rounded-2xl bg-surface px-4 py-2.5 text-left shadow-card ring-1 ring-navy-100/70 transition hover:ring-teal/50"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[15.5px] font-bold leading-snug text-navy">{current?.label}</span>
          {current?.group && <span className="mt-0.5 block text-[12px] font-medium text-navy-500">{current.group}</span>}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-teal-700 dark:text-teal-200">
          Change <ChevronDown className="size-4" aria-hidden />
        </span>
      </button>
      {open && (
        <Sheet title={label} onClose={() => { setOpen(false); setQ(''); }}>
          {options.length > 8 && (
            <div className="sticky top-0 z-10 bg-surface pb-2">
              <SearchField value={q} onChange={setQ} placeholder={`Find ${label.toLowerCase()}`} aria-label={`Find ${label.toLowerCase()}`} />
            </div>
          )}
          <ul>
            {list.map((o, i) => (
              <Fragment key={o.value}>
                {o.group && o.group !== list[i - 1]?.group && <li className="px-2 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-navy-400">{o.group}</li>}
                <li>
                  <button
                    type="button"
                    onClick={() => { onChange(o.value); setOpen(false); setQ(''); }}
                    aria-current={o.value === value ? 'true' : undefined}
                    className={cx(
                      'flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-canvas',
                      o.value === value && 'bg-teal-50 dark:text-white',
                    )}
                  >
                    <span className="min-w-0 flex-1">
                      <span className={cx('block text-[15px] leading-snug text-navy', o.value === value ? 'font-bold' : 'font-semibold')}>{o.label}</span>
                      {o.hint && <span className="mt-0.5 block text-[12.5px] text-navy-500">{o.hint}</span>}
                    </span>
                    {o.value === value && <Check className="size-5 shrink-0 text-teal-700 dark:text-teal-200" aria-hidden />}
                  </button>
                </li>
              </Fragment>
            ))}
            {!list.length && <li className="px-3 py-6 text-center text-sm text-navy-500">Nothing matches “{q.trim()}”.</li>}
          </ul>
        </Sheet>
      )}
    </>
  );
}
