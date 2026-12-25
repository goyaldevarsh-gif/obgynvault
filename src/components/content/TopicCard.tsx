import { ChevronRight, Siren } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Topic } from '@/types/content';
import { SPECIALTY } from './specialtyStyle';
import { BookmarkButton } from './BookmarkButton';
import { TopicRing } from './ProgressRing';
import { cx } from '@/lib/format';
import { TOPIC_ICONS } from './topicIcons';
import { getGuideline, getSource } from '@/data';

export function TopicCard({ topic, showBookmark = true, highlight = false, snippet }: { topic: Topic; showBookmark?: boolean; highlight?: boolean; snippet?: { text: string; where: string; anchor?: string } }) {
  const sp = SPECIALTY[topic.specialty];
  const Icon = TOPIC_ICONS[topic.slug] ?? (topic.emergency ? Siren : sp.icon);
  // Which guideline bodies this topic draws on, as small coloured dots (FOGSI first).
  const sources = Array.from(new Set(topic.guidelineIds.map((id) => getGuideline(id)?.sourceId).filter(Boolean) as string[]))
    .map((id) => getSource(id as never))
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 4);
  return (
    <Link
      to={`/topics/${topic.slug}${snippet?.anchor ? `#${snippet.anchor}` : ''}`}
      className={cx(
        'group flex items-center gap-3 rounded-2xl p-3 shadow-card ring-1 transition hover:ring-teal/50',
        highlight ? 'bg-amber-50 ring-amber/30' : 'bg-surface ring-navy-100/60',
      )}
    >
      <TopicRing slug={topic.slug} />
      <span className={cx('grid size-11 shrink-0 place-items-center rounded-xl', topic.emergency ? 'bg-alert-50 text-alert' : cx(sp.tint, sp.fg))}>
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block line-clamp-2 text-[15px] font-bold leading-snug text-navy">{topic.title}</span>
        <span className="block line-clamp-2 text-xs font-medium text-navy-500">{topic.category}</span>
        {sources.length > 0 && (
          <span className="mt-0.5 flex items-center gap-1.5" aria-label={`Sources: ${sources.map((x) => x.shortName).join(', ')}`}>
            {sources.map((x) => (
              <span key={x.id} className="inline-flex items-center gap-1 text-[10.5px] font-bold tracking-wide text-navy-600">
                <span className="size-1.5 rounded-full" style={{ backgroundColor: x.color }} aria-hidden />
                {x.shortName.split(' ')[0].split('/')[0]}
              </span>
            ))}
          </span>
        )}
        {snippet && (
          <span className="mt-1 block text-[12.5px] leading-snug text-navy-600">
            <span className="font-bold text-teal-700">{snippet.where}: </span>
            <span className="line-clamp-2">{snippet.text}</span>
          </span>
        )}
      </span>
      {showBookmark && <BookmarkButton kind="topic" id={topic.slug} label={topic.title} />}
      <ChevronRight className="size-5 shrink-0 text-navy-300 group-hover:text-teal" aria-hidden />
    </Link>
  );
}
