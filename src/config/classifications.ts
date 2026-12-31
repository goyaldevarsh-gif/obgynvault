import { getGuideline, getSource, getTopic } from '@/data';
import type { SourceId } from '@/types/content';

/**
 * Every classification, staging system and grading table in the app, and where it sits.
 * Drives the Classifications screen (☰ menu) and the Classifications button on topic pages. No clinical text lives here.
 */
export interface ClassificationInfo {
  name: string;
  /** What it sorts, in a few words. */
  hint: string;
  topic: string;
  section: string;
  /** Heading of the exact paragraph, when the section has several. */
  heading?: string;
  group: 'Pregnancy' | 'Labour & birth' | 'Fetus & twins' | 'Gynaecology' | 'Cancer & pre-cancer' | 'Fertility & hormones';
  /** Extra search words (lower case). */
  terms?: string;
}

export const CLASSIFICATIONS: ClassificationInfo[] = [
  // Pregnancy
  { name: 'Hypertensive disorders of pregnancy', hint: 'Types and definitions', topic: 'preeclampsia', section: 'definition', group: 'Pregnancy', terms: 'hdp pih gestational chronic' },
  { name: 'HELLP classes (Mississippi)', hint: 'By platelet count; Tennessee too', topic: 'preeclampsia', section: 'hellp', heading: 'HELLP classes', group: 'Pregnancy', terms: 'tennessee martin' },
  { name: 'Anaemia severity', hint: 'Mild, moderate, severe by Hb', topic: 'anaemia-in-pregnancy', section: 'definition', group: 'Pregnancy', terms: 'anemia haemoglobin' },
  { name: 'mWHO cardiac risk classes', hint: 'Heart disease: where to deliver', topic: 'heart-disease-pregnancy', section: 'risk', group: 'Pregnancy', terms: 'who cardiac' },
  { name: 'CARPREG II score', hint: 'Risk of a cardiac event', topic: 'heart-disease-pregnancy', section: 'risk', heading: 'CARPREG II score', group: 'Pregnancy' },
  { name: 'PUQE-24', hint: 'Severity of vomiting', topic: 'hyperemesis-gravidarum', section: 'diagnosis', group: 'Pregnancy', terms: 'nausea hyperemesis' },
  { name: 'Cholestasis by bile acids', hint: 'Bands and timing of birth', topic: 'cholestasis-of-pregnancy', section: 'monitoring', group: 'Pregnancy', terms: 'icp ocp' },
  { name: 'Abruption grades 0–3', hint: 'Clinical severity', topic: 'antepartum-haemorrhage', section: 'abruption', heading: 'Clinical grading', group: 'Pregnancy', terms: 'page abruptio' },
  { name: 'Placenta praevia vs low-lying', hint: 'By distance from the os', topic: 'antepartum-haemorrhage', section: 'praevia', heading: 'Diagnosis', group: 'Pregnancy', terms: 'previa' },
  { name: 'Vasa praevia types 1–3', hint: 'Where the bare vessels come from', topic: 'antepartum-haemorrhage', section: 'vasa', heading: 'Types', group: 'Pregnancy', terms: 'previa' },
  { name: 'FIGO accreta grades', hint: 'Accreta, increta, percreta', topic: 'placenta-accreta-spectrum', section: 'definition', group: 'Pregnancy', terms: 'pas increta percreta' },
  { name: 'Types of miscarriage', hint: 'By the os and what is left inside', topic: 'miscarriage-rpl', section: 'types', group: 'Pregnancy', terms: 'abortion threatened inevitable incomplete missed septic' },
  { name: 'Ectopic pregnancy sites', hint: 'With scan clues', topic: 'ectopic-pregnancy', section: 'special-sites', group: 'Pregnancy', terms: 'cornual interstitial cervical' },
  { name: 'Caesarean scar pregnancy types', hint: 'On the scar vs in the niche', topic: 'ectopic-pregnancy', section: 'special-sites', heading: 'Caesarean scar pregnancy types', group: 'Pregnancy', terms: 'csp cesarean' },
  { name: 'Complete vs partial mole', hint: 'Genetics, p57, GTN risk', topic: 'gestational-trophoblastic-disease', section: 'types', group: 'Pregnancy', terms: 'hydatidiform gtd' },
  // Labour & birth
  { name: 'Pelvic types (Caldwell–Moloy)', hint: 'Four inlet shapes', topic: 'normal-labour', section: 'pelvis', heading: 'Pelvic types (Caldwell–Moloy)', group: 'Labour & birth', terms: 'gynecoid gynaecoid android anthropoid platypelloid pelvis' },
  { name: 'Bishop score', hint: 'Is the cervix favourable', topic: 'induction-of-labour', section: 'assessment', heading: 'Bishop score', group: 'Labour & birth', terms: 'cervix induction' },
  { name: 'Flamm score', hint: 'Chance of VBAC on admission', topic: 'vbac', section: 'counselling', heading: 'Flamm score', group: 'Labour & birth', terms: 'tolac' },
  { name: 'Types of breech', hint: 'Frank, complete, footling', topic: 'breech-ecv', section: 'types', group: 'Labour & birth' },
  { name: 'CTG features (NICE)', hint: 'White, amber, red', topic: 'fetal-monitoring-labour', section: 'reading-ctg', group: 'Labour & birth', terms: 'cardiotocography' },
  { name: 'Assisted birth types', hint: 'Outlet, low, mid', topic: 'assisted-vaginal-birth', section: 'classification', group: 'Labour & birth', terms: 'forceps ventouse vacuum instrumental' },
  { name: 'Caesarean urgency categories 1–4', hint: 'With decision-to-birth targets', topic: 'caesarean-section', section: 'urgency', group: 'Labour & birth', terms: 'cs lucas cesarean' },
  { name: 'Robson ten groups', hint: 'Caesarean audit', topic: 'caesarean-section', section: 'robson', group: 'Labour & birth', terms: 'cs audit' },
  { name: 'Perineal tear degrees', hint: '1st to 4th, 3a to 3c', topic: 'perineal-tears-oasis', section: 'stepwise', heading: 'Classification', group: 'Labour & birth', terms: 'oasis sultan sphincter' },
  { name: 'Shock grades in PPH', hint: 'By blood loss and signs', topic: 'postpartum-haemorrhage', section: 'recognition', heading: 'Shock classification', group: 'Labour & birth', terms: 'hemorrhage' },
  { name: 'omqSOFA', hint: 'Quick sepsis screen', topic: 'intrapartum-fever-sepsis', section: 'recognition', heading: 'omqSOFA (SOMANZ)', group: 'Labour & birth', terms: 'sepsis somanz' },
  { name: 'DIC score (ISTH)', hint: 'Overt DIC at 5 or more', topic: 'postpartum-haemorrhage', section: 'blood-products', heading: 'DIC score (ISTH)', group: 'Labour & birth', terms: 'coagulopathy clotting' },
  { name: 'Surgical wound infection', hint: 'Superficial, deep, organ', topic: 'caesarean-section', section: 'infection', heading: 'How deep is the infection?', group: 'Labour & birth', terms: 'ssi wound' },
  // Fetus & twins
  { name: 'FGR definition (early and late)', hint: 'Delphi consensus criteria', topic: 'fetal-growth-restriction', section: 'definition', group: 'Fetus & twins', terms: 'iugr sga' },
  { name: 'FGR by Doppler', hint: 'Surveillance for each category', topic: 'fetal-growth-restriction', section: 'surveillance', group: 'Fetus & twins', terms: 'iugr umbilical aedf redf' },
  { name: 'Quintero stages (TTTS)', hint: 'Twin-to-twin transfusion', topic: 'twin-pregnancy', section: 'mc-complications', heading: 'Quintero stages (TTTS)', group: 'Fetus & twins' },
  { name: 'Selective FGR types I–III', hint: 'Gratacós, by Doppler', topic: 'twin-pregnancy', section: 'mc-complications', heading: 'Selective FGR types', group: 'Fetus & twins', terms: 'gratacos sfgr siugr' },
  { name: 'TAPS stages 1–5', hint: 'By MCA-PSV', topic: 'twin-pregnancy', section: 'mc-complications', heading: 'TAPS stages', group: 'Fetus & twins', terms: 'anaemia polycythaemia' },
  { name: 'ReCoDe (stillbirth)', hint: 'Relevant condition at death', topic: 'stillbirth-iufd', section: 'investigations', heading: 'ReCoDe classification', group: 'Fetus & twins', terms: 'iufd cause' },
  // Gynaecology
  { name: 'PALM-COEIN', hint: 'Causes of abnormal bleeding', topic: 'abnormal-uterine-bleeding', section: 'palm-coein', group: 'Gynaecology', terms: 'aub figo' },
  { name: 'FIGO fibroid types 0–8', hint: 'By site in the wall', topic: 'uterine-fibroids', section: 'classification', group: 'Gynaecology', terms: 'leiomyoma myoma' },
  { name: 'rASRM endometriosis stages', hint: 'I to IV, by points', topic: 'endometriosis', section: 'diagnosis', heading: 'rASRM stages', group: 'Gynaecology', terms: 'afs asrm' },
  { name: '#Enzian', hint: 'Maps deep endometriosis', topic: 'endometriosis', section: 'diagnosis', heading: '#Enzian: map the disease', group: 'Gynaecology', terms: 'deep infiltrating' },
  { name: 'DeLancey levels', hint: 'Vaginal support I to III', topic: 'pelvic-organ-prolapse', section: 'assessment', heading: 'DeLancey levels', group: 'Gynaecology', terms: 'prolapse support cystocele vault' },
  { name: 'POP-Q stages', hint: 'Prolapse 0 to IV', topic: 'pelvic-organ-prolapse', section: 'assessment', group: 'Gynaecology', terms: 'popq prolapse' },
  { name: 'Uterine anomalies (ASRM 2021)', hint: 'Septate, bicornuate and more', topic: 'infertility-evaluation', section: 'tubes-uterus', heading: 'Uterine anomalies', group: 'Gynaecology', terms: 'mullerian müllerian didelphys unicornuate arcuate afs' },
  { name: 'Nugent score', hint: 'Bacterial vaginosis on Gram stain', topic: 'pid-vaginal-discharge', section: 'discharge', heading: 'Nugent score', group: 'Gynaecology', terms: 'bv' },
  { name: 'IOTA simple rules', hint: 'Ovarian mass on scan', topic: 'ovarian-cyst-adnexal-mass', section: 'risk-assessment', group: 'Gynaecology', terms: 'b features m features' },
  { name: 'O-RADS ultrasound', hint: 'Cancer risk 0 to 5', topic: 'ovarian-cyst-adnexal-mass', section: 'risk-assessment', heading: 'O-RADS ultrasound (v2022)', group: 'Gynaecology', terms: 'acr adnexal' },
  { name: 'MEC categories 1–4', hint: 'Is this contraceptive safe', topic: 'contraception-ec', section: 'mec', heading: 'What categories 1–4 mean', group: 'Gynaecology', terms: 'medical eligibility criteria who cdc' },
  { name: 'Von Willebrand disease types', hint: 'Types 1, 2 and 3', topic: 'abnormal-uterine-bleeding', section: 'assessment', heading: 'Von Willebrand types', group: 'Gynaecology', terms: 'vwd bleeding disorder' },
  { name: 'Candida: simple or complicated', hint: 'Guides how to treat', topic: 'pid-vaginal-discharge', section: 'discharge', heading: 'Candida: simple or complicated?', group: 'Gynaecology', terms: 'thrush candidiasis' },
  // Cancer & pre-cancer
  { name: 'Bethesda system', hint: 'Cervical cytology report', topic: 'cervical-screening', section: 'tests', heading: 'Bethesda system', group: 'Cancer & pre-cancer', terms: 'pap smear lsil hsil ascus' },
  { name: 'Transformation zone types', hint: 'Types 1, 2 and 3', topic: 'cervical-screening', section: 'treatment', heading: 'Transformation zone types', group: 'Cancer & pre-cancer', terms: 'colposcopy tz' },
  { name: 'Cervical cancer (FIGO 2018)', hint: 'Stages I to IV', topic: 'cervical-vulval-cancer', section: 'cx-staging', group: 'Cancer & pre-cancer', terms: 'cervix staging' },
  { name: 'Hysterectomy types I–III', hint: 'How radical', topic: 'cervical-vulval-cancer', section: 'cx-staging', heading: 'Types of hysterectomy', group: 'Cancer & pre-cancer', terms: 'radical piver wertheim' },
  { name: 'Vulval cancer (FIGO)', hint: 'Stages I to IV', topic: 'cervical-vulval-cancer', section: 'vulva', group: 'Cancer & pre-cancer', terms: 'staging' },
  { name: 'Endometrial cancer (FIGO 2023)', hint: 'Stages with molecular type', topic: 'endometrial-ovarian-cancer', section: 'ec-staging', group: 'Cancer & pre-cancer', terms: 'uterus staging pole p53' },
  { name: 'Ovarian cancer (FIGO)', hint: 'Ovary, tube, peritoneum', topic: 'endometrial-ovarian-cancer', section: 'ov-staging', group: 'Cancer & pre-cancer', terms: 'staging' },
  { name: 'Endometrial hyperplasia', hint: 'Without atypia or atypical', topic: 'endometrial-hyperplasia', section: 'diagnosis', group: 'Cancer & pre-cancer', terms: 'who 2014 ein' },
  { name: 'GTN stage and score', hint: 'FIGO / WHO', topic: 'gestational-trophoblastic-disease', section: 'gtn', group: 'Cancer & pre-cancer', terms: 'choriocarcinoma' },
  { name: 'Endometrial cancer type I and II', hint: 'Oestrogen-driven or not', topic: 'endometrial-ovarian-cancer', section: 'ec-staging', heading: 'Type I and type II', group: 'Cancer & pre-cancer', terms: 'bokhman uterine' },
  { name: 'CIN grades 1–3', hint: 'By depth of abnormal cells', topic: 'cervical-screening', section: 'positive', heading: 'CIN grades', group: 'Cancer & pre-cancer', terms: 'cin dysplasia' },
  { name: 'Ovarian tumour markers', hint: 'Germ cell and sex cord types', topic: 'ovarian-cyst-adnexal-mass', section: 'risk-assessment', heading: 'Tumour types and markers', group: 'Cancer & pre-cancer', terms: 'afp hcg inhibin dysgerminoma' },
  { name: 'Uterine sarcoma types', hint: 'Smooth muscle and stromal', topic: 'endometrial-ovarian-cancer', section: 'ec-staging', heading: 'Uterine mesenchymal tumours', group: 'Cancer & pre-cancer', terms: 'leiomyosarcoma stump' },
  // Fertility & hormones
  { name: 'PCOS phenotypes A–D', hint: 'Which features are present', topic: 'pcos', section: 'epidemiology', group: 'Fertility & hormones', terms: 'rotterdam' },
  { name: 'Ferriman–Gallwey score', hint: 'Hirsutism, nine areas', topic: 'pcos', section: 'diagnosis', heading: 'Modified Ferriman–Gallwey score', group: 'Fertility & hormones', terms: 'mfg hair' },
  { name: 'WHO amenorrhoea groups', hint: 'By FSH and oestrogen', topic: 'amenorrhoea-poi', section: 'stepwise', group: 'Fertility & hormones', terms: 'amenorrhea anovulation' },
  { name: 'FIGO ovulatory disorders', hint: 'HyPO-P, types I to IV', topic: 'amenorrhoea-poi', section: 'ovulatory', group: 'Fertility & hormones', terms: 'anovulation hypo-p' },
  { name: 'POSEIDON groups', hint: 'Low response to IVF', topic: 'infertility-evaluation', section: 'reserve', heading: 'POSEIDON groups', group: 'Fertility & hormones', terms: 'poor responder amh afc' },
  { name: 'DXA T-score', hint: 'Normal, osteopenia, osteoporosis', topic: 'menopause', section: 'bone', heading: 'Reading the DXA', group: 'Fertility & hormones', terms: 'bone density osteoporosis' },
  { name: 'STRAW+10 stages', hint: 'Menopause transition', topic: 'menopause', section: 'diagnosis', heading: 'STRAW+10 stages', group: 'Fertility & hormones', terms: 'perimenopause' },
  { name: 'OHSS grades 1–5', hint: 'Ovarian hyperstimulation', topic: 'infertility-evaluation', section: 'treatment', heading: 'Ovarian hyperstimulation (OHSS)', group: 'Fertility & hormones', terms: 'ohss hyperstimulation ivf' },
];

export type ClassGroup = ClassificationInfo['group'];

/** The two halves of the Classifications screen. Sorted by group, not by topic, so ectopic sites sit with pregnancy. */
export const CLASS_SPECIALTIES: Array<{ label: string; groups: Array<{ key: ClassGroup; label: string }> }> = [
  {
    label: 'Obstetrics',
    groups: [
      { key: 'Pregnancy', label: 'Pregnancy' },
      { key: 'Labour & birth', label: 'Labour & birth' },
      { key: 'Fetus & twins', label: 'Fetus & twins' },
    ],
  },
  {
    label: 'Gynaecology',
    groups: [
      { key: 'Gynaecology', label: 'General gynaecology' },
      { key: 'Cancer & pre-cancer', label: 'Cancer & pre\u2011cancer' },
      { key: 'Fertility & hormones', label: 'Fertility & hormones' },
    ],
  },
];

/** Who the table comes from: the bodies cited by its own paragraph (the first table of the section when no heading is given). */
export const classificationSources = (c: ClassificationInfo): SourceId[] => {
  const body = getTopic(c.topic)?.sections.find((s) => s.id === c.section)?.body ?? [];
  const point = c.heading ? body.find((p) => p.heading === c.heading) : (body.find((p) => p.table) ?? body[0]);
  const ids = (point?.refs ?? []).map((r) => getGuideline(r.guidelineId)?.sourceId).filter((x): x is SourceId => !!x);
  return [...new Set(ids)].sort((a, b) => getSource(a).priority - getSource(b).priority);
};

export const classificationsForTopic = (slug: string) => CLASSIFICATIONS.filter((c) => c.topic === slug);

/** Id of the element on the topic page: the paragraph when a heading is given, else the section. */
export const classificationAnchor = (c: ClassificationInfo) => {
  if (!c.heading) return c.section;
  const i = getTopic(c.topic)?.sections.find((s) => s.id === c.section)?.body.findIndex((p) => p.heading === c.heading) ?? -1;
  return i < 0 ? c.section : `${c.section}--${i}`;
};

export const searchClassifications = (query: string) => {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return CLASSIFICATIONS;
  return CLASSIFICATIONS.filter((c) => {
    const hay = `${c.name} ${c.hint} ${c.terms ?? ''} ${getTopic(c.topic)?.title ?? ''}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
};
