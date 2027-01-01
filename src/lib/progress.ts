import type { Topic, TopicProgress } from '@/types/content';

/**
 * Reading progress, per topic. The ring fills with the parts of a topic the reader has actually had on screen;
 * a topic is "completed" only when the reader taps Mark complete, never by itself.
 */
export interface ProgressView {
  /** 0 to 1. Parts read out of all parts; 1 when completed. */
  fraction: number;
  read: number;
  total: number;
  /** When the reader marked it complete, or null. */
  completedAt: string | null;
}

/** Anchor of Management in short. It has its own tab, so it is not a part of the full topic. */
export const KEY_STEPS = 'key-steps';

/** Countable parts of a topic: every section. */
export const partsOf = (topic: Pick<Topic, 'sections'>): string[] => topic.sections.map((s) => s.id);

export function viewProgress(topic: Pick<Topic, 'sections'>, p: TopicProgress | undefined): ProgressView {
  const parts = partsOf(topic);
  const read = parts.filter((x) => p?.read.includes(x)).length;
  const completedAt = p?.completedAt ?? null;
  return { fraction: completedAt ? 1 : read / (parts.length || 1), read, total: parts.length, completedAt };
}

/** Adds newly read parts. Returns the same array when nothing changed, so callers can skip a save. */
export function withRead(list: TopicProgress[], slug: string, parts: string[]): TopicProgress[] {
  const cur = list.find((p) => p.slug === slug);
  const fresh = parts.filter((x) => !cur?.read.includes(x));
  if (!fresh.length) return list;
  const next: TopicProgress = { slug, completedAt: null, changedAt: '', ...cur, read: [...(cur?.read ?? []), ...fresh] };
  return [next, ...list.filter((p) => p !== cur)];
}

export function withCompleted(list: TopicProgress[], slug: string, completedAt: string | null, now: string): TopicProgress[] {
  const cur = list.find((p) => p.slug === slug);
  return [{ slug, read: cur?.read ?? [], completedAt, changedAt: now }, ...list.filter((p) => p !== cur)];
}

/** Device + cloud: parts read are added together; the latest tap on Mark complete / Not complete wins. */
export function mergeProgress(a: TopicProgress[], b: TopicProgress[]): TopicProgress[] {
  const out = new Map(a.map((p) => [p.slug, p]));
  for (const p of b) {
    const mine = out.get(p.slug);
    if (!mine) {
      out.set(p.slug, p);
      continue;
    }
    const newer = p.changedAt > mine.changedAt ? p : mine;
    out.set(p.slug, { ...newer, read: [...new Set([...mine.read, ...p.read])] });
  }
  return [...out.values()];
}
