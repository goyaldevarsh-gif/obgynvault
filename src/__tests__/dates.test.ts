import { describe, expect, it } from 'vitest';
import { compareLmpScan, datedMilestones, eddFromLmp, eddFromScan, eddFromTransfer, gaOn, lmpFromEdd, parseTypedDate, redateLimit, smartMaskDate, maskDateDigits } from '@/lib/dates';
import { gestosisScore, meanArterialPressure, GESTOSIS_FACTORS } from '@/lib/calcs';
import { getGuideline } from '@/data';
import { MILESTONES } from '@/lib/dates';

describe('pregnancy dating', () => {
  it('Naegele with cycle adjustment', () => {
    expect(eddFromLmp('2026-01-01')).toBe('2026-10-08');
    expect(eddFromLmp('2026-01-01', 35)).toBe('2026-10-15');
    expect(lmpFromEdd('2026-10-08')).toBe('2026-01-01');
  });
  it('scan and IVF (ACOG CO 700: day 5 +261, day 3 +263)', () => {
    expect(eddFromScan('2026-03-01', 12 * 7)).toBe(eddFromScan('2026-03-08', 12 * 7 + 7));
    expect(eddFromTransfer('2026-01-10', 5)).toBe('2026-09-28');
    expect(eddFromTransfer('2026-01-10', 3)).toBe('2026-09-30');
  });
  it('gestational age on a date', () => {
    expect(gaOn('2026-10-08', '2026-10-08')).toBe(280);
    expect(gaOn('2026-10-08', '2026-01-01')).toBe(0);
  });
  it('ACOG Table 1 redating limits', () => {
    expect(redateLimit(8 * 7 + 6).limit).toBe(5);
    expect(redateLimit(9 * 7).limit).toBe(7);
    expect(redateLimit(15 * 7 + 6).limit).toBe(7);
    expect(redateLimit(16 * 7).limit).toBe(10);
    expect(redateLimit(22 * 7).limit).toBe(14);
    expect(redateLimit(28 * 7).limit).toBe(21);
    // 7 days apart at 12 weeks: keep LMP; 8 days: use scan
    expect(compareLmpScan('2026-10-08', '2026-10-15', 84)?.useScan).toBe(false);
    expect(compareLmpScan('2026-10-08', '2026-10-16', 84)?.useScan).toBe(true);
  });
  it('typed dates', () => {
    expect(parseTypedDate('03/03/2026')).toBe('2026-03-03');
    expect(parseTypedDate('3/3/26')).toBe('2026-03-03');
    expect(parseTypedDate('03032026')).toBe('2026-03-03');
    expect(parseTypedDate('31/02/2026')).toBeNull();
    expect(maskDateDigits('03032026')).toBe('03/03/2026');
    expect(smartMaskDate('3/')).toBe('03/');
    expect(smartMaskDate('03/3/')).toBe('03/03/');
  });
  it('milestones are cited and ordered; one next', () => {
    for (const m of MILESTONES) for (const r of m.refs ?? []) expect(getGuideline(r.guidelineId), r.guidelineId).toBeDefined();
    const rows = datedMilestones('2026-10-08', '2026-04-01'); // ~12+6
    expect(rows.find((r) => r.label.startsWith('Dating'))?.status).toBe('now');
    expect(rows.filter((r) => r.status === 'next')).toHaveLength(0);
    const later = datedMilestones('2026-10-08', '2026-05-01');
    expect(later.filter((r) => r.status === 'next')).toHaveLength(1);
  });
});

describe('HDP Gestosis score (FOGSI 2026 Table 2)', () => {
  it('adds points with exclusive bands', () => {
    expect(gestosisScore(['primi'])).toBe(1);
    expect(gestosisScore(['primi', 'gdm'])).toBe(3);
    expect(gestosisScore([], 'over35', 'over35', 'donor')).toBe(6);
    expect(gestosisScore(['chtn'])).toBe(3);
  });
  it('has 21 listed items plus age, BMI and ART bands', () => {
    expect(GESTOSIS_FACTORS).toHaveLength(21);
  });
  it('MAP', () => {
    expect(meanArterialPressure(120, 70)).toBeCloseTo(86.67, 1);
    expect(meanArterialPressure(70, 120)).toBeNull();
  });
});

import { bppBand, gtnHcgPoints, gtnIntervalPoints, gtnRisk, swedeBand, SWEDE_ITEMS } from '@/lib/calcs';
describe('BPP, GTN, Swede', () => {
  it('BPP bands', () => {
    expect(bppBand(10)).toBe('normal');
    expect(bppBand(8)).toBe('normal');
    expect(bppBand(6)).toBe('equivocal');
    expect(bppBand(4)).toBe('abnormal');
  });
  it('GTN bins and risk', () => {
    expect(gtnHcgPoints(999)).toBe(0);
    expect(gtnHcgPoints(1000)).toBe(1);
    expect(gtnHcgPoints(50_000)).toBe(2);
    expect(gtnHcgPoints(200_000)).toBe(4);
    expect(gtnIntervalPoints(3)).toBe(0);
    expect(gtnIntervalPoints(6)).toBe(1);
    expect(gtnIntervalPoints(12)).toBe(2);
    expect(gtnIntervalPoints(13)).toBe(4);
    expect(gtnRisk(6).level).toBe('low');
    expect(gtnRisk(7).level).toBe('high');
    expect(gtnHcgPoints(100_000)).toBe(4);
    expect(gtnRisk(12).text).not.toMatch(/ultra/i);
    expect(gtnRisk(13).text).toMatch(/ultra/i);
    expect(gtnRisk(13).text).toMatch(/Ultra/);
  });
  it('Swede', () => {
    expect(SWEDE_ITEMS).toHaveLength(5);
    expect(swedeBand(4).level).toBe('low');
    expect(swedeBand(5).level).toBe('intermediate');
    expect(swedeBand(8).level).toBe('high');
  });
});
