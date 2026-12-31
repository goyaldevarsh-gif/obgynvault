import { describe, expect, it } from 'vitest';
import { APP_UPDATES, FEED, getTopic } from '@/data';
import { dayLabel, feedLink, groupByDay } from '@/lib/feed';

describe("what's new", () => {
  it('ids are unique and the feed is newest first', () => {
    expect(new Set(FEED.map((f) => f.id)).size).toBe(FEED.length);
    for (let i = 1; i < FEED.length; i++) expect(FEED[i - 1].date >= FEED[i].date, FEED[i].id).toBe(true);
  });
  it('every app update says where it is, and every place exists', () => {
    for (const u of APP_UPDATES) {
      expect(u.date, u.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(u.where.length, u.id).toBeGreaterThan(0);
      const slug = u.to?.match(/^\/topics\/([^#?]+)/)?.[1];
      if (slug) expect(getTopic(slug), u.id).toBeDefined();
      for (const p of u.places ?? []) expect(getTopic(p.topic)?.sections.some((s) => s.id === p.section), `${p.topic}#${p.section}`).toBe(true);
      // "17 obstetric topics" must match the list under it.
      const n = u.where.match(/^(\d+) /)?.[1];
      if (n) expect(new Set(u.places?.map((p) => p.topic)).size, u.id).toBe(Number(n));
    }
  });
  it('groups by day and splits at 20 days from the newest', () => {
    const f = (id: string, date: string) => ({ id, date, kind: 'app' as const, title: '', body: '' });
    const { recent, older } = groupByDay([f('a', '2026-12-31'), f('b', '2026-12-31'), f('c', '2026-12-11'), f('d', '2026-12-10')]);
    expect(recent.map((d) => d.items.length)).toEqual([2, 1]);
    expect(older.map((d) => d.date)).toEqual(['2026-12-10']);
    expect(groupByDay([])).toEqual({ recent: [], older: [] });
  });
  it('labels days by the reader’s calendar', () => {
    const now = new Date(2026, 11, 31, 23, 30);
    expect(dayLabel('2026-12-31', now)).toMatch(/^Today/);
    expect(dayLabel('2026-12-30', now)).toMatch(/^Yesterday/);
    expect(dayLabel('2026-12-25', now)).not.toMatch(/day/);
  });
  it('an item spread over several topics opens the full list', () => {
    expect(feedLink(FEED.find((f) => f.id === 'app-textbook-obs-2026-12-31')!)).toBe('/updates#app-textbook-obs-2026-12-31');
  });
});
