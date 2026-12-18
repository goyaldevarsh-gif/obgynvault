import type { ReportStatus, ReviewRecord } from '@/lib/backend/types';

/**
 * Closing a reader report is stored as an append-only event in the review log (`topicReviews`), because the
 * Firestore rules already published let editors add entries there. No Firebase console step is needed.
 *   topicSlug `report:<slug>__<uid>`, status `verified` = closed (comment = the report's own time), `in_review` = reopened.
 */
const PREFIX = 'report:';

export const reportEventSlug = (reportId: string) => `${PREFIX}${reportId}`;
export const isReportEvent = (r: ReviewRecord) => typeof r.topic_slug === 'string' && r.topic_slug.startsWith(PREFIX);

/** Latest event per report wins. Rows must be newest first. */
export function reportStatusFromEvents(rows: ReviewRecord[]): ReportStatus[] {
  const seen = new Set<string>();
  const out: ReportStatus[] = [];
  for (const r of rows) {
    if (!isReportEvent(r)) continue;
    const id = r.topic_slug.slice(PREFIX.length);
    if (seen.has(id)) continue;
    seen.add(id);
    if (r.status === 'verified' && r.comment) out.push({ id, report_at: r.comment, closed_at: r.created_at });
  }
  return out;
}
