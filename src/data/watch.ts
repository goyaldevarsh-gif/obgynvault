/**
 * Guideline Watch. Updated on the 2nd and 16th of every month by the scheduled "Guideline Watch" job (see docs/GUIDELINE-WATCH.md).
 * - lastChecked: date the cited guidelines were last checked against their official pages.
 * - pending: topics updated from a new or changed guideline whose new text is NOT yet verified by a clinician.
 *   The topic shows a banner, and each changed CitedPoint carries `update` so readers see "not yet verified".
 * - FEED: what the What's new page shows, newest first.
 * Policy (Devarsh, 28 Nov 2026): the twice-monthly job applies guideline changes straight to the topic text on main,
 * flags every changed line, and lists what needs verifying. Nothing waits for approval.
 */
export interface PendingUpdate {
  guidelineId: string;
  note: string; // what changed, in one line
  detected: string; // ISO date the change was applied
  /** Short list of the changed statements, shown on What's new and in the topic banner. */
  changes?: string[];
  /** 'addition' = a classification or figure was added; no guideline changed. */
  kind?: 'addition';
}

export interface FeedItem {
  id: string;
  date: string; // ISO date
  kind: 'guideline' | 'topic' | 'app';
  title: string;
  body: string;
  to?: string;
}

export const WATCH: { lastChecked: string; pending: Record<string, PendingUpdate> } = {
  lastChecked: '2026-12-17',
  pending: {
    'uterine-fibroids': {
      guidelineId: 'williams-gyn-2',
      kind: 'addition',
      note: 'Added from a standard textbook: fibroid degeneration.',
      detected: '2026-12-31',
      changes: [
        'Fibroid degeneration',
      ],
    },
    'urinary-incontinence': {
      guidelineId: 'williams-gyn-2',
      kind: 'addition',
      note: 'Added from a standard textbook: table: stress or urgency incontinence.',
      detected: '2026-12-31',
      changes: [
        'Table: stress or urgency incontinence',
      ],
    },
    'cervical-vulval-cancer': {
      guidelineId: 'figo-cervix-2021',
      kind: 'addition',
      note: 'Added from a standard textbook: figure: cervical cancer stages; table: types of hysterectomy.',
      detected: '2026-12-31',
      changes: [
        'Figure: cervical cancer stages',
        'Table: types of hysterectomy',
      ],
    },
    'pelvic-organ-prolapse': {
      guidelineId: 'williams-gyn-2',
      kind: 'addition',
      note: 'Added from a standard textbook: figure: DeLancey levels of support.',
      detected: '2026-12-31',
      changes: [
        'Figure: DeLancey levels of support',
      ],
    },
    'cholestasis-of-pregnancy': {
      guidelineId: 'williams-obs-24',
      kind: 'addition',
      note: 'Added from a standard textbook: table: other causes of itching in pregnancy.',
      detected: '2026-12-31',
      changes: [
        'Table: other causes of itching in pregnancy',
      ],
    },
    'perineal-tears-oasis': {
      guidelineId: 'williams-obs-24',
      kind: 'addition',
      note: 'Added from a standard textbook: figure: perineal muscles cut by an episiotomy; table: midline or mediolateral episiotomy.',
      detected: '2026-12-31',
      changes: [
        'Figure: perineal muscles cut by an episiotomy',
        'Table: midline or mediolateral episiotomy',
      ],
    },
    'preterm-labour': {
      guidelineId: 'williams-obs-24',
      kind: 'addition',
      note: 'Added from a standard textbook: figure: McDonald and Shirodkar cerclage.',
      detected: '2026-12-31',
      changes: [
        'Figure: McDonald and Shirodkar cerclage',
      ],
    },
    'gestational-diabetes': {
      guidelineId: 'williams-obs-24',
      kind: 'addition',
      note: 'Added from a standard textbook: figure: how long each insulin works.',
      detected: '2026-12-31',
      changes: [
        'Figure: how long each insulin works',
      ],
    },
    'thyroid-in-pregnancy': {
      guidelineId: 'williams-obs-24',
      kind: 'addition',
      note: 'Added from a standard textbook: normal thyroid changes and TSH range by trimester.',
      detected: '2026-12-31',
      changes: [
        'Normal thyroid changes and TSH range by trimester',
      ],
    },
    'normal-labour': {
      guidelineId: 'williams-obs-24',
      kind: 'addition',
      note: 'Added from a standard textbook: figure: station; figure: fetal head diameters; table: how the head moves through the pelvis.',
      detected: '2026-12-31',
      changes: [
        'Figure: station',
        'Figure: fetal head diameters',
        'Table: how the head moves through the pelvis',
      ],
    },
    'anaemia-in-pregnancy': {
      guidelineId: 'fogsi-ida-gcpr',
      kind: 'addition',
      note: 'Added: photo of a blood film in iron deficiency. Also added 31 Dec from a standard textbook: iron need in pregnancy.',
      detected: '2026-12-31',
      changes: [
        'Photo: blood film in iron deficiency',
        'Iron need in pregnancy',
      ],
    },
    'amenorrhoea-poi': {
      guidelineId: 'figo-ovulatory-2022',
      kind: 'addition',
      note: 'Added: FIGO Ovulatory Disorders (HyPO-P). Also added 31 Dec from a standard textbook: flowchart: absent or blocked vagina; table: Müllerian agenesis or androgen insensitivity.',
      detected: '2026-12-31',
      changes: [
        'FIGO Ovulatory Disorders (HyPO-P)',
        'Flowchart: absent or blocked vagina',
        'Table: Müllerian agenesis or androgen insensitivity',
      ],
    },
    'assisted-vaginal-birth': {
      guidelineId: 'nhs-borders-abp',
      kind: 'addition',
      note: 'Added: figure of ventouse flexion point. Also added 31 Dec from a standard textbook: figure: forceps parts and correct application; figure: newborn scalp swellings by layer.',
      detected: '2026-12-31',
      changes: [
        'Figure: ventouse flexion point',
        'Figure: forceps parts and correct application',
        'Figure: newborn scalp swellings by layer',
      ],
    },
    'breech-ecv': {
      guidelineId: 'emedicine-breech',
      kind: 'addition',
      note: 'Added: Types of breech, pictures: breech types and delivery of the head.',
      detected: '2026-12-25',
      changes: [
        'Types of breech',
        'Pictures: breech types and delivery of the head',
      ],
    },
    'cervical-screening': {
      guidelineId: 'msd-bethesda',
      kind: 'addition',
      note: 'Added: Bethesda system.',
      detected: '2026-12-25',
      changes: [
        'Bethesda system',
      ],
    },
    'contraception-ec': {
      guidelineId: 'cdc-usmec-2024',
      kind: 'addition',
      note: 'Added: MEC categories 1–4. Also added 31 Dec from a standard textbook: table: failure rates, perfect and typical use.',
      detected: '2026-12-31',
      changes: [
        'MEC categories 1–4',
        'Table: failure rates, perfect and typical use',
      ],
    },
    'endometrial-ovarian-cancer': {
      guidelineId: 'figo-ovary-2021',
      kind: 'addition',
      note: 'Added: FIGO Ovarian, Tube and Peritoneal Staging.',
      detected: '2026-12-25',
      changes: [
        'FIGO Ovarian, Tube and Peritoneal Staging',
      ],
    },
    'endometriosis': {
      guidelineId: 'lit-equsum-2020',
      kind: 'addition',
      note: 'Added: rASRM stages, #Enzian: map the disease, photo: endometrioma on scan. Also added 31 Dec from a standard textbook: figure: where endometriosis is found.',
      detected: '2026-12-31',
      changes: [
        'rASRM stages',
        '#Enzian: map the disease',
        'Photo: endometrioma on scan',
        'Figure: where endometriosis is found',
      ],
    },
    'fetal-growth-restriction': {
      guidelineId: 'smfm-cs-52',
      kind: 'addition',
      note: 'Added: figure of umbilical artery waveforms.',
      detected: '2026-12-25',
      changes: [
        'Figure: umbilical artery waveforms',
      ],
    },
    'fetal-monitoring-labour': {
      guidelineId: 'figo-ctg-2015',
      kind: 'addition',
      note: 'Added: figure of CTG decelerations. Also added 31 Dec from a standard textbook: table: reading a cord blood gas.',
      detected: '2026-12-31',
      changes: [
        'Figure: CTG decelerations',
        'Table: reading a cord blood gas',
      ],
    },
    'gestational-trophoblastic-disease': {
      guidelineId: 'lit-joyce-gtd-2022',
      kind: 'addition',
      note: 'Added: Complete vs Partial Mole, photos: complete mole. Also added 31 Dec from a standard textbook: figure: how a mole forms.',
      detected: '2026-12-31',
      changes: [
        'Complete vs Partial Mole',
        'Photos: complete mole',
        'Figure: how a mole forms',
      ],
    },
    'heart-disease-pregnancy': {
      guidelineId: 'lit-carpreg2',
      kind: 'addition',
      note: 'Added: CARPREG II score. Also added 31 Dec from a standard textbook: figure: how pregnancy loads the heart; table: normal or suspicious symptoms.',
      detected: '2026-12-31',
      changes: [
        'CARPREG II score',
        'Figure: how pregnancy loads the heart',
        'Table: normal or suspicious symptoms',
      ],
    },
    'induction-of-labour': {
      guidelineId: 'lit-bishop-table',
      kind: 'addition',
      note: 'Added: Bishop score.',
      detected: '2026-12-25',
      changes: [
        'Bishop score',
      ],
    },
    'infertility-evaluation': {
      guidelineId: 'lit-poseidon-2019',
      kind: 'addition',
      note: 'Added: POSEIDON groups, Uterine anomalies, photos: uterine shapes on 3D scan. Also added 31 Dec from a standard textbook: figure: which test on which day.',
      detected: '2026-12-31',
      changes: [
        'POSEIDON groups',
        'Uterine anomalies',
        'Photos: uterine shapes on 3D scan',
        'Figure: which test on which day',
      ],
    },
    'intrapartum-fever-sepsis': {
      guidelineId: 'lit-omqsofa-2019',
      kind: 'addition',
      note: 'Added: omqSOFA (SOMANZ).',
      detected: '2026-12-25',
      changes: [
        'omqSOFA (SOMANZ)',
      ],
    },
    'ovarian-cyst-adnexal-mass': {
      guidelineId: 'rcog-gtg-62',
      kind: 'addition',
      note: 'Added: figure of IOTA simple rules, O-RADS ultrasound (v2022), photos: endometrioma and dermoid. Also added 31 Dec from a standard textbook: table: tumour markers in young women.',
      detected: '2026-12-31',
      changes: [
        'Figure: IOTA simple rules',
        'O-RADS ultrasound (v2022)',
        'Photos: endometrioma and dermoid',
        'Table: tumour markers in young women',
      ],
    },
    'pcos': {
      guidelineId: 'lit-mfg-india-2020',
      kind: 'addition',
      note: 'Added: Modified Ferriman–Gallwey score, photo: polycystic ovary on scan. Also added 31 Dec from a standard textbook: figure: insulin and androgen loop.',
      detected: '2026-12-31',
      changes: [
        'Modified Ferriman–Gallwey score',
        'Photo: polycystic ovary on scan',
        'Figure: insulin and androgen loop',
      ],
    },
    'pid-vaginal-discharge': {
      guidelineId: 'lit-nugent-table',
      kind: 'addition',
      note: 'Added: Nugent score, photos: clue cell, candida, trichomonas.',
      detected: '2026-12-25',
      changes: [
        'Nugent score',
        'Photos: clue cell, candida, trichomonas',
      ],
    },
    'postpartum-haemorrhage': {
      guidelineId: 'blynch-shah-pph-ch51',
      kind: 'addition',
      note: 'Added: figure of B-Lynch suture. Also added 31 Dec from a standard textbook: figure: uterine and internal iliac artery ligation; table: what one unit of each blood product does.',
      detected: '2026-12-31',
      changes: [
        'Figure: B-Lynch suture',
        'Figure: uterine and internal iliac artery ligation',
        'Table: what one unit of each blood product does',
      ],
    },
    'preeclampsia': {
      guidelineId: 'lit-haram-hellp-2009',
      kind: 'addition',
      note: 'Added: HELLP classes. Also added 31 Dec from a standard textbook: figure: spiral arteries in preeclampsia; table: HELLP or something else.',
      detected: '2026-12-31',
      changes: [
        'HELLP classes',
        'Figure: spiral arteries in preeclampsia',
        'Table: HELLP or something else',
      ],
    },
    'stillbirth-iufd': {
      guidelineId: 'lit-recode-2005',
      kind: 'addition',
      note: 'Added: ReCoDe classification. Also added 31 Dec from a standard textbook: table: what a full work-up finds.',
      detected: '2026-12-31',
      changes: [
        'ReCoDe classification',
        'Table: what a full work-up finds',
      ],
    },
    'twin-pregnancy': {
      guidelineId: 'isuog-twins-2025',
      kind: 'addition',
      note: 'Added: Quintero stages (TTTS), Selective FGR types, TAPS stages. Also added 31 Dec from a standard textbook: figure: when the egg splits and the chorionicity.',
      detected: '2026-12-31',
      changes: [
        'Quintero stages (TTTS)',
        'Selective FGR types',
        'TAPS stages',
        'Figure: when the egg splits and the chorionicity',
      ],
    },
    'vbac': {
      guidelineId: 'fogsi-vbac-gcpr',
      kind: 'addition',
      note: 'Added: figure of uterine scars and VBAC, Flamm score.',
      detected: '2026-12-25',
      changes: [
        'Figure: uterine scars and VBAC',
        'Flamm score',
      ],
    },
    'antenatal-care': {
      guidelineId: 'williams-obs-24',
      kind: 'addition',
      note: 'Added from a standard textbook: table: normal blood results in pregnancy.',
      detected: '2026-12-31',
      changes: [
        'Table: normal blood results in pregnancy',
      ],
    },
    'placenta-accreta-spectrum': {
      guidelineId: 'rcog-gtg-27a-2026',
      note: 'RCOG GTG 27a 2026 update (June 2026) replaces 2018; PAS timing, steroids, cell salvage, MRI and risk factors updated from the PMC copy. Also added 25 Dec: figure of depth of placental invasion, photo: placental lacunae.',
      detected: '2026-12-25',
      changes: [
        'PAS planned birth 36+1–37+0 weeks if no preterm or bleeding risk (was 35+0–36+6)',
        'Steroids 24+0–34+6 weeks, MgSO4 to 30+0 (was 34+0–35+6)',
        'New PAS risk factors: curettage, endometritis, hysteroscopic surgery, ablation, UAE, myomectomy',
        'Caesarean scar pregnancy is a precursor of praevia and PAS',
        'MRI not routine when expert ultrasound with TVS is available',
        'Cervical length 30 mm or less at 28–34 weeks linked to antenatal bleeding',
        'Cell salvage beneficial and safe (Grade B)',
        'Anaesthesia: regional preferred, involve woman and partner',
        'Figure: depth of placental invasion',
        'Photo: placental lacunae',
      ],
    },
    'antepartum-haemorrhage': {
      guidelineId: 'rcog-gtg-27a-2026',
      note: 'RCOG GTG 27a 2026 update: praevia birth timing, steroids, tocolysis and cell salvage updated. Also added 25 Dec: figure of placental edge distance, Abruption grades, Vasa praevia types, photo: vasa praevia on scan. Also added 31 Dec from a standard textbook: figure: revealed and concealed abruption.',
      detected: '2026-12-31',
      changes: [
        'Praevia or low-lying placenta: planned birth no later than 37+6 weeks (was 36+0–37+0)',
        'Steroids 24+0–34+6 weeks, MgSO4 to 30+0; cervical length 30 mm or less linked to bleeding',
        'Tocolysis for 48 h only to allow steroids (§5.2.2)',
        'Cell salvage beneficial and safe in praevia',
        'Figure: placental edge distance',
        'Abruption grades',
        'Vasa praevia types',
        'Photo: vasa praevia on scan',
        'Figure: revealed and concealed abruption',
      ],
    },
    'ectopic-pregnancy': {
      guidelineId: 'nice-ng126',
      note: 'NICE NG126 anti-D recommendations updated June 2026 (1.18.1–1.18.5). Also added 25 Dec: figure of ectopic sites, Caesarean scar pregnancy types, photo: scar pregnancy on scan. Also added 31 Dec from a standard textbook: table: slowest expected hCG fall in a failing pregnancy.',
      detected: '2026-12-31',
      changes: [
        'No anti-D up to and including 11+6 weeks, medical or surgical',
        'At 12+0–12+6 weeks: at least 250 IU for medical or surgical management',
        'Figure: ectopic sites',
        'Caesarean scar pregnancy types',
        'Photo: scar pregnancy on scan',
        'Table: slowest expected hCG fall in a failing pregnancy',
      ],
    },
    'miscarriage-rpl': {
      guidelineId: 'nice-ng126',
      note: 'NICE NG126 anti-D recommendations updated June 2026 (1.18.1–1.18.5). Also added 25 Dec: Types of Miscarriage.',
      detected: '2026-12-25',
      changes: [
        'No anti-D up to and including 11+6 weeks, including threatened miscarriage',
        'At 12+0–12+6 weeks: offer at least 250 IU (medical or surgical); consider for heavy or recurrent threatened miscarriage',
        'BSH line now notes the difference from NICE 2026',
        'Types of Miscarriage',
      ],
    },
    'menopause': {
      guidelineId: 'acog-cpg-13',
      note: 'New ACOG CPG 13 (October 2026) replaces PB 141; added from news summaries, guideline itself paywalled. Also added 25 Dec: STRAW+10 stages. Also added 31 Dec from a standard textbook: table: reading the DXA T-score.',
      detected: '2026-12-31',
      changes: [
        'MHT before 60 or within 10 years of menopause (ACOG strong)',
        'SSRIs/SNRIs and fezolinetant or elinzanetant strongly recommended if no MHT',
        'Gabapentin, CBT, mindfulness, exercise, hypnosis, acupuncture suggested; clonidine and herbals not supported',
        'STRAW+10 stages',
        'Table: reading the DXA T-score',
      ],
    },
    'shoulder-dystocia': {
      guidelineId: 'rcog-gtg-42-2026',
      note: 'RCOG GTG 42 third edition (Sept 2026) replaces 2012; definition, scope and maternal morbidity lines updated from the RCOG page; full text not yet read. Also added 31 Dec from a standard textbook: table: what happens as birthweight rises; figure: Erb and Klumpke palsy.',
      detected: '2026-12-31',
      changes: [
        'Definition: impacted shoulder after the head is born; head-to-body >60 s proposed but not routinely collected',
        'New note: 3rd edition published Sept 2026; manoeuvre steps still follow the 2012 edition',
        'Mother: PPH ~11% and OASI 3.8%, unchanged by number or type of manoeuvres',
        'Table: what happens as birthweight rises',
        'Figure: Erb and Klumpke palsy',
      ],
    },
  },
};

export const FEED: FeedItem[] = [
  { id: 'app-classifications-menu-2026-12-31', date: '2026-12-31', kind: 'app', title: 'Classifications now in the Menu', body: 'Classifications has its own place in the Menu, sorted into obstetrics and gynaecology, with search and the source shown for each.', to: '/classifications' },
  { id: 'app-textbook-gyn-2026-12-31', date: '2026-12-31', kind: 'topic', title: 'Textbook figures and tables: gynaecology', body: 'New drawings and tables in 11 topics: cervical cancer stages, prolapse support levels, endometriosis sites, PCOS loop, cycle and tests, tumour markers and more. From Williams and Speroff, redrawn for ObGynVault. Not yet verified.', to: '/topics/cervical-vulval-cancer' },
  { id: 'app-textbook-obs-2026-12-31', date: '2026-12-31', kind: 'topic', title: 'Textbook figures and tables: obstetrics', body: 'New drawings and tables in 17 topics: station, head diameters, cerclage, vessel ligation, cord gases, normal blood results and more. From Williams, redrawn for ObGynVault. Not yet verified.', to: '/topics/normal-labour' },
  { id: 'app-photos-2026-12-25', date: '2026-12-25', kind: 'topic', title: 'Real photos and scans added', body: 'Slides, scans and drawings in 11 topics, each with its source and licence: clue cells, complete mole, vasa praevia, breech types and more. Not yet verified.', to: '/topics/pid-vaginal-discharge' },
  { id: 'app-classifications-2026-12-25', date: '2026-12-25', kind: 'app', title: 'Classifications in one place', body: 'Tools has a new Classifications list, with new tables, labelled figures and 7 new calculators, each with its source. New items are not yet verified.', to: '/tools/classifications' },
  { id: 'app-parts-2026-12-25', date: '2026-12-25', kind: 'app', title: 'Read topics part by part', body: 'Full topic now shows one part at a time: Next part at the end, and a dropdown at the top to jump to any part. Tap Show all on one page for the long view.', to: '/topics/postpartum-haemorrhage' },
  { id: 'app-progress-2026-12-25', date: '2026-12-25', kind: 'app', title: 'Mark topics complete', body: 'Tap Mark complete at the end of any topic. The ring in front of each topic shows how much you have read, and Profile shows your totals.', to: '/vault' },
  { id: 'report-anc-isuog-2026-12-18', date: '2026-12-18', kind: 'topic', title: 'Antenatal care: ISUOG 11–14-week scan added', body: 'From a reader report: scan window 11+0–14+0 weeks (CRL 45–84 mm), NT technique and nasal bone per ISUOG 2023. Not yet verified.', to: '/topics/antenatal-care' },
  { id: 'guideline-rcog-gtg27a-2026-12-17', date: '2026-12-17', kind: 'guideline', title: 'RCOG Placenta Praevia & PAS (GTG 27a) 2026 update', body: 'PAS birth now 36+1–37+0 weeks, praevia no later than 37+6, steroids 24+0–34+6, cell salvage Grade B, wider PAS risk factors. Not yet verified.', to: '/topics/placenta-accreta-spectrum' },
  { id: 'guideline-rcog-gtg27a-aph-2026-12-17', date: '2026-12-17', kind: 'guideline', title: 'Praevia timing and steroids updated (RCOG 2026)', body: 'Antepartum haemorrhage topic: praevia birth no later than 37+6 weeks and steroids 24+0–34+6 weeks per the new GTG 27a. Not yet verified.', to: '/topics/antepartum-haemorrhage' },
  { id: 'guideline-nice-ng126-antid-ectopic-2026-12-17', date: '2026-12-17', kind: 'guideline', title: 'NICE anti-D: none before 12 weeks (ectopic)', body: 'NICE NG126 June 2026: no anti-D up to 11+6 weeks; at least 250 IU at 12+0–12+6 weeks. Not yet verified.', to: '/topics/ectopic-pregnancy' },
  { id: 'guideline-nice-ng126-antid-misc-2026-12-17', date: '2026-12-17', kind: 'guideline', title: 'NICE anti-D: none before 12 weeks (miscarriage)', body: 'NICE NG126 June 2026: no anti-D up to 11+6 weeks, even after surgery; 12+0–12+6 weeks offer at least 250 IU. Not yet verified.', to: '/topics/miscarriage-rpl' },
  { id: 'guideline-acog-cpg13-2026-12-17', date: '2026-12-17', kind: 'guideline', title: 'ACOG menopause guideline (CPG 13, 2026)', body: 'MHT before 60 or within 10 years; SSRIs/SNRIs and fezolinetant or elinzanetant strongly recommended if no MHT. From news summaries; not yet verified.', to: '/topics/menopause' },
  { id: 'topic-labour-trio-2026-12-05', date: '2026-12-05', kind: 'topic', title: '3 new labour room topics (51 in all)', body: 'Normal Labour Care (WHO LCG, delay, AMTSL), Intrapartum Fetal Monitoring (CTG categories and actions from NICE, ACOG, FIGO) and Assisted Vaginal Birth (ventouse and forceps, stop rules, aftercare). Drafts, not yet verified.', to: '/library/obstetrics/labour-delivery' },
  { id: 'calc-2026-12-04', date: '2026-12-04', kind: 'app', title: 'New calculators + RCOG VTE interim statement', body: 'Five new bedside calculators: VTE risk score with LMWH dose, MgSO4 doses in mL, anti-D for a large FMH, hCG change and Robson group. VTE topic notes the RCOG September 2026 interim statement (BMI ≥50 rule; not yet verified).', to: '/tools/calculators' },
  { id: 'guideline-rcog-gtg42-2026-12-04', date: '2026-12-04', kind: 'guideline', title: 'RCOG Shoulder Dystocia GTG 42: 3rd edition', body: 'RCOG replaced the 2012 guideline in September 2026. Definition and morbidity lines updated (not yet verified); full recommendations to follow once read.', to: '/topics/shoulder-dystocia' },
  { id: 'topic-ecov-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Endometrial & Ovarian Cancer', body: 'FIGO 2023 molecular staging, ESGO 2025 risk groups, ICMR pathways, ovarian cytoreduction vs NACT, BRCA testing and PARP maintenance.', to: '/topics/endometrial-ovarian-cancer' },
  { id: 'topic-cxvu-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Cervical & Vulval Cancer', body: 'FIGO 2018 cervical staging, treatment by stage (ICMR and FIGO), chemoradiation, LACC, and ESGO 2023 vulval groin-node rules.', to: '/topics/cervical-vulval-cancer' },
  { id: 'topic-ui-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Urinary Incontinence', body: 'FOGSI 2024 urogynae GCPR with NICE and EAU: assessment, PFMT, OAB drugs, botulinum toxin, and stress incontinence surgery compared.', to: '/topics/urinary-incontinence' },
  { id: 'topic-amen-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Amenorrhoea & POI', body: 'Stepwise work-up flowchart, hypothalamic amenorrhoea, prolactin, and the ESHRE 2024 single-FSH POI diagnosis with HRT doses.', to: '/topics/amenorrhoea-poi' },
  { id: 'topic-contra-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Contraception & Emergency Contraception', body: 'Mala-N, Chhaya, Antara, IUCD start rules, WHO missed-pill table, EC options compared, and what changed in WHO MEC 2025.', to: '/topics/contraception-ec' },
  { id: 'topic-pmb-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Postmenopausal Bleeding', body: 'Work-up flowchart, endometrial thickness table (no HRT, ccHRT, sHRT, tamoxifen, incidental) and the new 2026 BMS guidance on bleeding on HRT.', to: '/topics/postmenopausal-bleeding' },
  { id: 'topic-triple-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: HIV, Hepatitis B & Syphilis in Pregnancy', body: 'NACO EVTHS 2024, MoHFW syphilis and NVHCP hepatitis B guidance with WHO 2024: screening flow, penicillin by stage, HBIG and tenofovir.', to: '/topics/hiv-hbv-syphilis-pregnancy' },
  { id: 'topic-cardiac-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Heart Disease in Pregnancy', body: 'mWHO risk and care setting, mitral stenosis, mechanical valve anticoagulation (ESC vs MoHFW), labour care, PPCM. Notes the new ESC 2025 guideline.', to: '/topics/heart-disease-pregnancy' },
  { id: 'topic-cs-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Caesarean Section', body: 'Urgency categories, perioperative pathway, NICE technique points, Robson ten groups and how India audits CS (LaQshya).', to: '/topics/caesarean-section' },
  { id: 'topic-oasis-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Perineal Tears & OASIS', body: 'FOGSI 2024 GCPR with RCOG and NICE: prevention, episiotomy, layer-by-layer OASIS repair table, aftercare and next birth.', to: '/topics/perineal-tears-oasis' },
  { id: 'topic-gtd-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Molar Pregnancy & GTD', body: 'Suction evacuation, hCG follow-up schedules compared, GTN criteria, WHO/FIGO score table and chemotherapy regimens.', to: '/topics/gestational-trophoblastic-disease' },
  { id: 'topic-iufd-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Stillbirth & Intrauterine Fetal Death', body: 'FOGSI 2024 and the new RCOG GTG 55 (2024): misoprostol by gestation, previous caesarean, investigations, cabergoline, next pregnancy.', to: '/topics/stillbirth-iufd' },
  { id: 'topic-breech-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Breech Presentation & ECV', body: 'ECV timing and contraindications, caesarean vs vaginal breech counselling, and a second-stage manoeuvres flowchart.', to: '/topics/breech-ecv' },
  { id: 'topic-thyroid-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Thyroid Disease in Pregnancy', body: 'FOGSI vs ATA 2026 thresholds, levothyroxine dosing, PTU vs methimazole, postpartum thyroiditis. Includes the new ATA 2026 guideline.', to: '/topics/thyroid-in-pregnancy' },
  { id: 'topic-icp-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Intrahepatic Cholestasis of Pregnancy', body: 'Bile acid bands, timing of birth table (UK vs SMFM), UDCA positions and postnatal follow-up, with a flowchart.', to: '/topics/cholestasis-of-pregnancy' },
  { id: 'topic-aph-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Antepartum Haemorrhage', body: 'First-response flowchart, placenta praevia timing, abruption and vasa praevia (FOGSI, RCOG 27a/27b, NHS).', to: '/topics/antepartum-haemorrhage' },
  { id: 'topic-pop-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Pelvic Organ Prolapse', body: 'PFMT, pessary care, surgery by compartment and mesh rules from NICE NG123, with a flowchart and POP-Q table.', to: '/topics/pelvic-organ-prolapse' },
  { id: 'topic-mtp-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Medical Termination of Pregnancy (India)', body: 'MTP Act and Rules 2021 limits and forms, medical abortion up to 9 weeks, MVA steps, and when to start each contraceptive (MoHFW CAC 2023).', to: '/topics/mtp-india' },
  { id: 'topic-misc-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Miscarriage & Recurrent Pregnancy Loss', body: 'Expectant, medical and MVA pathways with doses (NICE, MoHFW CAC, WHO, ACOG), progesterone positions, RPL work-up and APS treatment (ESHRE, RANZCOG).', to: '/topics/miscarriage-rpl' },
  { id: 'app-rmi-2026-11-28', date: '2026-11-28', kind: 'app', title: 'Calculator: RMI for ovarian masses', body: 'RMI I with both cut-offs shown (RCOG/NHS 200, NICE 250). Bishop score now shows the NICE threshold.', to: '/tools/calculators' },
  { id: 'topic-ovary-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Ovarian Cyst & Adnexal Mass', body: 'Pre- and postmenopausal flowcharts, RMI I scoring table, IOTA, follow-up by cyst size and surgery (RCOG GTG 62, NICE CG122).', to: '/topics/ovarian-cyst-adnexal-mass' },
  { id: 'topic-pid-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: PID & Vaginal Discharge', body: 'NACO colour-coded kits, CDC 2021 PID regimens and admission criteria, BV, candida and trichomonas, with a PID flowchart.', to: '/topics/pid-vaginal-discharge' },
  { id: 'app-checklists-2026-11-28', date: '2026-11-28', kind: 'app', title: 'Labour room: IOL and VBAC checklists', body: 'Tick-as-you-go bedside checklists, each line cited. Plus flowcharts in Ectopic, Hyperemesis, PROM and Endometrial Hyperplasia.', to: '/tools/labour-room' },
  { id: 'topic-eh-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Endometrial Hyperplasia', body: 'LNG-IUS first line, surveillance biopsies, when to operate and fertility-sparing care (RCOG GTG 67), with a flowchart.', to: '/topics/endometrial-hyperplasia' },
  { id: 'topic-hg-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Hyperemesis Gravidarum', body: 'Stepwise antiemetics, admission criteria, fluids, thiamine and steroids from FOGSI and RCOG 2024.', to: '/topics/hyperemesis-gravidarum' },
  { id: 'topic-ppfp-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Postpartum Contraception', body: 'PPIUCD windows, Antara, Chhaya, LAM and sterilisation timing from MoHFW and FOGSI, with WHO MEC 2025 changes.', to: '/topics/postpartum-contraception' },
  { id: 'topic-sepsis-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Intrapartum Fever & Maternal Sepsis', body: 'Fever thresholds, chorioamnionitis antibiotics, and the sepsis first-hour plan from NICE NG255 (2025) and ACOG.', to: '/topics/intrapartum-fever-sepsis' },
  { id: 'topic-twins-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Twin Pregnancy', body: 'Chorionicity, scan schedule, TTTS/TAPS, preterm prevention and timing of birth for DCDA, MCDA and MCMA.', to: '/topics/twin-pregnancy' },
  { id: 'topic-vbac-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Birth after Caesarean (VBAC)', body: 'Selection, counselling numbers, labour management, induction rules, uterine rupture and repeat caesarean timing.', to: '/topics/vbac' },
  { id: 'topic-prom-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: PROM & PPROM', body: 'Step-by-step PPROM management (antibiotics, steroids, MgSO4, timing) and term PROM, with FOGSI, NICE, RCOG, ACOG and WHO compared.', to: '/topics/prom-pprom' },
  { id: 'app-drug-vault-2026-11-28', date: '2026-11-28', kind: 'app', title: 'Drug Vault is live', body: 'What the guidelines say about 34 drugs, each line cited, gathered from the topic reviews.', to: '/tools/drug-vault' },
  { id: 'topic-iol-2026-11-28', date: '2026-11-28', kind: 'topic', title: 'New: Induction of Labour', body: 'Timing, Bishop score, misoprostol, Foley, oxytocin and previous caesarean, with FOGSI, MoHFW, NICE, WHO and ACOG side by side.', to: '/topics/induction-of-labour' },
  { id: 'app-labour-room-2026-11-28', date: '2026-11-28', kind: 'app', title: 'Labour room toolkit', body: 'CTG classifier (NICE NG229), labour progress checks (WHO LCG, NICE) and the NHS maternity early warning score.', to: '/tools/labour-room' },
  { id: '2026-11-27-share', date: '2026-11-27', kind: 'app', title: 'Share any topic as a summary card', body: 'Tap Share on a topic to send a clean summary image on WhatsApp.', to: '/topics/postpartum-haemorrhage' },
  { id: '2026-11-27-ng257', date: '2026-11-27', kind: 'guideline', title: 'NICE NG257 replaces CG156', body: 'Fertility problems: assessment and treatment (March 2026) is now the NICE source for infertility.', to: '/topics/infertility-evaluation' },
  { id: '2026-11-27-gtg65', date: '2026-11-27', kind: 'guideline', title: 'RCOG GTG 65 archived', body: 'RCOG archived its red-cell antibody guideline in January 2026; the review now follows BSH 2025.', to: '/topics/rh-isoimmunisation' },
  { id: '2026-11-27-hpv', date: '2026-11-27', kind: 'guideline', title: 'National HPV vaccination launched', body: 'Single-dose Gardasil-4 for girls aged 14, from 28 February 2026.', to: '/topics/cervical-screening' },
  { id: '2026-11-27-topics', date: '2026-11-27', kind: 'topic', title: '8 new topic reviews', body: 'PAS, shoulder dystocia, antenatal care, cervical screening, infertility, menopause and more.', to: '/library' },
];
