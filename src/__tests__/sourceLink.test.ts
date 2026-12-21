import { describe, expect, it } from 'vitest';
import { figureVerdict, markFigures, pageOf, sourceHref, strengthOf } from '@/lib/sourceLink';
import { GUIDELINES } from '@/data/guidelines';

describe('sourceLink', () => {
  it('reads pages and strength only when the locator states them', () => {
    expect(pageOf('p.14')).toBe(14);
    expect(pageOf('pp.4–5 (Level A–B)')).toBe(4);
    expect(pageOf('1.5.3')).toBeNull();
    expect(strengthOf('p.9 (Grade C)')).toBe('Grade C');
    expect(strengthOf('Oral iron (2C)')).toBe('2C');
    expect(strengthOf('p.14')).toBeNull();
  });
  it('never adds a page anchor unless the page mapping is verified', () => {
    for (const g of GUIDELINES.filter((x) => x.officialUrl)) {
      const l = sourceHref(g.id, 'p.14');
      expect(l?.href).toBe(g.officialUrl);
      expect(l?.exactPage).toBe(false);
    }
  });
  it('compares figures', () => {
    expect(figureVerdict('Give 10 units IM within 1 hour', 'Oxytocin 10 units IM, within 1 hour')).toBe('same');
    expect(figureVerdict('Deliver at 37 weeks', 'Deliver at 38 weeks')).toBe('differ');
    expect(figureVerdict('Give oxytocin', 'Give 10 units')).toBeNull();
    expect(markFigures('at 37 weeks', 'at 38 weeks').find((r) => r.fig)?.fig).toBe('diff');
  });
});
