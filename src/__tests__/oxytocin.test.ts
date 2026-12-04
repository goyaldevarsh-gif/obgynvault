import { describe, expect, it } from 'vitest';
import { oxytocinRates } from '../lib/oxytocin';

// Reference points from published regimens that assume a 20 drops/mL set.
describe('oxytocin infusion arithmetic', () => {
  it('WHO/MoHFW: 2.5 IU in 500 mL at 10 drops/min ≈ 2.5 mU/min; 60 drops ≈ 15 mU/min', () => {
    expect(oxytocinRates(2.5, 500, 20, 10, 'drops').mu).toBeCloseTo(2.5);
    expect(oxytocinRates(2.5, 500, 20, 60, 'drops').mu).toBeCloseTo(15);
  });
  it('MSF: 5 IU in 500 mL, 60 drops/min = 30 mU/min; 30 drops = 15 mU/min', () => {
    expect(oxytocinRates(5, 500, 20, 60, 'drops').mu).toBeCloseTo(30);
    expect(oxytocinRates(5, 500, 20, 30, 'drops').mu).toBeCloseTo(15);
  });
  it('round-trips mU/min → drops/min and mL/h', () => {
    const r = oxytocinRates(5, 500, 20, 2, 'mu');
    expect(r.dpm).toBeCloseTo(4);
    expect(r.mlh).toBeCloseTo(12);
    expect(oxytocinRates(5, 500, 60, 2, 'mu').dpm).toBeCloseTo(12); // micro set: drops/min = mL/h
    expect(oxytocinRates(5, 500, 15, 2, 'mu').dpm).toBeCloseTo(3);
  });
});
