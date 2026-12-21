import { getGuideline } from '@/data';

/**
 * Deep links into the source document.
 *
 * A link is only ever as exact as we can prove. By default every citation opens the guideline's
 * main page (official URL) and the locator ("p.14", "1.5.3", "Grade B") is shown next to it, so the
 * reader knows where to look. A PDF page anchor (#page=N) is added ONLY for guidelines listed in
 * PDF_PAGE_OFFSET, i.e. where someone has opened the PDF and confirmed how its printed page numbers
 * map to PDF pages. Add an entry (offset 0 = printed page equals PDF page) only after checking.
 * Printed page and PDF page often differ, so a guess could land on the wrong page; we never guess.
 */
export const PDF_PAGE_OFFSET: Record<string, number> = {};

export interface SourceHref {
  href: string;
  /** True when the link opens the cited page itself; false when it opens the document's main page. */
  exactPage: boolean;
}

/** First printed page in a locator such as "p.14", "pp.4–5" or "p.8, p.12 (Grade A)". */
export function pageOf(locator?: string): number | null {
  const m = locator?.match(/\bpp?\.?\s*(\d{1,4})\b/i);
  return m ? Number(m[1]) : null;
}

export function sourceHref(guidelineId: string, locator?: string): SourceHref | null {
  const url = getGuideline(guidelineId)?.officialUrl;
  if (!url) return null;
  const page = pageOf(locator);
  const offset = PDF_PAGE_OFFSET[guidelineId];
  if (page !== null && offset !== undefined && /\.pdf($|\?)/i.test(url) && !url.includes('#')) {
    return { href: `${url}#page=${page + offset}`, exactPage: true };
  }
  return { href: url, exactPage: false };
}

/** Strength of recommendation, only when the locator itself states one ("Grade B", "Level A", "(2C)", "Strong", "GPP"). */
export function strengthOf(locator?: string): string | null {
  if (!locator) return null;
  const m =
    locator.match(/\b(?:Grade|Level)\s*[1-4]?[A-D](?:\s*[–-]\s*[A-D])?\b/i) ??
    locator.match(/\(([12][A-D](?:,\s*[12][A-D])*)\)/) ??
    locator.match(/\b(?:Strong|Conditional|Weak)\b/) ??
    locator.match(/\bGPP\b/);
  if (!m) return null;
  return m[1] ?? m[0];
}

/** A locator that says nothing but the strength (e.g. "Grade C") is shown as the badge only. */
export const isStrengthOnly = (locator: string) => {
  const s = strengthOf(locator);
  return !!s && (locator.trim() === s || locator.trim() === `(${s})`);
};

/**
 * Figures (doses, thresholds, timings) in a statement. Compared by number only, so "37 weeks" and
 * "37 completed weeks" match. A bare number under 10 with no unit ("1 high risk factor") is not a figure.
 */
const NUM = /(\d+(?:[.,]\d+)?(?:\s?[–-]\s?\d+(?:[.,]\d+)?)?)(\s?(?:%|mg\/dL|mmol\/L|mmHg|mcg|µg|mg|g|IU|units?|mL|ml|L|weeks?|wks?|days?|hours?|hrs?|h|minutes?|min|cm|kg|mm)(?![A-Za-z]))?/gi;
const canon = (n: string) => n.replace(/\s+/g, '').replace(/,/g, '.').replace(/–/g, '-');
const isFigure = (m: RegExpMatchArray) => !!m[2] || Number(m[1].split(/[–-]/)[0].replace(',', '.')) >= 10;

export function figuresIn(text: string): string[] {
  return [...text.matchAll(NUM)].filter(isFigure).map((m) => canon(m[1]));
}

/** Split text into runs, marking figures; `other` decides whether a figure is shared with the other guideline. */
export function markFigures(text: string, other: string): Array<{ t: string; fig?: 'same' | 'diff' }> {
  const theirs = new Set(figuresIn(other));
  const out: Array<{ t: string; fig?: 'same' | 'diff' }> = [];
  let last = 0;
  for (const m of text.matchAll(NUM)) {
    if (!isFigure(m)) continue;
    const i = m.index ?? 0;
    if (i > last) out.push({ t: text.slice(last, i) });
    out.push({ t: m[0], fig: theirs.has(canon(m[1])) ? 'same' : 'diff' });
    last = i + m[0].length;
  }
  if (last < text.length) out.push({ t: text.slice(last) });
  return out;
}

export type FigureVerdict = 'same' | 'differ' | null;

/** "Same figures" when every figure in both statements appears in the other; null when either has none. */
export function figureVerdict(a: string, b: string): FigureVerdict {
  const fa = new Set(figuresIn(a));
  const fb = new Set(figuresIn(b));
  if (!fa.size || !fb.size) return null;
  const same = [...fa].every((x) => fb.has(x)) && [...fb].every((x) => fa.has(x));
  return same ? 'same' : 'differ';
}
