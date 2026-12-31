import { useEffect, useState } from 'react';
import { FEED, type FeedItem } from '@/data';

const KEY = 'obgynvault.feed-seen.v1';
const EVENT = 'obgynvault:feed-seen';

export function seenIds(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function markFeedSeen() {
  try {
    localStorage.setItem(KEY, JSON.stringify(FEED.map((f) => f.id)));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Number of feed items this reader has not opened yet. */
export function useUnreadCount(): number {
  const calc = () => {
    const seen = new Set(seenIds());
    return FEED.filter((f) => !seen.has(f.id)).length;
  };
  const [n, setN] = useState(calc);
  useEffect(() => {
    const on = () => setN(calc());
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  return n;
}

/** Where a tap on an item goes; items spread over several topics open the full list with that item expanded. */
export const feedLink = (f: FeedItem) => (f.to && (f.places?.length ?? 0) <= 1 ? f.to : `/updates#${f.id}`);

const DAY = 86_400_000;

export interface FeedDay {
  date: string;
  items: FeedItem[];
}

/** Newest first, one group per day. `recent` = the last `days` days counted from the newest item, so it is never empty. */
export function groupByDay(items: FeedItem[], days = 20): { recent: FeedDay[]; older: FeedDay[] } {
  const groups: FeedDay[] = [];
  for (const f of items) {
    const last = groups[groups.length - 1];
    if (last?.date === f.date) last.items.push(f);
    else groups.push({ date: f.date, items: [f] });
  }
  const cutoff = groups.length ? Date.parse(groups[0].date) - days * DAY : 0;
  return { recent: groups.filter((g) => Date.parse(g.date) >= cutoff), older: groups.filter((g) => Date.parse(g.date) < cutoff) };
}

/** "Today", "Yesterday" or the date, by the reader's own calendar. */
export function dayLabel(iso: string, now = new Date()): string {
  const d = new Date(`${iso}T00:00:00`);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((today.getTime() - d.getTime()) / DAY);
  const date = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) });
  return diff === 0 ? `Today, ${date}` : diff === 1 ? `Yesterday, ${date}` : date;
}
