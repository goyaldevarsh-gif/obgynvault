import type { Topic } from '@/types/content';

/**
 * DRAFT, pending clinician verification. Management-first.
 * Written 2026-11-28 from ICOG/FOGSI GCPR on GTD (c.2004–2009), FIGO Cancer Report 2021 GTD update,
 * RCOG GTG 38 (2020, read as a journal reprint) and EOTTD practical guidelines (2020).
 */
const F = 'fogsi-gtd-gcpr';
const FI = 'figo-gtd-2021';
const R = 'rcog-gtg-38';
const E = 'eottd-gtd-2020';
const F25 = 'figo-gtd-2025';
const CX = 'charing-cross-mole-guide';
const F26 = 'figo-gtn-2026';

export const gestationalTrophoblasticDisease: Partial<Topic> = {
  status: 'draft',
  pictureFirst: true,
  updatedAt: '2027-01-02',
  overview:
    'Suspect molar pregnancy on ultrasound but confirm it on histology of all products of conception. Evacuate by suction curettage (avoid medical evacuation for complete mole), give anti-D to Rh-negative women, and do not repeat evacuation routinely. Follow serum hCG every 1–2 weeks until normal, then as per mole type: partial mole stops after a confirmatory normal value; complete mole continues monthly for about 6 months (RCOG: 6 months from evacuation if normal within 56 days). Use reliable contraception during follow-up; combined pills are acceptable. Diagnose post-molar GTN on an hCG plateau or rise, stage with the FIGO 2026 anatomical stages and the seven-factor prognostic score: 6 or less is low risk (single-agent methotrexate or actinomycin D), 7 or more is high risk (EMA-CO) and needs referral to a specialist centre.',
  keyPoints: [
    { text: 'Ultrasound detects complete mole well (sensitivity 95%) but partial mole poorly (20%): send all products of conception for histology, which is the definitive diagnosis.', refs: [{ guidelineId: R }, { guidelineId: F, locator: 'p.5' }] },
    { text: 'Suction curettage is the method of choice for complete mole whatever the uterine size; avoid medical evacuation (about 16 times more GTN needing chemotherapy). Ultrasound guidance; blood available if uterus over 16 weeks.', refs: [{ guidelineId: R }, { guidelineId: FI }] },
    { text: 'Anti-D for Rh-negative women after evacuation. Second evacuation is not routine: discuss with a GTD centre (FOGSI: only if residual tissue on scan at 1 week).', refs: [{ guidelineId: R }, { guidelineId: F, locator: 'p.5' }, { guidelineId: FI }] },
    { text: 'hCG follow-up, RCOG: complete mole normal within 56 days → 6 months from evacuation; otherwise 6 months from normalisation. Partial mole → stop after 2 normal samples at least 4 weeks apart.', refs: [{ guidelineId: R, locator: 'hCG follow-up (C)' }] },
    { text: 'GTN (FIGO 2026): hCG plateau (change under 10%) over 4 values across 3 weeks, rise over 10% across 3 weekly values over 2 weeks, or histology of choriocarcinoma, PSTT or ETT. Histology is not needed if the hCG criteria are met.', refs: [{ guidelineId: F26, locator: 'Table 2' }, { guidelineId: R }], update: { date: '2027-01-02', guidelineId: F26 } },
    { text: 'FIGO 2026 score (seven factors; previous chemotherapy no longer counts). 0–6: low risk, single-agent methotrexate or actinomycin D (cure about 100%). 7–12: high risk, EMA-CO (cure about 94%). 13 or more: ultra-high risk, induction chemotherapy first.', refs: [{ guidelineId: F26, locator: 'Tables 5, 6' }, { guidelineId: FI, locator: 'Box 3, Table 3' }, { guidelineId: R }], update: { date: '2027-01-02', guidelineId: F26 } },
    { text: 'Avoid pregnancy until follow-up is complete and for 1 year after chemotherapy. Recurrence risk about 1% (FIGO 0.6–2%).', refs: [{ guidelineId: R }, { guidelineId: F, locator: 'pp.6, 8' }, { guidelineId: FI }] },
  ],
  sections: [
    {
      id: 'types',
      title: 'Complete vs Partial Mole',
      icon: 'definition',
      body: [
        {
          text: 'The two moles differ in genetics, scan and cancer risk.',
          refs: [{ guidelineId: 'lit-joyce-gtd-2022', locator: 'Table 1' }],
          update: { date: '2026-12-25', guidelineId: 'lit-joyce-gtd-2022' },
          table: {
            columns: ['Feature', 'Complete mole', 'Partial mole'],
            rows: [
              ['Karyotype', '46,XX or 46,XY (all paternal)', '69,XXX / XXY / XYY (triploid)'],
              ['Fetal tissue', 'Usually none', 'May be present, often abnormal'],
              ['Villi', 'Diffusely swollen', 'Mixed swollen and small'],
              ['p57 stain', 'Lost', 'Present'],
              ['hCG', 'Often over 100,000 IU/L', 'Usually under 100,000 IU/L'],
              ['Risk of GTN', '15–20%', '0.5–1%'],
            ],
          },
        },
        { heading: 'What a complete mole looks like', text: 'On scan and to the naked eye. Histology is still needed to confirm.', refs: [{ guidelineId: 'lit-joyce-gtd-2022' }], update: { date: '2026-12-25', guidelineId: 'lit-joyce-gtd-2022' }, figure: { src: 'photo-complete-mole.webp', alt: 'Left, ultrasound of a uterus filled with many small echo-free spaces. Right, a mass of yellow grape-like vesicles above a normal placenta and cord', caption: 'Left: snowstorm pattern. Right: vesicles like a bunch of grapes; the normal placenta and cord below belong to a co-twin. Cropped and put side by side.', credit: [{ text: 'Mujkanovic-Dzino et al., Cureus 2025', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12685411/', licence: 'CC BY 4.0' }, { text: 'Abou Chakra et al., Case Rep Obstet Gynecol 2026', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13125939/', licence: 'CC BY 4.0' }] } },
        {
          heading: 'How a mole forms',
          text: 'Both are fertilisation errors. This is why p57, a gene read only from the maternal copy, is absent in a complete mole.',
          refs: [{ guidelineId: 'williams-gyn-2', locator: 'Ch 37, p.900' }],
          update: { date: '2026-12-31', guidelineId: 'williams-gyn-2' },
          figure: {
            src: 'fig-mole-genetics.svg',
            dark: 'fig-mole-genetics.dark.svg',
            alt: 'Complete mole: an egg without maternal genes and one duplicated or two sperm, all paternal. Partial mole: a normal egg and two sperm, giving 69 chromosomes',
            credit: { text: 'Drawn for ObGynVault. Facts from Williams Gynecology 2e, Ch 37, pp.899–900.' },
          },
        },
      ],
    },
    {
      id: 'stepwise',
      title: 'Step-by-step Management of Molar Pregnancy',
      icon: 'management',
      body: [
        {
          text: 'From suspicion to discharge from follow-up.',
          refs: [{ guidelineId: R }, { guidelineId: FI }, { guidelineId: F, locator: 'pp.4–6' }],
          flow: {
            caption: 'Molar pregnancy',
            steps: [
              { title: 'Suspected mole', text: 'Ultrasound; serum hCG before evacuation; blood group for anti-D.', tone: 'start' },
              { title: 'Suction evacuation', text: 'Ultrasound-guided suction (FIGO: 12–14 mm cannula); blood available if uterus over 16 weeks; anti-D if Rh negative. Send all tissue for histology.', tone: 'action' },
              { title: 'Histology', tone: 'decision', branches: [
                { when: 'Partial mole', then: 'hCG every 1–2 weeks until normal; stop after confirmatory normal (RCOG: 2 samples 4 weeks apart)' },
                { when: 'Complete mole', then: 'hCG every 1–2 weeks until normal, then monthly (RCOG 56-day rule)' },
              ] },
              { title: 'hCG plateaus or rises', text: 'Post-molar GTN: imaging, FIGO stage and WHO/FIGO score; refer to a GTD or oncology centre.', tone: 'urgent' },
              { title: 'Follow-up complete', text: 'Pregnancy allowed. RCOG: no hCG after a later pregnancy unless she had chemotherapy (FOGSI: hCG 6–10 weeks after every later pregnancy).' },
            ],
          },
        },
      ],
    },
    {
      id: 'evacuation',
      title: 'Evacuation Details',
      icon: 'surgery',
      lead: {
        title: 'Evacuating a mole',
        refs: [{ guidelineId: R, locator: 'Evacuation' }, { guidelineId: F, locator: 'p.5' }, { guidelineId: R }, { guidelineId: FI }],
        tiles: [
          { value: 'Suction', label: 'Whatever the uterine size' },
          { value: 'Oxytocin', label: 'Timing differs: see below' },
          { value: 'Not routine', label: 'Prophylactic chemotherapy' },
          { value: 'Hysterectomy', label: 'An option if family is complete; hCG follow-up still needed' },
        ],
      },
      body: [
        { heading: 'Method', text: 'Suction curettage for complete mole irrespective of uterine size; avoid medical evacuation. Partial mole: suction preferred; medical evacuation acceptable if fetal parts prevent suction. FOGSI: under general anaesthesia.', refs: [{ guidelineId: R, locator: 'Evacuation' }, { guidelineId: F, locator: 'p.5' }] },
        { heading: 'Cervical preparation', text: 'Safe immediately before evacuation (RCOG, grade D); FOGSI: PGE1 ripening not contraindicated.', refs: [{ guidelineId: R }, { guidelineId: F, locator: 'p.5' }] },
        { heading: 'Oxytocin', text: 'Sources differ. RCOG: avoid infusion until evacuation is complete; if there is significant bleeding, expedite evacuation and weigh oxytocin against embolisation risk. FIGO: start at the onset of suction and continue for several hours. FOGSI: start at the end of evacuation.', refs: [{ guidelineId: R }, { guidelineId: FI }, { guidelineId: F, locator: 'p.5' }] },
        { heading: 'Hysterectomy', text: 'An option if family is complete; it reduces but does not remove GTN risk, so hCG follow-up is still needed.', refs: [{ guidelineId: F, locator: 'p.5' }, { guidelineId: FI }] },
        { heading: 'Prophylactic chemotherapy', text: 'Not routine. FIGO: limit to much higher than usual risk or where hCG follow-up is not feasible (reduces post-molar GTN to about 3–8%).', refs: [{ guidelineId: F, locator: 'p.5' }, { guidelineId: FI }] },
        { heading: 'After miscarriage or abortion', text: 'RCOG: histology if no fetal parts seen; if tissue is not sent, or after medical abortion, urine pregnancy test at 3 weeks. Check hCG if bleeding persists beyond 8 weeks after any pregnancy event.', refs: [{ guidelineId: R }] },
      ],
    },
    {
      id: 'followup',
      title: 'hCG Follow-up & Contraception',
      icon: 'monitoring',
      body: [
        {
          text: 'hCG follow-up schedules compared.',
          refs: [{ guidelineId: R }, { guidelineId: FI }, { guidelineId: E }, { guidelineId: F, locator: 'p.6' }],
          table: {
            columns: ['Source', 'Complete mole', 'Partial mole'],
            rows: [
              ['RCOG 2020', 'Normal by 56 days: 6 months from evacuation. Later: 6 months from normalisation', '2 normal samples at least 4 weeks apart'],
              ['FIGO 2021', 'Monthly for 6 months after normal', 'One confirmatory normal about 1 month later'],
              ['EOTTD 2020', 'At least 2-weekly until normal, then monthly for 6 months', 'One confirmatory normal'],
              ['FOGSI', 'Negative by 8 weeks: 6 more months. Positive beyond 8 weeks: 2 years', 'Same (no separate schedule)'],
            ],
          },
        },
        { text: 'Contraception: reliable contraception during follow-up; combined oral contraceptives are safe once hCG is normal (FOGSI) or during surveillance (FIGO). Wait 1 year after completing chemotherapy before conceiving.', refs: [{ guidelineId: F, locator: 'pp.6, 8' }, { guidelineId: FI }, { guidelineId: R }] },
        { text: 'An accidental pregnancy after hCG has normalised is not an indication for termination (FIGO).', refs: [{ guidelineId: FI }] },
      ],
    },
    {
      id: 'twin',
      title: 'Twin Mole with a Live Fetus',
      icon: 'fetus',
      lead: {
        title: 'What to expect',
        refs: [{ guidelineId: R, locator: 'p.92' }, { guidelineId: FI }, { guidelineId: F, locator: 'p.5' }],
        tiles: [
          { value: '40%', label: 'Early fetal loss (RCOG)' },
          { value: '36%', label: 'Preterm birth (RCOG)' },
          { value: '40–60%', label: 'Live births (FIGO)' },
          { value: '27–46%', label: 'GTN risk (FIGO)' },
        ],
      },
      body: [
        { text: 'Refer to fetal medicine and a GTD centre; counsel on perinatal risk; consider prenatal karyotyping. RCOG UK data: early fetal loss 40%, preterm birth 36%; GTN risk no higher than a singleton mole. FIGO: 40–60% live births and GTN risk 27–46%. Continuing is acceptable if there are no complications and genetic and ultrasound findings are normal.', refs: [{ guidelineId: R, locator: 'p.92' }, { guidelineId: FI }, { guidelineId: F, locator: 'p.5' }] },
      ],
    },
    {
      id: 'gtn',
      title: 'Gestational Trophoblastic Neoplasia: Staging & Scoring',
      icon: 'classification',
      body: [
        {
          heading: 'When to start chemotherapy after a mole',
          text: 'UK GTD centre indications (Charing Cross). FIGO 2026 diagnoses GTN only on plateau, rise, or histology of choriocarcinoma, PSTT or ETT; a raised hCG at 6 months is not a criterion by itself.',
          refs: [{ guidelineId: CX }, { guidelineId: F26, locator: 'Table 2' }],
          update: { date: '2027-01-02', guidelineId: F26 },
          table: {
            columns: ['Indication'],
            rows: [
              ['hCG rising in 2 consecutive samples, or plateau in 3 consecutive samples'],
              ['hCG over 20,000 IU/L more than 4 weeks after evacuation'],
              ['hCG still raised 6 months after evacuation, even if falling'],
              ['Heavy vaginal, GI or intraperitoneal bleeding'],
              ['Histological choriocarcinoma'],
              ['Brain, liver or GI metastases, or lung metastases over 2 cm on chest X-ray'],
              ['Pulmonary, vulval or vaginal metastases, unless hCG is falling'],
            ],
          },
        },
        { heading: 'Imaging', text: 'Pelvic Doppler ultrasound or MRI, and chest X-ray or CT; count only lung lesions of 1 cm or more. If there is such a lesion or choriocarcinoma, add contrast MRI of the brain and CT or MRI of the abdomen and pelvis. PET-CT is not routine. Image as close to starting treatment as possible.', refs: [{ guidelineId: F26, locator: 'Table 3' }], update: { date: '2027-01-02', guidelineId: F26 } },
        {
          heading: 'FIGO 2026 stage',
          text: 'Report as stage:score (e.g. II:4). Nodes count if 10 mm or more in short axis; surgical node staging is not recommended.',
          refs: [{ guidelineId: F26, locator: 'Table 4' }],
          update: { date: '2027-01-02', guidelineId: F26 },
          table: {
            columns: ['Stage', 'Spread'],
            rows: [
              ['I', 'Uterine body and cervix only'],
              ['II', 'Adnexa, vagina or broad ligament'],
              ['III', 'Lungs, or nodes below the diaphragm'],
              ['IV', 'Any other site, including nodes above the diaphragm'],
            ],
          },
        },
        {
          heading: 'FIGO 2026 prognostic score',
          text: 'Add the seven factors. 0–6 low, 7–12 high, 13 or more ultra-high risk. The uterine tumour is not counted as a metastasis. Previous failed chemotherapy, scored until 2025, has been removed.',
          refs: [{ guidelineId: F26, locator: 'Tables 5, 6' }],
          update: { date: '2027-01-02', guidelineId: F26 },
          table: {
            columns: ['Factor', '0', '1', '2', '4'],
            rows: [
              ['Age (years)', 'Under 40', '40 or more', '', ''],
              ['Antecedent pregnancy', 'Mole', 'Abortion, miscarriage or ectopic', 'Term', ''],
              ['Interval from pregnancy (months)', 'Under 4', '4–6', '7–12', 'Over 12'],
              ['Pre-treatment hCG (IU/L)', 'Under 1000', '1000 to under 10,000', '10,000 to under 100,000', '100,000 or more'],
              ['Largest tumour (uterus or metastasis)', 'Under 3 cm', '3–5 cm', 'Over 5 cm', ''],
              ['Site of metastases', 'Lung, vagina', 'Spleen, kidney', 'GI tract', 'Brain, liver'],
              ['Number of metastases', '', '1–4', '5–8', 'Over 8'],
            ],
          },
        },
        { heading: 'Ultra-high risk', text: 'Score 13 or more carries a danger of early death within 4 weeks. Induction chemotherapy lowers mortality.', refs: [{ guidelineId: F26, locator: 'Table 6' }, { guidelineId: FI }, { guidelineId: E }], update: { date: '2027-01-02', guidelineId: F26 } },
        { heading: 'PSTT and ETT', text: 'Use the same stages but do not score; hysterectomy is first-line. Contrast MRI of the pelvis is mandatory. Stage I–III has a good prognosis if under 48 months from the last pregnancy and a poor one from 48 months; stage IV is always poor.', refs: [{ guidelineId: F26, locator: 'Table 7' }, { guidelineId: FI }, { guidelineId: R }], update: { date: '2027-01-02', guidelineId: F26 } },
      ],
    },
    {
      id: 'chemo',
      title: 'Chemotherapy Regimens',
      icon: 'drug',
      body: [
        { heading: 'High risk: EMA-CO (FIGO)', text: 'Refer to a specialist centre. Ultra-high risk: induction etoposide 100 mg/m² + cisplatin 20 mg/m² on days 1–2, weekly for 1–3 weeks, before EMA-CO.', table: { columns: ['Day', 'Drugs and doses'], rows: [['Day 1', 'Etoposide 100 mg/m² IV over 30 min; actinomycin D 0.5 mg IV; methotrexate 100 mg/m² IV bolus then 200 mg/m² over 12 hours'], ['Day 2', 'Etoposide 100 mg/m²; actinomycin D 0.5 mg; folinic acid 15 mg every 12 hours ×4, starting 24 hours after methotrexate'], ['Day 8', 'Vincristine 1 mg/m² (max 2 mg); cyclophosphamide 600 mg/m²']] }, refs: [{ guidelineId: FI, locator: 'Table 3' }, { guidelineId: E }, { guidelineId: F, locator: 'p.7' }] },
        { heading: 'Low risk (FIGO)', text: 'Methotrexate 50 mg IM on days 1, 3, 5, 7 with folinic acid 15 mg orally 24 hours after each dose (days 2, 4, 6, 8), every 2 weeks. Or methotrexate 0.4 mg/kg (max 25 mg) IV/IM daily for 5 days every 2 weeks. Or actinomycin D 1.25 mg/m² IV pulse every 2 weeks, or 0.5 mg IV daily for 5 days every 2 weeks.', refs: [{ guidelineId: FI, locator: 'Box 3' }] },
        { heading: 'Low risk (FOGSI)', text: 'Methotrexate 1 mg/kg IM on alternate days ×4 with folinic acid 0.1 mg/kg 24 hours after each dose, every 2 weeks; or actinomycin D 9–12 µg/kg IV daily ×5 days every 2 weeks. CBC, renal and liver function before each course; weekly hCG.', refs: [{ guidelineId: F, locator: 'p.7' }] },
        { heading: 'Low risk but score 5–6: consider multi-agent first (FIGO 2026)', text: 'May benefit: post-molar without metastases and hCG 410,000 IU/L or more; post-molar with metastases, or choriocarcinoma without metastases, and hCG 150,000 or more; choriocarcinoma with metastases at any hCG.', refs: [{ guidelineId: F26, locator: 'Risk groups' }], update: { date: '2027-01-02', guidelineId: F26 } },
        { heading: 'FIGO 2025 wording', text: 'Higher risk of single-agent failure: score 5–6, especially with metastases, or pre-treatment hCG 411,000 IU/L or more without metastases (149,000 or more with metastases or choriocarcinoma). These women should start multi-agent chemotherapy.', refs: [{ guidelineId: F25, locator: '5.4.1' }] },
        { heading: 'Resistance', text: 'Primary resistance: hCG rise or plateau (under 10% fall) during the first 2 cycles. Switch to the other single agent if hCG plateaus or rises or toxicity limits dosing; methotrexate to actinomycin D gives 76–87% response, best when hCG is low. Thresholds for multi-agent therapy vary: EOTTD actinomycin D if hCG 1000 IU/L or less, EMA-CO if over; Charing Cross uses 300 IU/L.', refs: [{ guidelineId: F25, locator: '5.4.1' }, { guidelineId: E }, { guidelineId: CX }] },
        { heading: 'Consolidation after normal hCG', text: 'Sources differ: RCOG 6 weeks; FIGO 2–3 cycles; EOTTD at least 2 cycles (4 weeks) for low risk; FOGSI at least 1, usually 2–3 courses.', refs: [{ guidelineId: R }, { guidelineId: FI }, { guidelineId: E }, { guidelineId: F, locator: 'p.7' }] },
        { heading: 'After treatment', text: 'FIGO: hCG monthly for at least 12 months with contraception. Later pregnancies occur in about 80%; combination chemotherapy brings menopause earlier.', refs: [{ guidelineId: FI }, { guidelineId: R }] },
      ],
    },
  ],
  positions: [
    {
      domain: 'Partial mole hCG follow-up',
      entries: [
        { guidelineId: R, text: '2 normal samples 4 weeks apart.' },
        { guidelineId: FI, text: 'One confirmatory normal about 1 month later.' },
      ],
    },
    {
      domain: 'hCG after a later pregnancy',
      entries: [
        { guidelineId: R, text: 'Only if she had chemotherapy.' },
        { guidelineId: F, text: 'At 6–10 weeks after every pregnancy.', locator: 'p.6' },
      ],
    },
    {
      domain: 'GTN criteria',
      entries: [
        { guidelineId: F26, text: 'Plateau, rise, or histology of choriocarcinoma, PSTT or ETT (2026).', locator: 'Table 2' },
        { guidelineId: F, text: 'Also hCG over 20,000 at 4 weeks or positive at 16 weeks.', locator: 'p.6' },
      ],
    },
  ],
  editorNote:
    '2 Jan 2027 Guideline Watch: FIGO 2026 GTN staging and classification (Ngan et al., doi 10.1002/ijgo.71229) read in full from PMC. Diagnosis, imaging, stages, score and risk groups now follow it; the previous-chemotherapy factor is gone and tumour size bands moved to 3–5 cm and over 5 cm. The regimens are unchanged (FIGO 2021/2025). EOTTD, RCOG GTG 38 and FOGSI still use the older score. Not yet verified. Read on 28 Nov 2026. The only Indian source is the ICOG/FOGSI GCPR (drafted 2004–2009), which is old; newer international guidance is shown alongside. RCOG GTG 38 (2020) was read as a reprint in a Ukrainian journal; it has no chemotherapy-indications box in that copy and no methotrexate doses, so the indications list is from the Charing Cross GTD centre guide (undated). FIGO 2025 update added for criteria, multi-agent thresholds and resistance. EOTTD regimen appendices were not in the text read. Not read: ESGO-ISSTD-EORTC-GCIG 2021, FIGO Cancer Report 2025, ACOG, ESMO. Chemotherapy doses are quoted from guidelines for reference; treatment should be given in an oncology or GTD centre.',
};
