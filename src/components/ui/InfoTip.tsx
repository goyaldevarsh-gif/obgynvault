import { Info } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { cx } from '@/lib/format';

/**
 * A label with a small (i) button. Tapping (i) shows a short explanation right below; tapping again hides it.
 * Use where a field or number needs a one-line "what does this mean", instead of permanent helper text.
 */
export function InfoLabel({ label, info, className }: { label: ReactNode; info: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={className}>
      <div className="flex items-center gap-1.5">
        <span className="text-xs font-bold uppercase tracking-wide text-navy-400">{label}</span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          aria-label="What does this mean?"
          className={cx('grid size-6 place-items-center rounded-full transition', open ? 'bg-teal-solid text-white' : 'text-teal-700 hover:bg-teal-50 dark:text-teal-200')}
        >
          <Info className="size-4" aria-hidden />
        </button>
      </div>
      {open && (
        <p id={id} className="mt-1 rounded-xl bg-teal-50 px-3 py-2 text-[13px] leading-relaxed text-navy-700 ring-1 ring-teal/20 dark:text-white">
          {info}
        </p>
      )}
    </div>
  );
}
