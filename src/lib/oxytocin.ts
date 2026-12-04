/** Oxytocin infusion arithmetic. conc = IU × 1000 / mL (mU/mL); mL/min = mU/min ÷ conc; drops/min = mL/min × drop factor. */
export function oxytocinRates(iu: number, ml: number, dropFactor: number, value: number, mode: 'mu' | 'drops') {
  const conc = (iu * 1000) / ml;
  const mu = mode === 'mu' ? value : (value / dropFactor) * conc;
  const mlMin = mu / conc;
  return { conc, mu, dpm: mlMin * dropFactor, mlh: mlMin * 60, perDrop: conc / dropFactor };
}
