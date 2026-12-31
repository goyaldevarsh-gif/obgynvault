import type { Topic } from '@/types/content';

/**
 * DRAFT, pending clinician verification. Management-first (see project rule).
 * Written 2026-12-05 from:
 *  - NICE NG229 Fetal monitoring in labour (Dec 2022, updated Nov 2025)        -> nice-ng229
 *  - ACOG Clinical Practice Guideline No. 10 (Oct 2025)                        -> acog-cpg-10
 *  - FIGO consensus guidelines on intrapartum CTG (2015)                       -> figo-ctg-2015
 *  - WHO intrapartum care recommendations (2018), executive summary            -> who-intrapartum-2018
 *  - WHO Labour Care Guide user's manual (2020), Section 3                      -> who-lcg-2020
 *  - MoHFW Dakshata job aids and checklists (partograph)                       -> mohfw-dakshata-jobaids
 */
const N = 'nice-ng229';
const A = 'acog-cpg-10';
const F = 'figo-ctg-2015';
const W = 'who-intrapartum-2018';
const L = 'who-lcg-2020';
const DJ = 'mohfw-dakshata-jobaids';

export const fetalMonitoringLabour: Partial<Topic> = {
  status: 'draft',
  pictureFirst: true,
  updatedAt: '2026-12-31',
  overview:
    'Low-risk women in labour should have intermittent auscultation (IA), not routine admission or continuous CTG. Offer continuous CTG when antenatal or intrapartum risk factors are present. Review the CTG systematically every hour and classify it (NICE: normal, suspicious, pathological; ACOG: Category I, II, III). A suspicious or pathological trace calls for a full risk assessment and conservative measures (position, stop oxytocin, tocolysis for excessive contractions, IV fluids only for hypotension); facial oxygen and amnioinfusion are not recommended by NICE. If it stays pathological, or Category III does not respond to resuscitation, expedite birth. An acute bradycardia or prolonged deceleration of 3 minutes or more needs urgent review and birth if it lasts 9 minutes.',
  keyPoints: [
    { text: 'Low risk: intermittent auscultation with a Pinard or Doppler. Routine CTG on admission and continuous CTG in spontaneous low-risk labour are not recommended (WHO).', refs: [{ guidelineId: W, locator: 'Recs 12, 13, 17, 18' }, { guidelineId: N, locator: '1.2.9' }] },
    { text: 'How to auscultate (NICE): for at least 1 minute immediately after a contraction, at least every 15 minutes in the established first stage and every 5 minutes in the second stage; palpate the maternal pulse to tell the two apart. India (Dakshata partograph) and WHO LCG: record FHR every 30 minutes in the first stage (LCG: every 5 minutes in the second).', refs: [{ guidelineId: N, locator: '1.2.9–1.2.10' }, { guidelineId: DJ, locator: 'Partograph job aid' }, { guidelineId: L, locator: 'Section 3' }] },
    { text: 'Switch to continuous CTG if a risk factor appears (fever ≥38 °C, meconium, fresh bleeding, hypertension, oxytocin, epidural, delay, tachysystole) or if IA finds a baseline rise of 20 bpm or a deceleration.', refs: [{ guidelineId: N, locator: '1.2.11, 1.2.14, 1.3.8' }] },
    { text: 'Review the CTG every hour (or sooner if concerned), using contractions, baseline, variability and decelerations. NICE: normal = no amber or red; suspicious = 1 amber; pathological = 1 red or 2 or more amber.', refs: [{ guidelineId: N, locator: '1.2.1, 1.4.32' }] },
    { text: 'Conservative measures first: change position (not supine), reduce or stop oxytocin, consider a tocolytic for excessive contractions (NICE suggests terbutaline 0.25 mg SC), IV fluids only if hypotensive or septic. NICE: no maternal facial oxygen, no amnioinfusion. ACOG: no routine oxygen.', refs: [{ guidelineId: N, locator: '1.5.11–1.5.13' }, { guidelineId: A, locator: 'Recs 2, 3' }] },
    { text: 'Suspicious with risk factors: urgent obstetric review; consider fetal scalp stimulation or expediting birth. Pathological: urgent review by obstetrician and senior midwife, exclude acute events, conservative measures; if still pathological, consider expediting birth.', refs: [{ guidelineId: N, locator: '1.5.6–1.5.8, 1.6.1' }] },
    { text: 'Acute bradycardia or a single prolonged deceleration of 3 minutes or more: urgent review, prepare for urgent birth with neonatal support, and expedite birth if it persists for 9 minutes (sooner with significant risk factors).', refs: [{ guidelineId: N, locator: '1.5.9–1.5.10' }] },
    { text: 'ACOG: Category III not responding to intrauterine resuscitation means expedited delivery, vaginal (including operative) or by caesarean. FIGO: in cord prolapse, uterine rupture or abruption, deliver immediately.', refs: [{ guidelineId: A, locator: 'Rec 4' }, { guidelineId: F, locator: '§4.1.4' }] },
  ],
  sections: [
    {
      id: 'who-needs-ctg',
      title: 'Who Needs Continuous CTG',
      icon: 'risk',
      body: [
        { text: 'Discuss the choice of monitoring with every woman. Offer continuous CTG if any of the following risk factors are present at the start of labour or appear during it (NICE NG229).', refs: [{ guidelineId: N, locator: '1.3.2, 1.3.3, 1.3.8' }],
          table: {
            columns: ['When', 'Risk factors'],
            rows: [
              ['Maternal, antenatal', 'Previous caesarean or other full-thickness uterine scar; hypertension needing medication; prolonged ruptured membranes; vaginal bleeding other than a show; suspected chorioamnionitis or sepsis; diabetes (pre-existing, or GDM on medication)'],
              ['Fetal, antenatal', 'Non-cephalic presentation; FGR (EFW below 3rd centile); SGA below 10th centile with other high-risk features; more than 42+0 weeks; anhydramnios or polyhydramnios; reduced fetal movements in the 24 h before contractions'],
              ['Intrapartum', 'Contractions lasting over 2 min or 5 or more in 10 min; meconium; temperature ≥38 °C once or ≥37.5 °C twice 1 h apart; fresh bleeding; maternal pulse over 120 twice 30 min apart; BP ≥160/110 once or ≥140/90 twice 30 min apart; 2+ protein with raised BP; confirmed delay in first or second stage; regional analgesia; oxytocin'],
            ],
          },
        },
        { text: 'Return to IA if the CTG was started only for an IA concern and it is normal after 20 minutes, unless she prefers to stay on CTG.', refs: [{ guidelineId: N, locator: '1.2.13' }] },
        { text: 'ACOG: IA is an option, through shared decision-making, for women at low risk of fetal acidaemia who are not on oxytocin; continuous monitoring is preferred for those with increased stillbirth risk.', refs: [{ guidelineId: A }] },
        { text: 'Meconium is a new risk factor: weigh its character with other risk factors and discuss CTG.', refs: [{ guidelineId: N, locator: '1.3.10–1.3.12' }] },
      ],
    },
    {
      id: 'reading-ctg',
      title: 'Reading the CTG',
      icon: 'monitoring',
      body: [
        { text: 'NICE grades each of four features white (normal), amber or red; the Labour Room CTG tool in this app applies the same rules.', refs: [{ guidelineId: N, locator: '1.4.12–1.4.32' }],
          table: {
            caption: 'NICE NG229 feature grading (updated Nov 2025)',
            columns: ['Feature', 'White', 'Amber', 'Red'],
            rows: [
              ['Contractions', 'Fewer than 5 in 10 min', '5 or more in 10 min, or hypertonus', '–'],
              ['Baseline', '110–160 bpm', '100–109 bpm; rise of 20 bpm or more; cannot be determined', 'Below 100 or above 160 bpm'],
              ['Variability', '5–25 bpm', 'Under 5 bpm for 30–50 min; over 25 bpm up to 10 min', 'Under 5 bpm over 50 min; over 25 bpm over 10 min; sinusoidal'],
              ['Decelerations', 'None, early, or variable without concerning features', 'Repetitive variable with concerning features under 30 min; non-repetitive over 30 min', 'Repetitive variable with concerning features over 30 min; late decelerations (any duration); acute bradycardia or prolonged deceleration ≥3 min'],
            ],
          },
        },
        { text: 'Accelerations make fetal acidosis unlikely. Absent variability is a very concerning feature. Differentiate maternal and fetal heart rates every hour.', refs: [{ guidelineId: N, locator: '1.4.5, 1.4.17, 1.5.5' }] },
        { heading: 'ACOG three tiers', text: 'Category I: baseline 110–160, moderate variability, no late or variable decelerations. Category III: absent variability with recurrent late or variable decelerations or bradycardia, or a sinusoidal pattern. Category II: everything else. Higher-risk Category II features include absent or unexplained minimal variability, unexplained tachycardia, and recurrent late, variable or prolonged decelerations.', refs: [{ guidelineId: A, locator: 'Table 1, Box 1, Box 3' }] },
        { heading: 'Deceleration shapes', text: 'Early: shallow, short, coincides with the contraction. Variable: V-shaped, onset to nadir under 30 s, rapid recovery. Late: gradual (over 30 s to nadir), starts over 20 s after the contraction begins, nadir after its peak, returns after it ends. Prolonged: over 3 minutes.', refs: [{ guidelineId: F, locator: '§4.1.4' }, { guidelineId: N, locator: '1.5.9–1.5.10' }], update: { date: '2026-12-25', guidelineId: F }, figure: { src: 'fig-ctg-decelerations.svg', dark: 'fig-ctg-decelerations.dark.svg', alt: 'Four CTG strips with the contraction trace under each: an early deceleration mirroring the contraction, a V-shaped variable deceleration, a U-shaped late deceleration whose nadir comes after the contraction peak, and a prolonged deceleration lasting over 3 minutes', caption: 'Schematic traces, not real CTGs.', credit: { text: 'FIGO CTG consensus; drawn for ObGynVault' } } },
        { heading: 'FIGO', text: 'Normal / suspicious / pathological. Pathological includes baseline below 100, reduced or increased variability, sinusoidal pattern, repetitive late or prolonged decelerations for 30 min or more (20 min with reduced variability), or one prolonged deceleration of 5 min or more. Tachysystole: more than 5 contractions in 10 min over two successive 10-minute periods or averaged over 30 min.', refs: [{ guidelineId: F, locator: 'Table 1' }] },
      ],
    },
    {
      id: 'management',
      title: 'Management by Category',
      icon: 'management',
      body: [
        {
          text: 'What to do after each hourly review (NICE NG229).',
          refs: [{ guidelineId: N, locator: '1.5.4–1.5.10' }],
          flow: {
            caption: 'CTG review: actions (NICE)',
            steps: [
              { title: 'Acute bradycardia or deceleration ≥3 min?', text: 'Urgent obstetric review, prepare theatre and neonatal team; expedite birth if it lasts 9 min.', tone: 'urgent' },
              { title: 'Otherwise, classify the trace', tone: 'decision', branches: [
                { when: 'Normal', then: 'Continue usual care; hourly risk assessment' },
                { when: 'Suspicious, no other concerns', then: 'Full risk assessment, maternal observations, conservative measures' },
                { when: 'Suspicious + risk factors', then: 'Urgent obstetric review; consider scalp stimulation or expediting birth' },
                { when: 'Pathological', then: 'Urgent obstetrician + senior midwife review; exclude acute events; conservative measures' },
              ] },
              { title: 'Still pathological after conservative measures', text: 'Further urgent review and consider expediting birth; very low threshold if risk factors are evolving.', tone: 'action' },
            ],
          },
        },
        { heading: 'Conservative measures (NICE)', text: 'Encourage mobilising or a different position, never supine. IV fluids only for hypotension or sepsis; if hypotension follows an epidural top-up, give fluids, turn left lateral and call the anaesthetist. Excessive contractions: reduce or stop oxytocin and offer a tocolytic (suggested terbutaline 0.25 mg SC). Do not give maternal facial oxygen or amnioinfusion.', refs: [{ guidelineId: N, locator: '1.5.11–1.5.13' }] },
        { heading: 'Intrauterine resuscitation (ACOG)', text: 'Recurrent late decelerations: IV fluid bolus, position change, reduce or stop oxytocin. Recurrent variable decelerations: position change; amnioinfusion is an option. Hypotension: fluid bolus or vasopressor. Tachysystole with Category II or III: stop oxytocin and give a rapid-acting uterine relaxant if it persists. No routine oxygen unless she is hypoxic.', refs: [{ guidelineId: A, locator: 'Recs 2, 3, 5; Table 2' }] },
        { heading: 'Category III (ACOG)', text: 'Start resuscitation immediately; if still Category III, deliver expeditiously by the fastest safe route. A sinusoidal pattern lasting over 30 minutes needs expeditious delivery, as resuscitation does not help.', refs: [{ guidelineId: A, locator: 'Rec 4' }] },
        { heading: 'WHO LCG (India-friendly)', text: 'Alert if baseline FHR is below 110 or 160 or above, or if there is a late deceleration: turn her on her left side, auscultate for longer and alert a senior provider.', refs: [{ guidelineId: L, locator: 'Section 3' }] },
      ],
    },
    {
      id: 'adjuncts',
      title: 'Scalp Stimulation, FBS and Other Tests',
      icon: 'lab',
      body: [
        {
          heading: 'Reading the cord gas',
          text: 'Sample both vessels: the artery shows the baby, the vein shows the placenta. Respiratory acidosis is short-lived cord compression and usually recovers fast. Metabolic acidosis (base deficit 12 mmol/L or more) means prolonged lack of oxygen; risk of harm rises when pH is about 7.0 or less.',
          refs: [{ guidelineId: 'williams-obs-24', locator: 'Ch 32, pp.630–631' }],
          update: { date: '2026-12-31', guidelineId: 'williams-obs-24' },
          table: {
            compact: true,
            columns: ['Pattern (artery)', 'pH', 'PCO2 mmHg', 'HCO3 mmol/L'],
            rows: [
              ['Average at term', '7.27', '50', '22–23'],
              ['Respiratory', 'Low', 'High', 'Normal'],
              ['Metabolic', 'Low', 'Normal', 'Low'],
              ['Mixed', 'Low', 'High', 'Low'],
            ],
          },
        },
        { heading: 'Key points', text: 'Fetal scalp stimulation: consider when the trace is suspicious with risk factors; no acceleration in response is a worrying sign and expedited birth may be needed (NICE). ACOG notes a 2023 Cochrane review found no clear evidence it is safe or effective.', refs: [{ guidelineId: N, locator: '1.6.1–1.6.2' }, { guidelineId: A }] },
        { text: 'Fetal blood sampling: NICE (2022) could not make a recommendation because evidence is limited.', refs: [{ guidelineId: N, locator: '1.7.1' }] },
        { text: 'ACOG recommends against routine ST-segment analysis, intrapartum fetal pulse oximetry and primary reliance on computerised interpretation.', refs: [{ guidelineId: A, locator: 'Recs 6–8' }] },
        { text: 'Fetal scalp electrode (ACOG): use when external monitoring is inadequate. Do not use with unknown presenting part, HIV with viral load over 1,000 copies/mL, active genital herpes, placenta or vasa praevia, or a suspected fetal bleeding disorder.', refs: [{ guidelineId: A }] },
      ],
    },
    {
      id: 'documentation',
      title: 'Documentation',
      icon: 'documentation',
      lead: {
        title: 'Write down',
        refs: [{ guidelineId: N, locator: '1.3.6, 1.5.10' }],
        tiles: [
          { value: 'Every hour', label: 'The assessment' },
          { value: 'Second clinician', label: 'In person, before the next one' },
          { value: 'Bradycardia', label: 'Time review was sought and decision made' },
        ],
      },
      body: [
        { text: 'Record each hourly assessment; a second clinician reviews it in person before the next one. In acute bradycardia, record when urgent review was sought and when the decision was made.', refs: [{ guidelineId: N, locator: '1.3.6, 1.5.10' }] },
      ],
    },
  ],
  positions: [
    {
      domain: 'Classification',
      entries: [
        { guidelineId: N, text: 'Normal / suspicious / pathological from white, amber, red features.', locator: '1.4.32' },
        { guidelineId: F, text: 'Normal / suspicious / pathological.', locator: 'Table 1' },
        { guidelineId: A, text: 'Category I / II / III (NICHD).', locator: 'Box 1' },
      ],
    },
    {
      domain: 'Late decelerations',
      entries: [
        { guidelineId: N, text: 'Red at any duration (Nov 2025 update).', locator: '1.4.24' },
        { guidelineId: F, text: 'Pathological if repetitive for 30 min or more (20 min with reduced variability).', locator: 'Table 1' },
        { guidelineId: A, text: 'Category II; Category III if recurrent with absent variability.', locator: 'Box 1' },
      ],
    },
    {
      domain: 'Maternal oxygen and amnioinfusion',
      entries: [
        { guidelineId: N, text: 'Do not offer facial oxygen or amnioinfusion.', locator: '1.5.12–1.5.13' },
        { guidelineId: A, text: 'No routine oxygen; amnioinfusion is an option for recurrent variables.', locator: 'Recs 2–3' },
      ],
    },
    {
      domain: 'Low-risk labour',
      entries: [
        { guidelineId: W, text: 'Intermittent auscultation; no admission CTG, no continuous CTG.', locator: 'Recs 12, 17, 18' },
        { guidelineId: N, text: 'IA every 15 min (first stage), every 5 min (second stage).', locator: '1.2.9–1.2.10' },
        { guidelineId: DJ, text: 'FHR plotted on the partograph every 30 min.', locator: 'Partograph job aid' },
      ],
    },
  ],
  editorNote:
    'Sources read on 5 Dec 2026 through a summarising fetch tool; check wording against the originals. NICE NG229 was read from the NICE PDF (recommendation numbers given). ACOG CPG 10 was read from a college-hosted copy; its IA intervals come from AWHONN/ACNM, so they are not quoted as ACOG. FIGO 2015 was read from a university repository copy with garbled inequality signs that were restored from context; confirm cut-offs against the printed paper. WHO 2018 was read from the executive summary only (recommendation numbers, no IA intervals). No FOGSI or ICOG guideline on intrapartum CTG was found; Indian practice is taken from the MoHFW Dakshata job aids (partograph). Dakshata gives no second-stage FHR interval. NICE terbutaline 0.25 mg SC is a suggested regimen only; confirm with your unit protocol.',
};
