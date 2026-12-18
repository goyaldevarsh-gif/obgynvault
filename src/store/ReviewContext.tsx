import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getBackend, type ReviewRecord, type ReviewStatus } from '@/lib/backend';
import type { VerificationStatus } from '@/types/content';
import { WATCH } from '@/data/watch';
import { restoredDate, updateCleared } from '@/lib/verify';
export { undoRestoreComment } from '@/lib/verify';
import { useAuth } from './AuthContext';

/**
 * Clinical review status for topics, from the backend review log (Firestore `topicReviews`).
 * The latest review overrides the status written in the content file. Without a backend,
 * every topic keeps the status in its file (draft or sample).
 */
export type { ReviewRecord, ReviewStatus };

interface ReviewApi {
  latest: Map<string, ReviewRecord>;
  statusFor: (slug: string, fallback: VerificationStatus) => VerificationStatus;
  /** True once an editor has verified the topic on or after `since` (clears "not yet verified" lines of that date). */
  isCleared: (slug: string, since: string) => boolean;
  /** The topic has a Guideline Watch update that no editor has verified yet. */
  hasOpenUpdate: (slug: string) => boolean;
  /** Verified earlier, but a newer guideline update changed some lines: only those lines need a fresh check. */
  needsRecheck: (slug: string) => boolean;
  history: (slug: string) => Promise<ReviewRecord[]>;
  submit: (slug: string, status: ReviewStatus, comment: string) => Promise<string | null>;
  refresh: () => void;
}

const ReviewCtx = createContext<ReviewApi | null>(null);

export function ReviewProvider({ children }: { children: ReactNode }) {
  const { userId, email, name } = useAuth();
  const [latest, setLatest] = useState<Map<string, ReviewRecord>>(new Map());
  const [all, setAll] = useState<ReviewRecord[]>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getBackend()
      .then((b) => b?.listReviews())
      .then((rows) => {
        if (cancelled || !rows) return;
        setAll(rows);
        const m = new Map<string, ReviewRecord>();
        for (const r of rows) if (!m.has(r.topic_slug)) m.set(r.topic_slug, restoredDate(r)); // rows are newest first
        setLatest(m);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [tick]);

  const isCleared = useCallback((slug: string, since: string) => updateCleared(latest.get(slug), since), [latest]);
  const hasOpenUpdate = useCallback((slug: string) => {
    const p = WATCH.pending[slug];
    return !!p && !updateCleared(latest.get(slug), p.detected);
  }, [latest]);

  const needsRecheck = useCallback((slug: string) => latest.get(slug)?.status === 'verified' && hasOpenUpdate(slug), [latest, hasOpenUpdate]);

  const statusFor = useCallback(
    (slug: string, fallback: VerificationStatus): VerificationStatus => {
      const r = latest.get(slug);
      if (!r || fallback === 'sample') return fallback; // sample placeholders can never become verified
      const s = r.status === 'changes_requested' ? 'in_review' : r.status;
      // Verified before a new guideline changed some lines: those lines still need a check.
      return s === 'verified' && hasOpenUpdate(slug) ? 'in_review' : s;
    },
    [latest, hasOpenUpdate],
  );

  const history = useCallback(async (slug: string) => all.filter((r) => r.topic_slug === slug), [all]);

  const submit = useCallback(
    async (slug: string, status: ReviewStatus, comment: string) => {
      const b = await getBackend();
      if (!b || !userId) return 'Please sign in first.';
      const error = await b.addReview({ slug, status, comment: comment.trim() || null, reviewerId: userId, reviewerName: name ?? email });
      if (error) return error;
      setTick((t) => t + 1);
      return null;
    },
    [userId, name, email],
  );

  const api = useMemo<ReviewApi>(() => ({ latest, statusFor, isCleared, hasOpenUpdate, needsRecheck, history, submit, refresh: () => setTick((t) => t + 1) }), [latest, statusFor, isCleared, hasOpenUpdate, needsRecheck, history, submit]);
  return <ReviewCtx.Provider value={api}>{children}</ReviewCtx.Provider>;
}

export function useReviews(): ReviewApi {
  const ctx = useContext(ReviewCtx);
  if (!ctx) throw new Error('useReviews must be used inside <ReviewProvider>');
  return ctx;
}
