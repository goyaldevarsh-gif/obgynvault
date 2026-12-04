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
import { getTopic as topicBySlug } from '@/data';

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
  it('every emergency points at a real topic', () => {
    EMERGENCIES.forEach((e) => expect(topicBySlug(e.slug)).toBeTruthy());
  });
});
