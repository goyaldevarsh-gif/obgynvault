import { Bookmark } from 'lucide-react';
import type { MouseEvent } from 'react';
import { useVault } from '@/store/VaultContext';
import { useToast } from '@/store/ToastContext';
import type { BookmarkKind } from '@/types/content';
import { cx } from '@/lib/format';

export function BookmarkButton({ kind, id, className, label }: { kind: BookmarkKind; id: string; className?: string; label?: string }) {
  const { isBookmarked, toggleBookmark, bookmarks, restore } = useVault();
  const toast = useToast();
  const saved = isBookmarked(kind, id);

  const onClick = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Undo restores the exact list from before the tap (a re-toggle would read a stale list and do nothing).
    const before = bookmarks;
    const now = toggleBookmark(kind, id);
    toast(now ? 'Saved. Find it in Menu → Saved' : 'Removed from saved', { undo: () => restore({ bookmarks: before }) });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label ?? 'item'} from saved` : `Save ${label ?? 'item'}`}
      className={cx('grid size-9 shrink-0 place-items-center rounded-full transition hover:bg-amber-50', className)}
    >
      <Bookmark className={cx('size-5', saved ? 'fill-amber text-amber' : 'text-navy-400')} />
    </button>
  );
}
