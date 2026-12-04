import { ChevronDown, ChevronRight, Siren, Workflow } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/layout/PageHeader';
import { CitationChips, FlowDiagram } from '@/components/content';
import { TOPIC_ICONS } from '@/components/content/topicIcons';
import { getTopic } from '@/data';
import type { CitedPoint } from '@/types/content';

/**
 * Phase 4 emergency quick access. Each card shows the cited summary points for the emergency and
 * opens the exact section of the topic review in one tap. Nothing here is written separately from the reviews.
 */
const EMERGENCIES: { title: string; chip: string; slug: string; keyPointIdx: number[]; sections: string[] }[] = [
  { title: 'Postpartum haemorrhage', chip: 'Postpartum haemorrhage', slug: 'postpartum-haemorrhage', keyPointIdx: [2, 4, 5, 6], sections: ['recognition', 'first-response', 'mechanical-surgical', 'blood-products'] },
  { title: 'Eclampsia & severe hypertension', chip: 'Eclampsia / severe BP', slug: 'preeclampsia', keyPointIdx: [3, 4], sections: ['antihypertensives', 'magnesium-eclampsia', 'hellp'] },
  { title: 'Preterm labour (before 34 weeks)', chip: 'Preterm labour', slug: 'preterm-labour', keyPointIdx: [2, 3, 4], sections: ['steroids', 'magnesium', 'tocolysis', 'pprom'] },
  { title: 'Shoulder dystocia', chip: 'Shoulder dystocia', slug: 'shoulder-dystocia', keyPointIdx: [0, 1, 2, 3], sections: ['management', 'avoid'] },
  { title: 'Maternal sepsis & fever in labour', chip: 'Sepsis / fever in labour', slug: 'intrapartum-fever-sepsis', keyPointIdx: [4, 5, 6], sections: ['recognition', 'sepsis-management', 'chorioamnionitis'] },
  { title: 'Uterine rupture (VBAC)', chip: 'Uterine rupture', slug: 'vbac', keyPointIdx: [5], sections: ['rupture', 'labour'] },
  { title: 'Ruptured / suspected ectopic pregnancy', chip: 'Ruptured ectopic pregnancy', slug: 'ectopic-pregnancy', keyPointIdx: [0, 5], sections: ['presentation', 'diagnosis', 'surgery'] },
  { title: 'Acute heavy uterine bleeding', chip: 'Acute heavy uterine bleeding', slug: 'abnormal-uterine-bleeding', keyPointIdx: [4], sections: ['acute', 'adolescents'] },
];

export default function EmergencyPage() {
  const [openFlow, setOpenFlow] = useState<string | null>(null);
  return (
    <div>
      <PageHeader title="Emergency" />
      <div className="space-y-3 px-4 md:px-6">
        <nav aria-label="Jump to emergency" className="no-scrollbar sticky top-[calc(4rem+env(safe-area-inset-top))] md:top-[3.75rem] z-20 -mx-4 flex gap-2 overflow-x-auto bg-canvas/95 px-4 py-2 backdrop-blur md:mx-0 md:flex-wrap md:px-0">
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
            <article key={e.slug} id={`em-${e.slug}`} className="scroll-mt-28 overflow-hidden rounded-2xl bg-surface shadow-card ring-1 ring-alert/20">
              <h2 className="flex items-center gap-2.5 bg-alert px-4 py-3 text-[16px] font-extrabold text-white">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/15"><Icon className="size-5" aria-hidden /></span>
                <span className="min-w-0 flex-1 leading-snug">{e.title}</span>
              </h2>
              <ol className="divide-y divide-navy-100/70">
                {points.map((p, i) => (
                  <li key={p.text} className="flex gap-3 px-4 py-3">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-alert text-[12px] font-bold text-white tabular-nums">{i + 1}</span>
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
