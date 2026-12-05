import { describe, expect, it } from 'vitest';
import { search } from '@/lib/search';

describe('search', () => {
  it('finds a topic by a drug mentioned only in its body', () => {
    const slugs = search('methotrexate').filter((r) => r.kind === 'topic').map((r) => (r.kind === 'topic' ? r.item.slug : ''));
    expect(slugs.join(' ')).toContain('ectopic');
  });

  it('ranks the title match first', () => {
    const first = search('preeclampsia')[0];
    expect(first.kind).toBe('topic');
  });

  it('returns nothing for an empty query', () => {
    expect(search('   ')).toEqual([]);
  });
});

import { searchTools, sectionHits, suggestSpelling } from '@/lib/search';
import { EMERGENCIES } from '@/data/emergencies';
import { DRUGS } from '@/data';
import { CALCULATORS } from '@/config/calculators';
import { getTopic as topicBySlug, getGuideline } from '@/data';

describe('Universal search extras', () => {
  const deps = { emergencies: EMERGENCIES, drugs: DRUGS, calcs: CALCULATORS };
  it('finds the PPH emergency protocol for "pph"', () => {
    expect(searchTools('pph', deps).some((h) => h.kind === 'emergency' && h.key === 'postpartum-haemorrhage')).toBe(true);
  });
  it('finds drugs, calculators and labour tools', () => {
    expect(searchTools('carboprost', deps)[0]).toMatchObject({ kind: 'drug', key: 'carboprost' });
    expect(searchTools('bishop', deps).some((h) => h.kind === 'calculator' && h.key === 'bishop')).toBe(true);
    expect(searchTools('partograph', deps).some((h) => h.kind === 'labour' && h.key === 'parto')).toBe(true);
    expect(searchTools('ctg', deps).some((h) => h.kind === 'labour' && h.key === 'ctg')).toBe(true);
  });
  it('points to sections inside a topic', () => {
    const t = topicBySlug('postpartum-haemorrhage')!;
    expect(sectionHits(t, 'prevention').length).toBeGreaterThan(0);
  });
  it('suggests spelling fixes', () => {
    expect(suggestSpelling('preclampsia')).toBe('preeclampsia');
    expect(suggestSpelling('endometriossis')).toBe('endometriosis');
    expect(suggestSpelling('preeclampsia')).toBeNull();
  });
  it('every emergency points at a real topic or carries its own protocol', () => {
    EMERGENCIES.forEach((e) => {
      expect(Boolean(e.slug) !== Boolean(e.protocol), e.id).toBe(true);
      if (e.slug) {
        const t = topicBySlug(e.slug)!;
        expect(t, e.id).toBeTruthy();
        for (const i of e.keyPointIdx ?? []) expect(t.keyPoints[i], `${e.id} kp ${i}`).toBeTruthy();
        for (const s of e.sections ?? []) expect(t.sections.some((x) => x.id === s), `${e.id} §${s}`).toBe(true);
      }
      for (const l of e.protocol?.related ?? []) {
        const t = topicBySlug(l.slug);
        expect(t, `${e.id} → ${l.slug}`).toBeTruthy();
        if (l.section) expect(t!.sections.some((x) => x.id === l.section), `${e.id} → ${l.slug}#${l.section}`).toBe(true);
      }
    });
  });
  it('emergency ids are unique and every protocol step is cited to a real guideline', () => {
    const ids = EMERGENCIES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of EMERGENCIES) {
      for (const p of [...(e.protocol?.steps ?? []), ...(e.protocol?.extra ?? [])]) {
        expect(p.refs?.length ?? 0, `${e.id}: ${p.text.slice(0, 40)}`).toBeGreaterThan(0);
        for (const r of p.refs ?? []) expect(getGuideline(r.guidelineId), `${e.id}: ${r.guidelineId}`).toBeDefined();
        if (p.table) for (const row of p.table.rows) expect(row.length).toBe(p.table.columns.length);
      }
    }
  });
  it('finds the new protocols by common words', () => {
    expect(searchTools('cord prolapse', deps)[0]).toMatchObject({ kind: 'emergency', key: 'cord-prolapse' });
    expect(searchTools('ohss', deps)[0]).toMatchObject({ kind: 'emergency', key: 'severe-ohss' });
    expect(searchTools('perimortem', deps)[0]).toMatchObject({ kind: 'emergency', key: 'maternal-collapse' });
    expect(searchTools('heavy menstrual bleeding', deps)[0]).toMatchObject({ kind: 'emergency', key: 'abnormal-uterine-bleeding' });
  });
});
