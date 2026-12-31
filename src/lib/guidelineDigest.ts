import { getGuideline, getSource, TOPICS } from '@/data';
import type { CitedPoint, Topic } from '@/types/content';

/** Section types that hold management. Shared with the topic page so the two always agree. */
export const MGMT_ICONS = new Set(['management', 'emergency', 'drug', 'injection', 'delivery', 'fluids', 'surgery']);
/** Theory sections: first, under Background. */
export const BG_ICONS = new Set(['definition', 'epidemiology']);
/** After management: follow-up, counselling and records. */
export const AFTER_ICONS = new Set(['followup', 'counselling', 'documentation']);

/** Where in a topic a statement came from, in the order a summary shows them (most useful first). */
export type DigestPart = 'key' | 'positions' | 'mgmt' | 'clin' | 'after' | 'bg';

export const PART_LABEL: Record<DigestPart, string> = {
  key: 'Management in short',
  positions: 'Position on key questions',
  mgmt: 'Management',
  clin: 'Assessment & diagnosis',
  after: 'Follow-up & counselling',
  bg: 'Background',
};
const PART_ORDER: DigestPart[] = ['key', 'positions', 'mgmt', 'clin', 'after', 'bg'];

export interface DigestItem {
  slug: string;
  topicTitle: string;
  part: DigestPart;
  /** Section to jump to in the topic ('key-steps' for Management in short, 'positions' for the differ table). */
  anchor: string;
  /** Section title (or the clinical question for positions). */
  where: string;
  text: string;
  locators: string[];
  /** The statement introduces a table or flowchart that only the topic shows. */
  extra?: 'table' | 'flowchart';
  /** Other bodies cited on the same line: the sentence is shared, so it may mention them too. */
  alsoCites: string[];
  update?: CitedPoint['update'];
}

function otherSources(gid: string, ids: string[]): string[] {
  const own = getGuideline(gid)?.sourceId;
  const names = ids
    .filter((id) => id !== gid)
    .map((id) => getGuideline(id))
    .filter((g) => g && g.sourceId !== own)
    .sort((a, b) => getSource(a!.sourceId).priority - getSource(b!.sourceId).priority)
    .map((g) => getSource(g!.sourceId).shortName.split(' ')[0]);
  return [...new Set(names)];
}

export const partOfIcon = (icon: string): DigestPart =>
  BG_ICONS.has(icon) ? 'bg' : MGMT_ICONS.has(icon) ? 'mgmt' : AFTER_ICONS.has(icon) ? 'after' : 'clin';

function fromPoint(t: Topic, gid: string, p: CitedPoint, part: DigestPart, anchor: string, where: string): DigestItem | null {
  const refs = (p.refs ?? []).filter((r) => r.guidelineId === gid);
  if (!refs.length) return null;
  return {
    slug: t.slug,
    topicTitle: t.title,
    part,
    anchor,
    where: p.heading ? `${where} › ${p.heading}` : where,
    text: p.text,
    locators: [...new Set(refs.map((r) => r.locator).filter((l): l is string => !!l))],
    extra: p.flow ? 'flowchart' : p.table ? 'table' : undefined,
    alsoCites: otherSources(gid, (p.refs ?? []).map((r) => r.guidelineId)),
    update: p.update,
  };
}

/**
 * Everything ObGynVault says from one guideline, collected from the cited statements in the topics.
 * Nothing is written here: each item is an existing statement, so it carries the topic's own
 * verification status and any "not yet verified" update flag.
 */
export function guidelineDigest(gid: string, slug?: string): DigestItem[] {
  const out: DigestItem[] = [];
  for (const t of TOPICS) {
    if (slug && t.slug !== slug) continue;
    t.keyPoints.forEach((p) => {
      const it = fromPoint(t, gid, p, 'key', 'key-steps', PART_LABEL.key);
      if (it) out.push(it);
    });
    t.positions?.forEach((pos) =>
      pos.entries
        .filter((e) => e.guidelineId === gid)
        .forEach((e) => out.push({ slug: t.slug, topicTitle: t.title, part: 'positions', anchor: 'positions', where: pos.domain, text: e.text, locators: e.locator ? [e.locator] : [], alsoCites: [] })),
    );
    t.sections.forEach((s) =>
      s.body.forEach((p) => {
        const it = fromPoint(t, gid, p, partOfIcon(s.icon), s.id, s.title);
        if (it) out.push(it);
      }),
    );
  }
  // Stable sort: topic order kept, then most useful part first, then page order.
  const topicIdx = new Map(TOPICS.map((t, i) => [t.slug, i]));
  return out
    .map((it, i) => ({ it, i }))
    .sort((a, b) => topicIdx.get(a.it.slug)! - topicIdx.get(b.it.slug)! || PART_ORDER.indexOf(a.it.part) - PART_ORDER.indexOf(b.it.part) || a.i - b.i)
    .map((x) => x.it);
}

/** Textbooks back up anatomy and normal values; they are references, not guidelines, so summaries and comparisons leave them out. */
export const isTextbook = (gid: string) => getGuideline(gid)?.sourceId === 'BOOK';

/** Per topic: how many statements each of its guidelines supports. */
export function guidelineCounts(t: Topic): Map<string, number> {
  const m = new Map<string, number>();
  const add = (ids: string[]) => new Set(ids).forEach((id) => !isTextbook(id) && m.set(id, (m.get(id) ?? 0) + 1));
  t.keyPoints.forEach((p) => add((p.refs ?? []).map((r) => r.guidelineId)));
  t.positions?.forEach((pos) => pos.entries.forEach((e) => add([e.guidelineId])));
  t.sections.forEach((s) => s.body.forEach((p) => add((p.refs ?? []).map((r) => r.guidelineId))));
  return m;
}

/** Plain text of a summary for WhatsApp or the clipboard. Always carries the verification note and the link. */
export function digestText(gid: string, items: DigestItem[], opts: { verified: boolean; link: string; topicTitle?: string }): string {
  const g = getGuideline(gid);
  const head = g ? `${getSource(g.sourceId).shortName.split(' ')[0]}${g.reference ? ` ${g.reference}` : ''}${g.year ? ` (${g.year})` : ''}: ${g.title}` : gid;
  const lines = [`*${head}*`, opts.topicTitle ? `What it says on ${opts.topicTitle}` : 'Summary of recommendations', ''];
  let prev = '';
  for (const it of items) {
    const label = !opts.topicTitle && new Set(items.map((i) => i.slug)).size > 1 ? `${it.topicTitle} · ${PART_LABEL[it.part]}` : PART_LABEL[it.part];
    if (label !== prev) {
      if (prev) lines.push('');
      lines.push(`_${label}_`);
      prev = label;
    }
    const tags = [
      it.locators.length ? `[${it.locators.join('; ')}]` : '',
      it.alsoCites.length ? `(shared line, also ${it.alsoCites.join(', ')})` : '',
      it.update ? `(updated ${it.update.date}, not yet verified)` : '',
    ].filter(Boolean);
    lines.push(`• ${it.part === 'positions' ? `${it.where}: ` : ''}${it.text}${tags.length ? ` ${tags.join(' ')}` : ''}`);
  }
  lines.push(
    '',
    opts.verified
      ? 'Checked by an ObGynVault clinical reviewer. Confirm against the original guideline for individual patients.'
      : '⚠ ObGynVault draft, not yet verified by a clinician. Check the original guideline before clinical use.',
    opts.link,
  );
  return lines.join('\n');
}

export interface VsBlock {
  part: DigestPart;
  anchor: string;
  where: string;
  both: DigestItem[];
  onlyA: DigestItem[];
  onlyB: DigestItem[];
}

/**
 * Two guidelines on one topic, section by section. "Both" = the same statement cites both;
 * "only" = just one of them is cited there. Positions (key questions) are paired by question.
 * Matching is by citation only: nothing is inferred about meaning.
 */
export function compareGuidelines(slug: string, a: string, b: string) {
  const A = guidelineDigest(a, slug);
  const B = guidelineDigest(b, slug);
  const key = (it: DigestItem) => `${it.anchor}|${it.text}`;
  const inB = new Set(B.map(key));
  const inA = new Set(A.map(key));
  const blocks = new Map<string, VsBlock>();
  const block = (it: DigestItem) => {
    const k = it.part === 'key' ? 'key-steps' : it.anchor;
    if (!blocks.has(k)) blocks.set(k, { part: it.part, anchor: it.anchor, where: it.part === 'key' ? PART_LABEL.key : it.where.split(' › ')[0], both: [], onlyA: [], onlyB: [] });
    return blocks.get(k)!;
  };
  A.filter((i) => i.part !== 'positions').forEach((i) => (inB.has(key(i)) ? block(i).both.push(i) : block(i).onlyA.push(i)));
  B.filter((i) => i.part !== 'positions' && !inA.has(key(i))).forEach((i) => block(i).onlyB.push(i));
  const ordered = [...blocks.values()].sort((x, y) => PART_ORDER.indexOf(x.part) - PART_ORDER.indexOf(y.part));

  const questions = new Map<string, { domain: string; a?: DigestItem; b?: DigestItem }>();
  for (const [side, list] of [['a', A], ['b', B]] as const)
    list.filter((i) => i.part === 'positions').forEach((i) => {
      const q = questions.get(i.where) ?? { domain: i.where };
      q[side] = i;
      questions.set(i.where, q);
    });
  return {
    blocks: ordered,
    questions: [...questions.values()],
    counts: {
      both: ordered.reduce((n, x) => n + x.both.length, 0),
      onlyA: ordered.reduce((n, x) => n + x.onlyA.length, 0),
      onlyB: ordered.reduce((n, x) => n + x.onlyB.length, 0),
    },
  };
}
