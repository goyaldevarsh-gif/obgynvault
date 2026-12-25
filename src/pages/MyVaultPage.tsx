import { Bookmark, ChevronDown, ChevronRight, CircleHelp, History, NotebookPen, Palette, PlayCircle, Settings, Trash2, UserRound } from 'lucide-react';
import { readJSON, writeJSON } from '@/lib/storage';
import { useEffect, useRef, useState } from 'react';
import { showGettingStarted } from '@/components/onboarding/GettingStarted';
import { saveName, useName } from '@/lib/profile';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { ProgressCard } from '@/components/account/ProgressCard';
import { AccountCard } from '@/components/account/AccountCard';
import { GuidelineCard, TopicCard } from '@/components/content';
import { Card, EmptyState } from '@/components/ui';
import { getGuideline, getTopic } from '@/data';
import { useVault } from '@/store/VaultContext';
import { useToast } from '@/store/ToastContext';
import { relativeTime } from '@/lib/format';
import { AppUpdateCard } from '@/components/settings/AppUpdateCard';
import { ReadingSettingsPanel } from '@/components/settings/ReadingSettings';
import type { BookmarkKind } from '@/types/content';

type Tab = 'saved' | 'notes' | 'history';
const SETTINGS_KEY = 'obgynvault.profileSettingsOpen';

function targetInfo(kind: BookmarkKind, id: string) {
  if (kind === 'topic') {
    const t = getTopic(id);
    return t ? { title: t.title, to: `/topics/${t.slug}`, meta: 'Topic' } : null;
  }
  const g = getGuideline(id);
  return g ? { title: g.title, to: `/guidelines/${g.id}`, meta: 'Guideline' } : null;
}

function ItemCard({ kind, id }: { kind: BookmarkKind; id: string }) {
  if (kind === 'topic') {
    const t = getTopic(id);
    return t ? <TopicCard topic={t} /> : null;
  }
  const g = getGuideline(id);
  return g ? <GuidelineCard guideline={g} /> : null;
}

export default function MyVaultPage() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  // Old links (?tab=display, e.g. from Help) open the Text & theme settings instead of a tab.
  const tab: Tab = raw === 'notes' || raw === 'history' ? raw : 'saved';
  const setTab = (t: Tab) => setParams(t === 'saved' ? {} : { tab: t }, { replace: true });
  const { bookmarks, notes, history, deleteNote, clearHistory, restore } = useVault();
  const toast = useToast();
  const [displayOpen, setDisplayOpen] = useState(raw === 'display');
  // Settings is collapsed by default (reading comes first); the choice is remembered on this device.
  const [settingsOpen, setSettingsOpen] = useState(() => raw === 'display' || readJSON<boolean>(SETTINGS_KEY, false));
  const toggleSettings = (o: boolean) => {
    setSettingsOpen(o);
    writeJSON(SETTINGS_KEY, o);
  };
  const settingsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (raw === 'display') window.setTimeout(() => settingsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
  }, [raw]);

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'saved', label: 'Saved', count: bookmarks.length },
    { key: 'notes', label: 'Notes', count: notes.length },
    { key: 'history', label: 'History' },
  ];

  return (
    <div>
      <PageHeader title="Profile &amp; settings" subtitle="Saved topics, notes, reading history and app settings." />
      <div className="space-y-4 px-4 md:px-6">
        <AccountCard />

        <section ref={settingsRef} aria-label="Settings" className="scroll-mt-24 space-y-2.5">
          <button
            type="button"
            onClick={() => toggleSettings(!settingsOpen)}
            aria-expanded={settingsOpen}
            className="flex w-full items-center gap-3 rounded-2xl bg-surface p-3 text-left shadow-card ring-1 ring-navy-100/60 hover:ring-teal/40"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-white dark:bg-teal-100"><Settings className="size-5" aria-hidden /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-bold text-navy">Settings</span>
              <span className="block text-xs text-navy-500">Text &amp; theme, your name, help, app update</span>
            </span>
            <ChevronDown className={`size-5 shrink-0 text-navy-400 transition ${settingsOpen ? 'rotate-180' : ''}`} aria-hidden />
          </button>
          {settingsOpen && (
          <div className="space-y-2.5">
          <div className="overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-navy-100/60">
            <button
              type="button"
              onClick={() => setDisplayOpen((o) => !o)}
              aria-expanded={displayOpen}
              className="flex w-full items-center gap-3 p-3 text-left hover:bg-canvas"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"><Palette className="size-5" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold text-navy">Text &amp; theme</span>
                <span className="block text-xs text-navy-500">Text size, font, spacing, light or dark mode</span>
              </span>
              <ChevronDown className={`size-5 shrink-0 text-navy-300 transition ${displayOpen ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            {displayOpen && (
              <div className="border-t border-navy-100 p-4">
                <ReadingSettingsPanel />
              </div>
            )}
            <div className="border-t border-navy-100 p-3">
              <NameField />
            </div>
            <button type="button" onClick={showGettingStarted} className="flex w-full items-center gap-3 border-t border-navy-100 p-3 text-left hover:bg-canvas">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"><PlayCircle className="size-5" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold text-navy">Welcome tour</span>
                <span className="block text-xs text-navy-500">See the quick introduction again</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-navy-300" aria-hidden />
            </button>
            <Link to="/about" className="flex items-center gap-3 border-t border-navy-100 p-3 hover:bg-canvas">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"><CircleHelp className="size-5" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold text-navy">Help &amp; About</span>
                <span className="block text-xs text-navy-500">How to use the app, FAQ, disclaimer</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-navy-300" aria-hidden />
            </Link>
          </div>
          <AppUpdateCard />
          </div>
          )}
        </section>

        <h2 className="px-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-navy-400">My reading</h2>

        <ProgressCard />

        {/* Three equal segments: always fit the screen width, nothing cut off at the edge. */}
        <div role="tablist" aria-label="My reading" className="grid grid-cols-3 gap-1 rounded-2xl bg-surface p-1 shadow-card ring-1 ring-navy-100/60">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-xl py-2.5 text-[14px] font-bold transition ${tab === t.key ? 'bg-teal-solid text-white shadow-sm' : 'text-navy-600 hover:bg-canvas'}`}
            >
              {t.label}
              {t.count !== undefined && <span className={`ml-1 text-xs font-semibold ${tab === t.key ? 'text-white' : 'text-navy-400'}`}>({t.count})</span>}
            </button>
          ))}
        </div>

        {tab === 'saved' &&
          (bookmarks.length === 0 ? (
            <EmptyState compact icon={Bookmark} title="Nothing saved yet">
              Tap the bookmark icon on any topic or guideline to keep it here. <Link to="/library" className="font-semibold text-teal-700">Open Contents</Link>
            </EmptyState>
          ) : (
            <div className="space-y-2.5">
              {bookmarks.map((b) => (
                <ItemCard key={`${b.kind}-${b.id}`} kind={b.kind} id={b.id} />
              ))}
            </div>
          ))}

        {tab === 'notes' &&
          (notes.length === 0 ? (
            <EmptyState compact icon={NotebookPen} title="No notes yet">
              Open a topic or guideline and use “My notes” to add teaching points or local protocol reminders.
            </EmptyState>
          ) : (
            <div className="space-y-2.5">
              {notes.map((n) => {
                const info = targetInfo(n.kind, n.targetId);
                return (
                  <Card key={n.id} className="p-4">
                    <div className="mb-1.5 flex items-start justify-between gap-2">
                      {info ? (
                        <Link to={info.to} className="text-sm font-bold text-navy hover:text-teal-700">
                          {info.title}
                          <span className="block text-xs font-medium text-navy-400">{info.meta} · {relativeTime(n.updatedAt)}</span>
                        </Link>
                      ) : (
                        <span className="text-sm text-navy-400">Item no longer available</span>
                      )}
                      <button type="button" onClick={() => {
                          const before = notes;
                          deleteNote(n.id);
                          toast('Note deleted', { undo: () => restore({ notes: before }) });
                        }} aria-label="Delete note" className="rounded-full p-1.5 text-navy-400 hover:bg-alert-50 hover:text-alert">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-navy-600">{n.text}</p>
                  </Card>
                );
              })}
            </div>
          ))}

        {tab === 'history' &&
          (history.length === 0 ? (
            <EmptyState compact icon={History} title="No history yet">Topics and guidelines you open will appear here.</EmptyState>
          ) : (
            <>
              <div className="flex justify-end">
                <button type="button" onClick={() => {
                  const before = history;
                  clearHistory();
                  toast('History cleared', { undo: () => restore({ history: before }) });
                }} className="text-xs font-semibold text-navy-400 hover:text-navy">Clear history</button>
              </div>
              <Card className="divide-y divide-navy-100">
                {history.map((h) => {
                  const info = targetInfo(h.kind, h.id);
                  return info ? (
                    <Link key={`${h.kind}-${h.id}`} to={info.to} className="flex items-center gap-3 px-4 py-3 hover:bg-canvas">
                      <History className="size-4 shrink-0 text-navy-400" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block line-clamp-2 text-sm font-semibold text-navy">{info.title}</span>
                        <span className="text-xs text-navy-400">{info.meta}</span>
                      </span>
                      <span className="shrink-0 text-xs text-navy-400">{relativeTime(h.viewedAt)}</span>
                    </Link>
                  ) : null;
                })}
              </Card>
            </>
          ))}
        <p className="text-center text-[11px] text-navy-400">Saved on this device. Sign in to keep it on all your devices.</p>

      </div>
    </div>
  );
}

function NameField() {
  const name = useName();
  const toast = useToast();
  return (
    <label className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"><UserRound className="size-5" aria-hidden /></span>
      <span className="min-w-0 flex-1">
        <span className="mb-1 block text-[15px] font-bold text-navy">Your name</span>
        <input
          defaultValue={name}
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v === name) return;
            saveName(v);
            toast(v ? 'Name saved' : 'Name removed', { undo: () => { saveName(name); e.target.value = name; } });
          }}
          placeholder="Used for your greeting on Home"
          autoComplete="name"
          className="w-full rounded-xl bg-canvas px-3 py-2 text-[15px] font-medium text-navy ring-1 ring-navy-100 outline-none placeholder:text-navy-300 focus:ring-2 focus:ring-teal"
        />
      </span>
    </label>
  );
}
