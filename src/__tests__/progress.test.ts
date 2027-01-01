import { describe, expect, it } from 'vitest';
import { mergeProgress, viewProgress, withCompleted, withRead } from '@/lib/progress';
import type { Topic, TopicProgress } from '@/types/content';

const topic = { sections: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] } as Pick<Topic, 'sections'>;
const entry = (o: Partial<TopicProgress> = {}): TopicProgress => ({ slug: 't', read: [], completedAt: null, changedAt: '', ...o });

describe('topic progress', () => {
  it('counts each section, ignoring the summary (older saves) and sections that no longer exist', () => {
    expect(viewProgress(topic, undefined)).toMatchObject({ fraction: 0, read: 0, total: 3 });
    expect(viewProgress(topic, entry({ read: ['key-steps', 'a', 'removed'] }))).toMatchObject({ fraction: 1 / 3, read: 1 });
  });
  it('never completes by reading alone', () => {
    expect(viewProgress(topic, entry({ read: ['key-steps', 'a', 'b', 'c'] })).completedAt).toBeNull();
  });
  it('returns the same list when nothing new was read', () => {
    const list = withRead([], 't', ['a']);
    expect(withRead(list, 't', ['a'])).toBe(list);
    expect(withRead(list, 't', ['a', 'b'])[0].read).toEqual(['a', 'b']);
  });
  it('undo keeps the parts read', () => {
    const done = withCompleted(withRead([], 't', ['a']), 't', '2026-12-25', '2026-12-25');
    expect(done[0]).toMatchObject({ read: ['a'], completedAt: '2026-12-25' });
    expect(withCompleted(done, 't', null, '2026-12-26')[0]).toMatchObject({ read: ['a'], completedAt: null });
  });
  it('merges devices: reading adds up, the latest complete / not complete tap wins', () => {
    const phone = entry({ read: ['a'], completedAt: '2026-12-20', changedAt: '2026-12-20' });
    const laptop = entry({ read: ['b'], completedAt: null, changedAt: '2026-12-22' });
    for (const m of [mergeProgress([phone], [laptop]), mergeProgress([laptop], [phone])]) {
      expect(m).toHaveLength(1);
      expect(m[0].completedAt).toBeNull();
      expect([...m[0].read].sort()).toEqual(['a', 'b']);
    }
  });
});
