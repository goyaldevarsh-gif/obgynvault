/**
 * Pure maths for the bedside calculators. Every score, threshold and regimen here is copied from a
 * cited ObGynVault topic (see the comments); nothing is invented. Keep logic here so it is unit-tested.
 */

// ---------------------------------------------------------------------------------------------
// RCOG GTG 37a (2015) Appendix I risk assessment tool, as in the VTE in Pregnancy topic.
// phase: 'both' counts antenatally and postnatally; 'ante' antenatal only; 'post' postnatal only.
// ---------------------------------------------------------------------------------------------
export interface VteFactor {
  id: string;
  label: string;
  score: number;
  phase: 'both' | 'ante' | 'post';
  group: 'Pre-existing' | 'Obstetric' | 'Transient';
}

export const VTE_FACTORS: VteFactor[] = [
  { id: 'prevVte', label: 'Previous VTE (not a single event after major surgery)', score: 4, phase: 'both', group: 'Pre-existing' },
  { id: 'prevVteSurg', label: 'Previous VTE provoked by major surgery', score: 3, phase: 'both', group: 'Pre-existing' },
  { id: 'hrThromb', label: 'Known high-risk thrombophilia', score: 3, phase: 'both', group: 'Pre-existing' },
  { id: 'comorb', label: 'Medical comorbidity (cancer, heart failure, active SLE, IBD or inflammatory polyarthropathy, nephrotic syndrome, type 1 DM with nephropathy, sickle cell, IV drug use)', score: 3, phase: 'both', group: 'Pre-existing' },
  { id: 'fhx', label: 'Family history: unprovoked or oestrogen-related VTE in a first-degree relative', score: 1, phase: 'both', group: 'Pre-existing' },
  { id: 'lrThromb', label: 'Low-risk thrombophilia (no VTE)', score: 1, phase: 'both', group: 'Pre-existing' },
  { id: 'age', label: 'Age over 35', score: 1, phase: 'both', group: 'Pre-existing' },
  { id: 'parity', label: 'Parity 3 or more', score: 1, phase: 'both', group: 'Pre-existing' },
  { id: 'smoker', label: 'Smoker', score: 1, phase: 'both', group: 'Pre-existing' },
  { id: 'varicose', label: 'Gross varicose veins', score: 1, phase: 'both', group: 'Pre-existing' },
  { id: 'pet', label: 'Pre-eclampsia in this pregnancy', score: 1, phase: 'both', group: 'Obstetric' },
  { id: 'art', label: 'ART / IVF (antenatal only)', score: 1, phase: 'ante', group: 'Obstetric' },
  { id: 'multiple', label: 'Multiple pregnancy', score: 1, phase: 'both', group: 'Obstetric' },
  { id: 'csLabour', label: 'Caesarean section in labour', score: 2, phase: 'post', group: 'Obstetric' },
  { id: 'csElective', label: 'Elective caesarean section', score: 1, phase: 'post', group: 'Obstetric' },
  { id: 'midcavity', label: 'Mid-cavity or rotational operative delivery', score: 1, phase: 'post', group: 'Obstetric' },
  { id: 'longLabour', label: 'Prolonged labour (over 24 hours)', score: 1, phase: 'post', group: 'Obstetric' },
  { id: 'pph', label: 'PPH over 1 litre or transfusion', score: 1, phase: 'post', group: 'Obstetric' },
  { id: 'preterm', label: 'Preterm birth before 37+0 weeks (this pregnancy)', score: 1, phase: 'post', group: 'Obstetric' },
  { id: 'stillbirth', label: 'Stillbirth (this pregnancy)', score: 1, phase: 'post', group: 'Obstetric' },
  { id: 'ohss', label: 'OHSS (first trimester only)', score: 4, phase: 'ante', group: 'Transient' },
  { id: 'surgery', label: 'Any surgery in pregnancy or puerperium (not immediate perineal repair)', score: 3, phase: 'both', group: 'Transient' },
  { id: 'hyperemesis', label: 'Hyperemesis', score: 3, phase: 'both', group: 'Transient' },
  { id: 'infection', label: 'Current systemic infection', score: 1, phase: 'both', group: 'Transient' },
  { id: 'immobile', label: 'Immobility or dehydration', score: 1, phase: 'both', group: 'Transient' },
];

export type VtePhase = 'ante' | 'post';
export type BmiBand = 'lt30' | '30' | '40' | '50';

/** BMI ≥30 scores 1, ≥40 scores 2 (RCOG App. I). The ≥50 band scores 2 and adds the 2026 interim rule. */
export function vteScore(selected: Iterable<string>, phase: VtePhase, bmi: BmiBand) {
  const set = new Set(selected);
  let s = VTE_FACTORS.filter((f) => set.has(f.id) && (f.phase === 'both' || f.phase === phase)).reduce((a, f) => a + f.score, 0);
  if (bmi === '30') s += 1;
  if (bmi === '40' || bmi === '50') s += 2;
  return s;
}

export interface VteAdvice {
  level: 'high' | 'intermediate' | 'low';
  text: string;
}

/** Thresholds from the VTE topic (RCOG GTG 37a App. I, 4.2, 7.1, 7.2). */
export function vteAdvice(score: number, phase: VtePhase, opts: { prevVte: boolean; antenatalLmwh?: boolean }): VteAdvice {
  if (phase === 'ante') {
    if (opts.prevVte) return { level: 'high', text: 'Previous VTE: LMWH from early pregnancy' };
    if (score >= 4) return { level: 'high', text: 'Score 4 or more: consider LMWH from the first trimester' };
    if (score === 3) return { level: 'intermediate', text: 'Score 3: consider LMWH from 28 weeks' };
    return { level: 'low', text: 'Score under 3: mobilise, avoid dehydration; consider LMWH on any admission' };
  }
  if (opts.prevVte || opts.antenatalLmwh) return { level: 'high', text: 'High risk: LMWH for at least 6 weeks after birth' };
  if (score >= 2) return { level: 'intermediate', text: 'Score 2 or more: consider LMWH for at least 10 days' };
  return { level: 'low', text: 'Score under 2: early mobilisation, avoid dehydration; consider LMWH if admitted 3 days or more or readmitted' };
}

/** RCOG Table 3 prophylactic doses by booking (or latest) weight, as in the VTE topic. */
export function lmwhProphylaxis(kg: number) {
  if (!(kg > 0)) return null;
  if (kg < 50) return { band: 'Under 50 kg', enox: '20 mg daily', dalte: '2500 units daily', tinza: '3500 units daily' };
  if (kg <= 90) return { band: '50–90 kg', enox: '40 mg daily', dalte: '5000 units daily', tinza: '4500 units daily' };
  if (kg <= 130) return { band: '91–130 kg', enox: '60 mg daily*', dalte: '7500 units daily', tinza: '7000 units daily*' };
  if (kg <= 170) return { band: '131–170 kg', enox: '80 mg daily*', dalte: '10 000 units daily', tinza: '9000 units daily*' };
  return {
    band: 'Over 170 kg',
    enox: `0.6 mg/kg/day* = ${Math.round(0.6 * kg)} mg`,
    dalte: `75 units/kg/day = ${Math.round(75 * kg)} units`,
    tinza: `75 units/kg/day* = ${Math.round(75 * kg)} units`,
  };
}

// ---------------------------------------------------------------------------------------------
// Anti-D for a large fetomaternal haemorrhage (ICOG–FOGSI GCPR §7–9; ACOG PB 181).
// 300 mcg covers 15 mL fetal red cells (= 30 mL fetal whole blood); 10 mcg more per extra 0.5 mL red cells.
// ---------------------------------------------------------------------------------------------
export function antiDForFmh(fetalRbcMl: number) {
  if (!(fetalRbcMl >= 0)) return null;
  const extraSteps = fetalRbcMl > 15 ? Math.ceil((fetalRbcMl - 15) / 0.5 - 1e-9) : 0;
  const mcg = 300 + extraSteps * 10;
  return { mcg, iu: mcg * 5, vials300: Math.ceil(mcg / 300 - 1e-9) };
}

// ---------------------------------------------------------------------------------------------
// hCG change (NICE NG126 1.4.x table in the Ectopic topic; FOGSI/NICE methotrexate day 4 to 7).
// ---------------------------------------------------------------------------------------------
export const pctChange = (from: number, to: number) => ((to - from) / from) * 100;

export function hcg48h(first: number, second: number) {
  if (!(first > 0) || !(second >= 0)) return null;
  const pct = pctChange(first, second);
  if (pct > 63) return { pct, band: 'rise' as const };
  if (pct < -50) return { pct, band: 'fall' as const };
  return { pct, band: 'uncertain' as const };
}

export function hcgMtx(day4: number, day7: number) {
  if (!(day4 > 0) || !(day7 >= 0)) return null;
  const fall = -pctChange(day4, day7);
  // 15% or more is adequate (NICE NG126 1.6.5 wording; NHS GGC methotrexate protocol: "fallen by 15% or more").
  return { fall, ok: fall >= 15 - 1e-9 };
}

// ---------------------------------------------------------------------------------------------
// Robson ten-group classification (WHO 2017 implementation manual, Tables 1–3).
// ---------------------------------------------------------------------------------------------
export interface RobsonInput {
  fetuses: 'single' | 'multiple';
  lie: 'cephalic' | 'breech' | 'transverse';
  term: boolean; // 37 weeks or more
  parous: boolean;
  previousCs: 0 | 1 | 2; // 2 = two or more
  onset: 'spontaneous' | 'induced' | 'prelabour-cs';
}

export function robsonGroup(r: Partial<RobsonInput>): string | null {
  if (!r.fetuses) return null;
  if (r.fetuses === 'multiple') return '8';
  if (!r.lie) return null;
  if (r.lie === 'transverse') return '9';
  if (r.lie === 'breech') {
    if (r.parous === undefined) return null;
    return r.parous ? '7' : '6';
  }
  if (r.term === undefined) return null;
  if (!r.term) return '10';
  if (r.parous === undefined) return null;
  if (r.parous) {
    if (r.previousCs === undefined) return null;
    if (r.previousCs > 0) return r.previousCs === 1 ? '5.1' : '5.2';
  }
  if (!r.onset) return null;
  if (r.onset === 'spontaneous') return r.parous ? '3' : '1';
  const base = r.parous ? '4' : '2';
  return r.onset === 'induced' ? `${base}a` : `${base}b`;
}

// ---------------------------------------------------------------------------------------------
// MgSO4 volumes (FOGSI HDP GCPR §10.2–10.4 regimens; arithmetic on the ampoule strength).
// ---------------------------------------------------------------------------------------------
/** mL of a w/v solution containing `grams` (50% w/v = 0.5 g per mL). */
export const mlFor = (grams: number, percent: number) => grams / (percent / 100);

/** Pump rate (mL/h) to give `gPerHour` from `grams` in `totalMl`. */
export const infusionRate = (gPerHour: number, grams: number, totalMl: number) => (grams > 0 && totalMl > 0 ? (gPerHour * totalMl) / grams : null);

// ---------------------------------------------------------------------------------------------
// HDP Gestosis score: FOGSI–Gestosis–ICOG HDP GCPR 3rd ed. 2026, Table 2 (p.12). Total ≥3 = "At Risk"
// for preeclampsia. Age, BMI and ART are each one choice (the higher band replaces the lower).
// ---------------------------------------------------------------------------------------------
export interface GestosisFactor {
  id: string;
  label: string;
  points: 1 | 2 | 3;
}

export const GESTOSIS_FACTORS: GestosisFactor[] = [
  { id: 'primi', label: 'Primigravida', points: 1 },
  { id: 'anaemia', label: 'Maternal anaemia', points: 1 },
  { id: 'cohab', label: 'Short duration of sperm exposure (cohabitation)', points: 1 },
  { id: 'sga', label: 'Woman herself born small for gestational age', points: 1 },
  { id: 'fhCvd', label: 'Family history of cardiovascular disease', points: 1 },
  { id: 'pcos', label: 'Polycystic ovary syndrome', points: 1 },
  { id: 'interval', label: 'Interpregnancy interval more than 5 years', points: 1 },
  { id: 'map', label: 'MAP more than 85 mmHg', points: 1 },
  { id: 'lipid', label: 'Chronic vascular disease (dyslipidaemia)', points: 1 },
  { id: 'weightGain', label: 'Excessive weight gain in pregnancy', points: 1 },
  { id: 'hypothyroid', label: 'Maternal hypothyroidism', points: 2 },
  { id: 'fhPe', label: 'Family history of preeclampsia', points: 2 },
  { id: 'gdm', label: 'Gestational diabetes', points: 2 },
  { id: 'multiple', label: 'Multifetal pregnancy', points: 2 },
  { id: 'prevHdp', label: 'Hypertensive disease in a previous pregnancy', points: 2 },
  { id: 'pregestDm', label: 'Pregestational diabetes', points: 3 },
  { id: 'chtn', label: 'Chronic hypertension', points: 3 },
  { id: 'mental', label: 'Mental disorder', points: 3 },
  { id: 'thrombophilia', label: 'Inherited or acquired thrombophilia', points: 3 },
  { id: 'ckd', label: 'Chronic kidney disease', points: 3 },
  { id: 'autoimmune', label: 'Autoimmune disease (SLE, APS, RA)', points: 3 },
];

export type GestosisAge = 'none' | 'over35' | 'under19';
export type GestosisBmi = 'none' | 'over30' | 'over35';
export type GestosisArt = 'none' | 'ivf' | 'donor';

export const GESTOSIS_BANDS = {
  age: { none: 0, over35: 1, under19: 1 },
  bmi: { none: 0, over30: 1, over35: 2 },
  art: { none: 0, ivf: 1, donor: 3 },
} as const;

export function gestosisScore(picked: Iterable<string>, age: GestosisAge = 'none', bmi: GestosisBmi = 'none', art: GestosisArt = 'none') {
  const set = new Set(picked);
  const factors = GESTOSIS_FACTORS.filter((f) => set.has(f.id)).reduce((a, f) => a + f.points, 0);
  return factors + GESTOSIS_BANDS.age[age] + GESTOSIS_BANDS.bmi[bmi] + GESTOSIS_BANDS.art[art];
}

/** Mean arterial pressure = (SBP + 2 × DBP) ÷ 3. */
export const meanArterialPressure = (sbp: number, dbp: number) => (sbp > 0 && dbp > 0 && sbp > dbp ? (sbp + 2 * dbp) / 3 : null);

// ---------------------------------------------------------------------------------------------
// Biophysical profile (ACOG PB 9 via AAFP 2000): 5 items × 2 or 0. 8–10 normal, 6 equivocal, ≤4 abnormal.
// ---------------------------------------------------------------------------------------------
export function bppBand(score: number) {
  if (score >= 8) return 'normal' as const;
  if (score === 6) return 'equivocal' as const;
  return 'abnormal' as const;
}

// ---------------------------------------------------------------------------------------------
// FIGO 2000 / modified WHO prognostic score for GTN (FIGO 2021 update Table 2; GTD topic).
// ≤6 low risk, ≥7 high risk, ≥13 ultra-high risk.
// ---------------------------------------------------------------------------------------------
export const gtnAgePoints = (age: number) => (age >= 40 ? 1 : 0);
export const gtnIntervalPoints = (months: number) => (months < 4 ? 0 : months <= 6 ? 1 : months <= 12 ? 2 : 4);
export const gtnHcgPoints = (iu: number) => (iu < 1e3 ? 0 : iu < 1e4 ? 1 : iu < 1e5 ? 2 : 4);
export function gtnRisk(total: number) {
  if (total >= 13) return { level: 'high' as const, text: 'Ultra-high risk (13 or more): danger of early death. GTD centre; FIGO gives induction etoposide + cisplatin before EMA-CO' };
  if (total >= 7) return { level: 'high' as const, text: 'High risk (7 or more): EMA-CO in a specialist centre' };
  return { level: 'low' as const, text: 'Low risk (6 or less): single-agent methotrexate or actinomycin D' };
}

// ---------------------------------------------------------------------------------------------
// Swede score (Strander 2005, as printed in Rev Bras Ginecol Obstet 2022): 5 items × 0–2.
// ---------------------------------------------------------------------------------------------
export const SWEDE_ITEMS: { id: string; label: string; options: [string, string, string] }[] = [
  { id: 'aceto', label: 'Aceto uptake', options: ['Zero or transparent', 'Milky', 'Opaque white'] },
  { id: 'margins', label: 'Margins / surface', options: ['Diffuse', 'Sharp, geographical; satellites', 'Sharp and even, surface level difference'] },
  { id: 'vessels', label: 'Vessels', options: ['Fine and regular', 'Absent', 'Coarse or atypical'] },
  { id: 'size', label: 'Lesion size', options: ['Under 5 mm', '5–15 mm or 2 quadrants', 'Over 15 mm or 3–4 quadrants'] },
  { id: 'iodine', label: 'Iodine staining', options: ['Brown', 'Yellow (faint or patchy)', 'Distinct yellow'] },
];
export function swedeBand(total: number) {
  if (total >= 8) return { level: 'high' as const, text: '8 or more: high-grade (CIN2+) very likely; see-and-treat is used at this level in some programmes' };
  if (total >= 5) return { level: 'intermediate' as const, text: '5–7: suspicious for high-grade: biopsy' };
  return { level: 'low' as const, text: '0–4: low-grade or normal more likely' };
}
