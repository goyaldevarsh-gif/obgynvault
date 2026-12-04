/**
 * WHO Labour Care Guide (2020) observation definitions, taken from the User's Manual (ISBN 9789240017566):
 * Table 1 (abbreviations), Tables 3–7 (Assess → Record → Check threshold → Plan) and Table 8 (shared decision-making).
 * Every "alert" value and "plan" line below is from those tables; nothing is added.
 */

export type LcgSection = 'supportive' | 'baby' | 'woman' | 'progress' | 'medication' | 'decision';

export const LCG_SECTIONS: { key: LcgSection; n: number; title: string }[] = [
  { key: 'supportive', n: 2, title: 'Supportive care' },
  { key: 'baby', n: 3, title: 'Baby' },
  { key: 'woman', n: 4, title: 'Woman' },
  { key: 'progress', n: 5, title: 'Labour progress' },
  { key: 'medication', n: 6, title: 'Medication' },
  { key: 'decision', n: 7, title: 'Shared decision-making' },
];

/** All fields one LCG assessment can hold. Every field is optional: record what was assessed at that time. */
export interface LcgObs {
  t: number; // epoch ms
  // Section 2
  companion?: 'Y' | 'N' | 'D';
  pain?: 'Y' | 'N' | 'D';
  oral?: 'Y' | 'N' | 'D';
  posture?: 'SP' | 'MO';
  // Section 3
  fhr?: number;
  decel?: 'N' | 'E' | 'L' | 'V';
  fluid?: 'I' | 'C' | 'M+' | 'M++' | 'M+++' | 'B';
  position?: 'A' | 'P' | 'T';
  caput?: '0' | '+' | '++' | '+++';
  moulding?: '0' | '+' | '++' | '+++';
  // Section 4
  pulse?: number;
  sbp?: number;
  dbp?: number;
  temp?: number;
  urineP?: '-' | 'Tr' | '+' | '++' | '+++';
  urineA?: '-' | '+' | '++' | '+++' | '++++';
  // Section 5
  ctx?: number; // contractions per 10 min
  ctxDur?: number; // seconds
  cm?: number;
  descent?: number; // fifths palpable
  push?: boolean; // 'P'
  // Section 6
  oxyU?: number; // units per litre
  oxyDrops?: number; // drops per min
  medicine?: string;
  iv?: 'Y' | 'N';
  // Section 7
  note?: string; // assessment
  plan?: string;
  initials?: string;
}

export type ObsKey = Exclude<keyof LcgObs, 't'>;

export interface LcgField {
  key: ObsKey;
  section: LcgSection;
  label: string;
  /** What the "Alert" column of the LCG says, shown as the reference value. */
  alertText?: string;
  kind: 'num' | 'choice' | 'text';
  options?: { v: string; label: string; hint?: string }[];
  unit?: string;
  step?: number;
  isAlert?: (v: never) => boolean;
  /** Step 4 (Plan) of the manual when the value meets the alert criterion. */
  plan?: string;
  /** Step 4 (Plan) when normal: how often to reassess, in minutes (first stage / second stage). */
  every?: [number, number | null];
}

const yn = [
  { v: 'Y', label: 'Y', hint: 'Yes' },
  { v: 'N', label: 'N', hint: 'No' },
  { v: 'D', label: 'D', hint: 'Declines' },
];
const grade = [
  { v: '0', label: '0' },
  { v: '+', label: '+' },
  { v: '++', label: '++' },
  { v: '+++', label: '+++' },
];

export const LCG_FIELDS: LcgField[] = [
  // ---- Section 2: Supportive care (Table 3). Recorded every hour. ----
  { key: 'companion', section: 'supportive', label: 'Companion', alertText: 'N', kind: 'choice', options: yn, isAlert: (v: string) => v === 'N', plan: 'Offer to find a companion of her choice.', every: [60, 60] },
  { key: 'pain', section: 'supportive', label: 'Pain relief', alertText: 'N', kind: 'choice', options: yn, isAlert: (v: string) => v === 'N', plan: 'Offer pain relief as she prefers: epidural, opioids (fentanyl, diamorphine, pethidine) or relaxation techniques.', every: [60, 60] },
  { key: 'oral', section: 'supportive', label: 'Oral fluid', alertText: 'N', kind: 'choice', options: yn, isAlert: (v: string) => v === 'N', plan: 'Encourage a light diet and drinks as she wishes.', every: [60, 60] },
  {
    key: 'posture', section: 'supportive', label: 'Posture', alertText: 'SP', kind: 'choice',
    options: [{ v: 'SP', label: 'SP', hint: 'Supine' }, { v: 'MO', label: 'MO', hint: 'Mobile / any non-supine' }],
    isAlert: (v: string) => v === 'SP', plan: 'Encourage her to walk freely in the first stage; support her choice of non-supine position.', every: [60, 60],
  },
  // ---- Section 3: Baby (Table 4) ----
  { key: 'fhr', section: 'baby', label: 'Baseline FHR', alertText: '<110, ≥160', kind: 'num', unit: 'bpm', isAlert: (v: number) => v < 110 || v >= 160, plan: 'Turn her on her left side, alert a senior provider, follow clinical guidelines.', every: [30, 5] },
  {
    key: 'decel', section: 'baby', label: 'FHR deceleration', alertText: 'L', kind: 'choice',
    options: [{ v: 'N', label: 'N', hint: 'None' }, { v: 'E', label: 'E', hint: 'Early' }, { v: 'L', label: 'L', hint: 'Late' }, { v: 'V', label: 'V', hint: 'Variable' }],
    isAlert: (v: string) => v === 'L', plan: 'Late (or a single prolonged) deceleration: left side, prolonged auscultation, alert a senior provider.', every: [30, 5],
  },
  {
    key: 'fluid', section: 'baby', label: 'Amniotic fluid', alertText: 'M+++, B', kind: 'choice',
    options: [
      { v: 'I', label: 'I', hint: 'Intact membranes' }, { v: 'C', label: 'C', hint: 'Clear' }, { v: 'M+', label: 'M+', hint: 'Non-significant meconium' },
      { v: 'M++', label: 'M++', hint: 'Medium meconium' }, { v: 'M+++', label: 'M+++', hint: 'Thick meconium' }, { v: 'B', label: 'B', hint: 'Blood-stained' },
    ],
    isAlert: (v: string) => v === 'M+++' || v === 'B', plan: 'Thick meconium or blood: alert a senior provider, follow clinical guidelines.', every: [240, null],
  },
  {
    key: 'position', section: 'baby', label: 'Fetal position', alertText: 'P, T', kind: 'choice',
    options: [{ v: 'A', label: 'A', hint: 'Occiput anterior' }, { v: 'P', label: 'P', hint: 'Occiput posterior' }, { v: 'T', label: 'T', hint: 'Occiput transverse' }],
    isAlert: (v: string) => v === 'P' || v === 'T', plan: 'OP or OT: alert a senior provider, follow clinical guidelines.', every: [240, null],
  },
  { key: 'caput', section: 'baby', label: 'Caput', alertText: '+++', kind: 'choice', options: grade, isAlert: (v: string) => v === '+++', plan: 'Alert a senior provider, follow local protocols.', every: [240, null] },
  {
    key: 'moulding', section: 'baby', label: 'Moulding', alertText: '+++', kind: 'choice',
    options: [{ v: '0', label: '0' }, { v: '+', label: '+', hint: 'Sutures apposed' }, { v: '++', label: '++', hint: 'Overlapped, reducible' }, { v: '+++', label: '+++', hint: 'Overlapped, not reducible' }],
    isAlert: (v: string) => v === '+++', plan: 'Alert a senior provider, follow local protocols.', every: [240, null],
  },
  // ---- Section 4: Woman (Table 5) ----
  { key: 'pulse', section: 'woman', label: 'Pulse', alertText: '<60, ≥120', kind: 'num', unit: 'bpm', isAlert: (v: number) => v < 60 || v >= 120, plan: 'Alert a senior provider, follow local guidelines.', every: [240, 240] },
  { key: 'sbp', section: 'woman', label: 'Systolic BP', alertText: '<80, ≥140', kind: 'num', unit: 'mmHg', isAlert: (v: number) => v < 80 || v >= 140, plan: 'Alert a senior provider, follow local guidelines.', every: [240, 240] },
  { key: 'dbp', section: 'woman', label: 'Diastolic BP', alertText: '≥90', kind: 'num', unit: 'mmHg', isAlert: (v: number) => v >= 90, plan: 'Alert a senior provider, follow local guidelines.', every: [240, 240] },
  { key: 'temp', section: 'woman', label: 'Temperature', alertText: '<35.0, ≥37.5', kind: 'num', unit: '°C', step: 0.1, isAlert: (v: number) => v < 35 || v >= 37.5, plan: 'Alert a senior provider, follow local guidelines.', every: [240, 240] },
  {
    key: 'urineP', section: 'woman', label: 'Urine protein', alertText: 'P++', kind: 'choice',
    options: [{ v: '-', label: '–' }, { v: 'Tr', label: 'Tr' }, { v: '+', label: '+' }, { v: '++', label: '++' }, { v: '+++', label: '+++' }],
    isAlert: (v: string) => v === '++' || v === '+++', plan: 'Interpret with a full clinical examination; alert a senior provider.', every: [240, 240],
  },
  {
    key: 'urineA', section: 'woman', label: 'Urine acetone', alertText: 'A++', kind: 'choice',
    options: [{ v: '-', label: '–' }, { v: '+', label: '+' }, { v: '++', label: '++' }, { v: '+++', label: '+++' }, { v: '++++', label: '++++' }],
    isAlert: (v: string) => v === '++' || v === '+++' || v === '++++', plan: 'Interpret with a full clinical examination; alert a senior provider.', every: [240, 240],
  },
  // ---- Section 5: Labour progress (Table 6) ----
  { key: 'ctx', section: 'progress', label: 'Contractions /10 min', alertText: '≤2, >5', kind: 'num', isAlert: (v: number) => v <= 2 || v > 5, plan: 'Count again over another 10 min; if confirmed, alert a senior provider.', every: [30, 15] },
  { key: 'ctxDur', section: 'progress', label: 'Contraction duration', alertText: '<20, >60', kind: 'num', unit: 's', isAlert: (v: number) => v < 20 || v > 60, plan: 'Check again over another 10 min; if confirmed, alert a senior provider.', every: [30, 15] },
  { key: 'cm', section: 'progress', label: 'Cervix (X)', kind: 'num', unit: 'cm', every: [240, null] },
  { key: 'descent', section: 'progress', label: 'Descent (O)', kind: 'num', unit: '/5', every: [240, null] },
  // ---- Section 6: Medication (Table 7) ----
  { key: 'oxyU', section: 'medication', label: 'Oxytocin U/L', kind: 'num', unit: 'U/L', every: [60, 60] },
  { key: 'oxyDrops', section: 'medication', label: 'Oxytocin drops/min', kind: 'num', unit: 'drops/min' },
  { key: 'medicine', section: 'medication', label: 'Medicine', kind: 'text' },
  { key: 'iv', section: 'medication', label: 'IV fluids', kind: 'choice', options: [{ v: 'Y', label: 'Y' }, { v: 'N', label: 'N' }] },
  // ---- Section 7 (Table 8) ----
  { key: 'note', section: 'decision', label: 'Assessment', kind: 'text' },
  { key: 'plan', section: 'decision', label: 'Plan', kind: 'text' },
  { key: 'initials', section: 'decision', label: 'Initials', kind: 'text' },
];

export const FIELD = Object.fromEntries(LCG_FIELDS.map((f) => [f.key, f])) as Record<ObsKey, LcgField>;

/** Table 8 example plans, offered as quick picks. */
export const PLAN_EXAMPLES = [
  'Continue routine monitoring',
  'Diagnostic tests',
  'Augmentation with oxytocin infusion',
  'Artificial rupture of membranes',
  'Assisted birth (vacuum / forceps)',
  'Caesarean section',
];

export function fieldAlert(f: LcgField, v: unknown): boolean {
  if (v === undefined || v === null || v === '' || !f.isAlert) return false;
  return (f.isAlert as (x: unknown) => boolean)(v);
}

/** Observations in one assessment that meet the LCG "Alert" column, with the manual's Plan for each. */
export function lcgAlerts(e: Partial<LcgObs>): { key: ObsKey; label: string; value: string; plan: string }[] {
  const out: { key: ObsKey; label: string; value: string; plan: string }[] = [];
  for (const f of LCG_FIELDS) {
    const v = e[f.key];
    if (fieldAlert(f, v)) out.push({ key: f.key, label: f.label, value: String(v), plan: f.plan ?? '' });
  }
  return out;
}

/**
 * What is due now, from the Plan column's reassessment intervals when the last value was normal.
 * Only parameters already recorded at least once are tracked; in the second stage the second-stage interval is used
 * (null = not a timed check in the second stage).
 */
export function dueChecks(entries: LcgObs[], now: number, secondStage: boolean) {
  const groups: { label: string; keys: ObsKey[] }[] = [
    { label: 'FHR', keys: ['fhr'] },
    { label: 'Contractions', keys: ['ctx'] },
    { label: 'Supportive care', keys: ['companion', 'pain', 'oral', 'posture'] },
    { label: 'Pulse / BP', keys: ['pulse', 'sbp'] },
    { label: 'Temperature', keys: ['temp'] },
    { label: 'Urine', keys: ['urineP', 'urineA'] },
    { label: 'VE (cervix, fluid, position, caput, moulding) + descent', keys: ['cm'] },
  ];
  const out: { label: string; dueAt: number; overdue: boolean; every: number }[] = [];
  for (const g of groups) {
    const f = FIELD[g.keys[0]];
    const every = f.every ? (secondStage ? f.every[1] : f.every[0]) : null;
    if (!every) continue;
    const last = entries.filter((e) => g.keys.some((k) => e[k] !== undefined)).reduce((m, e) => Math.max(m, e.t), -Infinity);
    if (last === -Infinity) continue;
    const dueAt = last + every * 60_000;
    out.push({ label: g.label, dueAt, overdue: now >= dueAt, every });
  }
  return out.sort((a, b) => a.dueAt - b.dueAt);
}
