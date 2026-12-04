import {
  Activity, BookOpen, Calculator, CircleHelp, GitCompareArrows, History, Home, ListTree, Newspaper, NotebookPen, Pill, Settings, ShieldCheck, Siren, Sparkles, Bookmark,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  hint?: string;
  /** Paths that count as "inside" this item, for the active highlight. */
  match?: string[];
  exact?: boolean;
  tone?: 'alert' | 'ai';
  badge?: 'unread';
  staffOnly?: boolean;
}

/** The ☰ drawer: every screen of the app, grouped the way a clinician looks for it. Only working screens. */
export const NAV_GROUPS: Array<{ label?: string; items: NavItem[] }> = [
  {
    items: [
      { to: '/', label: 'Home', icon: Home, exact: true },
      { to: '/library', label: 'Contents', icon: ListTree, hint: 'All topics by specialty', match: ['/library', '/topics'] },
      { to: '/tools/ai-assistant', label: 'Ask AI', icon: Sparkles, tone: 'ai' },
    ],
  },
  {
    label: 'Bedside',
    items: [
      { to: '/tools/emergency', label: 'Emergency protocols', icon: Siren, tone: 'alert' },
      { to: '/tools/labour-room', label: 'Labour room', icon: Activity, hint: 'CTG · Partograph · MEWS · Checklists' },
      { to: '/tools/calculators', label: 'Calculators', icon: Calculator },
      { to: '/tools/drug-vault', label: 'Drug Vault', icon: Pill },
    ],
  },
  {
    label: 'Guidelines',
    items: [
      { to: '/guidelines', label: 'Guidelines library', icon: BookOpen, hint: 'FOGSI · RCOG · NICE · ACOG · WHO' },
      { to: '/tools/compare', label: 'Compare guidelines', icon: GitCompareArrows },
      { to: '/updates', label: "What's new", icon: Newspaper, badge: 'unread' },
    ],
  },
  {
    label: 'My reading',
    items: [
      { to: '/vault', label: 'Saved', icon: Bookmark, exact: true },
      { to: '/vault?tab=notes', label: 'Notes', icon: NotebookPen },
      { to: '/vault?tab=history', label: 'History', icon: History },
    ],
  },
  {
    label: 'App',
    items: [
      { to: '/vault?tab=display', label: 'Settings & profile', icon: Settings },
      { to: '/about', label: 'Help & About', icon: CircleHelp, match: ['/about', '/help'] },
      { to: '/tools/admin', label: 'Admin', icon: ShieldCheck, staffOnly: true },
    ],
  },
];

/** True when this drawer row is the screen being shown (query string included for the Profile tabs). */
export function isNavActive(pathname: string, search: string, item: NavItem): boolean {
  const [path, query = ''] = item.to.split('?');
  if (query) return pathname === path && new URLSearchParams(search).toString() === query;
  if (path === '/vault') return pathname === '/vault' && !new URLSearchParams(search).get('tab');
  if (item.exact) return pathname === path;
  return (item.match ?? [path]).some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
