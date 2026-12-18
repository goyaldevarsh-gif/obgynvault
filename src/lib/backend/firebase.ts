import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import {
  GoogleAuthProvider,
  getAuth,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, getFirestore, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import { isReportEvent, reportEventSlug, reportStatusFromEvents } from '@/lib/reportEvents';
import type { Backend, ReaderCheck, Role, ReviewRecord } from './types';

const EMAIL_KEY = 'obgynvault.signin-email';

/**
 * Firestore layout (rules in firestore.rules):
 *   users/{uid}         { email, name, role }   role is reader on creation; an admin changes it in the console
 *   vaults/{uid}        { data, updatedAt }     owner only
 *   topicReviews/{id}   { topicSlug, status, comment, reviewerId, reviewerName, createdAt }   public read, editors write
 *   readerChecks/{slug}__{uid}  { topicSlug, uid, verdict, note, readerName, createdAt }   public read, each reader writes own
 *   Report close/reopen events live in topicReviews too (topicSlug `report:<slug>__<uid>`), so they work with the
 *   rules already published: no Firebase console step. See lib/reportEvents.ts.
 */
/** Gemini model for the AI Assistant (Gemini Developer API via Firebase AI Logic; Flash-Lite needs no billing). */
export const AI_MODEL = 'gemini-3.5-flash-lite';
/** When set (deploy.yml), Ask AI goes to the free Cloudflare Worker instead of Gemini. */
const AI_URL: string = import.meta.env.VITE_AI_URL ?? '';

export function createFirebaseBackend(config: { apiKey: string; authDomain: string; projectId: string; appId: string; recaptchaKey?: string }): Backend {
  const app = initializeApp(config);
  // App Check is required by Firebase AI Logic (enforced since Nov 2026). Local dev uses a debug token.
  if (config.recaptchaKey) {
    if (import.meta.env.DEV) (self as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
    initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(config.recaptchaKey), isTokenAutoRefreshEnabled: true });
  }
  const auth = getAuth(app);
  const db = getFirestore(app);
  const permissionHint = (m: string) => (/permission/i.test(m) ? 'Could not save: only an editor or admin can close reports.' : m);
  /** The whole review log, newest first (topic reviews and report close/reopen events). */
  const readReviewLog = async (): Promise<ReviewRecord[]> => {
    const snap = await getDocs(collection(db, 'topicReviews'));
    return snap.docs
      .map((d): ReviewRecord => {
        const x = d.data();
        const at = x.createdAt instanceof Timestamp ? x.createdAt.toDate().toISOString() : new Date().toISOString();
        return { topic_slug: x.topicSlug, status: x.status, comment: x.comment ?? null, reviewer_name: x.reviewerName ?? null, created_at: at };
      })
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  };
  /** Close ('verified', comment = the report's time) or reopen ('in_review') a reader report: append-only, like reviews. */
  const addEvent = async (id: string, status: 'verified' | 'in_review', reportAt: string | null, uid: string) => {
    try {
      await addDoc(collection(db, 'topicReviews'), {
        topicSlug: reportEventSlug(id),
        status,
        comment: reportAt,
        reviewerId: uid,
        reviewerName: auth.currentUser?.displayName ?? auth.currentUser?.email ?? null,
        createdAt: serverTimestamp(),
      });
      return null;
    } catch (e) {
      return permissionHint(msg(e));
    }
  };
  const msg = (e: unknown) => (e instanceof Error ? e.message.replace(/^Firebase: /, '') : 'Something went wrong.');

  // Complete an email-link sign-in when the user opens the link.
  if (isSignInWithEmailLink(auth, window.location.href)) {
    const email = localStorage.getItem(EMAIL_KEY) ?? window.prompt('Confirm your email to finish signing in');
    if (email) {
      signInWithEmailLink(auth, email, window.location.href)
        .then(() => {
          localStorage.removeItem(EMAIL_KEY);
          window.history.replaceState(null, '', window.location.pathname + window.location.hash);
        })
        .catch(() => undefined);
    }
  }

  return {
    onUser(cb) {
      return onAuthStateChanged(auth, (u) => cb(u ? { id: u.uid, email: u.email, name: u.displayName } : null));
    },
    async sendEmailLink(email) {
      try {
        await sendSignInLinkToEmail(auth, email, { url: window.location.origin + window.location.pathname, handleCodeInApp: true });
        localStorage.setItem(EMAIL_KEY, email);
        return null;
      } catch (e) {
        return msg(e);
      }
    },
    async signInWithGoogle() {
      try {
        await signInWithPopup(auth, new GoogleAuthProvider());
        return null;
      } catch (e) {
        return msg(e);
      }
    },
    async signOut() {
      await signOut(auth);
    },
    async getRole(u) {
      const ref = doc(db, 'users', u.id);
      const snap = await getDoc(ref);
      if (snap.exists()) return (snap.data().role as Role) ?? 'reader';
      await setDoc(ref, { email: u.email, name: u.name, role: 'reader' }).catch(() => undefined);
      return 'reader';
    },
    async loadVault(uid) {
      const snap = await getDoc(doc(db, 'vaults', uid));
      return snap.exists() ? (snap.data().data ?? null) : null;
    },
    async saveVault(uid, data) {
      try {
        // JSON round-trip drops undefined fields, which Firestore rejects.
        await setDoc(doc(db, 'vaults', uid), { data: JSON.parse(JSON.stringify(data)), updatedAt: serverTimestamp() });
        return null;
      } catch (e) {
        return msg(e);
      }
    },
    aiReady: !!AI_URL || !!config.recaptchaKey,
    async askAI(question, system) {
      if (AI_URL) {
        // Free Cloudflare Worker (cloudflare/ai-worker.js): signed-in users only, Gemma on Workers AI.
        try {
          const token = await auth.currentUser?.getIdToken();
          if (!token) return { error: 'Please sign in first.' };
          const r = await fetch(AI_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ question, system }),
          });
          const data = (await r.json().catch(() => ({}))) as { text?: string; error?: string };
          if (r.ok && data.text) return { text: data.text };
          // Keep the Worker's reason (e.g. the daily free limit) so the page can say exactly what happened.
          return { error: r.status === 503 ? data.error || 'unavailable' : data.error || `error ${r.status}` };
        } catch (e) {
          return { error: navigator.onLine ? `unavailable: ${msg(e)}` : 'offline' };
        }
      }
      try {
        const { getAI, getGenerativeModel, GoogleAIBackend } = await import('firebase/ai');
        const ai = getAI(app, { backend: new GoogleAIBackend() });
        const model = getGenerativeModel(ai, { model: AI_MODEL, systemInstruction: system, generationConfig: { temperature: 0.2, maxOutputTokens: 1200 } });
        const res = await model.generateContent(question);
        const text = res.response.text().trim();
        return text ? { text } : { error: 'No answer came back. Please try again.' };
      } catch (e) {
        return { error: msg(e) };
      }
    },
    async listReviews() {
      return (await readReviewLog()).filter((r) => !isReportEvent(r));
    },
    async listReaderChecks() {
      const snap = await getDocs(collection(db, 'readerChecks'));
      return snap.docs.map((d): ReaderCheck => {
        const x = d.data();
        const at = x.createdAt instanceof Timestamp ? x.createdAt.toDate().toISOString() : new Date().toISOString();
        return { topic_slug: x.topicSlug, user_id: x.uid, verdict: x.verdict, note: x.note ?? null, reader_name: x.readerName ?? null, created_at: at };
      });
    },
    async setReaderCheck(c) {
      try {
        await setDoc(doc(db, 'readerChecks', `${c.slug}__${c.uid}`), {
          topicSlug: c.slug,
          uid: c.uid,
          verdict: c.verdict,
          note: c.note,
          readerName: c.name,
          createdAt: c.createdAt ? Timestamp.fromDate(new Date(c.createdAt)) : serverTimestamp(),
        });
        return null;
      } catch (e) {
        return msg(e);
      }
    },
    async deleteReaderCheck(slug, uid) {
      try {
        await deleteDoc(doc(db, 'readerChecks', `${slug}__${uid}`));
        return null;
      } catch (e) {
        return msg(e);
      }
    },
    async listReportStatus() {
      return reportStatusFromEvents((await readReviewLog()).filter(isReportEvent));
    },
    async closeReport(r) {
      return addEvent(r.id, 'verified', r.reportAt, r.uid);
    },
    async reopenReport(id) {
      const uid = auth.currentUser?.uid;
      return uid ? addEvent(id, 'in_review', null, uid) : 'Please sign in first.';
    },
    async addReview(r) {
      try {
        await addDoc(collection(db, 'topicReviews'), {
          topicSlug: r.slug,
          status: r.status,
          comment: r.comment,
          reviewerId: r.reviewerId,
          reviewerName: r.reviewerName,
          createdAt: serverTimestamp(),
        });
        return null;
      } catch (e) {
        return msg(e);
      }
    },
  };
}
