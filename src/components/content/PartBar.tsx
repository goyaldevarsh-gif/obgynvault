import { Check, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cx } from '@/lib/format';

export interface TopicPart {
  id: string;
  title: string;
  /** Part of the article it belongs to, e.g. Management. */
  group: string;
  /** Text colour of that group. */
  tone: string;
}

const step = 'grid size-11 shrink-0 place-items-center rounded-xl text-navy transition hover:bg-canvas active:scale-95 disabled:opacity-25';

/**
 * Part by part reading: which part is on screen, arrows either side, and a dropdown to go straight to any part.
 * Sticks under the page header. A tick marks parts already read.
 */
export function PartBar({ parts, at, read, extras, top, onGo, onJump }: {
  parts: TopicPart[];
  at: number;
  read: Set<string>;
  /** Places after the last part (References and so on), listed at the end of the dropdown. */
  extras: { id: string; title: string }[];
  top: number;
  onGo: (i: number) => void;
  onJump: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const part = parts[at];

  // The list closes after a choice, a tap anywhere else, or Escape. It opens with the current part in view.
  useEffect(() => {
    if (!open) return;
    const box = list.current;
    const cur = box?.querySelector<HTMLElement>('[aria-current]');
    if (box && cur) box.scrollTop = cur.offsetTop - box.clientHeight / 2;
    const away = (e: Event) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const pick = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <nav ref={bar} data-part-bar aria-label="Parts of this topic" style={{ top }} className="sticky z-20 rounded-2xl bg-surface shadow-card ring-1 ring-navy-100">
      <div className="flex items-center gap-1 p-1">
        <button type="button" disabled={at === 0} onClick={pick(() => onGo(at - 1))} aria-label="Previous part" className={step}>
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="min-w-0 flex-1 rounded-xl px-1 py-1 text-center hover:bg-canvas">
          <span className="block text-[11.5px] font-semibold text-navy-400">
            Part {at + 1} of {parts.length} · <span className={part.tone}>{part.group}</span>
          </span>
          <span className="mt-0.5 flex items-center justify-center gap-1 text-[15px] font-extrabold leading-tight text-navy">
            <span className="line-clamp-2">{part.title}</span>
            <ChevronDown className={cx('size-4 shrink-0 text-teal-700 transition dark:text-teal', open && 'rotate-180')} aria-hidden />
          </span>
        </button>
        <button type="button" disabled={at === parts.length - 1} onClick={pick(() => onGo(at + 1))} aria-label="Next part" className={step}>
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>
      <span aria-hidden className="mx-3 block h-[3px] overflow-hidden rounded-full bg-navy-100">
        <span className="block h-full rounded-full bg-teal transition-[width]" style={{ width: `${(100 * (at + 1)) / parts.length}%` }} />
      </span>
      {open && (
        <div ref={list} className="absolute inset-x-0 top-full mt-1.5 max-h-[60dvh] overflow-y-auto overscroll-contain rounded-2xl bg-surface p-1.5 shadow-float ring-1 ring-navy-100">
          <ol>
            {parts.map((p, i) => (
              <li key={p.id}>
                {parts[i - 1]?.group !== p.group && <p className={cx('px-3 pb-1 pt-2.5 text-[11px] font-bold uppercase tracking-wider', p.tone)}>{p.group}</p>}
                <button
                  type="button"
                  onClick={pick(() => onGo(i))}
                  aria-current={i === at ? 'step' : undefined}
                  className={cx('flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[15px] leading-snug', i === at ? 'bg-teal-50 font-bold text-teal-700 dark:text-white' : 'font-semibold text-navy-700 hover:bg-canvas')}
                >
                  <span className="w-5 shrink-0 text-right tabular-nums text-navy-400">{i + 1}</span>
                  <span className="min-w-0 flex-1">{p.title}</span>
                  {read.has(p.id) && <Check className="size-4 shrink-0 text-teal" strokeWidth={3} aria-label="Read" />}
                </button>
              </li>
            ))}
          </ol>
          <ul className="mt-1.5 border-t border-navy-100 pt-1.5">
            {extras.map((x) => (
              <li key={x.id}>
                <button type="button" onClick={pick(() => onJump(x.id))} className="flex min-h-11 w-full items-center rounded-xl py-2 pl-11 pr-3 text-left text-[15px] font-semibold leading-snug text-navy-600 hover:bg-canvas">
                  {x.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
