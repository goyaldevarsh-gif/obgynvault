import { ArrowLeft, ChevronRight, Search } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MenuButton } from './NavDrawer';

export interface Crumb {
  label: string;
  to?: string;
}

/** "Contents › Obstetrics › Labour & delivery": where this screen sits in the library. The last crumb is the current place. */
export function Breadcrumbs({ items, className = '' }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="You are here" className={className}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[12.5px] font-semibold leading-snug">
        {items.map((c, i) => (
          <li key={`${c.label}-${i}`} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3 shrink-0 text-navy-300" aria-hidden />}
            {c.to ? (
              <Link to={c.to} className="text-teal-700 hover:underline dark:text-teal-200">{c.label}</Link>
            ) : (
              <span aria-current={i === items.length - 1 ? 'page' : undefined} className="text-navy-500">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** True once the page has scrolled, so sticky bars can show an edge instead of cutting content flat. */
export function useScrolled(threshold = 2) {
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > threshold);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [threshold]);
  return scrolled;
}

/**
 * Sticky screen header: back arrow, title and right-aligned actions (share, bookmark); optional subtitle scrolls with the page.
 * When content scrolls under it, a hairline + soft shadow marks the edge, so cards passing beneath never look cut off.
 * Long titles wrap to two lines instead of being clipped (clinical names must stay readable).
 */
export function PageHeader({
  title,
  back = true,
  actions,
  subtitle,
  crumbs,
  below,
}: {
  /** Shown inside the sticky header under the title row (e.g. the Search page's field), so it never scrolls under the header. */
  below?: ReactNode;
  title: string;
  back?: boolean;
  actions?: ReactNode;
  subtitle?: ReactNode;
  crumbs?: Crumb[];
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const scrolled = useScrolled();
  // Opened straight on this screen (shared link, fresh PWA launch): Back goes Home instead of leaving the app.
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1));
  return (
    <>
    <header data-page-header
      className={`sticky top-[env(safe-area-inset-top)] z-30 flex flex-wrap items-center gap-1 bg-canvas px-2 pb-3 pt-4 transition-shadow duration-200 md:px-6 md:py-3 ${
        scrolled ? 'shadow-[0_1px_0_var(--color-navy-100),0_6px_12px_-8px_rgb(16_42_67/0.18)]' : ''
      }`}
    >
      {back && (
        <button type="button" onClick={goBack} aria-label="Go back" className="grid size-9 shrink-0 place-items-center rounded-full text-navy hover:bg-surface">
          <ArrowLeft className="size-5" />
        </button>
      )}
      <h1 className={`min-w-0 flex-1 line-clamp-2 font-bold leading-tight text-navy ${title.length > 26 ? 'text-base' : 'text-lg max-[359px]:text-base'}`}>{title}</h1>
      {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
      {location.pathname !== '/search' && (
        <Link to="/search" state={{ focus: true }} aria-label="Search" className="grid size-10 shrink-0 place-items-center rounded-full text-navy hover:bg-surface">
          <Search className="size-[21px]" strokeWidth={2.2} />
        </Link>
      )}
      <MenuButton label={actions ? 'wide' : 'always'} className="mr-1 md:mr-0" />
      {below && <div className="mt-2 w-full basis-full px-2 md:px-0">{below}</div>}
    </header>
    {crumbs && crumbs.length > 0 && <Breadcrumbs items={crumbs} className={`-mt-1 mb-2 pr-4 md:pr-6 ${back ? 'pl-[56px] md:pl-[68px]' : 'pl-4 md:pl-6'}`} />}
    {subtitle && <p className={`mb-3 pr-4 text-sm leading-snug text-navy-500 md:pr-6 ${back ? 'pl-[56px] md:pl-[68px]' : 'pl-3 md:pl-6'}`}>{subtitle}</p>}
    </>
  );
}
