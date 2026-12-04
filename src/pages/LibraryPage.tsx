import { PageHeader } from '@/components/layout/PageHeader';
import { ListPanel, NavRow } from '@/components/content';
import { CONTENTS, specialtySlugs } from '@/config/contents';
import { GUIDELINES, SOURCES } from '@/data';

/** Contents: the clinical library, one specialty per row (UpToDate-style). Guidelines sit apart, below. */
export default function LibraryPage() {
  return (
    <div>
      <PageHeader title="Contents" />
      <div className="space-y-5 px-4 md:px-6">
        <ListPanel>
          {CONTENTS.map((s) => (
            <NavRow key={s.id} to={`/library/${s.id}`} label={s.label} hint={s.hint} count={specialtySlugs(s).length} />
          ))}
        </ListPanel>
        <section>
          <h2 className="mb-2 px-1 text-[11.5px] font-bold uppercase tracking-wider text-navy-400">Source documents</h2>
          <ListPanel>
            <NavRow to="/guidelines" label="Guidelines library" hint={`${GUIDELINES.length} documents from ${SOURCES.length} organisations`} />
          </ListPanel>
        </section>
      </div>
    </div>
  );
}
