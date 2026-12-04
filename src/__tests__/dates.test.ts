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
