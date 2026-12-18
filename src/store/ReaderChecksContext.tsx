import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getBackend, type CheckVerdict, type ReaderCheck, type ReportStatus } from '@/lib/backend';
import { REPORT_FIXES, type ReportFix } from '@/data/reportFixes';
import { useAuth } from './AuthContext';

/**
 * Reader checks: any signed-in doctor can say "I compared this topic with the cited guidelines and it
 * matches" or "I found a problem" (with a note). This does not make a topic verified; it shows readers
 * how many colleagues checked it and sends problems to the admin queue.
 */
export type { ReaderCheck, CheckVerdict };

/** A reader's problem report with where it stands: open, fixed by Claude (to check), or closed by an editor. */
export interface Report extends ReaderCheck {
  id: string;
  state: 'open' | 'fixed' | 'closed';
  fix: ReportFix | null;
}

export const reportId = (r: Pick<ReaderCheck, 'topic_slug' | 'user_id'>) => `${r.topic_slug}__${r.user_id}`;

export interface CheckSummary {
  matches: number;
  problems: ReaderCheck[];
  mine: ReaderCheck | null;
}

interface ChecksApi {
  summary: (slug: string) => CheckSummary;
  allProblems: ReaderCheck[];
  /** Every problem report with its state, newest first. */
  reports: Report[];
  /** Reports that still need someone: open or fixed-but-not-checked. */
  needsAttention: number;
  closeReport: (r: Report) => Promise<string | null>;
  reopenReport: (r: Report) => Promise<string | null>;
  submit: (slug: string, verdict: CheckVerdict, note: string) => Promise<string | null>;
  /** Puts the reader's check back to `prev` (or removes it when there was none). Used by Undo. */
  restore: (slug: string, prev: ReaderCheck | null) => Promise<string | null>;
}

const Ctx = createContext<ChecksApi | null>(null);

export function ReaderChecksProvider({ children }: { children: ReactNode }) {
  const { userId, name, email } = useAuth();
  const [rows, setRows] = useState<ReaderCheck[]>([]);
  const [status, setStatus] = useState<ReportStatus[]>([]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getBackend()
      .then((b) => b?.listReaderChecks())
      .then((r) => {
        if (!cancelled && r) setRows(r);
      })
      .catch(() => undefined);
    getBackend()
      .then((b) => b?.listReportStatus())
      .then((r) => {
        if (!cancelled && r) setStatus(r);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [tick]);

  const summary = useCallback(
    (slug: string): CheckSummary => {
      const mineRows = rows.filter((r) => r.topic_slug === slug);
      return {
        matches: mineRows.filter((r) => r.verdict === 'matches').length,
        problems: mineRows.filter((r) => r.verdict === 'problem'),
        mine: userId ? (mineRows.find((r) => r.user_id === userId) ?? null) : null,
      };
    },
    [rows, userId],
  );

  const submit = useCallback(
    async (slug: string, verdict: CheckVerdict, note: string) => {
      const b = await getBackend();
      if (!b || !userId) return 'Please sign in first (Menu → Profile & settings → Sign in).';
      const err = await b.setReaderCheck({ slug, uid: userId, verdict, note: note.trim() ? note.trim().slice(0, 600) : null, name: name ?? email });
      if (!err) setTick((t) => t + 1);
      return err;
    },
    [userId, name, email],
  );

  const restore = useCallback(
    async (slug: string, prev: ReaderCheck | null) => {
      const b = await getBackend();
      if (!b || !userId) return 'Please sign in first.';
      const err = prev
        ? await b.setReaderCheck({ slug, uid: userId, verdict: prev.verdict, note: prev.note, name: prev.reader_name, createdAt: prev.created_at })
        : await b.deleteReaderCheck(slug, userId);
      if (!err) setTick((t) => t + 1);
      return err;
    },
    [userId],
  );

  const allProblems = useMemo(() => rows.filter((r) => r.verdict === 'problem').sort((a, b) => (a.created_at < b.created_at ? 1 : -1)), [rows]);
  const reports = useMemo<Report[]>(
    () =>
      allProblems.map((p) => {
        const id = reportId(p);
        // A close or a fix only counts for the exact report it was made for; a newer report reopens it.
        const closed = status.some((s) => s.id === id && s.report_at === p.created_at);
        const f = REPORT_FIXES[id];
        const fix = f && f.reportAt === p.created_at ? f : null;
        return { ...p, id, fix, state: closed ? 'closed' : fix ? 'fixed' : 'open' };
      }),
    [allProblems, status],
  );
  const needsAttention = reports.filter((r) => r.state !== 'closed').length;

  const closeReport = useCallback(
    async (r: Report) => {
      const b = await getBackend();
      if (!b || !userId) return 'Please sign in first.';
      const err = await b.closeReport({ id: r.id, slug: r.topic_slug, reportAt: r.created_at, uid: userId });
      if (!err) setTick((t) => t + 1);
      return err;
    },
    [userId],
  );
  const reopenReport = useCallback(async (r: Report) => {
    const b = await getBackend();
    if (!b) return 'Please sign in first.';
    const err = await b.reopenReport(r.id);
    if (!err) setTick((t) => t + 1);
    return err;
  }, []);

  const api = useMemo(
    () => ({ summary, allProblems, reports, needsAttention, closeReport, reopenReport, submit, restore }),
    [summary, allProblems, reports, needsAttention, closeReport, reopenReport, submit, restore],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useReaderChecks(): ChecksApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('useReaderChecks must be used inside <ReaderChecksProvider>');
  return c;
}
