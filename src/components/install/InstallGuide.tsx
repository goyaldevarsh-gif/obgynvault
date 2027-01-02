import { Camera, Check, CheckCircle2, Copy, Download, Ellipsis, EllipsisVertical, ExternalLink, Menu, Phone as PhoneIcon, Share, SquarePlus, type LucideIcon } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Sheet } from '@/components/ui';
import { appUrl, chromeIntent, device, onOpenInstallGuide, promptInstall, useCanPrompt, useInstalled, type Browser } from '@/lib/install';
import { cx } from '@/lib/format';

interface Step {
  icon: LucideIcon;
  text: ReactNode;
  hint?: string;
}
type Phone = 'android' | 'ios';

const B = ({ children }: { children: ReactNode }) => <strong className="font-bold text-navy">{children}</strong>;

function stepsFor(phone: Phone, browser: Browser): Step[] {
  if (phone === 'ios') {
    return [
      browser === 'chrome'
        ? { icon: Share, text: <>Tap <B>Share</B> in the address bar</> }
        : { icon: Share, text: <>Tap <B>Share</B> in Safari</>, hint: 'Cannot see it? Tap the three dots ••• first.' },
      { icon: SquarePlus, text: <>Scroll down, tap <B>Add to Home Screen</B></> },
      { icon: Check, text: <>Tap <B>Add</B></>, hint: 'If you see “Open as Web App”, keep it on.' },
    ];
  }
  if (browser === 'samsung') {
    return [
      { icon: Menu, text: <>Tap the <B>menu</B> at the bottom right</> },
      { icon: SquarePlus, text: <>Tap <B>Add page to</B>, then <B>Home screen</B></> },
      { icon: Check, text: <>Tap <B>Add</B></> },
    ];
  }
  return [
    { icon: EllipsisVertical, text: <>Tap the <B>three dots</B> at the top right of Chrome</> },
    { icon: SquarePlus, text: <>Tap <B>Add to Home screen</B></>, hint: 'Some phones say “Install app”. Neither there? Tap “Open in Chrome” first.' },
    { icon: Check, text: <>Tap <B>Install</B></> },
  ];
}

const PRIMARY = 'flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-teal-solid px-4 text-[15px] font-bold text-white shadow-card';

function CopyLink() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(appUrl());
      setState('copied');
    } catch {
      setState('failed');
    }
  };
  return (
    <>
      <button type="button" onClick={copy} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-surface px-4 text-[15px] font-bold text-teal-700 ring-1 ring-teal/40 dark:text-teal-200">
        {state === 'copied' ? <Check className="size-5" aria-hidden /> : <Copy className="size-5" aria-hidden />}
        <span aria-live="polite">{state === 'copied' ? 'Link copied' : 'Copy link'}</span>
      </button>
      {/* Some in-app browsers block copying: show the address to select by hand. */}
      {state === 'failed' && <p className="select-all break-all text-center text-[13px] font-semibold text-navy">{appUrl()}</p>}
    </>
  );
}

function StepList({ steps }: { steps: Step[] }) {
  return (
    <ol className="divide-y divide-navy-100/70 rounded-2xl bg-surface px-4 shadow-card ring-1 ring-navy-100/60">
      {steps.map(({ icon: Icon, text, hint }, k) => (
        <li key={k} className="flex items-center gap-3 py-3">
          <span aria-hidden className="w-3 shrink-0 text-[15px] font-extrabold text-teal-700 dark:text-teal-200">{k + 1}</span>
          <span className="min-w-0 flex-1 text-left">
            <span className="block text-[15px] leading-snug text-navy-600">{text}</span>
            {hint && <span className="mt-0.5 block text-[12.5px] leading-snug text-navy-500">{hint}</span>}
          </span>
          <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:text-teal-200">
            <Icon className="size-5" />
          </span>
        </li>
      ))}
    </ol>
  );
}

/** How to put the app on the home screen: this phone's steps first, the other phone one tap away. */
export function InstallGuide() {
  const [me] = useState(device);
  const [phone, setPhone] = useState<Phone>(me.platform === 'ios' ? 'ios' : 'android');
  const canPrompt = useCanPrompt();
  const installed = useInstalled();

  if (installed) {
    return (
      <p role="status" className="flex items-center gap-3 rounded-2xl bg-teal-50 p-4 text-left text-[15px] font-semibold text-navy ring-1 ring-teal/30">
        <CheckCircle2 className="size-6 shrink-0 text-teal" aria-hidden />
        Installed. Next time, open ObGynVault from your home screen.
      </p>
    );
  }

  const mine = me.platform === phone;
  const inApp = mine && me.browser === 'in-app';
  const iosOther = mine && phone === 'ios' && me.browser === 'other';
  // Desktop Chrome and Edge can install too; the phone steps stay below for the reader's phone.
  const oneTap = canPrompt && (mine || me.platform === 'desktop');

  return (
    <div className="space-y-3">
      <div role="group" aria-label="Your phone" className="grid grid-cols-2 gap-1 rounded-2xl bg-surface p-1 shadow-card ring-1 ring-navy-100/60">
        {(['android', 'ios'] as const).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={phone === p}
            onClick={() => setPhone(p)}
            className={cx('min-h-10 rounded-xl text-[14px] font-bold transition', phone === p ? 'bg-teal-solid text-white shadow-sm' : 'text-navy-600 hover:bg-canvas')}
          >
            {p === 'android' ? 'Android' : 'iPhone'}
          </button>
        ))}
      </div>

      {oneTap && (
        <button type="button" onClick={() => void promptInstall()} className={PRIMARY}>
          <Download className="size-5" aria-hidden /> {me.platform === 'desktop' ? 'Install on this computer' : 'Install app'}
        </button>
      )}

      {inApp || iosOther ? (
        <>
          <p className="text-center text-[14px] leading-snug text-navy-600">
            {inApp ? 'This link is open inside another app, so it cannot be installed from here. ' : 'This works best from Safari. '}
            <B>Open it in {phone === 'ios' ? 'Safari' : 'Chrome'} first.</B>
          </p>
          {phone === 'android' && (
            <a href={chromeIntent(window.location.href)} className={PRIMARY}>
              <ExternalLink className="size-5" aria-hidden /> Open in Chrome
            </a>
          )}
          {phone === 'ios' && inApp && (
            <StepList
              steps={[
                { icon: Ellipsis, text: <>Tap the <B>three dots</B> or the <B>compass</B> icon</> },
                { icon: ExternalLink, text: <>Tap <B>Open in Safari</B> or <B>Open in browser</B></>, hint: 'Not there? Copy the link and paste it in Safari.' },
              ]}
            />
          )}
          <CopyLink />
        </>
      ) : oneTap && mine ? null : (
        <StepList steps={stepsFor(phone, mine ? me.browser : phone === 'ios' ? 'safari' : 'chrome')} />
      )}
    </div>
  );
}

/** A row of a phone's home screen, our icon between two everyday apps: what the reader gets at the end. */
export function HomeScreenArt() {
  const app = (Icon: LucideIcon, label: string, bg: string) => (
    <span className="flex w-20 flex-col items-center gap-1.5">
      <span className={cx('grid size-13 place-items-center rounded-[14px] text-white', bg)}><Icon className="size-6" /></span>
      <span className="text-[11px] font-medium leading-none text-white/70">{label}</span>
    </span>
  );
  return (
    <div aria-hidden className="mx-auto flex w-full max-w-[280px] items-start justify-between rounded-[1.75rem] bg-gradient-to-br from-[#1b3a57] to-[#102a43] px-3 py-4 shadow-card ring-1 ring-navy-100/40">
      {app(PhoneIcon, 'Phone', 'bg-[#2f9e5b]')}
      <span className="flex w-20 flex-col items-center gap-1.5">
        <img src={`${import.meta.env.BASE_URL}apple-touch-icon.png`} alt="" className="size-13 rounded-[14px] shadow-float ring-2 ring-teal" />
        <span className="text-[11px] font-bold leading-none text-white">ObGynVault</span>
      </span>
      {app(Camera, 'Camera', 'bg-[#627d98]')}
    </div>
  );
}

/** Mounted once; opened with openInstallGuide(). */
export function InstallSheet() {
  const [open, setOpen] = useState(false);
  useEffect(() => onOpenInstallGuide(() => setOpen(true)), []);
  if (!open) return null;
  return (
    <Sheet title="Install on your phone" onClose={() => setOpen(false)}>
      <div className="space-y-4 px-1 pb-2 pt-2">
        <HomeScreenArt />
        <InstallGuide />
      </div>
    </Sheet>
  );
}
