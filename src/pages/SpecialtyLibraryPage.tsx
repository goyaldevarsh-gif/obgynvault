import { Fragment } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { ListHeading, ListPanel, NavRow, TopicRow } from '@/components/content';
import { categoryHref, categorySlugs, getSpecialty } from '@/config/contents';
import { getTopic } from '@/data';

/**
 * /library/:specialty      -> the specialty's categories
 * /library/:specialty/:cat -> the category's topics, sub-groups shown as grey headings in one list
 * Old links (/library/obstetrics, /library/gynaecology) keep working.
 */
export default function SpecialtyLibraryPage() {
  const { specialty: sid, category: cid } = useParams();
  const specialty = getSpecialty(sid);
  if (!specialty) return <Navigate to="/library" replace />;

  const category = cid ? specialty.categories.find((c) => c.id === cid) : undefined;
  if (cid && !category) return <Navigate to={`/library/${specialty.id}`} replace />;

  if (!category) {
    return (
      <div>
        <PageHeader title={specialty.label} crumbs={[{ label: 'Contents', to: '/library' }, { label: specialty.label }]} />
        <div className="px-4 md:px-6">
          <ListPanel>
            {specialty.categories.map((c) => (
              <NavRow key={c.id} to={categoryHref(specialty, c)} label={c.label} count={categorySlugs(c).length} slugs={categorySlugs(c)} />
            ))}
          </ListPanel>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={category.label}
        crumbs={[{ label: 'Contents', to: '/library' }, { label: specialty.label, to: `/library/${specialty.id}` }, { label: category.label }]}
      />
      <div className="px-4 md:px-6">
        <ListPanel>
          {category.groups.map((g, i) => (
            <Fragment key={g.heading ?? i}>
              {g.heading && <ListHeading>{g.heading}</ListHeading>}
              {g.slugs.map((slug) => {
                const t = getTopic(slug);
                return t ? <TopicRow key={slug} topic={t} /> : null;
              })}
            </Fragment>
          ))}
        </ListPanel>
      </div>
    </div>
  );
}
