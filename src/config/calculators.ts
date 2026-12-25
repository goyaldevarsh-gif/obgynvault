import { Activity, ClipboardCheck, Microscope, Waves, Grid3x3, Focus, Baby, HeartPulse, Ruler, CalendarDays, Droplet, Droplets, FlaskConical, Gauge, ListTree, Pill, Scale, ScanSearch, Syringe, TrendingUp, Biohazard, Heart, Layers, Radar, ScanFace, Soup, Undo2, type LucideIcon } from 'lucide-react';

export type CalcKey = 'dates' | 'scan' | 'oxytocin' | 'iron' | 'shock' | 'bishop' | 'rmi' | 'bmi' | 'efw' | 'apgar' | 'vte' | 'antid' | 'hcg' | 'mgso4' | 'robson' | 'ivf' | 'gestosis' | 'bpp' | 'gtn' | 'swede' | 'omqsofa' | 'flamm' | 'carpreg' | 'puqe' | 'mfg' | 'iota' | 'popq';

export interface CalcInfo {
  key: CalcKey;
  label: string;
  hint: string;
  icon: LucideIcon;
  group: 'Pregnancy dating' | 'Fetal & newborn' | 'Labour & delivery' | 'Medical' | 'Gynaecology';
  /** Search words (lower case). */
  terms: string[];
  /** Topics that show a shortcut to this calculator. */
  topics: string[];
}

export const CALCULATORS: CalcInfo[] = [
  { key: 'dates', label: 'POG / EDD from LMP', hint: 'Or from a known EDD, with key dates', icon: CalendarDays, group: 'Pregnancy dating', terms: ['pog', 'edd', 'lmp', 'gestational age', 'due date', 'period of gestation', 'naegele', 'dates'], topics: ['antenatal-care'] },
  { key: 'scan', label: 'POG from scan', hint: 'Scan vs LMP: which EDD to keep', icon: Baby, group: 'Pregnancy dating', terms: ['pog', 'gestational age', 'dating scan', 'crl', 'usg', 'scan', 'redate', 'redating'], topics: ['antenatal-care'] },
  { key: 'ivf', label: 'EDD after IVF', hint: 'From embryo transfer date', icon: Microscope, group: 'Pregnancy dating', terms: ['ivf', 'art', 'icsi', 'embryo transfer', 'blastocyst', 'fet', 'edd ivf'], topics: ['infertility-evaluation'] },
  { key: 'efw', label: 'Fetal weight (EFW)', hint: 'Hadlock, from scan biometry', icon: Ruler, group: 'Fetal & newborn', terms: ['efw', 'fetal weight', 'foetal weight', 'hadlock', 'fgr', 'iugr', 'biometry'], topics: ['fetal-growth-restriction'] },
  { key: 'bpp', label: 'Biophysical profile', hint: 'BPP score out of 10', icon: Waves, group: 'Fetal & newborn', terms: ['bpp', 'biophysical', 'manning', 'fetal wellbeing', 'nst', 'afv', 'amniotic fluid'], topics: ['fetal-growth-restriction'] },
  { key: 'apgar', label: 'Apgar score', hint: 'At 1 and 5 minutes', icon: HeartPulse, group: 'Fetal & newborn', terms: ['apgar', 'newborn', 'neonate'], topics: [] },
  { key: 'bishop', label: 'Bishop score', hint: 'Cervical favourability', icon: Gauge, group: 'Labour & delivery', terms: ['bishop', 'induction', 'iol', 'cervix'], topics: ['induction-of-labour'] },
  { key: 'robson', label: 'Robson group', hint: '10-group CS audit', icon: ListTree, group: 'Labour & delivery', terms: ['robson', 'caesarean audit', 'cs audit', 'laqshya', 'ten group'], topics: ['caesarean-section'] },
  { key: 'flamm', label: 'Flamm score', hint: 'Chance of VBAC on admission', icon: Undo2, group: 'Labour & delivery', terms: ['flamm', 'vbac', 'tolac', 'previous caesarean', 'birth after caesarean'], topics: ['vbac'] },
  { key: 'oxytocin', label: 'Oxytocin drip', hint: 'mU/min ⇄ drops/min', icon: Droplet, group: 'Labour & delivery', terms: ['oxytocin', 'pitocin', 'syntocinon', 'drip', 'infusion'], topics: ['induction-of-labour'] },
  { key: 'mgso4', label: 'MgSO4 doses', hint: 'Pritchard / Zuspan in mL', icon: FlaskConical, group: 'Labour & delivery', terms: ['magnesium', 'mgso4', 'magsulf', 'pritchard', 'zuspan', 'eclampsia', 'preeclampsia', 'pre-eclampsia'], topics: ['preeclampsia'] },
  { key: 'shock', label: 'Shock index', hint: 'PPH severity', icon: Activity, group: 'Labour & delivery', terms: ['shock index', 'shock', 'pph', 'haemorrhage', 'hemorrhage'], topics: ['postpartum-haemorrhage', 'antepartum-haemorrhage'] },
  { key: 'omqsofa', label: 'omqSOFA', hint: 'Quick sepsis screen', icon: Biohazard, group: 'Labour & delivery', terms: ['omqsofa', 'qsofa', 'sofa', 'sepsis', 'somanz', 'infection'], topics: ['intrapartum-fever-sepsis'] },
  { key: 'gestosis', label: 'HDP Gestosis score', hint: 'FOGSI preeclampsia risk, aspirin', icon: ClipboardCheck, group: 'Medical', terms: ['gestosis', 'hdp', 'preeclampsia risk', 'pre-eclampsia risk', 'aspirin', 'pih', 'hypertension risk'], topics: ['preeclampsia', 'antenatal-care'] },
  { key: 'vte', label: 'VTE risk score', hint: 'RCOG score + LMWH dose', icon: Syringe, group: 'Medical', terms: ['vte', 'dvt', 'thrombo', 'thromboprophylaxis', 'lmwh', 'enoxaparin', 'clexane', 'heparin', 'rcog score'], topics: ['vte-in-pregnancy', 'caesarean-section'] },
  { key: 'carpreg', label: 'CARPREG II', hint: 'Heart disease: event risk', icon: Heart, group: 'Medical', terms: ['carpreg', 'cardiac', 'heart disease', 'mwho', 'valve'], topics: ['heart-disease-pregnancy'] },
  { key: 'puqe', label: 'PUQE-24', hint: 'Vomiting severity', icon: Soup, group: 'Medical', terms: ['puqe', 'vomiting', 'nausea', 'hyperemesis', 'nvp'], topics: ['hyperemesis-gravidarum'] },
  { key: 'antid', label: 'Anti-D for big FMH', hint: 'Dose from Kleihauer', icon: Droplets, group: 'Medical', terms: ['anti-d', 'anti d', 'antid', 'rh negative', 'kleihauer', 'fmh', 'fetomaternal', 'rhogam'], topics: ['rh-isoimmunisation'] },
  { key: 'iron', label: 'IV iron (Ganzoni)', hint: 'Total iron dose', icon: Pill, group: 'Medical', terms: ['iron', 'ganzoni', 'ferric', 'iron sucrose', 'fcm', 'anaemia', 'anemia'], topics: ['anaemia-in-pregnancy'] },
  { key: 'bmi', label: 'BMI', hint: 'Weight ÷ height²', icon: Scale, group: 'Medical', terms: ['bmi', 'obesity', 'body mass'], topics: [] },
  { key: 'hcg', label: 'hCG change', hint: '48-h trend, post-methotrexate', icon: TrendingUp, group: 'Gynaecology', terms: ['hcg', 'beta hcg', 'b-hcg', 'pul', 'ectopic', 'methotrexate', 'pregnancy of unknown location'], topics: ['ectopic-pregnancy', 'miscarriage-rpl'] },
  { key: 'gtn', label: 'GTN score (FIGO/WHO)', hint: 'Low or high risk', icon: Grid3x3, group: 'Gynaecology', terms: ['gtn', 'gtd', 'choriocarcinoma', 'mole', 'molar', 'figo score', 'who score', 'trophoblastic', 'prognostic score'], topics: ['gestational-trophoblastic-disease'] },
  { key: 'swede', label: 'Swede score', hint: 'Colposcopy, out of 10', icon: Focus, group: 'Gynaecology', terms: ['swede', 'colposcopy', 'cin', 'reid', 'acetowhite', 'via'], topics: ['cervical-screening'] },
  { key: 'rmi', label: 'RMI', hint: 'Ovarian mass risk', icon: ScanSearch, group: 'Gynaecology', terms: ['rmi', 'ovarian', 'ca-125', 'ca125', 'adnexal'], topics: ['ovarian-cyst-adnexal-mass', 'endometrial-ovarian-cancer'] },
  { key: 'iota', label: 'IOTA simple rules', hint: 'Ovarian mass on scan', icon: Radar, group: 'Gynaecology', terms: ['iota', 'simple rules', 'ovarian', 'adnexal', 'b features', 'm features'], topics: ['ovarian-cyst-adnexal-mass'] },
  { key: 'popq', label: 'POP-Q stage', hint: 'Prolapse 0 to IV', icon: Layers, group: 'Gynaecology', terms: ['pop-q', 'popq', 'prolapse', 'cystocele', 'rectocele'], topics: ['pelvic-organ-prolapse'] },
  { key: 'mfg', label: 'Ferriman–Gallwey', hint: 'Hirsutism, nine areas', icon: ScanFace, group: 'Gynaecology', terms: ['ferriman', 'gallwey', 'mfg', 'hirsutism', 'hair', 'pcos'], topics: ['pcos'] },
];

export const CALC_GROUPS = ['Pregnancy dating', 'Fetal & newborn', 'Labour & delivery', 'Medical', 'Gynaecology'] as const;
export const calcsForTopic = (slug: string) => CALCULATORS.filter((c) => c.topics.includes(slug));

export const searchCalcs = (query: string) => {
  const q = query.trim().toLowerCase();
  if (q.length < 3) return [];
  return CALCULATORS.filter((c) => c.label.toLowerCase().includes(q) || c.terms.some((t) => t.includes(q) || (t.length >= 3 && q.includes(t)))).slice(0, 2);
};
