import type React from 'react';
import { Baby, Ribbon, Sprout } from 'lucide-react';
import { LOGO_PATHS } from '@/components/brand/logoPaths';
import { cx } from '@/lib/format';

/** Uterus line icon (from the ObGynVault mark), sized like a lucide icon. */
function UterusIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="13 22 38 28" className={className} fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={LOGO_PATHS.uterus} />
    </svg>
  );
}

const LOOK: Record<string, { icon: React.ComponentType<{ className?: string }>; tile: string }> = {
  obstetrics: { icon: Baby, tile: 'bg-teal-50 text-teal-700 dark:text-teal' },
  gynaecology: { icon: UterusIcon, tile: 'bg-navy-100/70 text-navy-700' },
  reproductive: { icon: Sprout, tile: 'bg-amber-50 text-amber-700' },
  oncology: { icon: Ribbon, tile: 'bg-teal-100/70 text-teal-700 dark:text-teal' },
};

/** Coloured icon tile for a Contents specialty (Obstetrics, Gynaecology, ...). */
export function SpecialtyIcon({ id, size = 'md' }: { id: string; size?: 'sm' | 'md' }) {
  const look = LOOK[id] ?? LOOK.obstetrics;
  const Icon = look.icon;
  return (
    <span className={cx('grid shrink-0 place-items-center', look.tile, size === 'md' ? 'size-12 rounded-2xl' : 'size-8 rounded-xl')}>
      <Icon className={size === 'md' ? 'size-6' : 'size-[18px]'} />
    </span>
  );
}
