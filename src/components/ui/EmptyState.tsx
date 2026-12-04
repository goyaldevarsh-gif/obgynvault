import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({ icon: Icon, title, children, compact }: { icon: LucideIcon; title: string; children?: ReactNode; compact?: boolean }) {
  if (compact)
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-surface p-3.5 shadow-card ring-1 ring-navy-100/60">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal"><Icon className="size-5" aria-hidden /></div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[15px] font-bold text-navy">{title}</h3>
          {children && <div className="mt-0.5 text-[13px] leading-snug text-navy-500">{children}</div>}
        </div>
      </div>
    );
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-teal-50 text-teal">
        <Icon className="size-7" aria-hidden />
      </div>
      <h3 className="text-base font-bold text-navy">{title}</h3>
      {children && <div className="mt-1.5 max-w-xs text-sm text-navy-500">{children}</div>}
    </div>
  );
}
