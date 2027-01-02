import { APP_UPDATES, type UpdatePlace, type UpdateTag } from './appUpdates';

/**
 * Guideline Watch. Updated on the 2nd and 16th of every month by the scheduled "Guideline Watch" job (see docs/GUIDELINE-WATCH.md).
 * - lastChecked: date the cited guidelines were last checked against their official pages.
 * - pending: topics updated from a new or changed guideline whose new text is NOT yet verified by a clinician.
 *   The topic shows a banner, and each changed CitedPoint carries `update` so readers see "not yet verified".
 * - WATCH_FEED: guideline news for What's new, newest first (plus app news up to 5 Dec 2026). App news now goes in appUpdates.ts.
 * - FEED: both lists together, newest first.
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
  /** App updates only: see appUpdates.ts. */
  tag?: UpdateTag;
  where?: string;
  places?: UpdatePlace[];
}

export const WATCH: { lastChecked: string; pending: Record<string, PendingUpdate> } = {
  lastChecked: '2027-01-02',
  pending: {
    'caesarean-section': {
      guidelineId: 'williams-gyn-2',
      kind: 'addition',
      note: 'Added from a standard textbook: table: types of wound infection.',
      detected: '2026-12-31',
      changes: [
        'Table: types of wound infection',
      ],
    },
    'endometrial-hyperplasia': {
      guidelineId: 'williams-gyn-2',
      kind: 'addition',
      note: 'Added from a standard textbook: table: cancer risk in the older four-type classification.',
      detected: '2026-12-31',
      changes: [
        'Table: cancer risk in the older four-type classification',
      ],
    },
    'postmenopausal-bleeding': {
      guidelineId: 'williams-gyn-2',
      kind: 'addition',
      note: 'Added from a standard textbook: table: how much each factor raises cancer risk.',
      detected: '2026-12-31',
      changes: [
        'Table: how much each factor raises cancer risk',
      ],
    },
    'abnormal-uterine-bleeding': {
      guidelineId: 'williams-gyn-2',
      kind: 'addition',
      note: 'Added from a standard textbook: table: types of von Willebrand disease; table: when not to do endometrial ablation.',
      detected: '2026-12-31',
      changes: [
        'Table: types of von Willebrand disease',
        'Table: when not to do endometrial ablation',
      ],
    },
    'hyperemesis-gravidarum': {
      guidelineId: 'williams-obs-24',
      kind: 'addition',
      note: 'Added from a standard textbook: table: complications of severe vomiting.',
      detected: '2026-12-31',
      changes: [
        'Table: complications of severe vomiting',
      ],
    },
    'vte-in-pregnancy': {
      guidelineId: 'williams-obs-24',
      kind: 'addition',
      note: 'Added from a standard textbook: table: clot risk by thrombophilia; table: when thrombophilia tests can be trusted.',
      detected: '2026-12-31',
      changes: [
        'Table: clot risk by thrombophilia',
        'Table: when thrombophilia tests can be trusted',
      ],
    },
    'hiv-hbv-syphilis-pregnancy': {
      guidelineId: 'williams-obs-24',
      kind: 'addition',
      note: 'Added from a standard textbook: table: reading hepatitis tests.',
      detected: '2026-12-31',
      changes: [
        'Table: reading hepatitis tests',
      ],
    },
    'rh-isoimmunisation': {
      guidelineId: 'williams-obs-24',
      kind: 'addition',
      note: 'Added from a standard textbook: figure: how Rh disease develops; table: which other red cell antibodies matter.',
      detected: '2026-12-31',
      changes: [
        'Figure: how Rh disease develops',
        'Table: which other red cell antibodies matter',
      ],
    },
    'uterine-fibroids': {
      guidelineId: 'williams-gyn-2',
      kind: 'addition',
      note: 'Added from a standard textbook: fibroid degeneration. Also added 31 Dec from a standard textbook: table: when not to do UAE.',
      detected: '2026-12-31',
      changes: [
        'Fibroid degeneration',
        'Table: when not to do UAE',
      ],
    },
    'urinary-incontinence': {
      guidelineId: 'williams-gyn-2',
      kind: 'addition',
      note: 'Added from a standard textbook: table: stress or urgency incontinence. Also added 31 Dec from a standard textbook: table: medicines that cause leaking.',
      detected: '2026-12-31',
      changes: [
        'Table: stress or urgency incontinence',
        'Table: medicines that cause leaking',
      ],
    },
    'cervical-vulval-cancer': {
      guidelineId: 'figo-cervix-2025',
      note: 'FIGO 2025 cervix chapter replaces 2021. Also added in Dec 2026 from a standard textbook: figure: cervical cancer stages; table: types of hysterectomy.',
      detected: '2027-01-02',
      changes: [
        'Less radical surgery for low-risk early disease',
        'Induction chemotherapy and pembrolizumab with chemoradiation',
        'Sentinel nodes increasingly accepted',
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
      guidelineId: 'acog-cpg-12',
      note: 'New ACOG cerclage guideline (September 2026), from published summaries. Also added in Dec 2026 from a standard textbook: figure: McDonald and Shirodkar cerclage.',
      detected: '2027-01-02',
      changes: [
        'Table: ACOG 2026 cerclage rules',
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
      note: 'Added from a standard textbook: figure: station; figure: fetal head diameters; table: how the head moves through the pelvis. Also added 31 Dec from a standard textbook: figure and classification: pelvic types (Caldwell–Moloy); table: pelvic planes and diameters; figure: position of the fetal head.',
      detected: '2026-12-31',
      changes: [
        'Figure: station',
        'Figure: fetal head diameters',
        'Table: how the head moves through the pelvis',
        'Figure and classification: pelvic types (Caldwell–Moloy)',
        'Table: pelvic planes and diameters',
        'Figure: position of the fetal head',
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
      note: 'Added: Bethesda system. Also added 31 Dec from a standard textbook: table: what happens to untreated CIN. Also added 31 Dec from a standard textbook: table: CIN grades.',
      detected: '2026-12-31',
      changes: [
        'Bethesda system',
        'Table: what happens to untreated CIN',
        'Table: CIN grades',
      ],
    },
    'contraception-ec': {
      guidelineId: 'fsrh-ec-2017',
      note: 'FSRH emergency contraception guideline amended in April 2026. Also added in Dec 2026: MEC categories 1–4. Also added 31 Dec from a standard textbook: table: failure rates, perfect and typical use.',
      detected: '2027-01-02',
      changes: [
        'Higher BMI linked to more IUD expulsion',
        'MEC categories 1–4',
        'Table: failure rates, perfect and typical use',
      ],
    },
    'endometrial-ovarian-cancer': {
      guidelineId: 'figo-ovary-2021',
      kind: 'addition',
      note: 'Added: FIGO Ovarian, Tube and Peritoneal Staging. Also added 31 Dec from a standard textbook: table: type I and type II endometrial cancer; table: node risk by grade and depth. Also added 31 Dec from a standard textbook: table: uterine sarcoma types.',
      detected: '2026-12-31',
      changes: [
        'FIGO Ovarian, Tube and Peritoneal Staging',
        'Table: type I and type II endometrial cancer',
        'Table: node risk by grade and depth',
        'Table: uterine sarcoma types',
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
      note: 'Added: figure of umbilical artery waveforms. Also added 31 Dec from a standard textbook: table: biophysical profile scoring.',
      detected: '2026-12-31',
      changes: [
        'Figure: umbilical artery waveforms',
        'Table: biophysical profile scoring',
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
      guidelineId: 'figo-gtn-2026',
      note: 'FIGO published new GTN staging in July 2026: seven-factor score, new stages and hCG criteria. The GTN calculator follows it. Also added in Dec 2026: Complete vs Partial Mole, photos: complete mole. Also added 31 Dec from a standard textbook: figure: how a mole forms.',
      detected: '2027-01-02',
      changes: [
        'GTN criteria: plateau or rise of 10%, or histology of choriocarcinoma, PSTT or ETT',
        'Imaging: lung lesions count only from 1 cm; when to add brain and abdominal scans',
        'Stages I–IV, now including nodes',
        'Score: previous chemotherapy removed; size bands 3–5 cm and over 5 cm; vagina scores 0',
        'Risk: 0–6 low, 7–12 high, 13 or more ultra-high',
        'Score 5–6: who may need multi-agent treatment first',
        'PSTT and ETT: 48-month cut-off',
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
      note: 'Added: POSEIDON groups, Uterine anomalies, photos: uterine shapes on 3D scan. Also added 31 Dec from a standard textbook: figure: which test on which day. Also added 31 Dec from a standard textbook: table: how lifestyle affects fertility. Also added 31 Dec from a standard textbook: table: ovarian hyperstimulation grades.',
      detected: '2026-12-31',
      changes: [
        'POSEIDON groups',
        'Uterine anomalies',
        'Photos: uterine shapes on 3D scan',
        'Figure: which test on which day',
        'Table: how lifestyle affects fertility',
        'Table: ovarian hyperstimulation grades',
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
      guidelineId: 'nice-ng12',
      note: 'NICE changed its CA-125 referral cut-offs by age (NG12, April 2026). Also added in Dec 2026: figure of IOTA simple rules, O-RADS ultrasound (v2022), photos: endometrioma and dermoid. Also added 31 Dec from a standard textbook: table: tumour markers in young women. Also added 31 Dec from a standard textbook: table: ovarian tumour types and markers.',
      detected: '2027-01-02',
      changes: [
        'CA-125 cut-offs by age, 40 and over',
        '39 or under: do not use CA-125 alone',
        'Figure: IOTA simple rules',
        'O-RADS ultrasound (v2022)',
        'Photos: endometrioma and dermoid',
        'Table: tumour markers in young women',
        'Table: ovarian tumour types and markers',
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
      note: 'Added: Nugent score, photos: clue cell, candida, trichomonas. Also added 31 Dec from a standard textbook: table: simple or complicated candida.',
      detected: '2026-12-31',
      changes: [
        'Nugent score',
        'Photos: clue cell, candida, trichomonas',
        'Table: simple or complicated candida',
      ],
    },
    'postpartum-haemorrhage': {
      guidelineId: 'blynch-shah-pph-ch51',
      kind: 'addition',
      note: 'Added: figure of B-Lynch suture. Also added 31 Dec from a standard textbook: figure: uterine and internal iliac artery ligation; table: what one unit of each blood product does. Also added 31 Dec from a standard textbook: table: DIC score.',
      detected: '2026-12-31',
      changes: [
        'Figure: B-Lynch suture',
        'Figure: uterine and internal iliac artery ligation',
        'Table: what one unit of each blood product does',
        'Table: DIC score',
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
      note: 'Added: figure of uterine scars and VBAC, Flamm score. Also added 31 Dec from a standard textbook: table: rupture risk by previous scar.',
      detected: '2026-12-31',
      changes: [
        'Figure: uterine scars and VBAC',
        'Flamm score',
        'Table: rupture risk by previous scar',
      ],
    },
    'antenatal-care': {
      guidelineId: 'rcog-gtg-77',
      note: 'New RCOG guideline on cell-free DNA screening (GTG 77, November 2026), from its web page and author summary. Also added in Dec 2026 from a standard textbook: table: Down syndrome screening tests compared; table: weight gain by BMI; table: medicines that harm the fetus.',
      detected: '2027-01-02',
      changes: [
        'Cell-free DNA: who, when, twins, confirming a high-chance result',
        'Table: Down syndrome screening tests compared',
        'Table: weight gain by BMI',
        'Table: medicines that harm the fetus',
      ],
    },
    'placenta-accreta-spectrum': {
      guidelineId: 'rcog-gtg-27a-2026',
      note: 'RCOG GTG 27a 2026 now read in full: surgery, balloons, conservative care and recurrence updated. Its PAS timing contradicts itself, so both windows are shown. Earlier (17 Dec): RCOG GTG 27a 2026 update (June 2026) replaces 2018; PAS timing, steroids, cell salvage, MRI and risk factors updated from the PMC copy. Also added 25 Dec: figure of depth of placental invasion, photo: placental lacunae.',
      detected: '2027-01-02',
      changes: [
        'PAS planned birth: 36+1–37+0 weeks (key recommendations) and 35+0–36+6 weeks (section 10.2)',
        'Uncomplicated praevia in the timing table: no later than 37+6 weeks',
        'Uterus-preserving surgery preferable where possible, expert surgeons only',
        'Unsure it is PAS: watch up to 5 minutes, no oxytocic drugs',
        'Stents not routine; iliac ligation no benefit; REBOA if blood is declined',
        'Methotrexate: not used (Grade D)',
        'Next pregnancy: recurrence 10–30%, rupture 3.3%',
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
      note: 'Both timing tables now match RCOG GTG 27a 2026. Earlier (17 Dec): RCOG GTG 27a 2026 update: praevia birth timing, steroids, tocolysis and cell salvage updated. Also added 25 Dec: figure of placental edge distance, Abruption grades, Vasa praevia types, photo: vasa praevia on scan. Also added 31 Dec from a standard textbook: figure: revealed and concealed abruption.',
      detected: '2027-01-02',
      changes: [
        'Timing tables: praevia no later than 37+6 weeks (was 36+0–37+0)',
        'Timing table: PAS shows both RCOG 2026 windows',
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
      note: 'NICE NG126 anti-D recommendations updated June 2026 (1.18.1–1.18.5). Also added 25 Dec: Types of Miscarriage. Also added 31 Dec from a standard textbook: table: risk of another miscarriage. Also added 31 Dec from a standard textbook: table: expected fall in hCG.',
      detected: '2026-12-31',
      changes: [
        'No anti-D up to and including 11+6 weeks, including threatened miscarriage',
        'At 12+0–12+6 weeks: offer at least 250 IU (medical or surgical); consider for heavy or recurrent threatened miscarriage',
        'BSH line now notes the difference from NICE 2026',
        'Types of Miscarriage',
        'Table: risk of another miscarriage',
        'Table: expected fall in hCG',
      ],
    },
    'menopause': {
      guidelineId: 'acog-cpg-13',
      note: 'New ACOG CPG 13 (October 2026) replaces PB 141; added from news summaries, guideline itself paywalled. Also added 25 Dec: STRAW+10 stages. Also added 31 Dec from a standard textbook: table: reading the DXA T-score. Also added 31 Dec from a standard textbook: table: what oestrogen, tamoxifen and raloxifene do.',
      detected: '2026-12-31',
      changes: [
        'MHT before 60 or within 10 years of menopause (ACOG strong)',
        'SSRIs/SNRIs and fezolinetant or elinzanetant strongly recommended if no MHT',
        'Gabapentin, CBT, mindfulness, exercise, hypnosis, acupuncture suggested; clonidine and herbals not supported',
        'STRAW+10 stages',
        'Table: reading the DXA T-score',
        'Table: what oestrogen, tamoxifen and raloxifene do',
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

export const WATCH_FEED: FeedItem[] = [
  { id: 'guideline-figo-gtn-2027-01-02', date: '2027-01-02', kind: 'guideline', title: 'FIGO 2026 staging and score for GTN', body: 'Seven-factor score (previous chemotherapy removed), new stages, 13 or more is ultra-high risk. The calculator is updated too. Not yet verified.', to: '/topics/gestational-trophoblastic-disease' },
  { id: 'guideline-rcog-gtg27a-full-2027-01-02', date: '2027-01-02', kind: 'guideline', title: 'RCOG PAS guideline 2026, now read in full', body: 'Surgery, balloons, conservative care and recurrence updated. RCOG gives two different birth windows for PAS; both are shown. Not yet verified.', to: '/topics/placenta-accreta-spectrum' },
  { id: 'guideline-rcog-gtg27a-aph-2027-01-02', date: '2027-01-02', kind: 'guideline', title: 'Praevia timing tables corrected (RCOG 2026)', body: 'Both tables now say birth no later than 37+6 weeks for uncomplicated praevia. Not yet verified.', to: '/topics/antepartum-haemorrhage' },
  { id: 'guideline-nice-ng12-ca125-2027-01-02', date: '2027-01-02', kind: 'guideline', title: 'NICE: CA-125 cut-offs now depend on age', body: '35 at 40–49, 31 at 50–59, 24 at 60–69, 25 at 70–79, 31 from 80. At 39 or under, do not use CA-125 alone. Not yet verified.', to: '/topics/ovarian-cyst-adnexal-mass' },
  { id: 'guideline-rcog-gtg77-2027-01-02', date: '2027-01-02', kind: 'guideline', title: 'RCOG: first guideline on cell-free DNA screening', body: 'GTG 77, November 2026: who to offer it to, when, twins, and confirming a high-chance result. From summaries. Not yet verified.', to: '/topics/antenatal-care' },
  { id: 'guideline-acog-cpg12-2027-01-02', date: '2027-01-02', kind: 'guideline', title: 'ACOG cerclage guideline 2026', body: 'Who to offer cerclage, timing, twins, transabdominal cerclage and removal. From summaries. Not yet verified.', to: '/topics/preterm-labour' },
  { id: 'guideline-figo-cervix-2027-01-02', date: '2027-01-02', kind: 'guideline', title: 'FIGO cervical cancer update 2025', body: 'Simple hysterectomy for selected low-risk tumours, induction chemotherapy, pembrolizumab with chemoradiation, sentinel nodes. Not yet verified.', to: '/topics/cervical-vulval-cancer' },
  { id: 'guideline-fsrh-ec-2027-01-02', date: '2027-01-02', kind: 'guideline', title: 'FSRH emergency contraception: April 2026 amendment', body: 'Higher BMI is linked to more IUD expulsion. Not yet verified.', to: '/topics/contraception-ec' },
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

/** Everything in What's new, newest first. Same-day items keep the order they are written in. */
export const FEED: FeedItem[] = [...APP_UPDATES, ...WATCH_FEED].sort((a, b) => b.date.localeCompare(a.date));
