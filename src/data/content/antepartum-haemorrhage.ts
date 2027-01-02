import type { Topic } from '@/types/content';

/**
 * DRAFT, pending clinician verification. Management-first.
 * Written 2026-11-28 from FOGSI Focus APH (2010), FOGSI–ICOG GCPR placenta previa/PAS (2024), RCOG GTG 27a and 27b (2018),
 * NHS GG&C APH 1036 (2026) and Frimley Health APH (2023) (both based on RCOG GTG 63), AAFP 2025 (abstract + SORT).
 * RCOG GTG 63 itself not read; FOGSI abruption chapter cut off.
 */
const FF = 'fogsi-focus-aph-2010';
const FP = 'fogsi-pas-gcpr';
const R27a = 'rcog-gtg-27a';
const R26 = 'rcog-gtg-27a-2026';
const R27b = 'rcog-gtg-27b';
const GG = 'nhs-ggc-aph-1036';
const FR = 'frimley-aph-2023';
const AF = 'aafp-lpb-2025';

export const antepartumHaemorrhage: Partial<Topic> = {
  status: 'draft',
  pictureFirst: true,
  updatedAt: '2027-01-02',
  overview:
    'APH is bleeding from the genital tract from 24+0 weeks until birth. Resuscitate the mother first, quantify loss (spotting, minor under 50 mL, major 50–1000 mL, massive over 1000 mL or shock), and never do a digital vaginal examination until placenta praevia is excluded on scan. Take FBC and group and save (crossmatch for major or massive bleeds), Kleihauer and anti-D for Rh-negative women, CTG from 26 weeks, steroids if preterm birth is likely and MgSO4 for neuroprotection when delivery is imminent at early gestations. Deliver immediately if the mother or fetus is compromised. Plan delivery of uncomplicated praevia at 36+0–37+0 weeks (RCOG; FOGSI 2010: at 37 completed weeks), earlier (34+0–36+6) after bleeding; vasa praevia by caesarean at 34–36 weeks.',
  keyPoints: [
    { text: 'Classify blood loss: spotting; minor under 50 mL that has settled; major 50–1000 mL without shock; massive over 1000 mL and/or clinical shock.', refs: [{ guidelineId: GG }, { guidelineId: FR }] },
    { text: 'No digital vaginal examination until the placental site is known; scan first, then speculum.', refs: [{ guidelineId: GG }, { guidelineId: FR }, { guidelineId: FF, locator: 'Placenta praevia' }, { guidelineId: AF, locator: 'SORT (C)' }] },
    { text: 'Mother first: resuscitate, then decide on delivery. Deliver immediately by caesarean if there is maternal or fetal compromise.', refs: [{ guidelineId: FR }, { guidelineId: GG }] },
    { text: 'Rh-negative women who bleed: Kleihauer and anti-D. FOGSI 2024: 300 µg (standard dose if Kleihauer unavailable).', refs: [{ guidelineId: FP, locator: 'p.5 (Grade D)' }, { guidelineId: GG }, { guidelineId: AF, locator: 'SORT (C)' }] },
    { text: 'Placenta praevia or low-lying placenta: RCOG 2026 tailors timing to symptoms, with planned birth no later than 37+6 weeks (2018: 36+0–37+0). FOGSI 2010: planned caesarean at 37 completed weeks.', update: { date: '2026-12-17', guidelineId: R26 }, refs: [{ guidelineId: R26, locator: 'Key recommendations; §6.1' }, { guidelineId: FF, locator: 'Placenta praevia' }] },
    { text: 'Tocolysis in praevia only for up to 48 h to allow steroids; not to prolong pregnancy when delivery is indicated.', update: { date: '2026-12-17', guidelineId: R26 }, refs: [{ guidelineId: R26, locator: '§5.2.2 (C)' }] },
    { text: 'Vasa praevia: consider admission from 30–32 weeks, steroids from 32 weeks, planned caesarean at 34–36 weeks; if membranes rupture or labour starts, caesarean without delay.', refs: [{ guidelineId: R27b }] },
  ],
  sections: [
    {
      id: 'first-response',
      title: 'APH: First Response',
      icon: 'emergency',
      body: [
        {
          text: 'Initial pathway (NHS guidelines based on RCOG GTG 63).',
          refs: [{ guidelineId: GG }, { guidelineId: FR }],
          flow: {
            caption: 'Antepartum haemorrhage: first response',
            steps: [
              { title: 'Assess mother first; estimate blood loss', text: 'Weigh pads. Spotting / minor (under 50 mL) / major (50–1000 mL) / massive (over 1000 mL or shock).' },
              { title: 'Major or massive', text: 'Two 16G cannulae, high-flow oxygen, left lateral tilt; FBC, coagulation, fibrinogen, U&E, LFTs, crossmatch 4 units; O-negative or group-specific blood if needed; think DIC.', tone: 'urgent' },
              { title: 'Scan for placental site before any digital VE', text: 'Speculum examination. CTG from 26 weeks.' },
              { title: 'Maternal or fetal compromise?', tone: 'decision', branches: [
                { when: 'Yes', then: 'Deliver now, usually caesarean with consultant present' },
                { when: 'No, preterm', then: 'Admit; steroids; MgSO4 4 g IV then 1 g/hour if under 30+0 and delivery imminent; anti-D if Rh-negative' },
                { when: 'No, 37 weeks or more', then: 'Consider expediting delivery' },
              ] },
            ],
          },
        },
        {
          heading: 'Birth plan by cause',
          text: 'Where and when to deliver once the cause is known (details in each section below).',
          refs: [{ guidelineId: FR }, { guidelineId: GG }, { guidelineId: R26, locator: '§6.1 (A)' }, { guidelineId: R27a, locator: '§4.8' }, { guidelineId: FF }, { guidelineId: R27b, locator: 'GPP, D' }],
          update: { date: '2027-01-02', guidelineId: R26 },
          table: {
            columns: ['Situation', 'Plan'],
            rows: [
              ['Any APH with maternal or fetal compromise', 'Deliver now, usually caesarean, consultant present'],
              ['Abruption, live fetus', 'Emergency caesarean with senior staff'],
              ['Abruption, fetal death, mother stable', 'Consider vaginal birth; check for DIC'],
              ['Placenta praevia, no bleeding', 'RCOG 2026: no later than 37+6 weeks. FOGSI 2010: caesarean at 37 weeks'],
              ['Praevia with previous bleed or preterm risk', 'RCOG 2018: consider 34+0 to 36+6 weeks'],
              ['Vasa praevia', 'Planned caesarean at 34–36 weeks; if membranes rupture or labour starts, caesarean without delay'],
              ['Stopped bleeding, stable, 37 weeks or more', 'Consider expediting delivery'],
            ],
          },
        },
        { heading: 'Investigations', text: 'Minor: FBC, group and save, Kleihauer if Rh-negative. Major: add coagulation screen and crossmatch 4 units. Massive: crossmatch 4 units, clotting, U&E, LFTs, Kleihauer if Rh-negative.', refs: [{ guidelineId: FR }, { guidelineId: GG }] },
        { heading: 'Fluids', text: 'GG&C: crystalloid up to 2 L, colloid up to 1.5 L. Frimley: 2 L Plasma-Lyte plus 1–2 L colloid; transfuse early (O-negative or group-specific, cell salvage).', refs: [{ guidelineId: GG }, { guidelineId: FR }] },
        { heading: 'Who stays in', text: 'Anything heavier than spotting, or ongoing bleeding, stays in hospital. Spotting that has stopped, with praevia excluded, can go home. After a major bleed, discharge is a consultant decision once bleeding has stopped and observations are normal for at least 24 hours.', refs: [{ guidelineId: GG }, { guidelineId: FR }] },
        { heading: 'Steroids & MgSO4', text: 'Steroids if preterm birth is expected (Frimley: 24–34+6 weeks, consider 22+3–23+6; AAFP: 24–34 weeks); do not delay emergency delivery for them. MgSO4 for fetal neuroprotection under 30+0 weeks (GG&C), without delaying delivery if the mother is compromised.', refs: [{ guidelineId: FR }, { guidelineId: AF, locator: 'SORT (A)' }, { guidelineId: GG }] },
        { heading: 'Magnesium sulphate dose', text: 'NICE: 4 g IV over 15 minutes, then 1 g/hour until birth or for 24 hours, whichever is sooner. FIGO: 4 g IV over 20–30 minutes, then 1 g/hour; stop after 24 hours if undelivered. Monitor for toxicity at least 4-hourly.', refs: [{ guidelineId: 'nice-ng25', locator: 'Magnesium sulfate for neuroprotection' }, { guidelineId: 'figo-mgso4-2021', locator: 'Section 4' }], update: { date: '2026-12-02', guidelineId: 'figo-mgso4-2021' } },
        { heading: 'After birth', text: 'Active management of the third stage; anticipate PPH.', refs: [{ guidelineId: FR }] },
      ],
    },
    {
      id: 'praevia',
      title: 'Placenta Praevia',
      icon: 'management',
      body: [
        { heading: 'Diagnosis', text: 'Screen for placenta previa at the 18–22 week scan; do not diagnose before 18–20 weeks. Follow-up scan including TVS at 32 weeks; if still low-lying and asymptomatic, repeat TVS at about 36 weeks to plan mode of delivery. Low-lying: edge under 20 mm from the os.', refs: [{ guidelineId: FP, locator: 'pp.3–4' }, { guidelineId: R27a, locator: '§4.2–4.3 (D)' }], update: { date: '2026-12-25', guidelineId: FP }, figure: { src: 'photo-low-placenta-tvs.webp', alt: 'Transvaginal ultrasound with two red markers, at the internal os and at the lower edge of the placenta, 1.34 cm apart', caption: 'Low-lying placenta on TVS: edge 1.34 cm from the internal os (red markers). Cropped to the lower image.', credit: { text: 'Sadek et al., BMC Pregnancy Childbirth 2018', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6278013/', licence: 'CC BY 4.0' } } },
        { heading: 'Where', text: 'RCOG and FOGSI 2024: individualise admission. FOGSI 2010: major praevia with any bleeding admitted from 34 weeks; outpatient care reasonable in selected women after a first bleed. AAFP: no routine bed rest.', refs: [{ guidelineId: R27a, locator: '§4.4' }, { guidelineId: FP, locator: 'p.5' }, { guidelineId: FF }, { guidelineId: AF, locator: 'SORT (C)' }] },
        { heading: 'Steroids & tocolysis', text: 'RCOG 2026: offer steroids between 24+0 and 34+6 weeks when preterm birth is expected, and magnesium sulphate up to 30+0 weeks (2018: one course at 34+0–35+6). Tocolysis may be considered for 48 h to allow steroids. A cervical length of 30 mm or less at 28–34 weeks is linked to antenatal bleeding. Cerclage is not recommended.', update: { date: '2026-12-17', guidelineId: R26 }, refs: [{ guidelineId: R26, locator: '§5.2.2–5.2.3, 5.1.2' }, { guidelineId: FP, locator: 'p.5 (GPP)' }] },
        { heading: 'Optimise', text: 'Correct anaemia to keep Hb above 11 g/dL. Liaise with the transfusion lab; rapid infusers and fluid warmers available. FOGSI 2010: crossmatch at least 4 units, available in theatre. Regional anaesthesia is not contraindicated. RCOG 2026: intraoperative cell salvage is beneficial and safe in praevia, especially if blood is declined.', update: { date: '2026-12-17', guidelineId: R26 }, refs: [{ guidelineId: FP, locator: 'pp.5–6' }, { guidelineId: R26, locator: '§7.3 (B)' }, { guidelineId: R27a, locator: '§6.3' }, { guidelineId: FF }] },
        {
          text: 'Timing of delivery.',
          refs: [{ guidelineId: R26, locator: '§6.1 (A), 10.2 (GPP), Key recommendations' }, { guidelineId: R27a, locator: '§4.8' }, { guidelineId: FF }, { guidelineId: FP, locator: 'pp.6, 8–9' }],
          update: { date: '2027-01-02', guidelineId: R26 },
          table: {
            columns: ['Situation', 'Timing'],
            rows: [
              ['Uncomplicated praevia', 'RCOG 2026: no later than 37+6 weeks. FOGSI 2010: caesarean at 37 completed weeks'],
              ['Previous bleeding or other preterm risk', 'RCOG 2018: consider 34+0–36+6 weeks'],
              ['Heavy or uncontrolled bleeding, non-reassuring fetal status, maternal instability', 'Deliver now (FOGSI 2024, Grade C)'],
              ['Placenta accreta spectrum', 'FOGSI: 35+0–36+6 weeks. RCOG 2026 gives both 35+0–36+6 and 36+1–37+0. Dedicated team (see PAS topic)'],
            ],
          },
        },
        { heading: 'Mode', text: 'RCOG: no fixed mm cut-off; decide on clinical background and her wishes (vaginal birth succeeds in 56–93% with the edge 10–20 mm from the os). FOGSI 2010: edge under 2 cm usually means caesarean; vaginal birth only for minor praevia with the head engaged.', refs: [{ guidelineId: R27a, locator: '§4.9 (D)' }, { guidelineId: FF }] },
      ],
    },
    {
      id: 'abruption',
      title: 'Placental Abruption',
      icon: 'emergency',
      body: [
        {
          heading: 'Clinical grading',
          text: 'Visible bleeding does not match severity: any class can have little or no bleeding.',
          refs: [{ guidelineId: 'statpearls-abruption', locator: 'Classification' }],
          update: { date: '2026-12-25', guidelineId: 'statpearls-abruption' },
          table: {
            columns: ['Class', 'Mother', 'Fetus'],
            rows: [
              ['0 (no symptoms)', 'Found after birth: clot on the placenta', '–'],
              ['1 (mild)', 'Slight uterine tenderness; normal pulse and BP', 'No distress'],
              ['2 (moderate)', 'Marked tenderness, tetanic contractions, tachycardia, postural BP drop, low fibrinogen', 'Distress'],
              ['3 (severe)', 'Board-like uterus, shock, low fibrinogen and coagulopathy', 'Death'],
            ],
          },
        },
        { text: 'Suspected abruption with a live fetus: emergency caesarean with senior staff. With fetal death, consider vaginal birth if the mother is stable. (Frimley flowchart; reading of the chart, to verify.)', refs: [{ guidelineId: FR }] },
        { text: 'Consider DIC: coagulation screen, fibrinogen and early haematology input. Kleihauer for Rh-negative women.', refs: [{ guidelineId: GG }, { guidelineId: FF }] },
        { text: 'After abruption or unexplained APH: consultant-led care with serial growth scans.', refs: [{ guidelineId: GG }] },
        {
          heading: 'Revealed or concealed',
          text: 'Visible bleeding can be far less than the real loss. Judge by pulse, BP, uterine tone and the fetal heart.',
          refs: [{ guidelineId: 'williams-obs-24', locator: 'Ch 41, p.793' }],
          update: { date: '2026-12-31', guidelineId: 'williams-obs-24' },
          figure: { src: 'photo-abruption.webp', alt: 'Left, ultrasound with arrows around a clot behind the placenta. Right, the delivered placenta with a large dark clot stuck to its maternal side', caption: '(A) Clot behind the placenta on ultrasound. (B) The same clot on the maternal surface after birth.', credit: { text: 'Moukit et al., Pan Afr Med J 2020', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7380867/', licence: 'CC BY 4.0' } },
        },
      ],
    },
    {
      id: 'vasa',
      title: 'Vasa Praevia',
      icon: 'delivery',
      body: [
        {
          heading: 'Types',
          text: 'Three types, by where the bare vessels come from. Type 1 is the most common.',
          refs: [{ guidelineId: 'lit-oyelese-vasa-2023', locator: 'Classification' }],
          update: { date: '2026-12-25', guidelineId: 'lit-oyelese-vasa-2023' },
          table: { columns: ['Type', 'Where the bare vessels run'], rows: [['1: velamentous cord', 'From a cord inserted in the membranes to the placental edge'], ['2: two-lobed placenta', 'Between the lobes (bilobed or succenturiate)'], ['3: boomerang', 'Leave one edge of the placenta and return to another']] },
        },
        { heading: 'Vasa praevia on scan', text: 'Transvaginal scan with colour Doppler.', refs: [{ guidelineId: 'lit-oyelese-vasa-2023' }], update: { date: '2026-12-25', guidelineId: 'lit-oyelese-vasa-2023' }, figure: { src: 'photo-vasa-praevia-doppler.webp', alt: 'Transvaginal colour Doppler showing a fetal vessel running between the fetal head and the cervix', caption: 'Fetal vessels (colour) under the membranes, crossing the internal os at 33 weeks. H = fetal head. Cropped.', credit: { text: 'Li et al., BMC Pregnancy Childbirth 2023', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10548614/', licence: 'CC BY 4.0' } } },
        { text: 'No universal screening; targeted mid-pregnancy screening in higher-risk pregnancies. Combined transabdominal and transvaginal colour Doppler; confirm persistence in the third trimester (follow-up scan at 32 weeks suggested).', refs: [{ guidelineId: R27b, locator: 'D, GPP' }] },
        { text: 'Prophylactic admission from 30–32 weeks is individual. Steroids from 32 weeks. Planned caesarean before labour at 34–36 weeks.', refs: [{ guidelineId: R27b, locator: 'GPP, D' }] },
        { text: 'Rupture of membranes or labour at a viable gestation: caesarean without delay; do not delay to confirm the diagnosis. Have neonatal resuscitation including transfusion ready.', refs: [{ guidelineId: R27b, locator: 'D, B, GPP' }] },
        { text: 'FOGSI 2010: if fetal distress or death follows a minor bleed, test the blood for fetal origin (Kleihauer on the discharged blood). RCOG notes bedside tests are often not timely.', refs: [{ guidelineId: FF }, { guidelineId: R27b }] },
      ],
    },
  ],
  positions: [
    {
      domain: 'Delivery of uncomplicated praevia',
      entries: [
        { guidelineId: FF, text: 'Planned caesarean at 37 completed weeks.' },
        { guidelineId: R26, text: 'Tailored to symptoms; no later than 37+6 weeks (2026).', locator: '§6.1' },
        { guidelineId: FP, text: 'No week given; deliver for heavy bleeding, fetal or maternal compromise.', locator: 'p.6' },
      ],
    },
    {
      domain: 'Steroids',
      entries: [
        { guidelineId: R26, text: 'Praevia: 24+0–34+6 weeks if preterm birth expected (2026).', locator: '§5.2.3' },
        { guidelineId: AF, text: 'Late pregnancy bleeding: 24–34 weeks.' },
        { guidelineId: R27b, text: 'Vasa praevia: from 32 weeks.' },
      ],
    },
  ],
  editorNote:
    '2 Jan 2027 Guideline Watch: both timing tables now match RCOG GTG 27a 2026 (praevia no later than 37+6 weeks; PAS timing is inconsistent inside that document, so both windows are shown). Not yet verified. 17 Dec 2026 Guideline Watch: RCOG GTG 27a 2026 update (PMC copy, to section 10.1) applied to praevia timing, steroids, tocolysis and cell salvage; other praevia lines still cite 2018. Read on 28 Nov 2026 through a summarising fetch tool. RCOG GTG 63 (APH, 2011) itself was not read; its content comes via NHS GG&C 1036 and Frimley Health guidelines. The FOGSI Focus 2010 is an educational monograph, not a GCPR, and its abruption chapter was cut off. RCOG 27b was read from a pre-publication copy. AAFP 2025 full text is paywalled. No source gave an anti-D dose except FOGSI 2024 (300 µg), and none covered tocolysis in abruption. No MoHFW or WHO source was read.',
};
