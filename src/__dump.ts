import { TOPICS } from '@/data/topics';
const DOSE = /\d[\d.,]*\s?(mg|µg|mcg|micrograms?|g\b|units?|IU|iu|mL|ml|mmol|mg\/kg|U\b)/;
const want: Record<string,string[]> = JSON.parse(process.env.WANT!);
for (const tp of TOPICS) { const ts = want[tp.slug]; if (!ts) continue;
  const all: {loc:string, t:string, refs:any}[] = [];
  for (const s of tp.sections) for (const p of s.body) { all.push({loc:s.id, t:`${p.heading??''}: ${p.text}`, refs:p.refs}); p.table?.rows.forEach(r=>all.push({loc:s.id+'/tbl', t:`${p.heading??''}: ${r.join(' | ')}`, refs:p.refs})); p.flow?.steps.forEach((st:any)=>all.push({loc:s.id+'/flow', t:`${st.title??''} ${st.text??''}`, refs:p.refs})); }
  for (const term of ts) { console.log(`\n### ${tp.slug} — ${term}`); for (const a of all) if (a.t.toLowerCase().includes(term) && DOSE.test(a.t)) console.log(`[${a.loc}] ${a.t.slice(0,330)}  REFS=${JSON.stringify(a.refs)}`); }
}
