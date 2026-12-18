import { describe, expect, it } from 'vitest';
import { isReportEvent, reportEventSlug, reportStatusFromEvents } from '@/lib/reportEvents';
import type { ReviewRecord } from '@/lib/backend';

const ev = (id: string, status: ReviewRecord['status'], comment: string | null, at: string): ReviewRecord => ({ topic_slug: reportEventSlug(id), status, comment, reviewer_name: null, created_at: at });

describe('reader report close/reopen events', () => {
  it('a close shows as closed with the report time it was made for', () => {
    expect(reportStatusFromEvents([ev('a__u', 'verified', '2026-12-18T13:12:07.345Z', '2026-12-18T15:00:00Z')])).toEqual([
      { id: 'a__u', report_at: '2026-12-18T13:12:07.345Z', closed_at: '2026-12-18T15:00:00Z' },
    ]);
  });
  it('a later reopen wins over an earlier close', () => {
    const rows = [ev('a__u', 'in_review', null, '2026-12-18T15:01:00Z'), ev('a__u', 'verified', 'x', '2026-12-18T15:00:00Z')];
    expect(reportStatusFromEvents(rows)).toEqual([]);
  });
  it('topic reviews are not report events', () => {
    expect(isReportEvent({ topic_slug: 'preeclampsia', status: 'verified', comment: null, reviewer_name: null, created_at: '' })).toBe(false);
  });
});
