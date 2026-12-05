import { describe, expect, it } from 'vitest';
import { updateCleared } from '@/lib/verify';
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
