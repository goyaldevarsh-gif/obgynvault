import {
  Activity, Baby, BookOpen, Venus, Sparkles, Calculator, FlaskConical, GitCompareArrows, Home, Layers, Library, CircleUserRound,
  Pill, Search, ShieldCheck, Siren, Wrench, type LucideIcon,
} from 'lucide-react';

/** The 14 product modules, with the phase in which each one ships. Drives Tools, nav and "coming soon" screens. */
export interface ModuleDef {
  key: string;
  label: string;
  description: string;
  to: string;
  icon: LucideIcon;
  tint: string;
  fg: string;
  phase: number; // 1 = live in this build
}

export const MODULES: ModuleDef[] = [
  { key: 'home', label: 'Home', description: 'Dashboard', to: '/', icon: Home, tint: 'bg-teal-50', fg: 'text-teal', phase: 1 },
  { key: 'search', label: 'Clinical Search', description: 'One search across topics and guidelines', to: '/search', icon: Search, tint: 'bg-teal-50', fg: 'text-teal', phase: 1 },
  { key: 'obstetrics', label: 'Obstetrics', description: 'Obstetrics library', to: '/library/obstetrics', icon: Baby, tint: 'bg-teal-50', fg: 'text-teal-700', phase: 1 },
  { key: 'gynaecology', label: 'Gynaecology', description: 'Gynaecology library', to: '/library/gynaecology', icon: Venus, tint: 'bg-navy-100/60', fg: 'text-navy-600', phase: 1 },
  { key: 'guidelines', label: 'Guidelines', description: 'FOGSI, ACOG, RCOG, NICE, WHO, FIGO', to: '/guidelines', icon: BookOpen, tint: 'bg-teal-50', fg: 'text-teal-700', phase: 1 },
  { key: 'topics', label: 'Clinical Topics', description: 'Structured topic pages', to: '/library', icon: Library, tint: 'bg-navy-100/60', fg: 'text-navy-600', phase: 1 },
  { key: 'compare', label: 'Compare', description: 'Side-by-side guideline comparison', to: '/tools/compare', icon: GitCompareArrows, tint: 'bg-teal-50', fg: 'text-teal-700', phase: 1 },
  { key: 'ai', label: 'Ask AI', description: 'Source-grounded clinical Q&A', to: '/tools/ai-assistant', icon: Sparkles, tint: 'bg-navy-100/60', fg: 'text-navy-600', phase: 1 },
  { key: 'drugs', label: 'Drug Vault', description: 'What guidelines say about each drug', to: '/tools/drug-vault', icon: Pill, tint: 'bg-amber-50', fg: 'text-amber', phase: 1 },
  { key: 'calculators', label: 'Calculators', description: 'POG/EDD, fetal weight, Apgar, Bishop, oxytocin drip, shock index, OGTT, IV iron, RMI, BMI', to: '/tools/calculators', icon: Calculator, tint: 'bg-teal-50', fg: 'text-teal', phase: 1 },
  { key: 'classifications', label: 'Classifications', description: 'Staging, grading and scores: FIGO, POP-Q, Quintero, Bethesda and more', to: '/tools/classifications', icon: Layers, tint: 'bg-navy-100/60', fg: 'text-navy-600', phase: 1 },
  { key: 'labour', label: 'Labour Room', description: 'CTG, WHO LCG partograph, MEWS, IOL & VBAC checklists', to: '/tools/labour-room', icon: Activity, tint: 'bg-teal-50', fg: 'text-teal-700', phase: 1 },
  { key: 'emergency', label: 'Emergency', description: '20 obstetric and gynaecological emergencies, first steps cited', to: '/tools/emergency', icon: Siren, tint: 'bg-alert-50', fg: 'text-alert', phase: 1 },
  { key: 'research', label: 'Research', description: 'Trials, reviews and evidence', to: '/tools/research', icon: FlaskConical, tint: 'bg-navy-100/60', fg: 'text-navy-600', phase: 4 },
  { key: 'vault', label: 'Profile & settings', description: 'Saved topics, notes, history, settings, sign in', to: '/vault', icon: CircleUserRound, tint: 'bg-teal-50', fg: 'text-teal-700', phase: 1 },
  { key: 'admin', label: 'Admin', description: 'Content management and review', to: '/tools/admin', icon: ShieldCheck, tint: 'bg-navy-100/60', fg: 'text-navy-600', phase: 1 },
];

export const getModule = (key: string) => MODULES.find((m) => m.key === key);
export const TOOL_MODULES = ['labour', 'compare', 'ai', 'drugs', 'calculators', 'classifications', 'emergency', 'research', 'admin'].map((k) => getModule(k)!);
export const ToolsIcon = Wrench;
