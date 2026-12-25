import { Check } from 'lucide-react';
import { getTopic } from '@/data';
import { cx } from '@/lib/format';
import { viewProgress, type ProgressView } from '@/lib/progress';
import { useVault } from '@/store/VaultContext';

/** Progress of topics by slug. */
export function useProgress() {
  const { progress } = useVault();
  const view = (slug: string): ProgressView => {
    const t = getTopic(slug);
    return viewProgress(t ?? { sections: [] }, progress.find((p) => p.slug === slug));
  };
  const tally = (slugs: string[]) => ({ done: slugs.filter((s) => view(s).completedAt).length, total: slugs.length });
  return { view, tally };
}

/** The ring itself: teal arc for the part done, solid teal with a tick when complete. */
export function Ring({ fraction, done, label, size = 22, className }: { fraction: number; done: boolean; label: string; size?: number; className?: string }) {
  const c = 2 * Math.PI * 9;
  return (
    <span role="img" aria-label={label} title={label} className={cx('relative inline-grid shrink-0 place-items-center', className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 22 22" className="size-full" aria-hidden>
        <circle cx="11" cy="11" r="9" strokeWidth="3" className={done ? 'fill-teal-solid stroke-teal-solid' : 'fill-none stroke-navy-200'} />
        {!done && fraction > 0 && (
          <circle cx="11" cy="11" r="9" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${fraction * c} ${c}`} transform="rotate(-90 11 11)" className="fill-none stroke-teal" />
        )}
      </svg>
      {done && <Check className="absolute text-white" style={{ width: size * 0.6, height: size * 0.6 }} strokeWidth={3.5} aria-hidden />}
    </span>
  );
}

const topicLabel = (v: ProgressView) => (v.completedAt ? 'Completed' : v.read ? `${Math.round(v.fraction * 100)}% read` : 'Not started');

/** How far the reader is in one topic. Sits in front of the topic's name in every list. */
export function TopicRing({ slug, size, className }: { slug: string; size?: number; className?: string }) {
  const v = useProgress().view(slug);
  return <Ring fraction={v.fraction} done={!!v.completedAt} label={topicLabel(v)} size={size} className={className} />;
}

/** Completed topics out of all topics in a category or specialty. */
export function TallyRing({ slugs, size, className }: { slugs: string[]; size?: number; className?: string }) {
  const { done, total } = useProgress().tally(slugs);
  return <Ring fraction={total ? done / total : 0} done={total > 0 && done === total} label={`${done} of ${total} topics completed`} size={size} className={className} />;
}
