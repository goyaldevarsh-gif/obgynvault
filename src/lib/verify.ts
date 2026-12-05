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
