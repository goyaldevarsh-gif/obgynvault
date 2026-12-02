import { Activity, Baby, HeartPulse, Ruler, CalendarDays, Droplet, Gauge, Pill, Scale, ScanSearch, TestTube, type LucideIcon } from 'lucide-react';

export type CalcKey = 'dates' | 'scan' | 'ogtt' | 'oxytocin' | 'iron' | 'shock' | 'bishop' | 'rmi' | 'bmi' | 'efw' | 'apgar';

export interface CalcInfo {
  key: CalcKey;
  label: string;
  hint: string;
  icon: LucideIcon;
  group: 'Pregnancy dating' | 'Fetal & newborn' | 'Labour & delivery' | 'Medical' | 'Gynaecology';
  /** Topics that show a shortcut to this calculator. */
  topics: string[];
}

export const CALCULATORS: CalcInfo[] = [
  { key: 'dates', label: 'POG / EDD from LMP', hint: 'EDD and POG on any date', icon: CalendarDays, group: 'Pregnancy dating', topics: [] },
  { key: 'scan', label: 'POG from scan', hint: 'From a dating scan', icon: Baby, group: 'Pregnancy dating', topics: [] },
  { key: 'efw', label: 'Fetal weight (EFW)', hint: 'Hadlock, from scan biometry', icon: Ruler, group: 'Fetal & newborn', topics: ['fetal-growth-restriction'] },
  { key: 'apgar', label: 'Apgar score', hint: 'At 1 and 5 minutes', icon: HeartPulse, group: 'Fetal & newborn', topics: [] },
  { key: 'bishop', label: 'Bishop score', hint: 'Cervical favourability', icon: Gauge, group: 'Labour & delivery', topics: ['induction-of-labour'] },
  { key: 'oxytocin', label: 'Oxytocin drip', hint: 'mU/min ⇄ drops/min', icon: Droplet, group: 'Labour & delivery', topics: ['induction-of-labour'] },
  { key: 'shock', label: 'Shock index', hint: 'PPH severity', icon: Activity, group: 'Labour & delivery', topics: ['postpartum-haemorrhage', 'antepartum-haemorrhage'] },
  { key: 'ogtt', label: 'GDM OGTT', hint: '75 g, 2-hour value', icon: TestTube, group: 'Medical', topics: ['gestational-diabetes'] },
  { key: 'iron', label: 'IV iron (Ganzoni)', hint: 'Total iron dose', icon: Pill, group: 'Medical', topics: ['anaemia-in-pregnancy'] },
  { key: 'bmi', label: 'BMI', hint: 'Weight ÷ height²', icon: Scale, group: 'Medical', topics: [] },
  { key: 'rmi', label: 'RMI', hint: 'Ovarian mass risk', icon: ScanSearch, group: 'Gynaecology', topics: ['ovarian-cyst-adnexal-mass', 'endometrial-ovarian-cancer'] },
];

export const CALC_GROUPS = ['Pregnancy dating', 'Fetal & newborn', 'Labour & delivery', 'Medical', 'Gynaecology'] as const;
export const calcsForTopic = (slug: string) => CALCULATORS.filter((c) => c.topics.includes(slug));
