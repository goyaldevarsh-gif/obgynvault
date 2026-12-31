import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { CLASSIFICATIONS, CLASS_SPECIALTIES, classificationAnchor, classificationSources, classificationsForTopic, searchClassifications } from '@/config/classifications';
import { getTopic, TOPICS } from '@/data';

describe('classifications registry', () => {
  it('every entry points at a real topic, section and heading', () => {
    for (const c of CLASSIFICATIONS) {
      const sec = getTopic(c.topic)?.sections.find((s) => s.id === c.section);
      expect(sec, `${c.name}: ${c.topic}/${c.section}`).toBeDefined();
      if (c.heading) {
        expect(sec!.body.some((p) => p.heading === c.heading), `${c.name}: heading`).toBe(true);
        expect(classificationAnchor(c)).toMatch(/--\d+$/);
      }
    }
    expect(new Set(CLASSIFICATIONS.map((c) => c.name)).size).toBe(CLASSIFICATIONS.length);
  });
  it('every entry has a source and a place on the screen', () => {
    const groups = CLASS_SPECIALTIES.flatMap((s) => s.groups.map((g) => g.key));
    for (const c of CLASSIFICATIONS) {
      expect(classificationSources(c).length, `${c.name}: source`).toBeGreaterThan(0);
      expect(groups, c.name).toContain(c.group);
    }
  });
  it('finds by common names', () => {
    expect(searchClassifications('ttts')[0].name).toContain('Quintero');
    expect(searchClassifications('pap smear')[0].name).toContain('Bethesda');
    expect(classificationsForTopic('twin-pregnancy')).toHaveLength(3);
  });
  it('every figure file exists', () => {
    for (const t of TOPICS)
      for (const s of t.sections)
        for (const p of s.body)
          for (const f of p.figure ? [p.figure.src, p.figure.dark] : []) if (f) expect(existsSync(`public/figures/${f}`), f).toBe(true);
  });
});
