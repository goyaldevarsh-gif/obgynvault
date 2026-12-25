import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Bookmark, BookmarkKind, HistoryEntry, Note, TopicProgress } from '@/types/content';
import { readJSON, writeJSON } from '@/lib/storage';
import { mergeProgress, withCompleted, withRead } from '@/lib/progress';
import { getBackend, isBackendConfigured } from '@/lib/backend';
import { useAuth } from './AuthContext';

/**
 * My Vault state (bookmarks, notes, history, recent searches, reading progress).
 * Always persisted to localStorage. When signed in (Phase 2), also synced to the backend
 * (Firestore `vaults/{uid}`), with localStorage as the offline cache.
 */
interface VaultState {
  bookmarks: Bookmark[];
  notes: Note[];
  history: HistoryEntry[];
  recentSearches: string[];
  progress: TopicProgress[];
}

export type SyncState = 'local' | 'syncing' | 'synced' | 'error';

interface VaultApi extends VaultState {
  sync: SyncState;
  /** Last sync error message, shown so the cause is visible. */
  syncError: string | null;
  isBookmarked: (kind: BookmarkKind, id: string) => boolean;
  toggleBookmark: (kind: BookmarkKind, id: string) => boolean; // returns new state
  removeBookmark: (kind: BookmarkKind, id: string) => void;
  saveNote: (kind: BookmarkKind, targetId: string, text: string) => void;
  deleteNote: (noteId: string) => void;
  noteFor: (kind: BookmarkKind, targetId: string) => Note | undefined;
  recordView: (kind: BookmarkKind, id: string) => void;
  /** Adds parts of a topic the reader has read. */
  markRead: (slug: string, parts: string[]) => void;
  /** Marks a topic complete (ISO time) or not complete (null). */
  setCompleted: (slug: string, completedAt: string | null) => void;
  clearHistory: () => void;
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;
  /** Put back a snapshot taken before an action (used by Undo). */
  restore: (snapshot: Partial<VaultState>) => void;
}

const KEY = 'obgynvault.vault.v1';
const EMPTY: VaultState = { bookmarks: [], notes: [], history: [], recentSearches: [], progress: [] };

const VaultCtx = createContext<VaultApi | null>(null);

export function VaultProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<VaultState>(() => ({ ...EMPTY, ...readJSON<Partial<VaultState>>(KEY, {}) }));

  useEffect(() => {
    writeJSON(KEY, state);
  }, [state]);

  // Phase 2 sync: when signed in, merge the cloud copy once, then save changes (debounced).
  const { userId } = useAuth();
  const [sync, setSync] = useState<SyncState>('local');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const merged = useRef<string | null>(null);

  useEffect(() => {
    if (!isBackendConfigured || !userId) {
      merged.current = null;
      setSync('local');
      return;
    }
    let cancelled = false;
    setSync('syncing');
    getBackend()
      .then((b) => b!.loadVault(userId))
      .then((remote) => {
        if (cancelled) return;
        setState((local) => mergeVaults(local, (remote ?? {}) as Partial<VaultState>));
        merged.current = userId;
        setSync('synced');
        setSyncError(null);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setSync('error');
        setSyncError(e instanceof Error ? e.message : String(e));
        // Really retry: try loading again after 20 s.
        retryTimer = window.setTimeout(() => setRetry((n) => n + 1), 20000);
      });
    let retryTimer: number | undefined;
    return () => {
      cancelled = true;
      if (retryTimer) window.clearTimeout(retryTimer);
    };
  }, [userId, retry]);

  useEffect(() => {
    if (!isBackendConfigured || !userId || merged.current !== userId) return;
    const t = window.setTimeout(() => {
      setSync('syncing');
      getBackend()
        .then((b) => b!.saveVault(userId, state))
        .then((error) => {
          setSync(error ? 'error' : 'synced');
          setSyncError(error ?? null);
        })
        .catch((e: unknown) => {
          setSync('error');
          setSyncError(e instanceof Error ? e.message : String(e));
        });
    }, 1200);
    return () => window.clearTimeout(t);
  }, [state, userId]);

  const isBookmarked = useCallback(
    (kind: BookmarkKind, id: string) => state.bookmarks.some((b) => b.kind === kind && b.id === id),
    [state.bookmarks],
  );

  const toggleBookmark = useCallback(
    (kind: BookmarkKind, id: string) => {
      const exists = state.bookmarks.some((b) => b.kind === kind && b.id === id);
      setState((s) => ({
        ...s,
        bookmarks: exists
          ? s.bookmarks.filter((b) => !(b.kind === kind && b.id === id))
          : [{ kind, id, savedAt: new Date().toISOString() }, ...s.bookmarks],
      }));
      return !exists;
    },
    [state.bookmarks],
  );

  const removeBookmark = useCallback((kind: BookmarkKind, id: string) => {
    setState((s) => ({ ...s, bookmarks: s.bookmarks.filter((b) => !(b.kind === kind && b.id === id)) }));
  }, []);

  const saveNote = useCallback((kind: BookmarkKind, targetId: string, text: string) => {
    setState((s) => {
      const now = new Date().toISOString();
      const existing = s.notes.find((n) => n.kind === kind && n.targetId === targetId);
      if (!text.trim()) return { ...s, notes: s.notes.filter((n) => n !== existing) };
      if (existing) {
        return { ...s, notes: [{ ...existing, text, updatedAt: now }, ...s.notes.filter((n) => n !== existing)] };
      }
      const id = `${kind}:${targetId}:${Date.now()}`;
      return { ...s, notes: [{ id, kind, targetId, text, updatedAt: now }, ...s.notes] };
    });
  }, []);

  const deleteNote = useCallback((noteId: string) => {
    setState((s) => ({ ...s, notes: s.notes.filter((n) => n.id !== noteId) }));
  }, []);

  const noteFor = useCallback(
    (kind: BookmarkKind, targetId: string) => state.notes.find((n) => n.kind === kind && n.targetId === targetId),
    [state.notes],
  );

  const recordView = useCallback((kind: BookmarkKind, id: string) => {
    setState((s) => ({
      ...s,
      history: [{ kind, id, viewedAt: new Date().toISOString() }, ...s.history.filter((h) => !(h.kind === kind && h.id === id))].slice(0, 30),
    }));
  }, []);

  const markRead = useCallback((slug: string, parts: string[]) => {
    setState((s) => {
      const progress = withRead(s.progress, slug, parts);
      return progress === s.progress ? s : { ...s, progress };
    });
  }, []);

  const setCompleted = useCallback((slug: string, completedAt: string | null) => {
    setState((s) => ({ ...s, progress: withCompleted(s.progress, slug, completedAt, new Date().toISOString()) }));
  }, []);

  const clearHistory = useCallback(() => setState((s) => ({ ...s, history: [] })), []);

  const addRecentSearch = useCallback((q: string) => {
    const term = q.trim();
    if (!term) return;
    setState((s) => ({
      ...s,
      recentSearches: [term, ...s.recentSearches.filter((r) => r.toLowerCase() !== term.toLowerCase())].slice(0, 8),
    }));
  }, []);

  const clearRecentSearches = useCallback(() => setState((s) => ({ ...s, recentSearches: [] })), []);
  const restore = useCallback((snap: Partial<VaultState>) => setState((s) => ({ ...s, ...snap })), []);

  const api = useMemo<VaultApi>(
    () => ({ ...state, sync, syncError, isBookmarked, toggleBookmark, removeBookmark, saveNote, deleteNote, noteFor, recordView, markRead, setCompleted, clearHistory, addRecentSearch, clearRecentSearches, restore }),
    [state, sync, syncError, isBookmarked, toggleBookmark, removeBookmark, saveNote, deleteNote, noteFor, recordView, markRead, setCompleted, clearHistory, addRecentSearch, clearRecentSearches, restore],
  );

  return <VaultCtx.Provider value={api}>{children}</VaultCtx.Provider>;
}

/** Union of device and cloud copies. For the same item, the newer timestamp wins. */
function mergeVaults(local: VaultState, remote: Partial<VaultState>): VaultState {
  const byKey = <T,>(items: T[], key: (x: T) => string, time: (x: T) => string) => {
    const m = new Map<string, T>();
    for (const x of items) {
      const k = key(x);
      const prev = m.get(k);
      if (!prev || time(x) > time(prev)) m.set(k, x);
    }
    return [...m.values()].sort((a, b) => (time(b) > time(a) ? 1 : -1));
  };
  return {
    bookmarks: byKey([...local.bookmarks, ...(remote.bookmarks ?? [])], (b) => `${b.kind}:${b.id}`, (b) => b.savedAt),
    notes: byKey([...local.notes, ...(remote.notes ?? [])], (n) => `${n.kind}:${n.targetId}`, (n) => n.updatedAt),
    history: byKey([...local.history, ...(remote.history ?? [])], (h) => `${h.kind}:${h.id}`, (h) => h.viewedAt).slice(0, 30),
    recentSearches: [...new Set([...local.recentSearches, ...(remote.recentSearches ?? [])])].slice(0, 8),
    progress: mergeProgress(local.progress, remote.progress ?? []),
  };
}

export function useVault(): VaultApi {
  const ctx = useContext(VaultCtx);
  if (!ctx) throw new Error('useVault must be used inside <VaultProvider>');
  return ctx;
}
