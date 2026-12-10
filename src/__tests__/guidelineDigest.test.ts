import { describe, expect, it } from 'vitest';
import { GUIDELINES, TOPICS } from '@/data';
import { guidelineCounts, guidelineDigest } from '@/lib/guidelineDigest';

describe('guideline summary', () => {
  it('only collects statements that really cite the guideline', () => {
    const items = guidelineDigest('nice-ng133');
    expect(items.length).toBeGreaterThan(5);
    for (const it of items) {
      const t = TOPICS.find((x) => x.slug === it.slug)!;
      const pts = [...t.keyPoints, ...t.sections.flatMap((s) => s.body)];
      const found = pts.some((p) => p.text === it.text && p.refs?.some((r) => r.guidelineId === 'nice-ng133')) || t.positions?.some((p) => p.entries.some((e) => e.text === it.text && e.guidelineId === 'nice-ng133'));
      expect(found).toBe(true);
    }
  });

  it('puts Management in short first and every anchor exists in the topic', () => {
    for (const g of GUIDELINES) {
      const items = guidelineDigest(g.id);
      items.forEach((it) => {
        const t = TOPICS.find((x) => x.slug === it.slug)!;
        const ok = it.anchor === 'key-steps' || (it.anchor === 'positions' && !!t.positions?.length) || t.sections.some((s) => s.id === it.anchor);
        expect(ok, `${g.id} -> ${it.slug}#${it.anchor}`).toBe(true);
      });
    }
    const pe = guidelineDigest('fogsi-hdp', 'preeclampsia');
    expect(pe[0].part).toBe('key');
  });

  it('topic counts match the per-topic digest', () => {
    const t = TOPICS.find((x) => x.slug === 'postpartum-haemorrhage')!;
    for (const [gid, n] of guidelineCounts(t)) expect(guidelineDigest(gid, t.slug).length).toBeGreaterThanOrEqual(n);
  });
});
