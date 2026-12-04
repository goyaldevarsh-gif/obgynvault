import { Mic } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cx } from '@/lib/format';
import { useToast } from '@/store/ToastContext';

type Rec = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start(): void;
  abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function recogniser(): (new () => Rec) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** True when this browser can turn speech into text (Chrome, Edge, Safari 14.5+). Free, on the device's own speech service. */
export const voiceSupported = () => !!recogniser();

/**
 * Mic button: speak a question, get text. Indian English, so Hinglish-style clinical words ("PPH", "MgSO4 dose") come through.
 * Hidden where the browser has no speech recognition; a refused microphone permission explains how to allow it.
 */
export function VoiceButton({ onText, onInterim, className, size = 'md' }: { onText: (t: string) => void; onInterim?: (t: string) => void; className?: string; size?: 'md' | 'lg' }) {
  const toast = useToast();
  const [on, setOn] = useState(false);
  const rec = useRef<Rec | null>(null);
  useEffect(() => () => rec.current?.abort(), []);
  const Ctor = recogniser();
  if (!Ctor) return null;

  const start = () => {
    if (on) {
      rec.current?.abort();
      setOn(false);
      return;
    }
    const r = new Ctor();
    r.lang = 'en-IN';
    r.interimResults = true;
    r.continuous = false;
    r.maxAlternatives = 1;
    let finalText = '';
    r.onresult = (e) => {
      let interim = '';
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) finalText += res[0].transcript;
        else interim += res[0].transcript;
      }
      onInterim?.((finalText + interim).trim());
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed')
        toast('Microphone is off for this app. Allow it in your phone Settings (Safari → Microphone), then try again.');
      else if (e.error === 'no-speech') toast('Didn’t catch that. Tap the mic and speak again.');
      else if (e.error !== 'aborted') toast('Voice search is not available right now. Please type instead.');
    };
    r.onend = () => {
      setOn(false);
      const t = finalText.trim();
      if (t) onText(t);
    };
    rec.current = r;
    try {
      r.start();
      setOn(true);
    } catch {
      toast('Voice search is not available right now. Please type instead.');
    }
  };

  return (
    <button
      type="button"
      onClick={start}
      aria-label={on ? 'Stop listening' : 'Search by voice'}
      aria-pressed={on}
      className={cx(
        'relative grid shrink-0 place-items-center rounded-full transition',
        size === 'lg' ? 'size-11' : 'size-9',
        on ? 'bg-alert-solid text-white' : 'text-teal-700 hover:bg-teal-50 dark:text-teal-200',
        className,
      )}
    >
      {on && <span className="absolute inset-0 animate-ping rounded-full bg-alert/40 motion-reduce:hidden" aria-hidden />}
      <Mic className={size === 'lg' ? 'size-[22px]' : 'size-5'} aria-hidden />
    </button>
  );
}
