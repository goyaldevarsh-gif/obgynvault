import type { Topic } from '@/types/content';

/**
 * DRAFT, pending clinician verification. Management-first (see project rule).
 * Written 2026-12-05 from:
 *  - HSE / IOG National Clinical Practice Guideline: Assisted Vaginal Birth (June 2025) -> hse-avb-2025
 *  - RCOG Green-top Guideline No. 26 (2020; extended 2024), landing page only           -> rcog-gtg-26
 *  - NICE NG235 Intrapartum care, recs 1.9.31–1.9.43                                     -> nice-ng235
 *  - WHO intrapartum care (2018), executive summary                                      -> who-intrapartum-2018
 */
const H = 'hse-avb-2025';
const R = 'rcog-gtg-26';
const N = 'nice-ng235';
const W = 'who-intrapartum-2018';

export const assistedVaginalBirth: Partial<Topic> = {
  status: 'draft',
  pictureFirst: true,
  updatedAt: '2026-12-31',
  overview:
    'Assisted vaginal birth (ventouse or forceps) is offered for suspected fetal compromise, a prolonged second stage, or when pushing should be avoided. Do it only when every safety check is met: head no more than 1/5 palpable, cervix fully dilated, membranes ruptured, station at or below the spines, position known (scan if unsure), adequate analgesia, empty bladder, consent and a backup plan. Low-risk procedures can be done in the labour room; mid-cavity, rotational or doubtful cases are a trial in theatre. Vacuum should be complete within 3 pulls (plus up to 3 gentle pulls over the perineum), stopped after 2 cup detachments, and avoided below 32 weeks. Avoid sequential instruments. Afterwards give a single IV dose of amoxicillin-clavulanate, check the bladder, reassess VTE risk and debrief.',
  keyPoints: [
    { text: 'Indications: suspected fetal compromise, prolonged second stage (no progress after 2 h of active pushing in a first labour, 1 h in a later one), or to shorten the second stage for maternal benefit. None is absolute.', refs: [{ guidelineId: H, locator: 'Rec 6; indications' }, { guidelineId: N, locator: '1.9.38' }] },
    { text: 'Before you start: head ≤1/5 palpable, cervix fully dilated, membranes ruptured, station at or below the spines, exact position known, pelvis adequate, effective analgesia, bladder empty, consent, team and backup plan ready.', refs: [{ guidelineId: H, locator: 'Prerequisites' }] },
    { text: 'Unsure of position after examination: confirm with ultrasound (it cut wrong diagnoses from 20% to under 2% in a trial).', refs: [{ guidelineId: H, locator: 'Rec 8 (Grade 1A)' }, { guidelineId: R }] },
    { text: 'Where: low-failure cases in the labour room; station 0 or +1, rotation needed, signs of CPD, or need for neuraxial anaesthesia: trial in theatre ready for immediate caesarean. Mid-cavity or rotational births by experienced operators or under their direct supervision.', refs: [{ guidelineId: H, locator: 'Recs 16–18; place of AVB' }, { guidelineId: R }] },
    { text: 'Ventouse: avoid below 32+0 weeks; only experienced operators at 32+0–36+0. Not with face presentation. Forceps cause more OASI; vacuum fails more often.', refs: [{ guidelineId: H, locator: 'Recs 10, 21' }] },
    { text: 'Stop rules: ventouse within 3 pulls (plus up to 3 gentle pulls over the perineum); stop after 2 cup detachments; reassess if little descent after 1–2 pulls. Forceps within 3 pulls; stop if blades do not apply or lock easily or rotation needs more than gentle pressure.', refs: [{ guidelineId: H, locator: 'Recs 27–34' }, { guidelineId: R }] },
    { text: 'Avoid sequential instruments. Alert the neonatal team after a failed or sequential attempt. At caesarean after failure, expect an impacted head.', refs: [{ guidelineId: H, locator: 'Recs 30, 35, 36' }] },
    { text: 'Episiotomy: discuss and individualise; stronger case in first births and forceps. Mediolateral at 60° when the head distends the perineum.', refs: [{ guidelineId: H, locator: 'Recs 37–39' }] },
    { text: 'After birth: single IV dose of amoxicillin-clavulanate (NICE: co-amoxiclav within 6 h of cord clamping), regular NSAID plus paracetamol, watch for urinary retention, reassess VTE risk, debrief before discharge.', refs: [{ guidelineId: H, locator: 'Aftercare recs' }, { guidelineId: N, locator: '1.9.43' }] },
  ],
  sections: [
    {
      id: 'classification',
      title: 'Classification',
      icon: 'classification',
      body: [
        { text: 'Classify every assisted birth by station and rotation, and record it on a standard proforma.', refs: [{ guidelineId: H, locator: 'Recs 1–2; Table 1' }],
          table: {
            columns: ['Type', 'Definition', 'Usual place'],
            rows: [
              ['Outlet', 'Scalp visible without parting the labia; skull on the pelvic floor; rotation ≤45°', 'Labour room'],
              ['Low', 'Leading point at +2 cm or below, not on the pelvic floor; non-rotational (≤45°) or rotational (>45°, includes OP)', 'Labour room if non-rotational and easy'],
              ['Mid', 'Head ≤1/5 palpable; leading point at 0 or +1; non-rotational or rotational', 'Theatre trial, experienced operator'],
              ['High', '≥2/5 palpable or above the spines', 'Not recommended (except second twin)'],
            ],
          },
        },
      ],
    },
    {
      id: 'indications',
      title: 'Indications and Contraindications',
      icon: 'diagnosis',
      lead: {
        title: 'Before you apply',
        refs: [{ guidelineId: H, locator: 'Rec 6; indications' }, { guidelineId: N, locator: '1.9.38' }, { guidelineId: H, locator: 'Recs 9–10; contraindications' }],
        tiles: [
          { value: 'Baby', label: 'Suspected compromise' },
          { value: 'Mother', label: 'Prolonged second stage, or should not push' },
          { value: 'Do not', label: 'Head over 1/5 palpable, above the spines, or cervix not fully dilated' },
          { value: '32 weeks', label: 'No ventouse below this, or on a face' },
        ],
      },
      body: [
        { heading: 'Indications', text: 'Fetal: suspected fetal compromise. Maternal: prolonged second stage; shortening the second stage for maternal benefit (for example, heart disease or other conditions where pushing should be avoided). Often more than one coexists.', refs: [{ guidelineId: H, locator: 'Rec 6; indications' }, { guidelineId: N, locator: '1.9.38' }] },
        { text: 'NICE: offer forceps or ventouse for concern about the baby, a prolonged second stage, or at the woman\'s request. If she declines, explain the options left (caesarean may no longer be possible if the head is very low) and support her decision.', refs: [{ guidelineId: N, locator: '1.9.38–1.9.39' }] },
        { heading: 'Contraindications', text: 'Head more than 1/5 palpable or above the spines; cervix not fully dilated. Ventouse: face presentation and below 32 weeks. Relative (plan in advance): fetal bleeding disorder, predisposition to fracture, and maternal blood-borne infection such as HIV or hepatitis.', refs: [{ guidelineId: H, locator: 'Recs 9–10; contraindications' }] },
      ],
    },
    {
      id: 'procedure',
      title: 'Step-by-step Procedure',
      icon: 'surgery',
      body: [
        {
          text: 'Safety pathway from decision to birth.',
          refs: [{ guidelineId: H, locator: 'Prerequisites; Recs 7–36' }, { guidelineId: N, locator: '1.9.34–1.9.37' }],
          flow: {
            caption: 'Assisted vaginal birth: decision to birth',
            steps: [
              { title: '1. Decide and tell the team', text: 'State urgency, record the decision time, discuss with the woman and get consent (verbal in labour room, written for theatre).', tone: 'start' },
              { title: '2. Check prerequisites', text: 'Abdomen ≤1/5, full dilatation, ruptured membranes, station at/below spines, position (scan if unsure), caput and moulding, analgesia, empty bladder.', tone: 'action' },
              { title: 'Where?', tone: 'decision', branches: [
                { when: 'Low or outlet, easy, no CPD signs', then: 'Labour room; pudendal block or epidural top-up' },
                { when: 'Station 0/+1, rotation, CPD signs', then: 'Trial in theatre under neuraxial block; caesarean ready' },
              ] },
              { title: '3. Apply and pull with contractions', text: 'Ventouse: up to 3 pulls + 3 gentle to deliver; forceps: 3 pulls. Reassess if little descent after 1–2.', tone: 'action' },
              { title: 'Stop if', text: '2 cup detachments, no descent, forceps do not lock, or rotation is not easy. Go to caesarean; avoid sequential instruments.', tone: 'urgent' },
            ],
          },
        },
        { heading: 'Analgesia', text: 'Low or outlet: epidural top-up, pudendal block and perineal infiltration. Most mid or rotational procedures need neuraxial anaesthesia; a theatre trial needs a block that allows immediate caesarean.', refs: [{ guidelineId: H, locator: 'Recs 24–26' }, { guidelineId: N, locator: '1.9.41–1.9.42' }] },
        { heading: 'Choice of instrument', text: 'Choose by the situation and your own skill. Rotational options: rotational ventouse, manual rotation then traction, or Kielland\'s forceps (experienced operators only). Rotate OP to OA where possible, as it causes less perineal trauma.', refs: [{ guidelineId: H, locator: 'Recs 20–23' }, { guidelineId: N, locator: '1.9.40' }, { guidelineId: R }] },
        { heading: 'Ventouse cup placement', text: 'Place the cup over the flexion point: on the sagittal suture, 3 cm in front of the posterior fontanelle. Know the exact position first; scan if unsure.', refs: [{ guidelineId: 'nhs-borders-abp', locator: 'Technique, step F' }, { guidelineId: H, locator: 'Rec 8' }], update: { date: '2026-12-25', guidelineId: 'nhs-borders-abp' }, figure: { src: 'fig-ventouse-flexion-point.svg', dark: 'fig-ventouse-flexion-point.dark.svg', alt: 'Fetal skull seen from above with anterior and posterior fontanelles and the sagittal suture; the flexion point is marked 3 cm in front of the posterior fontanelle with a ventouse cup centred on it', caption: 'Schematic; a 6 cm cup centred on the flexion point reaches about to the posterior fontanelle.', credit: { text: 'NHS Borders assisted birth guideline; drawn for ObGynVault' } } },
        { heading: 'Urgent cases', text: 'Weigh time to birth by each route, time to theatre, and the chance of a safe vaginal birth.', refs: [{ guidelineId: H, locator: 'Rec 19' }, { guidelineId: N, locator: '1.9.34' }] },
        { heading: 'Do not', text: 'Manual fundal pressure is not recommended in the second stage (WHO).', refs: [{ guidelineId: W, locator: 'Rec 40' }] },
        {
          heading: 'Forceps: is the application correct?',
          text: 'Check three landmarks before traction. If the blades are not symmetrical or will not lock, remove them and re-examine the head.',
          refs: [{ guidelineId: 'williams-obs-24', locator: 'Ch 29, pp.578–579' }],
          update: { date: '2026-12-31', guidelineId: 'williams-obs-24' },
          table: { columns: ['Landmark (OA)', 'Correct when'], rows: [['Sagittal suture', 'In the midline, same distance from both blades'], ['Lambdoid sutures', 'Same distance from the blade on each side'], ['Posterior fontanelle', 'Midway between the blades, towards the symphysis']] },
        },
      ],
    },
    {
      id: 'failure',
      title: 'Failed Attempt and Sequential Instruments',
      icon: 'emergency',
      lead: {
        title: 'If it fails',
        refs: [{ guidelineId: H, locator: 'Rec 30' }, { guidelineId: H, locator: 'Recs 35–36' }],
        tiles: [
          { value: 'Avoid', label: 'A second instrument' },
          { value: 'Weigh up', label: 'Forceps against a caesarean with a deeply impacted head' },
          { value: 'Call', label: 'Neonatologist after any failed attempt' },
        ],
      },
      body: [
        { text: 'Avoid sequential instruments. If the head is on the pelvic floor after a failed ventouse, weigh the risks of forceps against a caesarean with a deeply impacted head.', refs: [{ guidelineId: H, locator: 'Rec 30' }] },
        { text: 'At caesarean after a failed attempt, anticipate an impacted head and use recognised disimpaction manoeuvres. Alert the neonatologist after any failed or sequential attempt.', refs: [{ guidelineId: H, locator: 'Recs 35–36' }] },
      ],
    },
    {
      id: 'aftercare',
      title: 'Aftercare',
      icon: 'drug',
      body: [
        {
          heading: 'Scalp swelling after birth',
          text: 'Suspect a subgaleal bleed if the swelling crosses sutures and keeps growing. It can cause shock; quoted mortality is 12–18%.',
          refs: [{ guidelineId: 'williams-obs-24', locator: 'Ch 33, pp.646–647' }],
          update: { date: '2026-12-31', guidelineId: 'williams-obs-24' },
          table: { columns: ['Swelling', 'Where', 'Clue'], rows: [['Caput', 'Oedema under the skin', 'Crosses sutures; largest at birth, gone in days'], ['Cephalohaematoma', 'Blood under the periosteum', 'Stops at the suture; lasts weeks'], ['Subgaleal bleed', 'Blood under the galea', 'Crosses sutures, can reach neck and ears; shock']] }, figure: { src: 'photo-newborn-scalp.webp', alt: 'Medical illustration of the head cut across. On the right, three scalp collections by layer: caput succedaneum under the skin, subgaleal bleed under the galea, cephalohaematoma under the periosteum', caption: 'Right side: the three scalp swellings by layer. Left side: bleeds inside the skull.', credit: { text: 'Chaturvedi et al., Insights Imaging 2018. Artist: Nadezhda D. Kiriyak', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5825313/', licence: 'CC BY 4.0' } },
        },
        { heading: 'Key points', text: 'Antibiotic: a single prophylactic IV dose of amoxicillin-clavulanate or a similar broad-spectrum antibiotic (HSE, Grade 1A). NICE: single IV co-amoxiclav within 6 h of cord clamping, or a local alternative if penicillin-allergic. No dose is stated in either; use the local protocol.', refs: [{ guidelineId: H, locator: 'Aftercare recs' }, { guidelineId: N, locator: '1.9.43' }] },
        { text: 'Pain: regular NSAID (diclofenac or ibuprofen) and paracetamol unless contraindicated.', refs: [{ guidelineId: H, locator: 'Aftercare recs' }] },
        { text: 'Bladder: warn about retention; record time and volume of the first void and check residual if retention is suspected. After a theatre trial under neuraxial block, keep an indwelling catheter for 6–12 h.', refs: [{ guidelineId: H, locator: 'Aftercare recs' }] },
        { text: 'Reassess VTE risk and give thromboprophylaxis if indicated. Paired cord blood gases where possible.', refs: [{ guidelineId: H, locator: 'Rec 3; aftercare recs' }] },
      ],
    },
    {
      id: 'counselling',
      title: 'Debrief and Next Birth',
      icon: 'counselling',
      lead: {
        title: 'Next time',
        refs: [{ guidelineId: H, locator: 'Aftercare and psychological support recs' }, { guidelineId: H, locator: 'Final recs (Grade 1C)' }],
        tiles: [
          { value: '78–91%', label: 'Spontaneous vaginal birth next time' },
          { value: '6 weeks', label: 'Refer suspected PTSD' },
          { value: 'Physiotherapy', label: 'Offer for leaking urine' },
        ],
      },
      body: [
        { text: 'Review before discharge, ideally by the operator; offer a birth reflections service; refer suspected PTSD at 6 weeks. Transient urinary incontinence is common: offer pelvic floor physiotherapy.', refs: [{ guidelineId: H, locator: 'Aftercare and psychological support recs' }] },
        { text: 'Next labour: after an uncomplicated assisted birth, 78–91% have a spontaneous vaginal birth. Individualise care, including offering caesarean, after OASI, pelvic floor dysfunction or psychological trauma.', refs: [{ guidelineId: H, locator: 'Final recs (Grade 1C)' }] },
      ],
    },
  ],
  positions: [
    {
      domain: 'Ventouse and gestation',
      entries: [
        { guidelineId: H, text: 'Avoid below 32+0; experienced operators only at 32+0–36+0.', locator: 'Rec 10' },
      ],
    },
    {
      domain: 'Ultrasound before birth',
      entries: [
        { guidelineId: H, text: 'Use it when position is uncertain after examination (Grade 1A).', locator: 'Rec 8' },
        { guidelineId: R, text: 'More reliable than clinical examination; advisable before forceps, not mandatory for all.' },
      ],
    },
    {
      domain: 'Antibiotic prophylaxis',
      entries: [
        { guidelineId: H, text: 'Single IV amoxicillin-clavulanate or similar.' },
        { guidelineId: N, text: 'Single IV co-amoxiclav within 6 h of cord clamping.', locator: '1.9.43' },
      ],
    },
  ],
  editorNote:
    'Main source is the Irish national guideline (HSE/IOG, June 2025), read on 5 Dec 2026 through a summarising fetch tool that paraphrased the recommendations; its rec numbering for aftercare may be off by one, so aftercare points cite the section, not the number. RCOG GTG 26 (2020, extended in 2024) full text (Wiley) was not read; only the RCOG landing-page summary was used. ACOG Practice Bulletin 219 (2020) full text is paywalled and was not used; ACOG uses a 34-week lower limit for vacuum in some US protocols, which was not confirmed from ACOG itself. No FOGSI, ICOG or MoHFW guideline on assisted vaginal birth was found; Dakshata job aids have no ventouse checklist. Antibiotic doses are not given in the guidelines read; use the local protocol.',
};
