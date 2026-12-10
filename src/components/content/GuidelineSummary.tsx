import { ChevronDown, ChevronRight, Copy, ListChecks, Share2, Table2, Workflow } from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { digestText, guidelineDigest, PART_LABEL, type DigestItem } from '@/lib/guidelineDigest';
import { getGuideline, getTopic } from '@/data';
import { useReviews } from '@/store/ReviewContext';
import { useToast } from '@/store/ToastContext';
import { cx } from '@/lib/format';
import { UnverifiedUpdate } from './CitedText';

/** Copy or share a guideline's summary as text (WhatsApp-friendly), always with sources and the verification note. */
export function SummaryShareButtons({ guidelineId, slug, className }: { guidelineId: string; slug?: string; className?: string }) {
  const toast = useToast();
  const { statusFor } = useReviews();
  const build = () => {
    const items = guidelineDigest(guidelineId, slug);
    const slugs = [...new Set(items.map((i) => i.slug))];
    const verified = slugs.length > 0 && slugs.every((s) => statusFor(s, getTopic(s)?.status ?? 'draft') === 'verified');
    return digestText(guidelineId, items, { verified, link: window.location.href, topicTitle: slug ? getTopic(slug)?.title : undefined });
  };
  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(msg);
    } catch {
      toast('Could not copy. Please try again.');
    }
  };
  const share = async () => {
    const text = build();
    if (navigator.share) {
      try {
        await navigator.share({ title: getGuideline(guidelineId)?.title ?? 'Guideline summary', text });
      } catch {
        /* cancelled */
      }
      return;
    }
    copy(text, 'Summary copied. Paste it in WhatsApp.');
  };
  const btn = 'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-bold text-teal-700 ring-1 ring-teal/30 transition hover:bg-teal-50 active:scale-95 dark:text-teal-200';
  return (
    <div className={cx('flex flex-wrap gap-2', className)}>
      <button type="button" onClick={share} className="inline-flex items-center gap-1.5 rounded-full bg-teal-solid px-3.5 py-1.5 text-[12.5px] font-bold text-white shadow-sm transition hover:brightness-110 active:scale-95">
        <Share2 className="size-3.5" aria-hidden /> Share summary
      </button>
      <button type="button" onClick={() => copy(build(), 'Summary copied with sources')} className={btn}>
        <Copy className="size-3.5" aria-hidden /> Copy
      </button>
    </div>
  );
}

/**
 * "What does this guideline say?" Built only from statements already in the topics that cite it,
 * most useful first (Management in short, key questions, management, then the rest).
 * With `slug` it is limited to one topic; `onJump` keeps the reader on the topic page.
 */
export function GuidelineSummary({
  guidelineId,
  slug,
  limit = 8,
  onJump,
  bare = false,
}: {
  guidelineId: string;
  slug?: string;
  limit?: number;
  onJump?: (anchor: string) => void;
  /** No outer card or title (used inside a sheet that has its own title). */
  bare?: boolean;
}) {
  const items = useMemo(() => guidelineDigest(guidelineId, slug), [guidelineId, slug]);
  const [all, setAll] = useState(false);
  const topics = new Set(items.map((i) => i.slug)).size;
  const shown = all ? items : items.slice(0, limit);

  if (!items.length) {
    if (bare) return <p className="px-2 py-6 text-center text-sm text-navy-500">No statement in this topic cites this guideline yet.</p>;
    return (
      <section className="rounded-2xl bg-surface p-4 text-sm text-navy-500 ring-1 ring-navy-100/70">
        <h3 className="mb-1 flex items-center gap-2 text-[15px] font-extrabold text-navy">
          <ListChecks className="size-5 text-teal-700 dark:text-teal" aria-hidden /> Summary of recommendations
        </h3>
        No ObGynVault topic quotes this document yet, so there is nothing to summarise. Use the official link for its content.
      </section>
    );
  }

  const go = 'inline-flex items-center gap-0.5 text-[12px] font-bold text-teal-700 hover:underline dark:text-teal-200';
  const link = (it: DigestItem) =>
    onJump ? (
      <button type="button" onClick={() => onJump(it.anchor)} className={go}>
        Read in topic <ChevronRight className="size-3.5" aria-hidden />
      </button>
    ) : (
      <Link to={`/topics/${it.slug}#${it.anchor}`} className={go}>
        Read in topic <ChevronRight className="size-3.5" aria-hidden />
      </Link>
    );

  const list = (
    <ul>
      {shown.map((it, i) => {
        const prev = shown[i - 1];
        const newTopic = !slug && topics > 1 && (!prev || prev.slug !== it.slug);
        const newPart = newTopic || !prev || prev.part !== it.part;
        const Extra = it.extra === 'flowchart' ? Workflow : Table2;
        return (
          <Fragment key={`${it.slug}-${it.anchor}-${i}`}>
            {newTopic && (
              <li className="px-4 pb-1 pt-4 first:pt-3">
                <Link to={`/topics/${it.slug}`} className="text-[15px] font-extrabold text-navy hover:text-teal-700">
                  {it.topicTitle}
                </Link>
              </li>
            )}
            {newPart && (
              <li className={cx('px-4 pb-1 text-[11px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-200', i === 0 && !newTopic ? 'pt-3' : 'pt-4')}>
                {PART_LABEL[it.part]}
              </li>
            )}
            <li className="flex gap-2.5 px-4 py-2">
              <span className="mt-[0.55rem] size-1.5 shrink-0 rounded-full bg-teal" aria-hidden />
              <div className="min-w-0 flex-1">
                {it.update && <UnverifiedUpdate update={it.update} slug={it.slug} />}
                <p className="prose-read-sm text-navy-700">
                  {it.part === 'positions' && <strong className="font-bold text-navy">{it.where}: </strong>}
                  {it.text}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                  {it.locators.map((l) => (
                    <span key={l} className="rounded-md bg-navy-100/60 px-1.5 py-0.5 text-[11px] font-semibold leading-4 text-navy-600 dark:bg-navy-100">
                      {l}
                    </span>
                  ))}
                  {it.extra && (
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-navy-400">
                      <Extra className="size-3.5" aria-hidden /> {it.extra} in topic
                    </span>
                  )}
                  {it.part !== 'positions' && it.part !== 'key' && <span className="text-[11.5px] text-navy-400">{it.where}</span>}
                  {it.alsoCites.length > 0 && (
                    <span className="text-[11.5px] text-navy-400" title="This line is shared with other guidelines and may quote them too">
                      Shared line · also {it.alsoCites.join(', ')}
                    </span>
                  )}
                  <span className="ml-auto">{link(it)}</span>
                </div>
              </div>
            </li>
          </Fragment>
        );
      })}
    </ul>
  );

  const more = items.length > limit && (
    <button
      type="button"
      onClick={() => setAll(!all)}
      aria-expanded={all}
      className="flex w-full items-center justify-center gap-1.5 border-t border-navy-100 px-4 py-3 text-sm font-bold text-teal-700 dark:text-teal-200"
    >
      {all ? 'Show fewer' : `Show all ${items.length}`}
      <ChevronDown className={cx('size-4 transition', all && 'rotate-180')} aria-hidden />
    </button>
  );

  if (bare)
    return (
      <div className="-mx-3">
        {list}
        {more}
      </div>
    );

  return (
    <section className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-navy-100/60">
      <div className="border-b border-navy-100 px-4 py-3">
        <h3 className="flex items-center gap-2 text-[16px] font-extrabold text-navy">
          <ListChecks className="size-5 shrink-0 text-teal-700 dark:text-teal" aria-hidden /> Summary of recommendations
        </h3>
        <p className="mt-0.5 text-[12.5px] leading-snug text-navy-500">
          {items.length} {items.length === 1 ? 'statement' : 'statements'} from {topics} ObGynVault {topics === 1 ? 'topic' : 'topics'} that cite this document, management first.
        </p>
        <SummaryShareButtons guidelineId={guidelineId} slug={slug} className="mt-2.5" />
      </div>
      {list}
      {more}
    </section>
  );
}
