import { CheckCircle2, ClipboardCheck, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AccountCard } from '@/components/account/AccountCard';
import { PageHeader } from '@/components/layout/PageHeader';
import { Chip } from '@/components/ui';
import { TOPICS } from '@/data';
import { useAuth } from '@/store/AuthContext';
import { useReviews } from '@/store/ReviewContext';
import { useReaderChecks } from '@/store/ReaderChecksContext';
import { EMERGENCIES, emergencyReviewSlug } from '@/data/emergencies';

/** Everything an editor can verify: topic reviews plus standalone emergency protocols (review slug em-<id>). */
const VERIFIABLE = [
  ...TOPICS.filter((t) => t.status !== 'sample').map((t) => ({ slug: t.slug, title: t.title, to: `/topics/${t.slug}` })),
  ...EMERGENCIES.filter((e) => e.protocol).map((e) => ({ slug: emergencyReviewSlug(e.id), title: `Emergency protocol: ${e.title}`, to: `/tools/emergency#em-${e.id}` })),
];
const verifiable = (slug: string) => VERIFIABLE.find((v) => v.slug === slug);
import { useToast } from '@/store/ToastContext';

/** Phase 2 admin: clinical review queue. Editors record a decision per topic; the latest one sets its status. */
export default function AdminPage() {
  const auth = useAuth();
  const { statusFor } = useReviews();
  const [filter, setFilter] = useState<'all' | 'pending' | 'verified'>('pending');
  const rows = VERIFIABLE.filter((t) => {
    const s = statusFor(t.slug, 'draft');
    if (filter === 'verified') return s === 'verified';
    if (filter === 'pending') return s !== 'verified';
    return true;
  });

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
            <ReaderProblems />
            <div className="flex gap-2">
              <Chip active={filter === 'pending'} onClick={() => setFilter('pending')}>Not verified</Chip>
              <Chip active={filter === 'verified'} onClick={() => setFilter('verified')}>Verified</Chip>
              <Chip active={filter === 'all'} onClick={() => setFilter('all')}>All</Chip>
            </div>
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
  const { latest, submit, statusFor, hasOpenUpdate } = useReviews();
  const toast = useToast();
  const checks = useReaderChecks().summary(slug);
  const verified = statusFor(slug, 'draft') === 'verified';
  const openUpdate = hasOpenUpdate(slug);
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
    const back = to === 'verified' ? 'in_review' : 'verified';
    toast(to === 'verified' ? `Verified: ${title}` : `Not verified: ${title}`, {
      undo: () => void set(back, 'Undo').then((e) => toast(e ?? 'Undone.')),
    });
  };

  return (
    <article className="flex items-center gap-3 rounded-2xl bg-surface p-3.5 shadow-card ring-1 ring-navy-100/60">
      <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${verified ? 'bg-teal-50 text-teal-700' : 'bg-navy-50 text-navy-400'}`}>
        {verified ? <CheckCircle2 className="size-5" aria-hidden /> : <ClipboardCheck className="size-5" aria-hidden />}
      </span>
      <div className="min-w-0 flex-1">
        <Link to={to} className="block line-clamp-2 text-[15px] font-bold text-navy hover:text-teal-700">{title}</Link>
        <p className={`text-xs ${verified ? 'font-semibold text-teal-700' : 'text-navy-500'}`}>{verified ? 'Verified' : openUpdate && latest.get(slug)?.status === 'verified' ? 'New guideline lines to verify' : 'Not verified yet'}
          {checks.matches > 0 && <span className="font-normal text-navy-400"> · {checks.matches} reader check{checks.matches === 1 ? '' : 's'}</span>}
          {checks.problems.length > 0 && <span className="font-semibold text-alert"> · {checks.problems.length} problem{checks.problems.length === 1 ? '' : 's'}</span>}
        </p>
        {error && <p className="mt-1 text-xs font-semibold text-alert">{error}</p>}
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={toggle}
        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold disabled:opacity-60 ${verified ? 'text-navy-500 ring-1 ring-navy-100' : 'bg-teal-solid text-white'}`}
      >
        {verified ? 'Undo' : 'Mark verified'}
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

/** Problems reported by readers through "Help verify", newest first. */
function ReaderProblems() {
  const { allProblems } = useReaderChecks();
  if (!allProblems.length) return null;
  return (
    <section className="space-y-2 rounded-2xl bg-alert-50 p-4 ring-1 ring-alert/20">
      <h2 className="text-sm font-bold uppercase tracking-wide text-alert">Reader-reported problems ({allProblems.length})</h2>
      {allProblems.map((p) => (
        <Link key={`${p.topic_slug}-${p.user_id}`} to={verifiable(p.topic_slug)?.to ?? `/topics/${p.topic_slug}`} className="block rounded-xl bg-surface p-3 text-sm ring-1 ring-navy-100">
          <span className="block font-bold text-navy">{verifiable(p.topic_slug)?.title ?? p.topic_slug}</span>
          <span className="block text-navy-700">{p.note}</span>
          <span className="block text-xs text-navy-400">{p.reader_name ?? 'Reader'} · {new Date(p.created_at).toLocaleDateString('en-IN')}</span>
        </Link>
      ))}
    </section>
  );
}
