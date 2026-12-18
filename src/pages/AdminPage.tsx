import { Bot, CheckCircle2, ClipboardCheck, Copy, Flag, RefreshCcw, RotateCcw, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AccountCard } from '@/components/account/AccountCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { Chip } from '@/components/ui';
import { TOPICS } from '@/data';
import { useAuth } from '@/store/AuthContext';
import { undoRestoreComment, useReviews } from '@/store/ReviewContext';
import { useReaderChecks, type Report } from '@/store/ReaderChecksContext';
import { EMERGENCIES, emergencyReviewSlug } from '@/data/emergencies';
import { WATCH } from '@/data/watch';

const dayLabel = (iso: string) => (iso ? new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '');

/** Everything an editor can verify: topic reviews plus standalone emergency protocols (review slug em-<id>). */
const VERIFIABLE = [
  ...TOPICS.filter((t) => t.status !== 'sample').map((t) => ({ slug: t.slug, title: t.title, to: `/topics/${t.slug}` })),
  ...EMERGENCIES.filter((e) => e.protocol).map((e) => ({ slug: emergencyReviewSlug(e.id), title: `Emergency protocol: ${e.title}`, to: `/tools/emergency#em-${e.id}` })),
];
const verifiable = (slug: string) => VERIFIABLE.find((v) => v.slug === slug);
import { useToast } from '@/store/ToastContext';

type Filter = 'pending' | 'recheck' | 'verified' | 'all';

/** Phase 2 admin: clinical review queue. Editors record a decision per topic; the latest one sets its status. */
export default function AdminPage() {
  const auth = useAuth();
  const { statusFor, needsRecheck } = useReviews();
  const [filter, setFilter] = useState<Filter>('pending');
  // Three clear groups: never verified, verified but a newer guideline changed some lines, fully verified.
  const groupOf = (slug: string): Exclude<Filter, 'all'> => (statusFor(slug, 'draft') === 'verified' ? 'verified' : needsRecheck(slug) ? 'recheck' : 'pending');
  const counts = { pending: 0, recheck: 0, verified: 0 };
  for (const t of VERIFIABLE) counts[groupOf(t.slug)] += 1;
  const rows = VERIFIABLE.filter((t) => filter === 'all' || groupOf(t.slug) === filter);

  return (
    <div>
      <PageHeader title="Admin · Verify topics" />
      <div className="space-y-4 px-4 md:px-6">
        {!auth.configured ? (
          <SetupCard />
        ) : !auth.userId ? (
          <>
            <p className="text-sm text-navy-600">Sign in to review content.</p>
            <AccountCard />
          </>
        ) : !auth.isEditor ? (
          <>
            <AccountCard />
            <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-700 ring-1 ring-amber/40">
              Your account is a reader account. An admin can make you an editor in the Firebase console (Firestore → users → your id → role = editor).
            </p>
          </>
        ) : (
          <>
            <AccountCard />
            <ReportsInbox />
            <div className="flex flex-wrap gap-2">
              <Chip active={filter === 'pending'} onClick={() => setFilter('pending')}>To verify · {counts.pending}</Chip>
              {counts.recheck > 0 && <Chip active={filter === 'recheck'} onClick={() => setFilter('recheck')}>Re-check · {counts.recheck}</Chip>}
              <Chip active={filter === 'verified'} onClick={() => setFilter('verified')}>Verified · {counts.verified}</Chip>
              <Chip active={filter === 'all'} onClick={() => setFilter('all')}>All · {VERIFIABLE.length}</Chip>
            </div>
            {counts.recheck > 0 && (filter === 'recheck' || filter === 'verified') && (
              <p className="rounded-2xl bg-amber-50 p-3.5 text-[13px] leading-snug text-amber-800 ring-1 ring-amber/40">
                <strong className="font-bold">Why is a topic I verified not under Verified?</strong> A newer guideline changed a few of its lines after you verified it.
                Those lines show “not yet verified” in the topic. Check just those lines, then tap <strong>Verify new lines</strong>. Your earlier verification is kept in the record.
              </p>
            )}
            <div className="space-y-2">
              {rows.map((t) => (
                <ReviewRow key={t.slug} slug={t.slug} title={t.title} to={t.to} />
              ))}
              {!rows.length && <p className="py-6 text-center text-sm text-navy-500">Nothing here.</p>}
            </div>
          </>
        )}
        <p className="text-xs leading-relaxed text-navy-400">
          Marking a topic verified removes the draft warning for every reader. Only do this after checking each statement, dose and threshold against the cited source.
        </p>
      </div>
    </div>
  );
}

function ReviewRow({ slug, title, to }: { slug: string; title: string; to: string }) {
  const { latest, submit, statusFor, needsRecheck } = useReviews();
  const toast = useToast();
  const { summary, reports } = useReaderChecks();
  const checks = summary(slug);
  const openProblems = reports.filter((r) => r.topic_slug === slug && r.state !== 'closed').length;
  const verified = statusFor(slug, 'draft') === 'verified';
  const recheck = needsRecheck(slug);
  const pending = WATCH.pending[slug];
  const lastVerified = latest.get(slug)?.status === 'verified' ? latest.get(slug)!.created_at : null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // One decision per topic: verified or not. The full who/when log stays in Firestore, not on screen.
  // Verifying also clears the topic's "not yet verified" guideline-update tags; Undo brings them back.
  const set = async (to: 'verified' | 'in_review', comment = '') => {
    setBusy(true);
    setError(null);
    const err = await submit(slug, to, comment);
    setBusy(false);
    if (err) setError(err);
    return err;
  };
  const toggle = async () => {
    const to = verified ? 'in_review' : 'verified';
    if (await set(to)) return;
    // Undo puts back exactly what was there: from "new lines to check", that is the earlier verification with its own date.
    const restore = to === 'verified' && recheck && lastVerified;
    const back = to === 'verified' ? (restore ? 'verified' : 'in_review') : 'verified';
    toast(to === 'verified' ? `Verified: ${title}` : `Not verified: ${title}`, {
      undo: () => void set(back, restore ? undoRestoreComment(lastVerified) : 'Undo').then((e) => toast(e ?? 'Undone.')),
    });
  };

  return (
    <article className="flex items-center gap-3 rounded-2xl bg-surface p-3.5 shadow-card ring-1 ring-navy-100/60">
      <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${verified ? 'bg-teal-50 text-teal-700' : recheck ? 'bg-amber-50 text-amber-700' : 'bg-navy-50 text-navy-400'}`}>
        {verified ? <CheckCircle2 className="size-5" aria-hidden /> : recheck ? <RefreshCcw className="size-5" aria-hidden /> : <ClipboardCheck className="size-5" aria-hidden />}
      </span>
      <div className="min-w-0 flex-1">
        <Link to={to} className="block line-clamp-2 text-[15px] font-bold text-navy hover:text-teal-700">{title}</Link>
        <p className={`text-xs ${verified ? 'font-semibold text-teal-700' : recheck ? 'font-semibold text-amber-700' : 'text-navy-500'}`}>
          {verified
            ? `Verified ${dayLabel(lastVerified ?? '')}`
            : recheck && lastVerified && pending
              ? `Verified ${dayLabel(lastVerified)} · lines changed ${dayLabel(pending.detected)}`
              : 'Not verified yet'}
          {checks.matches > 0 && <span className="font-normal text-navy-400"> · {checks.matches} reader check{checks.matches === 1 ? '' : 's'}</span>}
          {openProblems > 0 && <span className="font-semibold text-alert"> · {openProblems} report{openProblems === 1 ? '' : 's'}</span>}
        </p>
        {error && <p className="mt-1 text-xs font-semibold text-alert">{error}</p>}
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={toggle}
        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold disabled:opacity-60 ${verified ? 'text-navy-500 ring-1 ring-navy-100' : 'bg-teal-solid text-white'}`}
      >
        {verified ? 'Undo' : recheck ? 'Verify new lines' : 'Mark verified'}
      </button>
    </article>
  );
}

function SetupCard() {
  return (
    <section className="space-y-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60">
      <h2 className="flex items-center gap-2 text-[15px] font-extrabold text-navy">
        <ShieldCheck className="size-5 text-teal" aria-hidden /> Backend not connected yet
      </h2>
      <p className="text-sm text-navy-600">The review queue, sign-in and sync need a free Firebase project (Spark plan). Setup takes about 10 minutes:</p>
      <ol className="list-decimal space-y-1.5 pl-5 text-sm text-navy-600">
        <li>Create a project at console.firebase.google.com and add a Web app.</li>
        <li>Authentication → Sign-in method: enable Google, and Email/Password with &quot;Email link&quot;. Add your site domain under Authorized domains.</li>
        <li>Firestore Database → Create database, then paste <code className="rounded bg-bg px-1">firestore.rules</code> from the repository into Rules and publish.</li>
        <li>Copy apiKey, authDomain, projectId and appId from the web app config into the <code className="rounded bg-bg px-1">VITE_FIREBASE_*</code> settings.</li>
        <li>Sign in once, then set your own role to <code className="rounded bg-bg px-1">admin</code> in Firestore → users.</li>
      </ol>
    </section>
  );
}

/** Plain text an admin pastes into the Claude chat so Claude can fix the topic. */
function claudeRequest(r: Report): string {
  const v = verifiable(r.topic_slug);
  const link = `${window.location.origin}${import.meta.env.BASE_URL}${(v?.to ?? `/topics/${r.topic_slug}`).replace(/^\//, '')}`;
  return [
    'ObGynVault reader report: please check and fix.',
    `Topic: ${v?.title ?? r.topic_slug} (slug ${r.topic_slug})`,
    `Link: ${link}`,
    `Reported: ${new Date(r.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}`,
    `Report id: ${r.id} (reportAt ${r.created_at})`,
    `What the reader wrote: "${r.note ?? ''}"`,
    '',
    'Check it against the cited guideline, fix the topic text if the report is right, flag changed lines as not yet verified, record it in src/data/reportFixes.ts, and tell me what changed (or why no change is needed).',
  ].join('\n');
}

const TABS = [
  { key: 'open', label: 'Open' },
  { key: 'fixed', label: 'Done by Claude' },
  { key: 'closed', label: 'Closed' },
] as const;

/**
 * Reader reports inbox. Problems sent from "Verify this topic" land here. Claude reads open reports
 * every day and fixes them in the topic text (they then show as "Fixed by Claude"); an editor checks
 * the change and closes the report. "Copy for Claude" sends one straight away. Close and Reopen both undo.
 */
function ReportsInbox() {
  const { reports, closeReport, reopenReport } = useReaderChecks();
  const toast = useToast();
  const count = (k: Report['state']) => reports.filter((r) => r.state === k).length;
  const [tab, setTab] = useState<Report['state']>(() => (count('open') ? 'open' : count('fixed') ? 'fixed' : 'open'));
  const [busy, setBusy] = useState<string | null>(null);
  const list = reports.filter((r) => r.state === tab);

  const copy = async (r: Report) => {
    try {
      await navigator.clipboard.writeText(claudeRequest(r));
      toast('Copied. Paste it in your Claude chat.');
    } catch {
      toast('Could not copy on this device.');
    }
  };
  const act = async (r: Report, close: boolean) => {
    setBusy(r.id);
    const err = close ? await closeReport(r) : await reopenReport(r);
    setBusy(null);
    if (err) return toast(err);
    const title = verifiable(r.topic_slug)?.title ?? r.topic_slug;
    toast(close ? `Closed: ${title}` : `Reopened: ${title}`, {
      undo: () => void (close ? reopenReport(r) : closeReport(r)).then((e) => toast(e ?? 'Undone.')),
    });
  };

  return (
    <section className="space-y-3 rounded-2xl bg-surface p-4 shadow-card ring-1 ring-navy-100/60">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-alert-50 text-alert">
          <Flag className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="text-[15px] font-extrabold text-navy">Reader reports</h2>
          <p className="text-[13px] leading-snug text-navy-500">Claude checks new reports every evening and fixes the topic. You only check the fix and close it.</p>
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <Chip key={t.key} active={tab === t.key} onClick={() => setTab(t.key)}>
            {t.label}
            <span className={tab === t.key ? 'opacity-80' : t.key === 'open' && count('open') ? 'font-bold text-alert' : 'text-navy-400'}>{count(t.key)}</span>
          </Chip>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="rounded-xl bg-canvas px-3 py-4 text-center text-sm text-navy-500">
          {tab === 'open' ? 'No open reports. All clear.' : tab === 'fixed' ? 'Nothing waiting for your check.' : 'No closed reports yet.'}
        </p>
      ) : (
        <div className="space-y-2.5">
          {list.map((r) => {
            const v = verifiable(r.topic_slug);
            return (
              <article key={r.id} className="space-y-2.5 rounded-xl bg-canvas p-3.5 ring-1 ring-navy-100">
                <div>
                  <Link to={v?.to ?? `/topics/${r.topic_slug}`} className="line-clamp-2 text-[15px] font-bold text-navy hover:text-teal-700">
                    {v?.title ?? r.topic_slug}
                  </Link>
                  <p className="text-xs text-navy-400">
                    {r.reader_name ?? 'Reader'} · {new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <p className="whitespace-pre-line border-l-2 border-alert/40 pl-3 text-[15px] leading-relaxed text-navy-700">{r.note}</p>
                {r.fix && (
                  <div className="flex gap-2 rounded-lg bg-teal-50 p-2.5 text-[13px] leading-snug text-teal-800 ring-1 ring-teal-100">
                    <Bot className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <span>
                      <span className="font-bold">Claude, {new Date(r.fix.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}:</span> {r.fix.summary}
                    </span>
                  </div>
                )}
                <div className="flex gap-2">
                  {r.state === 'closed' ? (
                    <button type="button" disabled={busy === r.id} onClick={() => act(r, false)} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-navy-600 ring-1 ring-navy-100 disabled:opacity-60">
                      <RotateCcw className="size-4" aria-hidden /> Reopen
                    </button>
                  ) : (
                    <>
                      {r.state === 'open' && (
                        <button type="button" onClick={() => copy(r)} className="flex flex-[1.4] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-surface px-3 py-2.5 text-sm font-bold text-teal-700 ring-1 ring-teal/30">
                          <Copy className="size-4" aria-hidden /> Copy for Claude
                        </button>
                      )}
                      <button type="button" disabled={busy === r.id} onClick={() => act(r, true)} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-solid px-3 py-2.5 text-sm font-bold text-white disabled:opacity-60">
                        <CheckCircle2 className="size-4" aria-hidden /> {r.state === 'fixed' ? 'Fix is right, close' : 'Close'}
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
