import { ArrowLeft } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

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
export function PageHeader({ title, back = true, actions, subtitle }: { title: string; back?: boolean; actions?: ReactNode; subtitle?: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const scrolled = useScrolled();
  // Opened straight on this screen (shared link, fresh PWA launch): Back goes Home instead of leaving the app.
  const goBack = () => (location.key === 'default' ? navigate('/') : navigate(-1));
  return (
    <>
    <header
      className={`sticky top-[env(safe-area-inset-top)] z-30 flex items-center gap-2 bg-canvas px-3 pb-3 pt-4 transition-shadow duration-200 md:px-6 md:py-3 ${
        scrolled ? 'shadow-[0_1px_0_var(--color-navy-100),0_6px_12px_-8px_rgb(16_42_67/0.18)]' : ''
      }`}
    >
      {back && (
        <button type="button" onClick={goBack} aria-label="Go back" className="grid size-9 shrink-0 place-items-center rounded-full text-navy hover:bg-surface">
          <ArrowLeft className="size-5" />
        </button>
      )}
      <h1 className={`min-w-0 flex-1 line-clamp-2 font-bold leading-tight text-navy ${title.length > 26 ? 'text-base' : 'text-lg'}`}>{title}</h1>
      {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </header>
    {subtitle && <p className={`mb-3 pr-4 text-sm leading-snug text-navy-500 md:pr-6 ${back ? 'pl-[56px] md:pl-[68px]' : 'pl-3 md:pl-6'}`}>{subtitle}</p>}
    </>
  );
}
