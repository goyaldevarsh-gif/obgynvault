import type { Citation } from '@/types/content';

/**
 * Pregnancy dating arithmetic. All dates are ISO 'YYYY-MM-DD' strings handled in UTC so that
 * day counts never drift by an hour (DST) or a time zone.
 * Rules: Naegele (LMP + 280 d, ± cycle − 28); scan EDD = scan date + (280 − GA at scan);
 * IVF EDD = transfer date + 266 − embryo age (ACOG CO 700: day 5 → 261 d, day 3 → 263 d);
 * redating limits from ACOG CO 700 Table 1.
 */

export const DAY = 86_400_000;

export const isoToUtc = (iso: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(t);
  return d.getUTCDate() === +m[3] && d.getUTCMonth() === +m[2] - 1 ? t : null;
};
export const utcToIso = (t: number) => new Date(t).toISOString().slice(0, 10);
export const addDays = (iso: string, days: number) => {
  const t = isoToUtc(iso);
  return t === null ? null : utcToIso(t + days * DAY);
};
export const daysBetween = (fromIso: string, toIso: string) => {
  const a = isoToUtc(fromIso);
  const b = isoToUtc(toIso);
  return a === null || b === null ? null : Math.round((b - a) / DAY);
};
export const todayIso = () => {
  const d = new Date();
  return utcToIso(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
};

/** "12+3" style and long "12 weeks 3 days". */
export const gaShort = (days: number) => `${Math.floor(days / 7)}+${days % 7}`;
export const gaLong = (days: number) => `${Math.floor(days / 7)} weeks ${days % 7} day${days % 7 === 1 ? '' : 's'}`;

export const fmtIso = (iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) => {
  const t = isoToUtc(iso);
  return t === null ? '' : new Date(t).toLocaleDateString('en-IN', { ...opts, timeZone: 'UTC' });
};

/** Typed date: d/m/yy, dd/mm/yyyy, dd-mm-yyyy, dd.mm.yyyy or 8 digits ddmmyyyy. Two-digit years mean 20yy. */
export function parseTypedDate(text: string): string | null {
  const s = text.trim();
  let d: number, m: number, y: number;
  const sep = /^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{2}|\d{4})$/.exec(s);
  const digits = /^(\d{2})(\d{2})(\d{4}|\d{2})$/.exec(s);
  const hit = sep ?? digits;
  if (!hit) return null;
  d = +hit[1];
  m = +hit[2];
  y = +hit[3];
  if (hit[3].length === 2) y += 2000;
  if (y < 1990 || y > 2100) return null;
  const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return isoToUtc(iso) === null ? null : iso;
}

/** Turns raw keypad digits into dd/mm/yyyy as the user types. */
export function maskDateDigits(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

/** Like maskDateDigits, but "3/" becomes "03/" so a short day or month typed with a slash still works. */
export function smartMaskDate(raw: string): string {
  if (/[/.\-\s]$/.test(raw)) {
    const parts = raw.slice(0, -1).split(/[/.\-\s]+/).filter(Boolean);
    if (parts.length >= 1 && parts.length <= 2 && parts.every((p) => /^\d{1,2}$/.test(p))) return parts.map((p) => p.padStart(2, '0')).join('/') + '/';
  }
  return maskDateDigits(raw);
}

export const isoToTyped = (iso: string) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '');

/** Naegele adjustment: cycle length − 28, limited to the 21–42 day range used in the form. */
export const cycleAdjust = (cycle: number) => Math.max(-7, Math.min(14, (Number.isFinite(cycle) && cycle > 0 ? cycle : 28) - 28));

export const eddFromLmp = (lmp: string, cycle = 28) => addDays(lmp, 280 + cycleAdjust(cycle));
/** LMP that gives this EDD (for 28-day cycles this is the "LMP-equivalent" date). */
export const lmpFromEdd = (edd: string, cycle = 28) => addDays(edd, -(280 + cycleAdjust(cycle)));
export const eddFromScan = (scan: string, gaDaysAtScan: number) => addDays(scan, 280 - gaDaysAtScan);
export const eddFromTransfer = (transfer: string, embryoDay: 3 | 5) => addDays(transfer, 266 - embryoDay);

/** Gestational age in days on `on` for a pregnancy with this EDD. */
export const gaOn = (edd: string, on: string) => {
  const d = daysBetween(on, edd);
  return d === null ? null : 280 - d;
};

export const trimester = (gaDays: number) => (gaDays < 14 * 7 ? '1st trimester' : gaDays < 28 * 7 ? '2nd trimester' : '3rd trimester');

export const ACOG_CO700: Citation = { guidelineId: 'acog-co-700', locator: 'Table 1' };

/**
 * ACOG CO 700 Table 1: change the LMP due date to the scan due date when the difference is MORE
 * than this many days, by gestational age (from the scan) at which the scan was done.
 */
export function redateLimit(gaDaysAtScan: number): { limit: number; window: string } {
  const w = gaDaysAtScan / 7;
  if (w < 9) return { limit: 5, window: 'up to 8+6 weeks (CRL)' };
  if (w < 14) return { limit: 7, window: '9+0 to 13+6 weeks (CRL)' };
  if (w < 16) return { limit: 7, window: '14+0 to 15+6 weeks' };
  if (w < 22) return { limit: 10, window: '16+0 to 21+6 weeks' };
  if (w < 28) return { limit: 14, window: '22+0 to 27+6 weeks' };
  return { limit: 21, window: '28+0 weeks and later' };
}

export function compareLmpScan(lmpEdd: string, scanEdd: string, gaDaysAtScan: number) {
  const diff = daysBetween(lmpEdd, scanEdd);
  if (diff === null) return null;
  const { limit, window } = redateLimit(gaDaysAtScan);
  return { diff, limit, window, useScan: Math.abs(diff) > limit };
}

/** Key dates in a pregnancy, each from a cited ObGynVault topic. Weeks as days from LMP-equivalent. */
export interface Milestone {
  label: string;
  from: number;
  to?: number;
  note?: string;
  refs?: Citation[];
}

const wk = (w: number, d = 0) => w * 7 + d;

export const MILESTONES: Milestone[] = [
  { label: 'Dating / NT scan', from: wk(11, 2), to: wk(14, 1), note: 'NICE window for the dating scan and combined screening', refs: [{ guidelineId: 'nice-ng201', locator: '1.2.14–1.2.15' }] },
  { label: 'Start aspirin by (if at risk)', from: wk(16), note: 'FOGSI: start as early as possible, ideally before 16 weeks (can start up to 20 weeks)', refs: [{ guidelineId: 'fogsi-hdp', locator: 'p.14' }] },
  { label: 'Anomaly scan', from: wk(18), to: wk(20, 6), note: 'NICE; ICMR level II scan at 18–20 weeks', refs: [{ guidelineId: 'nice-ng201', locator: '1.2.14–1.2.15' }, { guidelineId: 'icmr-stw-anc' }] },
  { label: 'Repeat OGTT (if first was negative)', from: wk(24), to: wk(28), note: 'MoHFW / FOGSI: 75 g OGTT', refs: [{ guidelineId: 'mohfw-gdm', locator: '§4.4–4.5' }] },
  { label: 'Anti-D (Rh negative, antibody negative)', from: wk(28), note: 'FOGSI / ACOG: 300 mcg at 28 weeks', refs: [{ guidelineId: 'fogsi-antid-2022', locator: 'RAADP' }, { guidelineId: 'acog-pb-181' }] },
  { label: 'Term', from: wk(37) },
  { label: 'Expected date of delivery', from: wk(40) },
  { label: 'Induction if undelivered', from: wk(41), note: 'WHO / MoHFW: induce once 41 weeks is reached with certainty', refs: [{ guidelineId: 'who-iol-2022', locator: 'Rec 1–2' }, { guidelineId: 'mohfw-uterotonics-2015', locator: 'p. 6' }] },
];

export interface DatedMilestone extends Milestone {
  start: string;
  end?: string;
  status: 'past' | 'now' | 'next' | 'later';
}

/** Puts real dates on the milestones for this EDD and marks which is current / next relative to `on`. */
export function datedMilestones(edd: string, on: string): DatedMilestone[] {
  const lmp = addDays(edd, -280)!;
  const ga = gaOn(edd, on) ?? 0;
  let nextFound = false;
  return MILESTONES.map((m) => {
    const end = m.to ?? m.from;
    let status: DatedMilestone['status'];
    if (ga > end) status = 'past';
    else if (ga >= m.from) status = 'now';
    else if (!nextFound) {
      status = 'next';
      nextFound = true;
    } else status = 'later';
    if (status === 'now') nextFound = true;
    return { ...m, start: addDays(lmp, m.from)!, end: m.to !== undefined ? addDays(lmp, m.to)! : undefined, status };
  });
}
