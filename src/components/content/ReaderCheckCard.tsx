import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Flag, Users } from 'lucide-react';
import { useAuth } from '@/store/AuthContext';
import { useReaderChecks } from '@/store/ReaderChecksContext';
import { undoRestoreComment, useReviews } from '@/store/ReviewContext';
import { useToast } from '@/store/ToastContext';
import { cx } from '@/lib/format';

const dayLabel = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/**
 * "Help verify": any signed-in doctor compares the topic with its cited guidelines and records
 * whether it matches or reports a problem. Shown under every authored topic.
 */
export function ReaderCheckCard({ slug, className, noun = 'topic' }: { slug: string; className?: string; noun?: 'topic' | 'protocol' }) {
  const auth = useAuth();
  const { summary, submit, restore } = useReaderChecks();
  const reviews = useReviews();
  const toast = useToast();
  const s = summary(slug);
  const [mode, setMode] = useState<'idle' | 'problem'>('idle');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  if (!auth.configured) return null;

  const send = async (verdict: 'matches' | 'problem') => {
    setBusy(true);
    // Remember what was there before, so Undo can put it back exactly.
    const prevCheck = s.mine;
    const prevReview = reviews.latest.get(slug);
    const editorVerify = verdict === 'matches' && auth.isEditor;
    // An editor who reported a problem here and now verifies keeps that report: it stays in Reader reports
    // until it is closed there, instead of being silently replaced by "matches".
    const keepReport = editorVerify && prevCheck?.verdict === 'problem';
    let err = keepReport ? null : await submit(slug, verdict, verdict === 'problem' ? note : '');
    // An editor's "Matches source" is the clinical verification itself: write it to the same review
    // record the Admin list reads, so the topic (and its "not yet verified" lines) shows as Verified everywhere.
    if (!err && editorVerify) err = await reviews.submit(slug, 'verified', 'Verified from topic page');
    setBusy(false);
    if (err) {
      toast(err);
      return;
    }
    setMode('idle');
    setNote('');
    const undo = async () => {
      // Review history is append-only, so undo adds a record with the previous status.
      // From "new lines to check" the previous state is the earlier verification: put it back with its own date.
      const wasVerified = prevReview?.status === 'verified';
      let e = editorVerify
        ? await reviews.submit(slug, wasVerified ? 'verified' : (prevReview?.status ?? 'in_review'), wasVerified ? undoRestoreComment(prevReview.created_at) : 'Undo: verified by mistake')
        : null;
      if (!e && !keepReport) e = await restore(slug, prevCheck);
      toast(e ?? (editorVerify ? 'Undone: topic is not verified again.' : 'Undone: your check was removed.'));
    };
    toast(
      verdict === 'matches' ? (editorVerify ? (keepReport ? 'Marked verified. Your problem report stays open in Reader reports.' : 'Marked verified for everyone.') : 'Thanks: your check is recorded.') : 'Thanks: problem sent to the editors.',
      { undo: () => void undo() },
    );
  };

  return (
    <section className={cx('space-y-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60', className)}>
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">
          <Users className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 text-sm">
          <p className="font-bold text-navy">Verify this {noun}</p>
          <p className="text-navy-500">
            {reviews.needsRecheck(slug)
              ? `Verified on ${dayLabel(reviews.latest.get(slug)!.created_at)}. A newer guideline then changed a few lines (marked “not yet verified”). Check only those lines and tap one.`
              : reviews.hasOpenUpdate(slug)
                ? 'Some lines changed after a new guideline and are not verified yet. Compared them with the source? Tap one.'
                : 'Not checked by a doctor yet. Compared it with the guideline? Tap one.'}
          </p>
          <p className="mt-1 text-xs font-semibold text-navy-600">
            Checked by {s.matches} reader{s.matches === 1 ? '' : 's'}
            {s.problems.length > 0 && <span className="text-alert"> · {s.problems.length} problem{s.problems.length === 1 ? '' : 's'} reported</span>}
          </p>
        </div>
      </div>

      {!auth.userId ? (
        <Link to="/vault" className="block rounded-xl bg-canvas px-3 py-2.5 text-center text-sm font-bold text-teal-700 ring-1 ring-navy-100">
          Sign in to add your check
        </Link>
      ) : mode === 'problem' ? (
        <div className="space-y-2">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={600}
            rows={3}
            placeholder="What is wrong, and where in the guideline? (e.g. dose in step 2 differs from NICE 1.11.3)"
            className="w-full rounded-xl bg-canvas p-3 text-sm text-navy ring-1 ring-navy-100 focus:outline-none focus:ring-teal"
          />
          <div className="flex gap-2">
            <button type="button" disabled={busy || !note.trim()} onClick={() => send('problem')} className="flex-1 rounded-xl bg-alert-solid px-3 py-2.5 text-sm font-bold text-white disabled:opacity-50">
              Send problem
            </button>
            <button type="button" onClick={() => setMode('idle')} className="rounded-xl px-3 py-2.5 text-sm font-bold text-navy-500 ring-1 ring-navy-100">
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => send('matches')}
            className={cx('flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-bold ring-1', s.mine?.verdict === 'matches' ? 'bg-teal-solid text-white ring-teal' : 'bg-teal-50 text-teal-700 ring-teal/30')}
          >
            <CheckCircle2 className="size-4" aria-hidden /> {s.mine?.verdict === 'matches' ? 'You checked it' : 'Matches source'}
          </button>
          <button
            type="button"
            onClick={() => setMode('problem')}
            className={cx('flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-bold ring-1', s.mine?.verdict === 'problem' ? 'bg-alert-solid text-white ring-alert' : 'bg-alert-50 text-alert ring-alert/30')}
          >
            <Flag className="size-4" aria-hidden /> {s.mine?.verdict === 'problem' ? 'You reported' : 'Found a problem'}
          </button>
        </div>
      )}
      <p className="text-[11px] leading-snug text-navy-400">
        {auth.isEditor ? `You are an admin: “Matches source” marks this ${noun} Verified for everyone and removes its “not yet verified” tags. Undo appears right after.` : 'Reader checks help, but do not replace, the clinical editor’s verification.'}
      </p>
    </section>
  );
}
