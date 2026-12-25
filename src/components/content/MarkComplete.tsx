import { Check, RotateCcw } from 'lucide-react';
import { formatDate } from '@/lib/format';
import { useToast } from '@/store/ToastContext';
import { useVault } from '@/store/VaultContext';
import { TopicRing, useProgress } from './ProgressRing';

/** End of every topic: how much has been read, and the reader's own "complete" tick (undoable, and can be taken back later). */
export function MarkComplete({ slug }: { slug: string }) {
  const { setCompleted } = useVault();
  const toast = useToast();
  const v = useProgress().view(slug);
  const done = v.completedAt;

  const change = (to: string | null) => {
    setCompleted(slug, to);
    toast(to ? 'Topic marked complete' : 'Marked as not complete', { undo: () => setCompleted(slug, done) });
  };

  return (
    <section aria-label="Your progress" className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface p-4 ring-1 ring-navy-100/70">
      <TopicRing slug={slug} size={36} />
      <p className="min-w-0 flex-1 basis-24">
        <strong className="block text-[15px] font-bold text-navy">{done ? 'Completed' : 'Your progress'}</strong>
        <span className="block text-[12.5px] text-navy-500">{done ? `on ${formatDate(done)}` : `${v.read} of ${v.total} parts read`}</span>
      </p>
      {done ? (
        <button type="button" onClick={() => change(null)} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2.5 text-[13px] font-bold text-navy-600 ring-1 ring-navy-200 transition hover:bg-canvas active:scale-95">
          <RotateCcw className="size-4" aria-hidden /> Mark not complete
        </button>
      ) : (
        <button type="button" onClick={() => change(new Date().toISOString())} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-teal-solid px-4 text-[14.5px] font-bold text-white transition hover:brightness-95 active:scale-95">
          <Check className="size-[18px]" strokeWidth={3} aria-hidden /> Mark complete
        </button>
      )}
    </section>
  );
}
