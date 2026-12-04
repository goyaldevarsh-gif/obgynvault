import { describe, expect, it } from 'vitest';
import { classifyCtg, lcgFirstStageAlert, lcgSecondStageAlert, MEWS_PARAMS, mewsLevel, mewsParamScore, niceSuspectedDelay } from '@/lib/labour';

describe('CTG (NICE NG229)', () => {
  it('all white is normal', () => {
    expect(classifyCtg({ contractions: 'lt5', baseline: 'normal', variability: 'normal', decelerations: 'none' }).category).toBe('normal');
  });
  it('one amber is suspicious, two amber pathological', () => {
    expect(classifyCtg({ contractions: 'ge5', baseline: 'normal', variability: 'normal', decelerations: 'none' }).category).toBe('suspicious');
    expect(classifyCtg({ contractions: 'ge5', baseline: '100-109', variability: 'normal', decelerations: 'none' }).category).toBe('pathological');
  });
  it('late decelerations are red', () => {
    const r = classifyCtg({ contractions: 'lt5', baseline: 'normal', variability: 'normal', decelerations: 'late' });
    expect(r.category).toBe('pathological');
    expect(r.acuteBradycardia).toBe(false);
  });
  it('flags the acute bradycardia pathway', () => {
    expect(classifyCtg({ decelerations: 'prolonged' }).acuteBradycardia).toBe(true);
    expect(classifyCtg({ decelerations: 'prolonged' }).complete).toBe(false);
  });
});

describe('Labour progress', () => {
  it('WHO LCG first-stage limits', () => {
    expect(lcgFirstStageAlert(5, 5.9)?.alert).toBe(false);
    expect(lcgFirstStageAlert(5, 6)?.alert).toBe(true);
    expect(lcgFirstStageAlert(8, 2.5)?.alert).toBe(true);
    expect(lcgFirstStageAlert(4, 3)).toBeNull();
  });
  it('WHO LCG second stage', () => {
    expect(lcgSecondStageAlert('nulliparous', 2.5)?.alert).toBe(false);
    expect(lcgSecondStageAlert('multiparous', 2)?.alert).toBe(true);
  });
  it('NICE suspected delay', () => {
    expect(niceSuspectedDelay(1.5)).toBe(true);
    expect(niceSuspectedDelay(2)).toBe(false);
  });
});

describe('MEWS', () => {
  const p = (k: string) => MEWS_PARAMS.find((x) => x.key === k)!.bands;
  it('scores bands', () => {
    expect(mewsParamScore(p('hr'), 71)).toBe(0);
    expect(mewsParamScore(p('hr'), 70)).toBe(1);
    expect(mewsParamScore(p('hr'), 122)).toBe(2);
    expect(mewsParamScore(p('spo2'), 95)).toBe(0);
    expect(mewsParamScore(p('sbp'), 145)).toBe(2);
  });
  it('escalation levels', () => {
    expect(mewsLevel(1, false)).toBe('low');
    expect(mewsLevel(2, false)).toBe('low-medium');
    expect(mewsLevel(5, false)).toBe('medium');
    expect(mewsLevel(8, false)).toBe('high');
    expect(mewsLevel(0, true)).toBe('low-medium');
    expect(mewsLevel(3, true)).toBe('medium');
  });
});

import { cervixPlateaus, lcgEntryAlerts, partographSummary } from '@/lib/labour';
describe('Partograph (WHO LCG + NICE)', () => {
  const h = 3_600_000;
  it('flags LCG alert values', () => {
    expect(lcgEntryAlerts({ t: 0, fhr: 165, pulse: 80, temp: 37.5 })).toEqual(['Baseline FHR', 'Temperature']);
    expect(lcgEntryAlerts({ t: 0, fhr: 140, ctx: 4 })).toEqual([]);
    expect(lcgEntryAlerts({ t: 0, companion: 'N', posture: 'SP', decel: 'L', fluid: 'M+++', position: 'T', caput: '+++', moulding: '++' })).toEqual([
      'Companion', 'Posture', 'FHR deceleration', 'Amniotic fluid', 'Fetal position', 'Caput',
    ]);
    expect(lcgEntryAlerts({ t: 0, urineP: '++', urineA: '+', ctx: 2, ctxDur: 61, dbp: 90 })).toEqual(['Diastolic BP', 'Urine protein', 'Contractions /10 min', 'Contraction duration']);
    expect(lcgEntryAlerts({ t: 0, companion: 'D', pain: 'Y', fluid: 'M++', urineP: 'Tr', ctx: 5, ctxDur: 60, temp: 37.4 })).toEqual([]);
  });
  it('clock starts when a dilatation is FIRST found and stops at progress', () => {
    const p = cervixPlateaus([{ t: 0, cm: 5 }, { t: 2 * h, cm: 6 }, { t: 4 * h, cm: 6 }], 7 * h);
    expect(p.map((x) => x.cm)).toEqual([5, 6]);
    expect(p[0]).toMatchObject({ to: 2 * h, exceeded: false });
    expect(p[1]).toMatchObject({ from: 2 * h, to: null, alertAt: 7 * h, exceeded: true });
  });
  it('ignores latent readings and does not reset on a lower reading', () => {
    const p = cervixPlateaus([{ t: 0, cm: 3 }, { t: h, cm: 7 }, { t: 2 * h, cm: 6 }], 2 * h);
    expect(p).toHaveLength(1);
    expect(p[0]).toMatchObject({ cm: 7, from: h, alertAt: 4 * h, exceeded: false });
  });
  it('a past plateau that ran over its limit stays flagged', () => {
    const p = cervixPlateaus([{ t: 0, cm: 8 }, { t: 3 * h, cm: 9 }], 3 * h);
    expect(p[0].exceeded).toBe(true);
    expect(p[1].exceeded).toBe(false);
  });
  it('second stage (WHO) from full dilatation and NICE pushing milestones', () => {
    const s = partographSummary([{ t: 0, cm: 9 }, { t: h, cm: 10 }, { t: 2 * h, push: true }], 'nulliparous', 4 * h);
    expect(s.current).toBeNull();
    // LCG: from the start of the active second stage = 'P' when marked
    expect(s.second).toMatchObject({ since: 2 * h, from: 'push', limit: 3, alertAt: 5 * h, alert: false });
    expect(partographSummary([{ t: 0, cm: 10 }], 'nulliparous', 3 * h).second).toMatchObject({ since: 0, from: 'full', alert: true });
    expect(s.pushing).toMatchObject({ reassessAt: 3 * h, seniorAt: 4 * h });
    const m = partographSummary([{ t: 0, cm: 10 }, { t: 0, push: true }], 'multiparous', h);
    expect(m.second?.limit).toBe(2);
    expect(m.second?.alertAt).toBe(2 * h);
    expect(m.pushing?.reassessAt).toBe(0.5 * h);
  });
  it('NICE suspected delay: less than 2 cm in 4 h, repeat VE in 2 h', () => {
    const s = partographSummary([{ t: 0, cm: 5 }, { t: 4 * h, cm: 6 }], 'nulliparous', 4 * h);
    expect(s.niceDelay).toMatchObject({ fromCm: 5, toCm: 6, repeatAt: 6 * h });
    expect(s.nextVeAt).toBe(8 * h);
    expect(partographSummary([{ t: 0, cm: 5 }, { t: 4 * h, cm: 7 }], 'nulliparous', 4 * h).niceDelay).toBeNull();
  });
});

import { rmiScore } from '@/pages/CalculatorsPage';
describe('RMI I', () => {
  it('scores U as 0, 1 or 3 and multiplies', () => {
    expect(rmiScore(0, true, 100)).toBe(0);
    expect(rmiScore(1, false, 50)).toBe(50);
    expect(rmiScore(2, true, 30)).toBe(270);
    expect(rmiScore(5, false, 70)).toBe(210);
  });
});

import { modifiedPartograph } from '@/lib/labour';
describe('Modified WHO partograph (MoHFW Dakshata)', () => {
  const h = 3_600_000;
  it('alert line from first record at 1 cm/h, action line 4 h right', () => {
    const m = modifiedPartograph([{ t: 0, cm: 4 }, { t: 2 * h, cm: 6 }], 2 * h)!;
    expect(m.alertAt(10)).toBe(6 * h);
    expect(m.actionAt(6)).toBe(6 * h);
    expect(m.zoneAtExam).toBe('left');
    expect(m.zoneNow).toBe('left');
  });
  it('slow progress moves right of the alert, then the action line', () => {
    expect(modifiedPartograph([{ t: 0, cm: 4 }, { t: 4 * h, cm: 6 }], 4 * h)!.zoneAtExam).toBe('alert');
    const m = modifiedPartograph([{ t: 0, cm: 4 }, { t: 4 * h, cm: 5 }], 6 * h)!;
    expect(m.zoneAtExam).toBe('alert');
    expect(m.zoneNow).toBe('action');
    expect(modifiedPartograph([{ t: 0, cm: 3 }], h)).toBeNull();
  });
});

import { dueChecks } from '@/lib/lcg';
describe('LCG reassessment intervals', () => {
  const m = 60_000;
  it('first stage: FHR 30 min, vitals 4 h; second stage: FHR 5 min, no VE timer', () => {
    const e = [{ t: 0, fhr: 140, pulse: 80, cm: 6 }];
    const first = dueChecks(e, 31 * m, false);
    expect(first.find((d) => d.label === 'FHR')).toMatchObject({ dueAt: 30 * m, overdue: true });
    expect(first.find((d) => d.label === 'Pulse / BP')).toMatchObject({ dueAt: 240 * m, overdue: false });
    const second = dueChecks(e, 0, true);
    expect(second.find((d) => d.label === 'FHR')?.every).toBe(5);
    expect(second.some((d) => d.label.startsWith('VE'))).toBe(false);
  });
});
