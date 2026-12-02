import { useState } from 'react';
import { CheckCircle2, RefreshCw, WifiOff } from 'lucide-react';
import { checkForUpdate, forceReload, type CheckResult } from '@/lib/pwaUpdate';

const built = new Date(typeof __BUILD_TIME__ === 'string' ? __BUILD_TIME__ : Date.now());
const VERSION = built.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

/** Profile card: shows the app version and lets the user pull the latest one on demand. */
export function AppUpdateCard() {
  const [state, setState] = useState<'idle' | 'checking' | CheckResult>('idle');
  const run = async () => {
    setState('checking');
    const r = await checkForUpdate();
    if (r === 'unsupported') window.location.reload();
    setState(r);
  };
  const busy = state === 'checking' || state === 'updating';
  return (
    <section className="flex items-center gap-3 rounded-2xl bg-surface p-3 shadow-card ring-1 ring-navy-100/60">
      <span className="grid size-10 place-items-center rounded-xl bg-teal-50 text-teal-700">
        {state === 'latest' ? <CheckCircle2 className="size-5" aria-hidden /> : state === 'offline' ? <WifiOff className="size-5" aria-hidden /> : <RefreshCw className={`size-5 ${busy ? 'animate-spin' : ''}`} aria-hidden />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-bold text-navy">
          {state === 'checking' ? 'Checking…' : state === 'updating' ? 'Updating…' : state === 'latest' ? 'You have the latest version' : state === 'offline' ? 'You are offline' : 'App update'}
        </span>
        <span className="block text-xs text-navy-500">
          Version of {VERSION}
          {state === 'latest' && (
            <>
              {' · '}
              <button type="button" onClick={() => void forceReload()} className="font-semibold text-teal-700 underline">Still old? Force reload</button>
            </>
          )}
        </span>
      </span>
      <button type="button" onClick={run} disabled={busy} className="shrink-0 rounded-xl bg-ink px-3 py-2 text-sm font-semibold text-white disabled:opacity-60 dark:bg-teal-600 dark:text-ink">
        Check
      </button>
    </section>
  );
}
