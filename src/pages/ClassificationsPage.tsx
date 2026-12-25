import { Fragment, useMemo, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ListHeading, ListPanel, NavRow } from '@/components/content';
import { SampleNotice, SearchField } from '@/components/ui';
import { CLASS_GROUPS, CLASSIFICATIONS, classificationAnchor, searchClassifications } from '@/config/classifications';
import { getTopic } from '@/data';

/** Every classification and grading system in the app, one tap from its table. */
export default function ClassificationsPage() {
  const [q, setQ] = useState('');
  const list = useMemo(() => searchClassifications(q), [q]);
  return (
    <div>
      <PageHeader title="Classifications" />
      <div className="space-y-4 px-4 md:px-6">
        <p className="text-sm text-navy-500">{CLASSIFICATIONS.length} staging, grading and scoring systems. Tap one to open its table in the topic, with the source.</p>
        <SampleNotice compact status="draft" />
        <SearchField value={q} onChange={setQ} placeholder="Find a classification" aria-label="Find a classification" />
        {list.length > 0 && (
          <ListPanel>
            {CLASS_GROUPS.map((g) => {
              const items = list.filter((c) => c.group === g);
              if (!items.length) return null;
              return (
                <Fragment key={g}>
                  <ListHeading>{g}</ListHeading>
                  {items.map((c) => (
                    <NavRow key={c.name} to={`/topics/${c.topic}#${classificationAnchor(c)}`} label={c.name} hint={`${c.hint} · ${getTopic(c.topic)?.title}`} />
                  ))}
                </Fragment>
              );
            })}
          </ListPanel>
        )}
        {!list.length && <p className="py-8 text-center text-sm text-navy-400">No classification matches “{q}”.</p>}
      </div>
    </div>
  );
}
