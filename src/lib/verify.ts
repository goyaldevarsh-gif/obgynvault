import type { ReviewRecord } from '@/lib/backend';

/** Local calendar date (YYYY-MM-DD) of an ISO timestamp, so an admin in India and an update dated in IST compare on the same day. */
export function localDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * True when a "not yet verified" line dated `since` has been cleared: the topic's latest review is
 * Verified and was recorded on or after the day the line changed. Un-verifying (or undo) brings the flag back.
 */
export function updateCleared(review: ReviewRecord | undefined, since: string): boolean {
  return !!review && review.status === 'verified' && localDay(review.created_at) >= since;
}

/** Comment written by Undo when it puts back an earlier verification; the date keeps that verification's own day. */
export const undoRestoreComment = (verifiedAt: string) => `Undo: restored verification of ${verifiedAt}`;
const RESTORED = /^Undo: restored verification of (\S+)$/;
/**
 * The review log is append-only, so Undo of "Verify new lines" adds a fresh `verified` record. Give it the date of
 * the verification it restores: otherwise it would count as a new check and wrongly clear the newer guideline lines.
 */
export function restoredDate(r: ReviewRecord): ReviewRecord {
  const m = r.status === 'verified' && r.comment ? RESTORED.exec(r.comment) : null;
  return m && !Number.isNaN(new Date(m[1]).getTime()) ? { ...r, created_at: m[1] } : r;
}
