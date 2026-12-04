import { ChevronDown, ChevronRight, Siren, Workflow } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { CitationChips, FlowDiagram } from '@/components/content';
import { TOPIC_ICONS } from '@/components/content/topicIcons';
import { getTopic } from '@/data';
import type { CitedPoint } from '@/types/content';
import { EMERGENCIES } from '@/data/emergencies';

export default function EmergencyPage() {
  const [openFlow, setOpenFlow] = useState<string | null>(null);
  // /tools/emergency#em-<slug> (from search) opens straight at that emergency.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 80);
  }, []);
  return (
    <div>
      <PageHeader title="Emergency protocols" />
      <div className="space-y-3 px-4 md:px-6">
        <nav aria-label="Jump to emergency" className="no-scrollbar sticky top-[calc(4.25rem+env(safe-area-inset-top))] md:top-16 z-20 -mx-4 flex gap-2 overflow-x-auto bg-canvas px-4 py-2 md:mx-0 md:flex-wrap md:px-0">
          {EMERGENCIES.map((e) => (
            <button
              key={e.slug}
              type="button"
              onClick={() => document.getElementById(`em-${e.slug}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="shrink-0 rounded-full bg-alert-50 px-3 py-1.5 text-[13px] font-bold text-alert ring-1 ring-alert/20"
            >
              {e.chip}
            </button>
          ))}
        </nav>
        {EMERGENCIES.map((e) => {
          const t = getTopic(e.slug);
          if (!t) return null;
          const points = e.keyPointIdx.map((i) => t.keyPoints[i]).filter(Boolean) as CitedPoint[];
          const Icon = TOPIC_ICONS[e.slug] ?? Siren;
          // The algorithm for this emergency: first flowchart in its listed sections.
          const flowSec = e.sections.map((id) => t.sections.find((x) => x.id === id)).find((x) => x?.body.some((p) => p.flow));
          const flowPoint = flowSec?.body.find((p) => p.flow);
          return (
            <article key={e.slug} id={`em-${e.slug}`} className="scroll-mt-32 overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-alert/20">
              <h2 className="flex items-center gap-2.5 bg-alert-solid px-4 py-3 text-[16px] font-extrabold text-white">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/15"><Icon className="size-5" aria-hidden /></span>
                <span className="min-w-0 flex-1 leading-snug">{e.title}</span>
              </h2>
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
              {flowPoint && (
                <div className="border-t border-navy-100">
                  <button
                    type="button"
                    onClick={() => setOpenFlow(openFlow === e.slug ? null : e.slug)}
                    aria-expanded={openFlow === e.slug}
                    className="flex w-full items-center gap-2 px-4 py-3 text-left text-[14px] font-bold text-navy"
                  >
                    <Workflow className="size-4 text-alert" aria-hidden />
                    <span className="flex-1">Flowchart: {flowPoint.heading ?? flowSec!.title}</span>
                    <ChevronDown className={`size-4 text-navy-400 transition ${openFlow === e.slug ? 'rotate-180' : ''}`} aria-hidden />
                  </button>
                  {openFlow === e.slug && (
                    <div className="space-y-2 px-3 pb-3">
                      <FlowDiagram flow={flowPoint.flow!} />
                      <CitationChips refs={flowPoint.refs} />
                    </div>
                  )}
                </div>
              )}
              <div className="flex flex-wrap gap-2 border-t border-navy-100 px-4 py-3">
                {e.sections.map((id) => {
                  const s = t.sections.find((x) => x.id === id);
                  return s ? (
                    <Link key={id} to={`/topics/${t.slug}#${id}`} className="flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700 ring-1 ring-teal/20">
                      {s.title} <ChevronRight className="size-3.5" aria-hidden />
                    </Link>
                  ) : null;
                })}
              </div>
            </article>
          );
        })}
        <p className="text-xs leading-relaxed text-navy-400">Draft content pending clinician verification. Follow your unit protocol and the original guideline.</p>
      </div>
    </div>
  );
}
