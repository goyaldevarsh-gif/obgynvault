import { describe, expect, it } from 'vitest';
import { restoredDate, undoRestoreComment, updateCleared } from '@/lib/verify';
import type { ReviewRecord } from '@/lib/backend';

const r = (status: ReviewRecord['status'], at: string): ReviewRecord => ({ topic_slug: 'x', status, comment: null, reviewer_name: null, created_at: at });

describe('updateCleared', () => {
  it('stays flagged with no review', () => expect(updateCleared(undefined, '2026-12-04')).toBe(false));
  it('clears when verified on or after the update day', () => {
    expect(updateCleared(r('verified', '2026-12-04T12:00:00'), '2026-12-04')).toBe(true);
    expect(updateCleared(r('verified', '2026-12-10T12:00:00'), '2026-12-04')).toBe(true);
  });
  it('stays flagged when the verification is older than the update', () => expect(updateCleared(r('verified', '2026-11-30T12:00:00'), '2026-12-04')).toBe(false));
  it('comes back after undo (latest review not verified)', () => expect(updateCleared(r('in_review', '2026-12-05T12:00:00'), '2026-12-04')).toBe(false));
});

describe('restoredDate (Undo of "Verify new lines")', () => {
  const base = { topic_slug: 'ectopic-pregnancy', reviewer_name: 'x' };
  it('keeps the date of the verification it restores, so newer guideline lines stay flagged', () => {
    const r = restoredDate({ ...base, status: 'verified', comment: undoRestoreComment('2026-12-09T06:56:43.413Z'), created_at: '2026-12-18T14:00:00.000Z' });
    expect(r.created_at).toBe('2026-12-09T06:56:43.413Z');
    expect(updateCleared(r, '2026-12-17')).toBe(false);
  });
  it('leaves normal records alone', () => {
    const r = { ...base, status: 'verified' as const, comment: 'Verified from topic page', created_at: '2026-12-18T14:00:00.000Z' };
    expect(restoredDate(r)).toBe(r);
  });
});
