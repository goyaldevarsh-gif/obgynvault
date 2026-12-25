import { describe, expect, it } from 'vitest';
import { carpreg2, flammScore, iotaResult, MFG_ITEMS, omqSofa, popqStage, puqeBand, antiDForFmh, hcg48h, hcgMtx, infusionRate, lmwhProphylaxis, mlFor, robsonGroup, vteAdvice, vteScore } from '@/lib/calcs';
import { CALCULATORS } from '@/config/calculators';
import { GUIDELINES } from '@/data/guidelines';

describe('VTE score (RCOG App. I)', () => {
  it('counts phase-specific factors only in their phase', () => {
    expect(vteScore(['art', 'csLabour', 'age'], 'ante', 'lt30')).toBe(2);
    expect(vteScore(['art', 'csLabour', 'age'], 'post', 'lt30')).toBe(3);
  });
  it('scores BMI bands', () => {
    expect(vteScore([], 'ante', '30')).toBe(1);
    expect(vteScore([], 'ante', '40')).toBe(2);
    expect(vteScore([], 'ante', '50')).toBe(2);
  });
  it('applies antenatal and postnatal thresholds', () => {
    expect(vteAdvice(4, 'ante', { prevVte: false }).text).toMatch(/first trimester/);
    expect(vteAdvice(3, 'ante', { prevVte: false }).text).toMatch(/28 weeks/);
    expect(vteAdvice(2, 'ante', { prevVte: false }).level).toBe('low');
    expect(vteAdvice(2, 'post', { prevVte: false }).text).toMatch(/10 days/);
    expect(vteAdvice(0, 'post', { prevVte: true }).text).toMatch(/6 weeks/);
  });
  it('gives RCOG Table 3 doses', () => {
    expect(lmwhProphylaxis(49)?.enox).toBe('20 mg daily');
    expect(lmwhProphylaxis(90)?.enox).toBe('40 mg daily');
    expect(lmwhProphylaxis(91)?.enox).toBe('60 mg daily*');
    expect(lmwhProphylaxis(170)?.enox).toBe('80 mg daily*');
    expect(lmwhProphylaxis(180)?.enox).toContain('108 mg');
  });
});

describe('Anti-D for FMH (ICOG)', () => {
  it('300 mcg covers 15 mL red cells, +10 mcg per 0.5 mL', () => {
    expect(antiDForFmh(4)).toEqual({ mcg: 300, iu: 1500, vials300: 1 });
    expect(antiDForFmh(15)?.mcg).toBe(300);
    expect(antiDForFmh(15.2)?.mcg).toBe(310);
    expect(antiDForFmh(20)?.mcg).toBe(400);
    expect(antiDForFmh(20)?.vials300).toBe(2);
  });
});

describe('hCG', () => {
  it('NICE 48-h bands', () => {
    expect(hcg48h(1000, 1700)?.band).toBe('rise');
    expect(hcg48h(1000, 1500)?.band).toBe('uncertain');
    expect(hcg48h(1000, 400)?.band).toBe('fall');
    expect(hcg48h(1000, 600)?.band).toBe('uncertain');
  });
  it('methotrexate day 4 to 7', () => {
    expect(hcgMtx(1000, 800)?.ok).toBe(true);
    expect(hcgMtx(1000, 900)?.ok).toBe(false);
    // Exactly 15% counts as adequate ("15% or more").
    expect(hcgMtx(1000, 850)?.ok).toBe(true);
    expect(hcgMtx(2000, 1700)?.ok).toBe(true);
    expect(hcgMtx(1000, 851)?.ok).toBe(false);
  });
});

describe('Robson', () => {
  it('classifies the ten groups', () => {
    expect(robsonGroup({ fetuses: 'multiple' })).toBe('8');
    expect(robsonGroup({ fetuses: 'single', lie: 'transverse' })).toBe('9');
    expect(robsonGroup({ fetuses: 'single', lie: 'breech', parous: false })).toBe('6');
    expect(robsonGroup({ fetuses: 'single', lie: 'breech', parous: true })).toBe('7');
    expect(robsonGroup({ fetuses: 'single', lie: 'cephalic', term: false })).toBe('10');
    expect(robsonGroup({ fetuses: 'single', lie: 'cephalic', term: true, parous: false, onset: 'spontaneous' })).toBe('1');
    expect(robsonGroup({ fetuses: 'single', lie: 'cephalic', term: true, parous: false, onset: 'induced' })).toBe('2a');
    expect(robsonGroup({ fetuses: 'single', lie: 'cephalic', term: true, parous: true, previousCs: 0, onset: 'prelabour-cs' })).toBe('4b');
    expect(robsonGroup({ fetuses: 'single', lie: 'cephalic', term: true, parous: true, previousCs: 2 })).toBe('5.2');
    expect(robsonGroup({ fetuses: 'single', lie: 'cephalic', term: true })).toBeNull();
  });
});

describe('MgSO4 arithmetic', () => {
  it('converts grams to mL and pump rates', () => {
    expect(mlFor(4, 50)).toBe(8);
    expect(mlFor(5, 50)).toBe(10);
    expect(mlFor(4, 20)).toBe(20);
    expect(infusionRate(1, 10, 500)).toBe(50);
  });
});

describe('calculator registry', () => {
  it('has unique keys and no OGTT', () => {
    const keys = CALCULATORS.map((c) => c.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).not.toContain('ogtt' as never);
  });
  it('cites only guidelines that exist', () => {
    const ids = new Set(GUIDELINES.map((g) => g.id));
    for (const id of ['rcog-gtg-37a', 'rcog-vte-interim-2026', 'icog-antid-gcpr', 'acog-pb-181', 'fogsi-antid-2022', 'nice-ng126', 'fogsi-ectopic', 'fogsi-hdp', 'nice-ng133', 'who-robson-2017']) expect(ids.has(id)).toBe(true);
  });
});

describe('classification scores (Dec 2026)', () => {
  it('omqSOFA is positive at 2, or for altered mentation alone', () => {
    expect(omqSofa({ sbp: true, rr: false, mental: false })).toEqual({ score: 1, positive: false });
    expect(omqSofa({ sbp: false, rr: false, mental: true }).positive).toBe(true);
    expect(omqSofa({ sbp: true, rr: true, mental: false }).positive).toBe(true);
  });
  it('Flamm runs 0 to 10', () => {
    expect(flammScore({ under40: true, vaginalBirth: 'both', otherIndication: true, effacement: 'over75', dilated4: true })).toBe(10);
    expect(flammScore({ under40: false, vaginalBirth: 'none', otherIndication: false, effacement: 'under25', dilated4: false })).toBe(0);
  });
  it('CARPREG II risk bands', () => {
    expect([[], ['noint'], ['cad'], ['mech'], ['mech', 'late'], ['mech', 'cad']].map((x) => carpreg2(x).risk)).toEqual([5, 5, 10, 15, 22, 41]);
  });
  it('PUQE bands and mFG maximum', () => {
    expect([3, 6, 7, 12, 13, 15].map(puqeBand)).toEqual(['mild', 'mild', 'moderate', 'moderate', 'severe', 'severe']);
    expect(MFG_ITEMS.length * 4).toBe(36);
  });
  it('IOTA simple rules', () => {
    expect([iotaResult(1, 0), iotaResult(0, 2), iotaResult(1, 1), iotaResult(0, 0)]).toEqual(['benign', 'malignant', 'inconclusive', 'inconclusive']);
  });
  it('POP-Q stage', () => {
    const n = { Aa: -3, Ba: -3, Ap: -3, Bp: -3, C: -8, D: -9, tvl: 9 };
    expect(popqStage(n)).toBe(0);
    expect(popqStage({ ...n, C: -5, D: undefined })).toBe(1);
    expect(popqStage({ ...n, Ba: -2 })).toBe(1);
    expect(popqStage({ ...n, Ba: -1 })).toBe(2);
    expect(popqStage({ ...n, Ba: 1 })).toBe(2);
    expect(popqStage({ ...n, Ba: 2 })).toBe(3);
    expect(popqStage({ ...n, C: 7, D: 5, Ba: 6 })).toBe(4);
  });
});
