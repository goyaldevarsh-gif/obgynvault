import { CheckCircle2, ChevronDown, ChevronRight, RefreshCcw, Siren, Table2, Users, Workflow } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { CitationChips, CitedParagraph, FlowDiagram, ReaderCheckCard } from '@/components/content';
import { TOPIC_ICONS } from '@/components/content/topicIcons';
import { getTopic } from '@/data';
import type { CitedPoint } from '@/types/content';
import { EMERGENCIES, EMERGENCY_GROUPS, emergencyReviewSlug, type EmergencyDef, type EmergencyLink } from '@/data/emergencies';
import { useReviews } from '@/store/ReviewContext';
import { useAuth } from '@/store/AuthContext';
import { formatDate } from '@/lib/format';

const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export default function EmergencyPage() {
  // /tools/emergency#em-<id> (from search) opens straight at that emergency.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 80);
  }, []);
  return (
    <div>
      <PageHeader title="Emergency protocols" />
      <div className="space-y-3 px-4 md:px-6">
        <nav aria-label="Jump to emergency" className="space-y-2.5 rounded-2xl bg-surface p-3 shadow-card ring-1 ring-navy-100/60">
          {EMERGENCY_GROUPS.map((g) => (
            <div key={g.id}>
              <button type="button" onClick={() => jump(`grp-${g.id}`)} className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wide text-navy-500">
                {g.label}
              </button>
              <div className="flex flex-wrap gap-1.5">
                {EMERGENCIES.filter((e) => e.group === g.id).map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => jump(`em-${e.id}`)}
                    className="rounded-full bg-alert-50 px-3 py-1.5 text-[13px] font-bold text-alert ring-1 ring-alert/20"
                  >
                    {e.chip}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {EMERGENCY_GROUPS.map((g) => {
          const items = EMERGENCIES.filter((e) => e.group === g.id);
          return (
            <section key={g.id} id={`grp-${g.id}`} className="scroll-mt-32 space-y-3 pt-2" aria-labelledby={`grp-${g.id}-h`}>
              <h2 id={`grp-${g.id}-h`} className="flex items-baseline gap-2 px-1 font-display text-[17px] font-extrabold text-navy">
                {g.label} emergencies <span className="text-[13px] font-bold text-navy-400">{items.length}</span>
              </h2>
              {items.map((e) => (e.protocol ? <ProtocolCard key={e.id} e={e} /> : <TopicCard key={e.id} e={e} />))}
            </section>
          );
        })}
        <p className="text-xs leading-relaxed text-navy-400">Draft content pending clinician verification. Follow your unit protocol and the original guideline.</p>
      </div>
    </div>
  );
}

function CardShell({ e, children }: { e: EmergencyDef; children: React.ReactNode }) {
  const Icon = (e.slug && TOPIC_ICONS[e.slug]) || Siren;
  return (
    <article id={`em-${e.id}`} className="scroll-mt-32 overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-alert/20">
      <h3 className="flex items-center gap-2.5 bg-alert-solid px-4 py-3 text-[16px] font-extrabold text-white">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/15"><Icon className="size-5" aria-hidden /></span>
        <span className="min-w-0 flex-1 leading-snug">{e.title}</span>
      </h3>
      {children}
    </article>
  );
}

function Steps({ points }: { points: CitedPoint[] }) {
  return (
    <ol className="divide-y divide-navy-100/70">
      {points.map((p, i) => (
        <li key={p.text} className="flex gap-3 px-4 py-3">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-alert-solid text-[12px] font-bold text-white tabular-nums">{i + 1}</span>
          <div className="min-w-0 text-[14.5px] font-medium leading-snug text-navy">
            {p.text}
            <CitationChips refs={p.refs} />
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Collapsible flowchart or table under the steps. */
function Expandable({ point, fallbackTitle }: { point: CitedPoint; fallbackTitle: string }) {
  const [open, setOpen] = useState(false);
  const isFlow = Boolean(point.flow);
  const Icon = isFlow ? Workflow : Table2;
  const label = isFlow ? `Flowchart: ${point.flow?.caption ?? point.heading ?? fallbackTitle}` : `Table: ${point.table?.caption ?? point.heading ?? fallbackTitle}`;
  return (
    <div className="border-t border-navy-100">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[14px] font-bold text-navy">
        <Icon className="size-4 shrink-0 text-alert" aria-hidden />
        <span className="flex-1">{label}</span>
        <ChevronDown className={`size-4 text-navy-400 transition ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && (
        <div className="space-y-2 px-3 pb-3">
          {isFlow ? (
            <>
              <FlowDiagram flow={point.flow!} />
              <CitationChips refs={point.refs} />
            </>
          ) : (
            <CitedParagraph point={{ ...point, text: '', heading: undefined, table: point.table && { ...point.table, caption: undefined } }} />
          )}
        </div>
      )}
    </div>
  );
}

function Links({ links }: { links: Array<EmergencyLink & { to: string }> }) {
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap gap-2 border-t border-navy-100 px-4 py-3">
      {links.map((l) => (
        <Link key={l.to} to={l.to} className="flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700 ring-1 ring-teal/20 dark:text-white">
          {l.label} <ChevronRight className="size-3.5" aria-hidden />
        </Link>
      ))}
    </div>
  );
}

function TopicCard({ e }: { e: EmergencyDef }) {
  const t = e.slug ? getTopic(e.slug) : undefined;
  if (!t) return null;
  const points = (e.keyPointIdx ?? []).map((i) => t.keyPoints[i]).filter(Boolean) as CitedPoint[];
  // The algorithm for this emergency: first flowchart in its listed sections.
  const flowSec = (e.sections ?? []).map((id) => t.sections.find((x) => x.id === id)).find((x) => x?.body.some((p) => p.flow));
  const flowPoint = flowSec?.body.find((p) => p.flow);
  const links = (e.sections ?? []).flatMap((id) => {
    const s = t.sections.find((x) => x.id === id);
    return s ? [{ slug: t.slug, section: id, label: s.title, to: `/topics/${t.slug}#${id}` }] : [];
  });
  return (
    <CardShell e={e}>
      <Steps points={points} />
      {flowPoint && <Expandable point={flowPoint} fallbackTitle={flowSec!.title} />}
      <Links links={links} />
    </CardShell>
  );
}

function ProtocolCard({ e }: { e: EmergencyDef }) {
  const p = e.protocol!;
  const slug = emergencyReviewSlug(e.id);
  const { statusFor } = useReviews();
  const verified = statusFor(slug, 'draft') === 'verified';
  const [verifyOpen, setVerifyOpen] = useState(false);
  const auth = useAuth();
  const links = (p.related ?? []).flatMap((l) => {
    const t = getTopic(l.slug);
    if (!t) return [];
    const s = l.section ? t.sections.find((x) => x.id === l.section) : undefined;
    return [{ ...l, to: s ? `/topics/${t.slug}#${s.id}` : `/topics/${t.slug}` }];
  });
  return (
    <CardShell e={e}>
      {verified ? (
        <p className="flex items-center gap-1.5 bg-teal-50 px-4 py-2 text-[12px] font-bold text-teal-700 dark:text-white">
          <CheckCircle2 className="size-3.5" aria-hidden /> Verified by a clinical editor
        </p>
      ) : (
        <p className="flex items-center gap-1.5 bg-amber-50 px-4 py-2 text-[12px] font-bold text-amber-700 dark:text-amber-200">
          <RefreshCcw className="size-3.5 shrink-0" aria-hidden /> New {formatDate(p.added)} · not yet verified · check the cited sources
        </p>
      )}
      <Steps points={p.steps} />
      {(p.extra ?? []).map((x, i) =>
        x.flow || x.table ? (
          <Expandable key={i} point={x} fallbackTitle={e.title} />
        ) : (
          <div key={i} className="border-t border-navy-100 px-4 py-3">
            <CitedParagraph point={x} />
          </div>
        ),
      )}
      <Links links={links} />
      {!verified && auth.configured && (
        <div className="border-t border-navy-100">
          <button type="button" onClick={() => setVerifyOpen(!verifyOpen)} aria-expanded={verifyOpen} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[13px] font-bold text-navy-600">
            <Users className="size-4 shrink-0 text-teal" aria-hidden />
            <span className="flex-1">Verify this protocol</span>
            <ChevronDown className={`size-4 text-navy-400 transition ${verifyOpen ? 'rotate-180' : ''}`} aria-hidden />
          </button>
          {verifyOpen && <ReaderCheckCard slug={slug} noun="protocol" className="mx-3 mb-3 shadow-none" />}
        </div>
      )}
    </CardShell>
  );
}
