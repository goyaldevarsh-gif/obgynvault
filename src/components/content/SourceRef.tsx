import { ExternalLink } from 'lucide-react';
import { sourceHref, strengthOf, isStrengthOnly } from '@/lib/sourceLink';
import { cx } from '@/lib/format';

/** Recommendation strength, shown only where the source locator states it. */
export function StrengthBadge({ locator, className }: { locator?: string; className?: string }) {
  const s = strengthOf(locator);
  if (!s) return null;
  return (
    <span className={cx('inline-flex items-center rounded-md bg-navy-100/60 px-1.5 py-px text-[10.5px] font-bold leading-4 text-navy-600', className)} title="Strength of recommendation as stated in the source">
      {s}
    </span>
  );
}

/**
 * "p.14 ↗": the locator in plain words plus a link to the source document. The link opens the
 * document's main page unless the exact page is known (see lib/sourceLink.ts), and says so on tap-and-hold.
 */
export function SourceRef({ guidelineId, locators, className }: { guidelineId: string; locators: string[]; className?: string }) {
  const shown = locators.filter((l) => !isStrengthOnly(l));
  const strength = locators.map(strengthOf).find(Boolean) ? locators.find((l) => strengthOf(l)) : undefined;
  const first = locators[0];
  const link = sourceHref(guidelineId, first);
  if (!shown.length && !strength) {
    return link ? (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={cx('inline-flex items-center gap-1 text-[12px] font-semibold text-navy-400 hover:text-teal-700', className)} title="Open the guideline">
        Source <ExternalLink className="size-3" aria-hidden />
      </a>
    ) : null;
  }
  const text = shown.join('; ');
  const body = (
    <>
      {text}
      {link && <ExternalLink className="ml-1 inline size-3 align-[-1px]" aria-hidden />}
    </>
  );
  return (
    <span className={cx('inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px] font-semibold text-navy-400', className)}>
      {text &&
        (link ? (
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-teal-700 hover:underline dark:hover:text-teal-200"
            title={link.exactPage ? 'Opens the cited page' : `Opens the guideline's main page. Look for ${text} there.`}
          >
            {body}
          </a>
        ) : (
          <span>{text}</span>
        ))}
      <StrengthBadge locator={strength} />
    </span>
  );
}
