/**
 * What we added to or fixed in the app itself: the "App updates" tab of What's new (guideline changes live in watch.ts).
 *
 * TO ADD ONE: put a new object at the top of APP_UPDATES in the same pull request as the change. See docs/WHATS-NEW.md.
 * - Write for a doctor using the app, in one or two short lines. No file names, PR numbers or internal/admin changes.
 * - `where` says how to get there; `to` opens it.
 * - `places` lists exact spots when a change touches several topics (topic slug, section id, what is there).
 * The page groups entries by `date`, and tests check that every topic and section exists.
 */
export interface UpdatePlace {
  topic: string; // topic slug
  section: string; // section id in that topic
  what: string;
}

/** feature = something new to use; content = new figures, tables or text; improved = works better; fixed = a problem solved. */
export type UpdateTag = 'feature' | 'content' | 'improved' | 'fixed';

export interface AppUpdate {
  id: string; // never change or reuse: it remembers what each reader has seen
  date: string; // ISO date it went live (India time)
  kind: 'app' | 'topic'; // app = a tool or screen, topic = topic content
  tag: UpdateTag;
  title: string;
  body: string;
  where: string;
  to?: string;
  places?: UpdatePlace[];
}

const at = (topic: string, section: string, what: string): UpdatePlace => ({ topic, section, what });

export const APP_UPDATES: AppUpdate[] = [
  {
    id: 'app-install-guide-2027-01-02', date: '2027-01-02', kind: 'app', tag: 'feature',
    title: 'Install ObGynVault on your phone',
    body: 'Simple steps for Android and iPhone to add the app to your home screen. New users see them in the welcome tour.',
    where: 'Menu › Install app (hidden once installed)',
  },
  {
    id: 'app-gtn-figo-2026-2027-01-02', date: '2027-01-02', kind: 'app', tag: 'improved',
    title: 'GTN score calculator follows FIGO 2026',
    body: 'Seven factors instead of eight: previous chemotherapy no longer counts. New tumour size bands, and 13 or more shows as ultra-high risk. Not yet verified.',
    where: 'Menu › Calculators › GTN score', to: '/tools/calculators',
  },
  {
    id: 'app-short-tab-only-2027-01-01', date: '2027-01-01', kind: 'app', tag: 'fixed',
    title: 'Management in short stays in its own tab',
    body: 'Full topic now starts straight at the first part. The summary and its flowchart show only when you tap Management in short.',
    where: 'Any topic › the two tabs at the top',
  },
  {
    id: 'app-more-photos-2026-12-31', date: '2026-12-31', kind: 'topic', tag: 'content',
    title: '26 more real photos and scans',
    body: 'In 21 topics, most of which had no image before. Each shows its source. Not yet verified.',
    where: 'In the topics below',
    places: [
      at('preeclampsia', 'hellp', 'CT: liver haematoma in HELLP'),
      at('preeclampsia', 'screening', 'Uterine artery notch'),
      at('fetal-growth-restriction', 'surveillance', 'Reversed umbilical flow'),
      at('antenatal-care', 'ultrasound', 'CRL and nuchal translucency'),
      at('preterm-labour', 'screening', 'Short cervix with funnelling'),
      at('vte-in-pregnancy', 'diagnosis', 'DVT on ultrasound, PE on CT'),
      at('vbac', 'rupture', 'Ruptured scar at laparotomy'),
      at('rh-isoimmunisation', 'sensitised', 'MCA Doppler in fetal anaemia'),
      at('rh-isoimmunisation', 'definition', 'Hydrops on scan'),
      at('stillbirth-iufd', 'investigations', 'True cord knot, placental infarcts'),
      at('cholestasis-of-pregnancy', 'other-itch', 'Skin: cholestasis or a rash'),
      at('thyroid-in-pregnancy', 'hyper', 'Graves’ on Doppler'),
      at('hyperemesis-gravidarum', 'complications', 'Wernicke’s on MRI'),
      at('hiv-hbv-syphilis-pregnancy', 'syphilis', 'Secondary syphilis on the palms'),
      at('intrapartum-fever-sepsis', 'chorioamnionitis', 'Chorioamnionitis stages, histology'),
      at('miscarriage-rpl', 'types', 'Retained tissue on Doppler'),
      at('contraception-ec', 'methods', 'Implant on X-ray'),
      at('abnormal-uterine-bleeding', 'palm-coein', 'Endometrial polyp on TVS'),
      at('postmenopausal-bleeding', 'thresholds', 'Thick endometrium on TVS'),
      at('endometrial-hyperplasia', 'diagnosis', 'Hyperplasia and EIN, histology'),
      at('endometrial-ovarian-cancer', 'ec-staging', 'Stage IB on MRI'),
      at('endometrial-ovarian-cancer', 'ov-staging', 'Ovarian cancer on scan and MRI'),
      at('amenorrhoea-poi', 'prolactin', 'Prolactinoma on MRI'),
      at('urinary-incontinence', 'stress-or-urgency', 'Bladder neck at rest and straining'),
    ],
  },
  {
    id: 'app-picture-first-2026-12-31', date: '2026-12-31', kind: 'topic', tag: 'improved',
    title: 'Picture first, then the text',
    body: 'In every topic, each part now opens with an image, flowchart, table or key figures, with the text below. The summaries are not yet verified.',
    where: 'Any topic › Full topic',
    places: [
      at('postpartum-haemorrhage', 'risk-factors', 'Chart: causes of PPH'),
      at('postpartum-haemorrhage', 'recognition', 'Shock index scale'),
      at('ectopic-pregnancy', 'presentation', 'Flowchart: where should she go?'),
      at('ectopic-pregnancy', 'methotrexate', 'Chart: methotrexate success by hCG'),
      at('preterm-labour', 'magnesium', 'Key figures: magnesium dose'),
      at('breech-ecv', 'mode', 'Key figures: risk by mode of birth'),
      at('menopause', 'diagnosis', 'STRAW+10 stages'),
    ],
  },
  {
    id: 'app-real-images-2026-12-31', date: '2026-12-31', kind: 'topic', tag: 'improved',
    title: 'Real clinical images in place of drawings',
    body: 'Scans, operative photos and medical illustrations from open-access journals, each with its source. Not yet verified.',
    where: 'In the topics below',
    places: [
      at('assisted-vaginal-birth', 'aftercare', 'Scalp swellings by layer'),
      at('shoulder-dystocia', 'complications', 'Brachial plexus and MRI of torn roots'),
      at('uterine-fibroids', 'classification', 'Fibroid types on MRI'),
      at('postpartum-haemorrhage', 'mechanical-surgical', 'B-Lynch suture in place, with steps'),
      at('antepartum-haemorrhage', 'abruption', 'Clot behind the placenta'),
      at('antepartum-haemorrhage', 'praevia', 'Low-lying placenta on TVS'),
      at('ectopic-pregnancy', 'epidemiology', 'Tubal ectopic at laparoscopy'),
      at('ectopic-pregnancy', 'diagnosis', 'Tubal ectopic on TVS'),
      at('endometriosis', 'epidemiology', 'Where endometriosis is found'),
      at('perineal-tears-oasis', 'prevention', 'Episiotomy angle'),
      at('perineal-tears-oasis', 'stepwise', 'Sphincter tear grades'),
      at('cervical-vulval-cancer', 'cx-staging', 'Cervical cancer stages on MRI'),
    ],
  },
  {
    id: 'app-textbook-set2-2026-12-31', date: '2026-12-31', kind: 'topic', tag: 'content',
    title: 'More textbook tables',
    body: 'New tables from Williams, in our own words. Tap one to open it. Not yet verified.',
    where: 'In the topics below',
    places: [
      at('fetal-growth-restriction', 'surveillance', 'Table: biophysical profile scoring'),
      at('miscarriage-rpl', 'rpl-workup', 'Table: risk of another miscarriage'),
      at('hiv-hbv-syphilis-pregnancy', 'hbv', 'Table: reading the tests'),
      at('vte-in-pregnancy', 'thrombophilia', 'Tables: clot risk, and when tests can be trusted'),
      at('hyperemesis-gravidarum', 'complications', 'Table: complications not to miss'),
      at('vbac', 'selection', 'Table: rupture risk by scar'),
      at('antenatal-care', 'investigations', 'Table: Down syndrome screening compared'),
      at('antenatal-care', 'each-visit', 'Table: weight gain by BMI'),
      at('antenatal-care', 'supplements', 'Table: medicines that harm the fetus'),
      at('cervical-screening', 'positive', 'Table: if left untreated'),
      at('urinary-incontinence', 'stress-or-urgency', 'Table: medicines that cause leaking'),
      at('endometrial-ovarian-cancer', 'ec-staging', 'Tables: type I and II, and node risk'),
      at('abnormal-uterine-bleeding', 'assessment', 'Table: von Willebrand types'),
      at('abnormal-uterine-bleeding', 'surgery', 'Table: when not to ablate'),
      at('postmenopausal-bleeding', 'causes', 'Table: endometrial cancer risk factors'),
      at('endometrial-hyperplasia', 'diagnosis', 'Table: older four-type classification'),
      at('menopause', 'bone', 'Table: oestrogen, tamoxifen, raloxifene'),
      at('infertility-evaluation', 'lifestyle', 'Table: lifestyle and fertility'),
      at('postpartum-haemorrhage', 'blood-products', 'Table: DIC score'),
      at('cervical-screening', 'positive', 'Table: CIN grades'),
      at('ovarian-cyst-adnexal-mass', 'risk-assessment', 'Table: ovarian tumour types and markers'),
      at('pid-vaginal-discharge', 'discharge', 'Table: simple or complicated candida'),
      at('caesarean-section', 'infection', 'Table: types of wound infection'),
      at('endometrial-ovarian-cancer', 'ec-staging', 'Table: uterine sarcoma types'),
      at('miscarriage-rpl', 'types', 'Table: expected fall in hCG'),
      at('uterine-fibroids', 'uterus-sparing', 'Table: when not to do UAE'),
      at('infertility-evaluation', 'treatment', 'Table: ovarian hyperstimulation grades'),
    ],
  },
  {
    id: 'app-textbook-labour-2026-12-31', date: '2026-12-31', kind: 'topic', tag: 'content',
    title: 'Normal labour: pelvis types and head position',
    body: 'Four pelvic shapes, pelvic diameters, and how to read the head position by the fontanelles. Not yet verified.',
    where: 'Normal labour topic', to: '/topics/normal-labour',
    places: [
      at('normal-labour', 'pelvis', 'Figure: pelvic types. Table: diameters'),
      at('normal-labour', 'progress', 'Figure: position of the fetal head'),
    ],
  },
  {
    id: 'app-textbook-rh-2026-12-31', date: '2026-12-31', kind: 'topic', tag: 'content',
    title: 'Rh isoimmunisation: how it develops, and other antibodies',
    body: 'How Rh disease starts and where anti-D works, and which other red cell antibodies need referral. Not yet verified.',
    where: 'Rh isoimmunisation topic', to: '/topics/rh-isoimmunisation',
    places: [
      at('rh-isoimmunisation', 'definition', 'How Rh disease develops'),
      at('rh-isoimmunisation', 'screening', 'Table: antibodies other than anti-D'),
    ],
  },
  {
    id: 'app-whats-new-tabs-2026-12-31', date: '2026-12-31', kind: 'app', tag: 'feature',
    title: "What's new now covers the app too",
    body: 'See day by day what was added and where to find it. Guideline changes have their own tab.',
    where: "Bell on Home, or Menu › What's new",
  },
  {
    id: 'app-classifications-menu-2026-12-31', date: '2026-12-31', kind: 'app', tag: 'improved',
    title: 'Classifications now in the Menu',
    body: 'Sorted into obstetrics and gynaecology, with search and the source shown for each.',
    where: 'Menu › Classifications', to: '/classifications',
  },
  {
    id: 'app-textbook-sd-2026-12-31', date: '2026-12-31', kind: 'topic', tag: 'content',
    title: 'Shoulder dystocia: nerve injury figure and birthweight table',
    body: 'Tell Erb from Klumpke palsy at a glance, and see how risk rises with birthweight. Not yet verified.',
    where: 'Shoulder dystocia topic', to: '/topics/shoulder-dystocia',
    places: [
      at('shoulder-dystocia', 'complications', 'Table and image: Erb and Klumpke palsy'),
      at('shoulder-dystocia', 'risk', 'Table: risk by birthweight'),
    ],
  },
  {
    id: 'app-textbook-avb-2026-12-31', date: '2026-12-31', kind: 'topic', tag: 'content',
    title: 'Assisted vaginal birth: two new figures',
    body: 'Check that forceps are applied correctly, and recognise newborn scalp swellings by layer. Not yet verified.',
    where: 'Assisted vaginal birth topic', to: '/topics/assisted-vaginal-birth',
    places: [
      at('assisted-vaginal-birth', 'procedure', 'Table: is the forceps application correct?'),
      at('assisted-vaginal-birth', 'aftercare', 'Figure: scalp swelling after birth'),
    ],
  },
  {
    id: 'app-textbook-obs-2026-12-31', date: '2026-12-31', kind: 'topic', tag: 'content',
    title: 'Textbook figures and tables: obstetrics',
    body: 'New drawings, tables and notes in 17 topics, from Williams, redrawn for ObGynVault. Not yet verified.',
    where: '17 obstetric topics',
    places: [
      at('normal-labour', 'progress', 'Figures: station and head diameters. Table: how the head moves'),
      at('postpartum-haemorrhage', 'mechanical-surgical', 'Table: uterine and internal iliac artery ligation'),
      at('postpartum-haemorrhage', 'blood-products', 'Table: what one unit of each blood product gives'),
      at('preeclampsia', 'definition', 'Why it happens (spiral arteries)'),
      at('preeclampsia', 'hellp', 'Table: HELLP or something else?'),
      at('antepartum-haemorrhage', 'abruption', 'Figure: revealed or concealed abruption'),
      at('preterm-labour', 'prevention', 'McDonald or Shirodkar cerclage'),
      at('perineal-tears-oasis', 'prevention', 'Table: midline or mediolateral episiotomy'),
      at('fetal-monitoring-labour', 'adjuncts', 'Table: reading a cord blood gas'),
      at('antenatal-care', 'investigations', 'Table: normal blood results in pregnancy'),
      at('gestational-diabetes', 'pharmacotherapy', 'Figure: how long each insulin works'),
      at('heart-disease-pregnancy', 'risk', 'Figure: how pregnancy loads the heart. Table: normal or suspicious symptoms'),
      at('thyroid-in-pregnancy', 'normal-changes', 'Table: normal thyroid changes and TSH by trimester'),
      at('twin-pregnancy', 'first-trimester', 'Figure: when the egg splits and chorionicity'),
      at('cholestasis-of-pregnancy', 'other-itch', 'Table: other causes of itching'),
      at('stillbirth-iufd', 'investigations', 'Table: what a full work-up finds'),
      at('anaemia-in-pregnancy', 'definition', 'Note: why iron runs out'),
      at('ectopic-pregnancy', 'pul', 'Table: is hCG falling fast enough?'),
      at('gestational-trophoblastic-disease', 'types', 'Figure: how a mole forms'),
    ],
  },
  {
    id: 'app-textbook-gyn-2026-12-31', date: '2026-12-31', kind: 'topic', tag: 'content',
    title: 'Textbook figures and tables: gynaecology',
    body: 'New drawings, tables and notes in 11 topics, from Williams and Speroff, redrawn for ObGynVault. Not yet verified.',
    where: '11 gynaecology topics',
    places: [
      at('cervical-vulval-cancer', 'cx-staging', 'MRI: cervical cancer stages. Table: types of hysterectomy'),
      at('pelvic-organ-prolapse', 'assessment', 'Table: DeLancey levels of support'),
      at('endometriosis', 'epidemiology', 'Figure: where endometriosis is found'),
      at('pcos', 'epidemiology', 'Figure: insulin and androgen loop'),
      at('infertility-evaluation', 'ovulation', 'Figure: which test on which day'),
      at('ovarian-cyst-adnexal-mass', 'risk-assessment', 'Table: tumour markers in young women'),
      at('amenorrhoea-poi', 'anatomical', 'Flowchart: absent or blocked vagina. Table: Müllerian agenesis or androgen insensitivity'),
      at('contraception-ec', 'methods', 'Table: how well each method works'),
      at('urinary-incontinence', 'stress-or-urgency', 'Table: stress or urgency?'),
      at('menopause', 'bone', 'Table: reading the DXA T-score'),
      at('uterine-fibroids', 'epidemiology', 'Note: fibroid degeneration'),
    ],
  },
  {
    id: 'app-classifications-2026-12-25', date: '2026-12-25', kind: 'app', tag: 'feature',
    title: 'Classifications in one place',
    body: 'A searchable list of staging and grading systems, each with its source. Topics also have a Classifications button. New items are not yet verified.',
    where: 'Menu › Classifications', to: '/classifications',
  },
  {
    id: 'app-calcs-2026-12-25', date: '2026-12-25', kind: 'app', tag: 'feature',
    title: '7 new calculators',
    body: 'omqSOFA, Flamm (VBAC), CARPREG II, PUQE-24, Ferriman–Gallwey, IOTA simple rules and POP-Q stage. Not yet verified.',
    where: 'Menu › Calculators', to: '/tools/calculators',
  },
  {
    id: 'app-parts-2026-12-25', date: '2026-12-25', kind: 'app', tag: 'feature',
    title: 'Read topics part by part',
    body: 'One part on screen at a time, with Next part at the end and a dropdown to jump. Tap "Show all on one page" for the long view.',
    where: 'Any topic › Full topic', to: '/topics/postpartum-haemorrhage',
  },
  {
    id: 'app-progress-2026-12-25', date: '2026-12-25', kind: 'app', tag: 'feature',
    title: 'Mark topics complete',
    body: 'Tap Mark complete at the end of a topic. The ring in front of each topic shows how much you have read.',
    where: 'End of any topic; totals in Profile', to: '/vault',
  },
  {
    id: 'app-photos-2026-12-25', date: '2026-12-25', kind: 'topic', tag: 'content',
    title: 'Real photos and scans',
    body: 'Slides, scans and clinical pictures in 11 topics, each with its source and licence. Not yet verified.',
    where: '11 topics',
    places: [
      at('pid-vaginal-discharge', 'discharge', 'Slides: clue cell, candida, trichomonas'),
      at('gestational-trophoblastic-disease', 'types', 'Complete mole: scan and specimen'),
      at('antepartum-haemorrhage', 'vasa', 'Vasa praevia on scan'),
      at('placenta-accreta-spectrum', 'diagnosis', 'Placental lacunae on scan'),
      at('ectopic-pregnancy', 'special-sites', 'Caesarean scar pregnancy on scan'),
      at('breech-ecv', 'types', 'Types of breech'),
      at('breech-ecv', 'labour', 'Delivering the head'),
      at('anaemia-in-pregnancy', 'investigations', 'Blood film in iron deficiency'),
      at('endometriosis', 'diagnosis', 'Endometrioma on scan'),
      at('ovarian-cyst-adnexal-mass', 'risk-assessment', 'Endometrioma and dermoid'),
      at('pcos', 'diagnosis', 'Polycystic ovary on scan'),
      at('infertility-evaluation', 'tubes-uterus', 'Uterine shapes on 3D scan'),
    ],
  },
  {
    id: 'app-figures-2026-12-25', date: '2026-12-25', kind: 'topic', tag: 'content',
    title: 'New labelled figures',
    body: 'Clear drawings for the things that are hard to describe in words, in light and dark. Not yet verified.',
    where: '12 topics',
    places: [
      at('fetal-monitoring-labour', 'reading-ctg', 'CTG deceleration shapes'),
      at('postpartum-haemorrhage', 'mechanical-surgical', 'B-Lynch suture'),
      at('assisted-vaginal-birth', 'procedure', 'Where to place the ventouse cup'),
      at('vbac', 'selection', 'Uterine scars and VBAC'),
      at('fetal-growth-restriction', 'surveillance', 'Umbilical artery waveforms'),
      at('twin-pregnancy', 'mc-complications', 'Quintero stages and selective FGR types'),
      at('antepartum-haemorrhage', 'praevia', 'Placental edge distance'),
      at('antepartum-haemorrhage', 'vasa', 'Vasa praevia types'),
      at('placenta-accreta-spectrum', 'definition', 'Depth of placental invasion'),
      at('ectopic-pregnancy', 'special-sites', 'Ectopic sites'),
      at('infertility-evaluation', 'tubes-uterus', 'Uterine anomalies'),
      at('ovarian-cyst-adnexal-mass', 'risk-assessment', 'IOTA simple rules'),
      at('menopause', 'diagnosis', 'STRAW+10 stages'),
    ],
  },
  {
    id: 'app-compare-2026-12-21', date: '2026-12-21', kind: 'app', tag: 'improved',
    title: 'Compare guidelines: see what differs',
    body: 'Numbers that match or differ between two guidelines are now marked, with recommendation strength where the guideline states it.',
    where: 'Menu › Compare guidelines', to: '/tools/compare?view=vs',
  },
  {
    id: 'app-source-links-2026-12-21', date: '2026-12-21', kind: 'app', tag: 'improved',
    title: 'Open the source from any citation',
    body: 'Tap a source tag to see the section it came from and a link to the official guideline.',
    where: 'Source tags in every topic', to: '/topics/preeclampsia',
  },
  {
    id: 'app-bell-2026-12-18', date: '2026-12-18', kind: 'app', tag: 'feature',
    title: "What's new bell on Home",
    body: 'The number on the bell shows how many updates you have not seen yet.',
    where: 'Home, top left', to: '/',
  },
  {
    id: 'app-reports-2026-12-18', date: '2026-12-18', kind: 'app', tag: 'improved',
    title: 'Problem reports are followed up daily',
    body: 'Found a mistake? Report it and it is checked against the source, then corrected in the topic.',
    where: 'End of any topic › Found a problem',
  },
  {
    id: 'report-anc-isuog-2026-12-18', date: '2026-12-18', kind: 'topic', tag: 'fixed',
    title: 'Antenatal care: 11–14-week scan added',
    body: 'From a reader report: scan window 11+0–14+0 weeks (CRL 45–84 mm), NT technique and nasal bone per ISUOG 2023. Not yet verified.',
    where: 'Antenatal care topic', to: '/topics/antenatal-care',
    places: [at('antenatal-care', 'ultrasound', '11–14-week scan: NT and nasal bone')],
  },
  {
    id: 'app-guideline-summary-2026-12-10', date: '2026-12-10', kind: 'app', tag: 'feature',
    title: 'Guideline summary in every topic',
    body: 'One button shows what each guideline says on the topic. Compare two side by side, or share the summary.',
    where: 'Any topic › Guideline summary', to: '/topics/preeclampsia',
  },
];
