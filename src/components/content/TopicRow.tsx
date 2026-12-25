import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '@/lib/format';
import type { Topic } from '@/types/content';
import { BookmarkButton } from './BookmarkButton';
import { TallyRing, TopicRing } from './ProgressRing';

/** A plain list (white panel, hairline separators): the UpToDate-style alternative to a stack of cards. */
export function ListPanel({ children, className }: { children: ReactNode; className?: string }) {
  return <ul className={cx('divide-y divide-navy-100/80 overflow-hidden rounded-2xl bg-surface ring-1 ring-navy-100/70', className)}>{children}</ul>;
}

/** Grey sub-heading inside a list (e.g. "Onset of labour" within Labour & delivery). */
export function ListHeading({ children }: { children: ReactNode }) {
  return <li className="bg-canvas/70 px-4 pb-1.5 pt-3 text-[11.5px] font-bold uppercase tracking-wider text-navy-400 dark:bg-navy-50">{children}</li>;
}

/** A navigation row: progress ring (when `slugs` is given), label, optional hint and count, chevron. Whole row is the tap target (min 52 px). */
export function NavRow({ to, label, hint, count, slugs }: { to: string; label: string; hint?: string; count?: number; slugs?: string[] }) {
  return (
    <li>
      <Link to={to} className="group flex min-h-[52px] items-center gap-3 px-4 py-3 transition hover:bg-teal-50/60">
        {slugs && <TallyRing slugs={slugs} />}
        <span className="min-w-0 flex-1">
          <span className="block text-[15.5px] font-semibold leading-snug text-navy">{label}</span>
          {hint && <span className="mt-0.5 block text-[12.5px] leading-snug text-navy-500">{hint}</span>}
        </span>
        {count !== undefined && <span className="shrink-0 text-[13px] font-semibold tabular-nums text-navy-400">{count}</span>}
        <ChevronRight className="size-5 shrink-0 text-navy-300 group-hover:text-teal" aria-hidden />
      </Link>
    </li>
  );
}

/** A topic in a list: progress ring, full title (never clipped to one line), one-line subtitle, bookmark, chevron. */
export function TopicRow({ topic }: { topic: Topic }) {
  return (
    <li className="flex items-center transition hover:bg-teal-50/60">
      <Link to={`/topics/${topic.slug}`} className="group flex min-h-[56px] min-w-0 flex-1 items-center gap-3 py-3 pl-4">
        <TopicRing slug={topic.slug} />
        <span className="min-w-0 flex-1">
          <span className="flex items-start gap-1.5">
            <span className="line-clamp-2 text-[15.5px] font-semibold leading-snug text-navy">{topic.title}</span>
            {topic.emergency && <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-alert" title="Emergency" aria-label="Emergency topic" />}
          </span>
          <span className="mt-0.5 block line-clamp-1 text-[12.5px] leading-snug text-navy-500">{topic.subtitle}</span>
        </span>
      </Link>
      <BookmarkButton kind="topic" id={topic.slug} label={topic.title} />
      <Link to={`/topics/${topic.slug}`} tabIndex={-1} aria-hidden className="grid h-full place-items-center pr-3">
        <ChevronRight className="size-5 text-navy-300" />
      </Link>
    </li>
  );
}
