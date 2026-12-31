import { describe, expect, it } from 'vitest';
import { CONTENTS, specialtySlugs, categoryHref, locateTopic } from '@/config/contents';
import { NAV_GROUPS } from '@/components/layout/navItems';
import { TOPICS } from '@/data';

describe('Contents hierarchy', () => {
  const placed = CONTENTS.flatMap(specialtySlugs);
  it('places every topic exactly once', () => {
    const counts = new Map<string, number>();
    placed.forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1));
    expect([...counts].filter(([, n]) => n > 1)).toEqual([]);
    expect(TOPICS.map((t) => t.slug).filter((s) => !counts.has(s))).toEqual([]);
  });
  it('names only real topics', () => {
    const real = new Set(TOPICS.map((t) => t.slug));
    expect(placed.filter((s) => !real.has(s))).toEqual([]);
  });
  it('locates topics and links one-topic categories straight to the topic', () => {
    expect(locateTopic('postpartum-haemorrhage')?.category.label).toBe('Labour & delivery');
    const anc = CONTENTS[0].categories.find((c) => c.id === 'antenatal-care')!;
    expect(categoryHref(CONTENTS[0], anc)).toBe('/topics/antenatal-care');
  });
  it('keeps unique ids', () => {
    const ids = CONTENTS.flatMap((s) => [s.id, ...s.categories.map((c) => `${s.id}/${c.id}`)]);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('menu links point at real screens', () => {
    const routes = ['/', '/library', '/tools/ai-assistant', '/tools/emergency', '/tools/labour-room', '/tools/calculators', '/tools/classifications', '/tools/drug-vault', '/guidelines', '/tools/compare', '/updates', '/vault', '/about', '/tools/admin'];
    NAV_GROUPS.flatMap((g) => g.items).forEach((i) => expect(routes).toContain(i.to.split('?')[0]));
  });
});
