import type { Topic } from '@/types/content';

/**
 * DRAFT, pending clinician verification. Management-first (see project rule).
 * Written 2026-12-05 from:
 *  - WHO intrapartum care recommendations (2018), executive summary     -> who-intrapartum-2018
 *  - WHO Labour Care Guide user's manual (2020)                          -> who-lcg-2020
 *  - NICE NG235 Intrapartum care (2023, updated 2026)                    -> nice-ng235
 *  - NICE NG229 Fetal monitoring in labour (2025)                        -> nice-ng229
 *  - MoHFW Dakshata facilitator's guide (2015) and job aids              -> mohfw-dakshata-2015, mohfw-dakshata-jobaids
 *  - MoHFW Guidance note on use of uterotonics during labour (2015)      -> mohfw-uterotonics-2015
 */
const W = 'who-intrapartum-2018';
const L = 'who-lcg-2020';
const N = 'nice-ng235';
const N229 = 'nice-ng229';
const D = 'mohfw-dakshata-2015';
const DJ = 'mohfw-dakshata-jobaids';
const U = 'mohfw-uterotonics-2015';

export const normalLabour: Partial<Topic> = {
  status: 'draft',
  pictureFirst: true,
  updatedAt: '2026-12-31',
  overview:
    'Care in normal labour is mostly about what to do well and what not to do. Give a companion of choice, oral fluids and food, freedom to move and pain relief on request. Monitor with intermittent auscultation, a vaginal examination every 4 hours, and the WHO Labour Care Guide (or the Dakshata partograph) to spot delay. WHO counts the active first stage from 5 cm and no longer uses the 1 cm/hour alert line; NICE and the Indian partograph start at 4 cm. Do not use routine amniotomy, oxytocin, fundal pressure or episiotomy. Manage the third stage actively with oxytocin 10 IU IM straight after birth, controlled cord traction, and cord clamping no earlier than 1 minute.',
  keyPoints: [
    { text: 'Active first stage: from 5 cm (WHO, LCG); from 4 cm (NICE; Dakshata partograph). Usually within 12 h in first labours and 10 h in later labours (WHO).', refs: [{ guidelineId: W, locator: 'Recs 5–6' }, { guidelineId: N, locator: '1.8.1' }, { guidelineId: D, locator: 'Session 1.11' }] },
    { text: 'Supportive care: companion of choice, oral fluids and food, mobility and upright positions, and pain relief (epidural, opioids, relaxation, massage) on request.', refs: [{ guidelineId: W, locator: 'Recs 3, 19–22, 24–25' }] },
    { text: 'Do not use routinely: admission CTG, pelvimetry, shaving, enema, chlorhexidine vaginal cleansing, amniotomy or oxytocin to prevent delay, antispasmodics, IV fluids to shorten labour.', refs: [{ guidelineId: W, locator: 'Recs 11–15, 26–32' }] },
    { text: 'Monitor: vaginal exam every 4 h; intermittent FHR auscultation (NICE: every 15 min first stage, every 5 min second stage); Dakshata partograph every 30 min for pulse, contractions, FHR, liquor and every 4 h for temperature, BP, cervix.', refs: [{ guidelineId: W, locator: 'Rec 16' }, { guidelineId: N229, locator: '1.2.9–1.2.10' }, { guidelineId: DJ, locator: 'Partograph job aid' }] },
    { text: 'Do not judge progress by the 1 cm/hour line alone (WHO). Use the LCG time limits at each dilatation (5 cm: 6 h; 6 cm: 5 h; 7 cm: 3 h; 8 cm: 2.5 h; 9 cm: 2 h) or NICE: under 2 cm in 4 hours suggests delay.', refs: [{ guidelineId: W, locator: 'Recs 7–8' }, { guidelineId: L, locator: 'Section 5' }, { guidelineId: N, locator: '1.8.42' }] },
    { text: 'Delay in first stage: repeat VE in 2 h; consider amniotomy if membranes intact; repeat VE 2 h later; if still no progress, obstetric review for oxytocin. MoHFW: augment only where caesarean is available, after excluding CPD, malpresentation, scar and fetal distress.', refs: [{ guidelineId: N, locator: '1.8.45–1.8.50' }, { guidelineId: U, locator: 'pp. 9–10' }] },
    { text: 'Second stage: birth expected within 3 h of active pushing in first labours and 2 h in later labours. NICE: reassess at 1 h (30 min if parous), senior review at 2 h (1 h if parous). No fundal pressure; no routine episiotomy.', refs: [{ guidelineId: W, locator: 'Recs 33, 39, 40' }, { guidelineId: N, locator: '1.9.16, 1.9.25–1.9.28' }] },
    { text: 'Third stage: oxytocin 10 IU IM immediately after birth (after ruling out another baby); misoprostol 600 mcg orally if oxytocin is not available. Controlled cord traction; cord clamping not earlier than 1 minute. Prolonged third stage: over 30 min with active management.', refs: [{ guidelineId: W, locator: 'Recs 41–45' }, { guidelineId: U, locator: 'pp. 2–5' }, { guidelineId: N, locator: '1.10.11, 1.10.14, 1.10.20' }] },
    { text: 'Newborn: skin-to-skin in the first hour, early breastfeeding, vitamin K 1 mg IM, delay bathing at least 24 h; do not suction a baby born through clear fluid who is breathing.', refs: [{ guidelineId: W, locator: 'Recs 47–51' }] },
  ],
  sections: [
    {
      id: 'pelvis',
      title: 'The Pelvis',
      icon: 'classification',
      body: [
        {
          heading: 'Pelvic types (Caldwell–Moloy)',
          text: 'The back half decides the type; the front half only gives a tendency. Shape alone does not decide the mode of birth: progress in labour does.',
          refs: [{ guidelineId: 'williams-obs-24', locator: 'Ch 2, pp.33–34' }],
          update: { date: '2026-12-31', guidelineId: 'williams-obs-24' },
          figure: {
            src: 'fig-pelvic-types.svg',
            dark: 'fig-pelvic-types.dark.svg',
            alt: 'Four pelvic inlets seen from above: gynecoid almost round, android heart-shaped, anthropoid long from front to back, platypelloid flat and wide',
            credit: { text: 'Drawn for ObGynVault. Facts from Williams Obstetrics 24e, Ch 2, pp.33–34.' },
          },
        },
        {
          heading: 'Pelvic planes',
          text: 'Obstetric conjugate = diagonal conjugate (measured on examination) minus 1.5–2 cm.',
          refs: [{ guidelineId: 'williams-obs-24', locator: 'Ch 2, pp.32–33' }],
          update: { date: '2026-12-31', guidelineId: 'williams-obs-24' },
          table: {
            compact: true,
            columns: ['Plane', 'Diameter', 'Normal'],
            rows: [
              ['Inlet', 'Obstetric conjugate', '10 cm or more'],
              ['Inlet', 'Transverse', 'About 13 cm'],
              ['Midpelvis', 'Interspinous (smallest)', '10 cm or more'],
              ['Midpelvis', 'Front to back', '11.5 cm or more'],
              ['Outlet', 'Pubic arch angle', '90–100°'],
            ],
          },
        },
      ],
    },
    {
      id: 'definition',
      title: 'Stages and Expected Duration',
      icon: 'definition',
      body: [
        { text: 'Definitions and durations differ slightly between WHO and NICE.', refs: [{ guidelineId: W, locator: 'Recs 5, 6, 33' }, { guidelineId: N, locator: '1.8.1, 1.8.36, 1.9.1, 1.9.25–1.9.28' }],
          table: {
            columns: ['Stage', 'WHO 2018', 'NICE NG235'],
            rows: [
              ['Latent first stage', 'Up to 5 cm; length varies widely', 'Up to 4 cm, with some cervical change'],
              ['Active / established first stage', 'From 5 cm; usually under 12 h (first labour), under 10 h (later)', 'From 4 cm; average about 8 h (first), 5 h (later); unlikely over 18 h and 12 h'],
              ['Second stage', 'Usually within 3 h (first), 2 h (later)', 'Birth expected within 3 h (first), 2 h (later) of active pushing'],
              ['Third stage', '–', 'Prolonged if over 30 min (active) or 60 min (physiological)'],
            ],
          },
        },
      ],
    },
    {
      id: 'monitoring',
      title: 'Admission and Monitoring',
      icon: 'monitoring',
      body: [
        { heading: 'Active first stage', text: 'Observations in the active first stage.', refs: [{ guidelineId: N, locator: '1.8.19–1.8.20' }, { guidelineId: N229, locator: '1.2.9–1.2.10' }, { guidelineId: DJ, locator: 'Partograph job aid' }, { guidelineId: L, locator: 'Sections 3–5' }],
          table: {
            columns: ['What', 'NICE', 'Dakshata partograph / WHO LCG'],
            rows: [
              ['FHR', 'IA ≥1 min after a contraction, every 15 min (every 5 min in second stage)', 'Every 30 min (LCG: every 5 min in second stage)'],
              ['Contractions', 'Every 30 min', 'Every 30 min'],
              ['Maternal pulse', 'Every hour', 'Every 30 min'],
              ['Temperature, BP', 'Every 4 h (with respiratory rate)', 'Every 4 h'],
              ['Vaginal examination', 'Every 4 h, sooner if concern', 'Every 4 h (cervix plotted)'],
            ],
          },
        },
        { heading: 'On admission', text: 'Listen to the fetal heart with a Doppler or Pinard. Routine CTG, clinical pelvimetry, perineal shaving and enema are not recommended (WHO). Dakshata admission checklist: counsel on companion support, early breastfeeding and no pre-lacteal feeds; no oxytocin for unnecessary induction or augmentation; refer for bleeding, high fever, severe headache or blurred vision, or convulsions.', refs: [{ guidelineId: W, locator: 'Recs 11–15' }, { guidelineId: DJ, locator: 'Check-1' }] },
        { text: 'Do a risk assessment every hour and move to obstetric-led care if new risks appear. Continuous CTG is for women with risk factors (see Intrapartum Fetal Monitoring).', refs: [{ guidelineId: N, locator: '1.8.20' }, { guidelineId: W, locator: 'Rec 17' }] },
      ],
    },
    {
      id: 'progress',
      title: 'Assessing Progress: LCG and Partograph',
      icon: 'classification',
      body: [
        { text: 'WHO no longer recommends the 1 cm/hour alert line as a marker of normal progress or to flag women at risk. The WHO Labour Care Guide (2020) instead sets the longest time the cervix should stay at each dilatation in the active phase.', refs: [{ guidelineId: W, locator: 'Recs 7–8' }, { guidelineId: L, locator: 'Section 5' }],
          table: {
            caption: 'WHO LCG: alert if no progress for this long',
            columns: ['Dilatation', '5 cm', '6 cm', '7 cm', '8 cm', '9 cm', 'Second stage'],
            rows: [['Time limit', '6 h', '5 h', '3 h', '2.5 h', '2 h', '3 h (first labour), 2 h (later)']],
          },
        },
        { text: 'Indian public facilities (Dakshata): plot from 4 cm in the active phase, first record on the alert line; normal is on or left of it; refer to an FRU when it moves to the right; the action line is 4 h to the right and birth should happen before it is crossed.', refs: [{ guidelineId: D, locator: 'Session 1.11' }] },
        { text: 'Do not accelerate labour with oxytocin or caesarean before 5 cm if mother and baby are well (WHO). Both charts are built into the Labour Room tool.', refs: [{ guidelineId: W, locator: 'Rec 9' }] },
        {
          heading: 'Station',
          text: '0 means the lowest bony part of the head is level with the ischial spines; each step is 1 cm. +5 is the head visible at the vaginal opening. Caput and moulding can make the head feel lower than it is.',
          refs: [{ guidelineId: 'williams-obs-24', locator: 'Ch 22, p.449' }],
          update: { date: '2026-12-31', guidelineId: 'williams-obs-24' },
          figure: {
            src: 'fig-labour-station.svg',
            dark: 'fig-labour-station.dark.svg',
            alt: 'Front view of the fetal head in the pelvis with station marked from minus 5 at the inlet, through 0 at the ischial spines, to plus 5 at the vaginal opening',
            credit: { text: 'Drawn for ObGynVault. Facts from Williams Obstetrics 24e, Ch 22, p.449.' },
          },
        },
        {
          heading: 'Head diameters',
          text: 'A well-flexed head presents its smallest diameter (9.5 cm). If it extends to a brow, the diameter becomes 12.5 cm and usually will not pass at term.',
          refs: [{ guidelineId: 'williams-obs-24', locator: 'Ch 22, p.441' }],
          update: { date: '2026-12-31', guidelineId: 'williams-obs-24' },
          figure: {
            src: 'fig-head-diameters.svg',
            dark: 'fig-head-diameters.dark.svg',
            alt: 'Side view of the fetal head with three diameters: suboccipitobregmatic 9.5 cm, occipitofrontal 11.5 cm, occipitomental 12.5 cm',
            credit: { text: 'Drawn for ObGynVault. Facts from Williams Obstetrics 24e, Ch 7, p.140; Ch 22, p.441.' },
          },
        },
        {
          heading: 'How the head moves (occiput anterior)',
          text: 'Use this to work out which step is failing when descent stops.',
          refs: [{ guidelineId: 'williams-obs-24', locator: 'Ch 22, pp.439–443' }],
          update: { date: '2026-12-31', guidelineId: 'williams-obs-24' },
          table: {
            columns: ['Movement', 'What happens'],
            rows: [
              ['1. Engagement', 'Widest part of the head (BPD, 9.5 cm) passes the pelvic inlet'],
              ['2. Descent', 'Continues throughout; needs contractions and, later, pushing'],
              ['3. Flexion', 'Chin goes to chest, so the smallest diameter leads'],
              ['4. Internal rotation', 'Occiput turns towards the symphysis, usually by the time the head reaches the pelvic floor'],
              ['5. Extension', 'Base of the occiput pivots under the symphysis and the head is born'],
              ['6. External rotation', 'Head turns back to line up with the shoulders'],
              ['7. Expulsion', 'Anterior shoulder, then posterior shoulder, then the body'],
            ],
          },
        },
        {
          heading: 'Position of the head',
          text: 'About two thirds of vertex presentations lie with the occiput on her left. If caput hides the sutures, confirm with a quick scan before any instrument.',
          refs: [{ guidelineId: 'williams-obs-24', locator: 'Ch 22, p.437' }],
          update: { date: '2026-12-31', guidelineId: 'williams-obs-24' },
          figure: {
            src: 'fig-fetal-positions.svg',
            dark: 'fig-fetal-positions.dark.svg',
            alt: 'Eight views of the fetal head on vaginal examination: OA, LOA, LOT, LOP, OP, ROP, ROT and ROA, with the triangular posterior fontanelle pointing to the occiput',
            credit: { text: 'Drawn for ObGynVault. Facts from Williams Obstetrics 24e, Ch 22, p.437.' },
          },
        },
      ],
    },
    {
      id: 'first-stage-care',
      title: 'First Stage: Care',
      icon: 'management',
      lead: {
        title: 'Do',
        refs: [{ guidelineId: W, locator: 'Recs 3, 19–22, 24–25' }, { guidelineId: N, locator: '1.8.17–1.8.18' }, { guidelineId: W, locator: 'Recs 23, 27–32' }, { guidelineId: N, locator: '1.8.39–1.8.40' }],
        tiles: [
          { value: 'Companion', label: 'of her choice, throughout' },
          { value: 'Eat and drink', label: 'Fluids and light food' },
          { value: 'Move', label: 'Any upright position' },
          { value: 'Pain relief', label: 'When she asks' },
          { value: 'No routine', label: 'Amniotomy, antispasmodics or IV fluids to speed labour' },
        ],
      },
      body: [
        { heading: 'Do', text: 'Companion of choice throughout. Oral fluids and light food. Mobility and any upright position she likes (not flat on her back). Pain relief on request: epidural, parenteral opioids, relaxation, massage or warm packs.', refs: [{ guidelineId: W, locator: 'Recs 3, 19–22, 24–25' }, { guidelineId: N, locator: '1.8.17–1.8.18' }] },
        { heading: 'Do not', text: 'No routine amniotomy alone, early amniotomy with oxytocin, or the "active management of labour" package to prevent delay; no oxytocin to prevent delay with an epidural; no antispasmodics; no IV fluids to shorten labour; no pain relief given only to prevent delay.', refs: [{ guidelineId: W, locator: 'Recs 23, 27–32' }, { guidelineId: N, locator: '1.8.39–1.8.40' }] },
      ],
    },
    {
      id: 'delay-first-stage',
      title: 'Delay in the First Stage',
      icon: 'management',
      body: [
        {
          text: 'Stepwise approach (NICE NG235). Before oxytocin, check contractions, position, descent and signs of obstruction.',
          refs: [{ guidelineId: N, locator: '1.8.41–1.8.50' }],
          flow: {
            caption: 'Suspected delay in established first stage',
            steps: [
              { title: 'Suspect delay', text: 'Under 2 cm in 4 h (or slowing in a parous woman). Assess contractions, descent, position; support, hydration, pain relief.', tone: 'start' },
              { title: 'VE again in 2 h', tone: 'decision', branches: [
                { when: 'Progress 1 cm or more', then: 'Continue routine care' },
                { when: 'Under 1 cm, membranes intact', then: 'Consider amniotomy; VE again in 2 h' },
              ] },
              { title: 'Still no progress', text: 'Diagnose delay; transfer to obstetric-led care. Obstetrician assesses (abdomen, VE) and considers oxytocin; continuous CTG.', tone: 'action' },
            ],
          },
        },
        { heading: 'Oxytocin in India (MoHFW)', text: 'Augment only for delay due to inadequate contractions (fewer than 3 in 10 min, each under 40 s) after ruling out CPD, malpresentation or malposition, scarred uterus and fetal distress, and only where caesarean can be done. Not with good contractions and prolonged labour, as obstruction is likely. Never misoprostol for augmentation. Amniotomy with oxytocin is acceptable; avoid amniotomy in HIV.', refs: [{ guidelineId: U, locator: 'pp. 9–10' }] },
        { text: 'MoHFW regimen (same as for induction): 2.5 IU in 500 mL at 10 drops/min, increase by 10 drops/min every 30 min until 3 contractions in 10 min each over 40 s, maximum 60 drops/min; then 5 IU in 500 mL from 30 drops/min. Hyperstimulation: stop oxytocin and give terbutaline 250 mcg IV slowly over 5 min. Monitor FHR and contractions continuously.', refs: [{ guidelineId: U, locator: 'pp. 7–8, 10' }] },
      ],
    },
    {
      id: 'second-stage',
      title: 'Second Stage',
      icon: 'delivery',
      body: [
        { text: 'Timings from the start of active pushing (NICE).', refs: [{ guidelineId: N, locator: '1.9.25–1.9.28' }],
          table: {
            columns: ['', 'Reassess (VE, consider amniotomy)', 'Senior review if birth not imminent', 'Birth expected within'],
            rows: [
              ['First labour', '1 h', '2 h', '3 h'],
              ['Later labour', '30 min', '1 h', '2 h'],
            ],
          },
        },
        { text: 'Passive second stage: fully dilated without pushing (with an epidural it may last up to 2 h). Active second stage: baby visible, or pushing with full dilatation. Offer a VE every hour in the active second stage.', refs: [{ guidelineId: N, locator: '1.9.1, 1.9.3' }] },
        { text: 'Let her push with her own urge in any position; with an epidural, delaying pushing 1–2 h is reasonable where facilities allow. Use warm compresses and perineal techniques to reduce trauma. No routine or liberal episiotomy; no manual fundal pressure.', refs: [{ guidelineId: W, locator: 'Recs 34–40' }, { guidelineId: N, locator: '1.9.9–1.9.16' }] },
        { text: 'If an episiotomy is needed: mediolateral from the fourchette, usually to the right, at 45–60 degrees to the vertical, with effective analgesia first unless the baby is in acute compromise.', refs: [{ guidelineId: N, locator: '1.9.21–1.9.23' }] },
        { text: 'Oxytocin in a delayed second stage only after obstetric assessment of the baby and exclusion of obstruction; increase no more than every 30 min to 3–4 contractions in 10 min, with obstetric review every 15–30 min. If birth must be expedited, see Assisted Vaginal Birth.', refs: [{ guidelineId: N, locator: '1.9.31–1.9.34' }] },
      ],
    },
    {
      id: 'third-stage',
      title: 'Third Stage (AMTSL)',
      icon: 'drug',
      lead: {
        title: 'Third stage',
        refs: [{ guidelineId: W, locator: 'Recs 41–42' }, { guidelineId: U, locator: 'pp. 3, 5' }, { guidelineId: U, locator: 'pp. 2–3, 5, 12–13' }, { guidelineId: W, locator: 'Recs 44–46' }, { guidelineId: N, locator: '1.10.14–1.10.15' }, { guidelineId: DJ, locator: 'Normal delivery checklist' }, { guidelineId: N, locator: '1.10.20–1.10.28' }],
        tiles: [
          { value: '10 IU IM', label: 'Oxytocin right after birth' },
          { value: '600 mcg oral', label: 'Misoprostol if no oxytocin' },
          { value: '1 minute', label: 'Clamp the cord no earlier' },
          { value: '30 min', label: 'Placenta not out with active management: prolonged' },
        ],
      },
      body: [
        { text: 'Give a uterotonic at every birth to prevent PPH (WHO). Oxytocin 10 IU IM immediately after birth, after ruling out another baby, is the uterotonic of choice; do not give it as an IV bolus (MoHFW).', refs: [{ guidelineId: W, locator: 'Recs 41–42' }, { guidelineId: U, locator: 'pp. 3, 5' }] },
        { text: 'No oxytocin or no cold chain (sub-centre, PHC): misoprostol 600 mcg orally. Methylergometrine IM only if neither is available, and never with pre-eclampsia, eclampsia or hypertension.', refs: [{ guidelineId: U, locator: 'pp. 2–3, 5, 12–13' }] },
        { text: 'NICE options: oxytocin 10 IU IM, or 5 IU slow IV over 3–5 min if she had oxytocin in labour, or oxytocin 5 IU with ergometrine 500 mcg IM.', refs: [{ guidelineId: N, locator: '1.10.11–1.10.12' }] },
        { text: 'Clamp the cord no earlier than 1 minute after birth (WHO, NICE), and before 5 minutes if doing controlled cord traction (NICE). Clamp at once if the baby needs resuscitation. Controlled cord traction only after oxytocin and signs of separation. Sustained uterine massage after oxytocin is not recommended (WHO).', refs: [{ guidelineId: W, locator: 'Recs 44–46' }, { guidelineId: N, locator: '1.10.14–1.10.15' }, { guidelineId: DJ, locator: 'Normal delivery checklist' }] },
        { heading: 'Retained placenta', text: 'Prolonged third stage: not delivered within 30 min with active management (60 min physiological). Secure IV access; do not use umbilical vein agents or routine IV oxytocics unless she is bleeding heavily; manual removal only under anaesthesia.', refs: [{ guidelineId: N, locator: '1.10.20–1.10.28' }] },
        { text: 'For excessive bleeding, see Postpartum Haemorrhage.', refs: [{ guidelineId: N, locator: '1.10.4' }] },
      ],
    },
    {
      id: 'newborn',
      title: 'Immediate Newborn Care',
      icon: 'followup',
      lead: {
        title: 'First hour',
        refs: [{ guidelineId: W, locator: 'Recs 47–51' }, { guidelineId: DJ, locator: 'Normal delivery checklist' }],
        tiles: [
          { value: 'Dry and warm', label: 'Skin-to-skin in the first hour' },
          { value: 'Breastfeed', label: 'As soon as stable' },
          { value: '1 mg IM', label: 'Vitamin K' },
          { value: '24 h', label: 'Delay the bath' },
        ],
      },
      body: [
        { text: 'Dry and keep warm, skin-to-skin on the mother in the first hour, breastfeeding as soon as stable, vitamin K 1 mg IM, bathing delayed at least 24 h (at least 6 h if culturally needed). Do not suction the mouth or nose of a baby born through clear fluid who is breathing.', refs: [{ guidelineId: W, locator: 'Recs 47–51' }, { guidelineId: DJ, locator: 'Normal delivery checklist' }] },
      ],
    },
  ],
  positions: [
    {
      domain: 'Start of the active first stage',
      entries: [
        { guidelineId: W, text: '5 cm.', locator: 'Rec 5' },
        { guidelineId: N, text: '4 cm, with regular contractions.', locator: '1.8.1' },
        { guidelineId: D, text: 'Partograph from 4 cm.', locator: 'Session 1.11' },
      ],
    },
    {
      domain: 'Marker of slow progress',
      entries: [
        { guidelineId: L, text: 'Time limit at each dilatation (6 h at 5 cm to 2 h at 9 cm).', locator: 'Section 5' },
        { guidelineId: N, text: 'Under 2 cm in 4 h.', locator: '1.8.42' },
        { guidelineId: D, text: 'Crossing the 1 cm/h alert line: refer to FRU; action line 4 h to the right.', locator: 'Session 1.11' },
      ],
    },
    {
      domain: 'Cord clamping',
      entries: [
        { guidelineId: W, text: 'Not earlier than 1 min.', locator: 'Rec 44' },
        { guidelineId: N, text: 'Not before 1 min; before 5 min if doing CCT.', locator: '1.10.14' },
        { guidelineId: DJ, text: 'When pulsation stops; at once if not breathing.', locator: 'Normal delivery checklist' },
      ],
    },
  ],
  editorNote:
    'Sources read on 5 Dec 2026 through a summarising fetch tool; check wording against the originals. WHO 2018 was read from the executive summary (recommendation numbers only, no page numbers). NICE NG235 recommendations 1.8 to 1.10 were read from the NICE PDF and web chapter. The LCG time limits are the ones already used in the Labour Room tool (read in full on 4 Dec 2026). MoHFW Dakshata job aids were read up to about 90% of the booklet; the uterotonics guidance note (Sept 2015) was read in full. No FOGSI or ICOG guideline on normal labour care was found. Dakshata clamps the cord when pulsation stops, which differs from the timed WHO and NICE advice. The MoHFW oxytocin regimen is quoted from the 2015 note; confirm against the current state protocol.',
};
