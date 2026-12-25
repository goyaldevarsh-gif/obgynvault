import { useEffect } from 'react';
import { useVault } from '@/store/VaultContext';

const TICK = 1000;

/**
 * Counts a part of a topic ([data-part]) as read once its end has stayed on screen for about a second.
 * Flicking past, or jumping from Contents to a later section, does not count the parts in between.
 */
export function useReadParts(slug: string | undefined) {
  const { markRead } = useVault();
  useEffect(() => {
    if (!slug) return;
    let before = new Set<string>();
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const now = new Set<string>();
      document.querySelectorAll<HTMLElement>('[data-part]').forEach((el) => {
        const end = el.getBoundingClientRect().bottom;
        if (end > 80 && end <= window.innerHeight) now.add(el.dataset.part!);
      });
      const read = [...now].filter((x) => before.has(x));
      before = now;
      if (read.length) markRead(slug, read);
    }, TICK);
    return () => window.clearInterval(timer);
  }, [slug, markRead]);
}
