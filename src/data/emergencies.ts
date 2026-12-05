import type { CitedPoint } from '@/types/content';

/**
 * Emergency quick access (shared by the Emergency page, search and the Admin verify list).
 *
 * Two kinds of card:
 * - Topic-based: shows cited key points from a topic review and opens its sections. Nothing is written twice.
 * - Standalone protocol: an emergency that has no full topic review yet. Its first-response steps are written
 *   here, every step cited, and the card is flagged "not yet verified" until an editor verifies it
 *   (review record slug = `em-<id>`, same Verify flow as topics).
 */
export type EmergencyGroup = 'obstetric' | 'gynaecological';

export interface EmergencyLink {
  slug: string;
  section?: string;
  label: string;
}

export interface EmergencyProtocol {
  /** Numbered first-response steps (the card body). */
  steps: CitedPoint[];
  /** Optional flowchart or table points, shown collapsed under the steps. */
  extra?: CitedPoint[];
  /** Topic sections worth opening from this card. */
  related?: EmergencyLink[];
  /** Date the protocol was written (shown with the "not yet verified" flag). */
  added: string;
}

export interface EmergencyDef {
  /** Unique id: anchor (#em-<id>), search key and review slug for standalone protocols. */
  id: string;
  group: EmergencyGroup;
  title: string;
  chip: string;
  /** Extra words people type for this emergency (search). */
  terms: string[];
  /** Topic-based card: the topic, which key points to show and which sections to link. */
  slug?: string;
  keyPointIdx?: number[];
  sections?: string[];
  /** Standalone protocol card. */
  protocol?: EmergencyProtocol;
}

export const EMERGENCY_GROUPS: Array<{ id: EmergencyGroup; label: string }> = [
  { id: 'obstetric', label: 'Obstetric' },
  { id: 'gynaecological', label: 'Gynaecological' },
];

/** Review / verify slug for a standalone protocol. */
export const emergencyReviewSlug = (id: string) => `em-${id}`;

const ADDED = '2026-12-05';

// Guideline ids
const C50 = 'rcog-gtg-50';
const SM9 = 'smfm-cg-9';
const HR = 'hse-resus-pregnancy-2014';
const BD = 'nhs-borders-mca';
const BA = 'nhs-barnsley-collapse';
const WI = 'nhs-worcs-inversion';
const A783 = 'acog-co-783';
const KIM = 'lit-kim-2014-cyst';
const HM = 'hse-miscarriage-2025';
const CAC = 'mohfw-cac-2023';
const CDC = 'cdc-pid-2021';
const TOA = 'lit-toa-review-2025';
const OH = 'nhs-nnuh-ohss';
const SA = 'sa-genital-haematoma';

export const EMERGENCIES: EmergencyDef[] = [
  // ───────────── Obstetric ─────────────
  {
    id: 'postpartum-haemorrhage', group: 'obstetric', title: 'Postpartum haemorrhage (tone, trauma, tissue, thrombin)', chip: 'PPH',
    slug: 'postpartum-haemorrhage', keyPointIdx: [2, 4, 5, 6], sections: ['recognition', 'first-response', 'risk-factors', 'mechanical-surgical', 'blood-products'],
    terms: ['pph', 'postpartum haemorrhage', 'postpartum hemorrhage', 'bleeding after delivery', 'atonic', 'atony', 'retained placenta', 'retained tissue', 'coagulopathy', 'four ts', '4 ts'],
  },
  {
    id: 'antepartum-haemorrhage', group: 'obstetric', title: 'Antepartum haemorrhage (praevia, abruption, vasa praevia)', chip: 'APH',
    slug: 'antepartum-haemorrhage', keyPointIdx: [0, 1, 2, 6], sections: ['first-response', 'praevia', 'abruption', 'vasa'],
    terms: ['aph', 'antepartum haemorrhage', 'antepartum hemorrhage', 'placenta praevia', 'placenta previa', 'previa', 'abruption', 'abruptio', 'vasa praevia', 'vasa previa', 'bleeding in pregnancy'],
  },
  {
    id: 'preeclampsia', group: 'obstetric', title: 'Eclampsia / severe pre-eclampsia', chip: 'Eclampsia / severe pre-eclampsia',
    slug: 'preeclampsia', keyPointIdx: [3, 4], sections: ['antihypertensives', 'magnesium-eclampsia', 'hellp'],
    terms: ['eclampsia', 'severe preeclampsia', 'severe pre-eclampsia', 'hellp', 'fits', 'seizure', 'convulsion', 'severe bp', 'severe hypertension', 'hypertensive crisis', 'mgso4', 'magnesium'],
  },
  {
    id: 'shoulder-dystocia', group: 'obstetric', title: 'Shoulder dystocia', chip: 'Shoulder dystocia',
    slug: 'shoulder-dystocia', keyPointIdx: [0, 1, 2, 3], sections: ['management', 'avoid'],
    terms: ['shoulder dystocia', 'sd', 'mcroberts', 'helperr'],
  },
  {
    id: 'cord-prolapse', group: 'obstetric', title: 'Cord prolapse', chip: 'Cord prolapse',
    terms: ['cord prolapse', 'prolapsed cord', 'umbilical cord prolapse', 'cord presentation'],
    protocol: {
      added: ADDED,
      steps: [
        { text: 'Call for help and prepare for immediate birth in theatre if not fully dilated. Note the time.', refs: [{ guidelineId: C50, locator: '§4.5' }] },
        { text: 'Handle the loops of cord outside the vagina as little as possible (vasospasm). Do not try to replace the cord.', refs: [{ guidelineId: C50, locator: '§4.5' }] },
        { text: 'Take pressure off the cord: lift the presenting part with fingers (without pushing it too far), or fill the bladder with 500–750 mL saline through a Foley and clamp it. Empty the bladder again before any birth attempt.', refs: [{ guidelineId: C50, locator: '§4.5' }] },
        { text: 'Knee–chest, or left lateral head-down with a pillow under the left hip. In an ambulance use the left lateral (exaggerated Sims) position, not knee–chest.', refs: [{ guidelineId: C50, locator: '§4.5, §4.7' }] },
        { text: 'Consider tocolysis while preparing for caesarean: terbutaline 0.25 mg SC.', refs: [{ guidelineId: C50, locator: '§4.5' }] },
        { text: 'CTG suspicious or pathological: category 1 caesarean, birth within 30 minutes. CTG normal: category 2, but move to category 1 at once if it changes. Verbal consent is enough; regional anaesthesia can be considered with an experienced anaesthetist.', refs: [{ guidelineId: C50, locator: '§4.6' }] },
        { text: 'Fully dilated and birth can be quick and safe: vaginal birth, usually assisted. A neonatal resuscitator attends every birth; take paired cord gases.', refs: [{ guidelineId: C50, locator: '§4.6' }] },
      ],
      extra: [
        {
          text: '',
          flow: {
            caption: 'Cord prolapse: first minutes',
            steps: [
              { title: 'Cord felt or seen below the presenting part', tone: 'start' },
              { title: 'Call for help, note the time', text: 'Minimal handling of the cord; do not replace it.', tone: 'urgent' },
              { title: 'Relieve compression', text: 'Manual elevation, or bladder filling 500–750 mL. Knee–chest or left lateral head-down. Consider terbutaline 0.25 mg SC.', tone: 'action' },
              { title: 'Fully dilated and birth imminent?', tone: 'decision', branches: [{ when: 'Yes', then: 'Expedite vaginal birth (usually assisted)' }, { when: 'No', then: 'Caesarean section' }] },
              { title: 'CTG?', tone: 'decision', branches: [{ when: 'Suspicious or pathological', then: 'Category 1: birth within 30 min' }, { when: 'Normal', then: 'Category 2; re-categorise if the CTG changes' }] },
              { title: 'Neonatal resuscitator at birth; paired cord gases', tone: 'action' },
            ],
          },
          refs: [{ guidelineId: C50, locator: '§4.5–4.6' }],
        },
        { heading: 'Prevent it', text: 'Avoid artificial rupture of membranes when the presenting part is high or mobile, unless theatre is ready for immediate caesarean; do not rupture membranes if cord is felt below the presenting part.', refs: [{ guidelineId: C50, locator: '§4.3' }] },
      ],
      related: [{ slug: 'fetal-monitoring-labour', section: 'management', label: 'CTG: management by category' }],
    },
  },
  {
    id: 'uterine-rupture', group: 'obstetric', title: 'Uterine rupture', chip: 'Uterine rupture',
    slug: 'vbac', keyPointIdx: [5], sections: ['rupture', 'labour'],
    terms: ['uterine rupture', 'scar rupture', 'rupture uterus', 'ruptured uterus', 'scar dehiscence'],
  },
  {
    id: 'uterine-inversion', group: 'obstetric', title: 'Uterine inversion', chip: 'Uterine inversion',
    terms: ['uterine inversion', 'inverted uterus', 'inversion of uterus', 'johnson manoeuvre', 'johnson maneuver', 'o sullivan', 'hydrostatic'],
    protocol: {
      added: ADDED,
      steps: [
        { text: 'Suspect it with severe lower abdominal pain in the third stage and shock out of proportion to the blood loss (vagal).', refs: [{ guidelineId: WI, locator: 'p.1, Recognition' }] },
        { text: 'Call the consultant obstetrician, anaesthetist and midwives. Resuscitate and manage bleeding as PPH. Empty the bladder.', refs: [{ guidelineId: WI, locator: 'p.1, items 1–2; p.3' }] },
        { text: 'Do not remove the placenta.', refs: [{ guidelineId: WI, locator: 'p.1, item 3' }] },
        { text: 'Replace the uterus immediately (Johnson): push back the part nearest the cervix first and the fundus last, with analgesia and uterine relaxation, in theatre.', refs: [{ guidelineId: WI, locator: 'pp.1–2' }] },
        { text: 'Uterine relaxation: terbutaline 250 µg SC or GTN spray 2 puffs (400 µg per puff); volatile agents under general anaesthesia. They can worsen hypotension (fluids, vasopressors).', refs: [{ guidelineId: WI, locator: 'pp.2–3' }] },
        { text: 'Manual replacement fails: hydrostatic method after excluding uterine rupture (3 L warm saline hung 1–2 m above the woman, through a silastic ventouse cup). Surgery (Huntington, Haultain) only if all else fails.', refs: [{ guidelineId: WI, locator: 'pp.2–3' }] },
        { text: 'After replacement: keep bimanual compression until the uterus is firm, oxytocin infusion for 4 hours, single dose co-amoxiclav 1.2 g IV, check FBC.', refs: [{ guidelineId: WI, locator: 'pp.2–3, items 10–12' }] },
      ],
      related: [
        { slug: 'postpartum-haemorrhage', section: 'first-response', label: 'PPH first response' },
        { slug: 'postpartum-haemorrhage', section: 'blood-products', label: 'Blood products' },
      ],
    },
  },
  {
    id: 'amniotic-fluid-embolism', group: 'obstetric', title: 'Amniotic fluid embolism', chip: 'Amniotic fluid embolism',
    terms: ['amniotic fluid embolism', 'afe', 'anaphylactoid syndrome of pregnancy', 'sudden collapse in labour'],
    protocol: {
      added: ADDED,
      steps: [
        { text: 'Think of AFE in any sudden cardiorespiratory collapse in labour or soon after birth. It is a clinical diagnosis: no laboratory test confirms or excludes it.', refs: [{ guidelineId: SM9, locator: 'Rec 1–2 (1C)' }] },
        { text: 'Cardiac arrest: start high-quality CPR at once with standard BLS and ALS, with the pregnancy changes (see Maternal collapse).', refs: [{ guidelineId: SM9, locator: 'Rec 3 (1C)' }] },
        { text: 'Arrest with a fetus of 23 weeks or more: deliver immediately.', refs: [{ guidelineId: SM9, locator: 'Rec 5 (2C)' }] },
        { text: 'Give oxygen and ventilate; use vasopressors and inotropes as needed. Avoid giving too much fluid.', refs: [{ guidelineId: SM9, locator: 'Rec 6 (1C)' }] },
        { text: 'Check clotting early and treat bleeding aggressively with the massive transfusion protocol. Tranexamic acid may help (viscoelastic testing can guide it); recombinant factor VIIa only as a last resort.', refs: [{ guidelineId: SM9, locator: 'Rec 7 (1C); text' }] },
        { text: 'Bring in anaesthesia, critical care and maternal-fetal medicine early.', refs: [{ guidelineId: SM9, locator: 'Rec 4 (best practice)' }] },
      ],
      related: [{ slug: 'postpartum-haemorrhage', section: 'blood-products', label: 'Coagulopathy & blood products' }],
    },
  },
  {
    id: 'acute-fetal-distress', group: 'obstetric', title: 'Acute fetal distress (pathological CTG, bradycardia)', chip: 'Acute fetal distress',
    slug: 'fetal-monitoring-labour', keyPointIdx: [4, 5, 6, 7], sections: ['management', 'adjuncts'],
    terms: ['fetal distress', 'acute fetal distress', 'fetal bradycardia', 'bradycardia', 'pathological ctg', 'category iii', 'prolonged deceleration', 'intrauterine resuscitation'],
  },
  {
    id: 'intrapartum-fever-sepsis', group: 'obstetric', title: 'Maternal sepsis & fever in labour', chip: 'Maternal sepsis',
    slug: 'intrapartum-fever-sepsis', keyPointIdx: [4, 5, 6], sections: ['recognition', 'sepsis-management', 'chorioamnionitis'],
    terms: ['sepsis', 'septic', 'maternal sepsis', 'fever in labour', 'chorioamnionitis', 'chorio', 'puerperal sepsis'],
  },
  {
    id: 'maternal-collapse', group: 'obstetric', title: 'Maternal collapse / cardiac arrest (perimortem caesarean)', chip: 'Maternal collapse',
    terms: ['maternal collapse', 'cardiac arrest', 'maternal cardiac arrest', 'cpr in pregnancy', 'perimortem caesarean', 'perimortem cesarean', 'perimortem cs', 'resuscitative hysterotomy', 'pmcs'],
    protocol: {
      added: ADDED,
      steps: [
        { text: 'Declare a maternal cardiac arrest and note the time. Call an obstetrician who can do the caesarean, the anaesthetist and the neonatal team.', refs: [{ guidelineId: HR, locator: '§6.I, Rec 2' }, { guidelineId: BD }] },
        { text: 'CPR 30:2, standard hand position on the lower half of the sternum, depth 5–6 cm; swap compressors every 2 minutes.', refs: [{ guidelineId: BD }, { guidelineId: HR, locator: '§6.II' }] },
        { text: 'From 20 weeks, or if the uterus reaches the umbilicus: manually displace the uterus to the left. If that is not possible, tilt 15–30° to the left while keeping compressions effective.', refs: [{ guidelineId: BD }, { guidelineId: HR, locator: '§6.III' }] },
        { text: 'Oxygen and early intubation by a skilled operator. IV or IO access above the diaphragm. Standard pad positions, energies and ALS drugs; remove the fetal monitor before a shock.', refs: [{ guidelineId: BD }, { guidelineId: HR, locator: '§6.IV–6.VIII' }] },
        { text: 'No return of circulation within 4 minutes: resuscitative hysterotomy (perimortem caesarean), aiming for delivery within 5 minutes of collapse, where she lies. Do not move her to theatre. Keep a scalpel and two cord clamps on every emergency trolley.', refs: [{ guidelineId: BD }, { guidelineId: HR, locator: '§6.VI' }, { guidelineId: BA, locator: '§4.3' }] },
        { text: 'Look for the cause: the usual Hs and Ts plus obstetric causes (BEAU-CHOPS: bleeding/DIC, embolism, anaesthetic complications, uterine atony, cardiac disease, hypertension/eclampsia, placental abruption or praevia, sepsis). Local anaesthetic toxicity: lipid emulsion.', refs: [{ guidelineId: HR, locator: '§5, §6.VIII' }, { guidelineId: BD }] },
        { text: 'After return of circulation: transfer to ICU on a set pathway; report and review every case.', refs: [{ guidelineId: HR, locator: '§6.VI, Rec 2, §8' }] },
      ],
      extra: [
        {
          text: '',
          flow: {
            caption: 'Maternal cardiac arrest',
            steps: [
              { title: 'Collapse, no signs of life', text: 'Declare maternal cardiac arrest; note the time.', tone: 'start' },
              { title: 'CPR 30:2 + left uterine displacement', text: 'From 20 weeks or uterus at the umbilicus. Airway, access above the diaphragm, standard ALS.', tone: 'urgent' },
              { title: 'Circulation back within 4 minutes?', tone: 'decision', branches: [{ when: 'Yes', then: 'Treat the cause; ICU pathway' }, { when: 'No (20 weeks or more)', then: 'Resuscitative hysterotomy where she lies' }] },
              { title: 'Baby delivered within 5 minutes of collapse', text: 'Continue CPR throughout; neonatal team receives the baby.', tone: 'urgent' },
            ],
          },
          refs: [{ guidelineId: BD }, { guidelineId: HR, locator: '§6' }],
        },
      ],
      related: [
        { slug: 'postpartum-haemorrhage', section: 'first-response', label: 'PPH first response' },
        { slug: 'preeclampsia', section: 'magnesium-eclampsia', label: 'Eclampsia & magnesium' },
      ],
    },
  },
  {
    id: 'preterm-labour', group: 'obstetric', title: 'Preterm labour (before 34 weeks)', chip: 'Preterm labour',
    slug: 'preterm-labour', keyPointIdx: [2, 3, 4], sections: ['steroids', 'magnesium', 'tocolysis', 'pprom'],
    terms: ['preterm labour', 'preterm labor', 'ptl', 'steroids', 'tocolysis'],
  },

  // ───────────── Gynaecological ─────────────
  {
    id: 'ectopic-pregnancy', group: 'gynaecological', title: 'Ruptured ectopic pregnancy', chip: 'Ruptured ectopic',
    slug: 'ectopic-pregnancy', keyPointIdx: [0, 5], sections: ['presentation', 'diagnosis', 'surgery'],
    terms: ['ruptured ectopic', 'ectopic', 'haemoperitoneum', 'hemoperitoneum'],
  },
  {
    id: 'ovarian-torsion', group: 'gynaecological', title: 'Ovarian (adnexal) torsion', chip: 'Ovarian torsion',
    terms: ['ovarian torsion', 'adnexal torsion', 'torsion', 'twisted ovary', 'detorsion'],
    protocol: {
      added: ADDED,
      steps: [
        { text: 'Suspect it with sudden, often intermittent, non-radiating lower abdominal pain with nausea and vomiting. Torsion can happen without a mass.', refs: [{ guidelineId: A783 }] },
        { text: 'Do a pregnancy test and a transvaginal scan. Normal Doppler flow does not rule torsion out; no clinical or imaging finding confirms it.', refs: [{ guidelineId: 'rcog-gtg-62', locator: '4.3.1–4.3.2' }, { guidelineId: A783 }] },
        { text: 'Suspected torsion: prompt diagnostic laparoscopy. Do not wait for an MDT discussion.', refs: [{ guidelineId: A783 }, { guidelineId: 'nhs-ggc-514' }, { guidelineId: 'nhs-ggc-549' }] },
        { text: 'Untwist and keep the ovary, whatever its colour. Remove it only when unavoidable (for example, necrotic and falling apart).', refs: [{ guidelineId: A783 }] },
        { text: 'Treat the cause at the same operation; in young women it is usually a functional cyst or a benign teratoma, rarely cancer.', refs: [{ guidelineId: A783 }] },
        { text: 'About half of laparoscopies for suspected torsion find none, but usually another gynaecological cause is found and treated.', refs: [{ guidelineId: A783 }] },
      ],
      related: [{ slug: 'ovarian-cyst-adnexal-mass', section: 'torsion', label: 'Torsion & pregnancy' }],
    },
  },
  {
    id: 'ruptured-ovarian-cyst', group: 'gynaecological', title: 'Ruptured / haemorrhagic ovarian cyst', chip: 'Ruptured ovarian cyst',
    terms: ['ruptured ovarian cyst', 'haemorrhagic cyst', 'hemorrhagic cyst', 'ruptured cyst', 'corpus luteum rupture', 'ruptured corpus luteum', 'haemoperitoneum', 'hemoperitoneum'],
    protocol: {
      added: ADDED,
      steps: [
        { text: 'Pregnancy test first in every woman of reproductive age: a ruptured ectopic can look the same.', refs: [{ guidelineId: 'rcog-gtg-62', locator: '4.3.1–4.3.2' }] },
        { text: 'Unstable: resuscitate and go to theatre.', refs: [{ guidelineId: KIM }] },
        { text: 'Stable: most settle without surgery (81% in one series). Admit and monitor vital signs, serial haemoglobin and repeat imaging.', refs: [{ guidelineId: KIM }] },
        { text: 'Operate if vital signs become unstable, haemoglobin keeps falling, the haemoperitoneum grows on repeat imaging, or pain stays severe. Low diastolic BP (70 mmHg or less) and a large haemoperitoneum predicted surgery.', refs: [{ guidelineId: KIM }] },
        { text: 'Surgery: laparoscopy preferred.', refs: [{ guidelineId: 'rcog-gtg-62', locator: '6.4–6.9' }] },
        { text: 'No society guideline covers this emergency; the thresholds above come from one retrospective study of 78 women. Follow your unit protocol.', refs: [{ guidelineId: KIM }] },
      ],
      related: [
        { slug: 'ectopic-pregnancy', section: 'presentation', label: 'Ectopic: presentation' },
        { slug: 'ovarian-cyst-adnexal-mass', section: 'surgery', label: 'Ovarian cyst surgery' },
      ],
    },
  },
  {
    id: 'abnormal-uterine-bleeding', group: 'gynaecological', title: 'Acute heavy menstrual bleeding', chip: 'Acute heavy menstrual bleeding',
    slug: 'abnormal-uterine-bleeding', keyPointIdx: [4], sections: ['acute', 'adolescents'],
    terms: ['acute heavy menstrual bleeding', 'heavy menstrual bleeding', 'hmb', 'acute heavy uterine bleeding', 'heavy bleeding', 'menorrhagia', 'acute aub'],
  },
  {
    id: 'septic-abortion', group: 'gynaecological', title: 'Septic abortion / incomplete abortion with shock', chip: 'Septic abortion',
    terms: ['septic abortion', 'septic miscarriage', 'infected abortion', 'incomplete abortion', 'incomplete miscarriage', 'cervical shock', 'post abortion sepsis', 'post-abortion sepsis'],
    protocol: {
      added: ADDED,
      steps: [
        { text: 'Recognise it after miscarriage or abortion: fever, chills, foul discharge, a tender or distended abdomen; shock means a fast pulse and falling BP. Pregnancy ending in the past 6 weeks puts her in a high-risk group for sepsis.', refs: [{ guidelineId: CAC, locator: 'pp.51–52' }, { guidelineId: 'nice-ng255', locator: '1.2.1' }] },
        { text: 'Call the senior obstetrician and anaesthetist. Oxygen, two 14G cannulas, IV crystalloid (MoHFW: 1 L in 15–20 minutes in shock), catheter with hourly urine output; FBC, clotting, fibrinogen, crossmatch, cultures.', refs: [{ guidelineId: HM, locator: 'Algorithm 2' }, { guidelineId: CAC, locator: 'p.51' }] },
        { text: 'Pregnancy tissue in the cervical os: remove it with sponge forceps to reduce bleeding and vagal shock.', refs: [{ guidelineId: HM, locator: '§1, p.21' }] },
        { text: 'Broad-spectrum IV antibiotics within 1 hour if high risk. Regimens: see Maternal sepsis.', refs: [{ guidelineId: 'nice-ng255', locator: '1.7.2–1.7.4' }, { guidelineId: CAC, locator: 'p.52' }] },
        { text: 'Evacuate retained tissue by vacuum aspiration under antibiotic cover: infection is an absolute indication for surgical management. An infected uterus perforates more easily, so a senior operator should do it.', refs: [{ guidelineId: HM, locator: 'Algorithm 3' }, { guidelineId: CAC, locator: 'p.52' }] },
        { text: 'Heavy bleeding: consider tranexamic acid and blood products; misoprostol 400 µg sublingual or 600 µg orally, or oxytocin 10 units in 500 mL.', refs: [{ guidelineId: HM, locator: 'Algorithm 2' }, { guidelineId: CAC, locator: 'p.49' }] },
        { text: 'Rh-negative and not sensitised: anti-D after surgical management.', refs: [{ guidelineId: HM, locator: 'Rec 29 (2C)' }] },
      ],
      related: [
        { slug: 'intrapartum-fever-sepsis', section: 'india-regimens', label: 'Antibiotic regimens (NCDC)' },
        { slug: 'miscarriage-rpl', section: 'surgical', label: 'Vacuum aspiration' },
      ],
    },
  },
  {
    id: 'ruptured-toa', group: 'gynaecological', title: 'Ruptured tubo-ovarian abscess', chip: 'Ruptured TOA',
    terms: ['ruptured tubo-ovarian abscess', 'tubo-ovarian abscess', 'tubo ovarian abscess', 'toa', 'pelvic abscess', 'pid abscess'],
    protocol: {
      added: ADDED,
      steps: [
        { text: 'Suspect rupture in a woman with a known or suspected TOA who suddenly worsens: generalised peritonitis, sepsis or shock. It happens in about 15% and needs urgent surgery.', refs: [{ guidelineId: TOA }] },
        { text: 'Treat as sepsis: senior review, cultures, IV fluids and IV antibiotics without delay; involve critical care.', refs: [{ guidelineId: TOA }] },
        { text: 'IV antibiotics with anaerobic cover: ceftriaxone 1 g IV 24-hourly + doxycycline 100 mg 12-hourly + metronidazole 500 mg 12-hourly; or clindamycin 900 mg IV 8-hourly + gentamicin.', refs: [{ guidelineId: CDC }] },
        { text: 'After clinical improvement (usually 24–48 hours), switch to oral doxycycline 100 mg twice daily + metronidazole 500 mg twice daily to complete 14 days.', refs: [{ guidelineId: CDC }] },
        { text: 'Unruptured TOA: admit for at least 24 hours of observation on IV antibiotics. An abscess over 5 cm is less likely to settle on antibiotics alone; drain or operate if she does not respond.', refs: [{ guidelineId: CDC }, { guidelineId: TOA }] },
      ],
      related: [{ slug: 'pid-vaginal-discharge', section: 'pid-management', label: 'PID: step-by-step' }],
    },
  },
  {
    id: 'severe-ohss', group: 'gynaecological', title: 'Severe ovarian hyperstimulation syndrome (OHSS)', chip: 'Severe OHSS',
    terms: ['ohss', 'ovarian hyperstimulation', 'ovarian hyperstimulation syndrome', 'hyperstimulation', 'ivf complication'],
    protocol: {
      added: ADDED,
      steps: [
        { text: 'Admit severe and critical OHSS, and moderate OHSS when pain is uncontrolled, she cannot keep fluids down, it worsens, or she cannot come back for review.', refs: [{ guidelineId: OH, locator: '§3.3.2' }] },
        { text: 'Tests: FBC with haematocrit, U&E, osmolality, LFT, CRP, clotting, hCG; ultrasound for ovarian size and free fluid (Doppler if torsion is suspected). Chest X-ray, blood gas, ECG/echo or CTPA when indicated.', refs: [{ guidelineId: OH, locator: '§3.1.4–3.1.5' }] },
        { text: 'Monitor: daily weight and girth, strict fluid balance, 4-hourly observations; catheter and pulse oximetry when needed.', refs: [{ guidelineId: OH, locator: '§3.3.2' }] },
        { text: 'Fluids: drink to thirst; if not possible, crystalloid up to 2–3 L per 24 hours. Persistent haemoconcentration or low urine output: 20% albumin. No diuretics. Aim for urine over 30 mL/h.', refs: [{ guidelineId: OH, locator: '§3.3.2, p.9' }] },
        { text: 'LMWH and stockings for all severe or critical cases. Pain relief: paracetamol, codeine or opiates; no NSAIDs (kidneys).', refs: [{ guidelineId: OH, locator: '§3.3.1–3.3.2, §5' }] },
        { text: 'Ultrasound-guided paracentesis for tense painful ascites, breathlessness, or low urine output despite fluids. HDU/ICU for critical OHSS, persistent oliguria or low oxygen saturation.', refs: [{ guidelineId: OH, locator: '§3.3.2, pp.9–10' }] },
      ],
      extra: [
        {
          text: '',
          table: {
            caption: 'OHSS severity (any one feature places her in that grade)',
            columns: ['Grade', 'Features'],
            rows: [
              ['Mild', 'Bloating, mild pain; ovaries usually under 8 cm'],
              ['Moderate', 'Moderate pain, nausea ± vomiting, ascites on scan; ovaries 8–12 cm'],
              ['Severe', 'Clinical ascites ± hydrothorax, oliguria, Hct over 0.45, Na under 135, K over 5, osmolality under 282, albumin under 35 g/L; ovaries usually over 12 cm'],
              ['Critical', 'Tense ascites or large hydrothorax, Hct over 0.55, WCC over 25,000, oliguria or anuria, thromboembolism, ARDS'],
            ],
          },
          refs: [{ guidelineId: OH, locator: '§3.2, pp.6–7' }],
        },
      ],
    },
  },
  {
    id: 'genital-haematoma', group: 'gynaecological', title: 'Genital tract trauma / vulval haematoma', chip: 'Vulval haematoma',
    terms: ['vulval haematoma', 'vulvar hematoma', 'vaginal haematoma', 'vaginal hematoma', 'genital tract trauma', 'genital trauma', 'paravaginal haematoma', 'broad ligament haematoma', 'cervical tear', 'vaginal tear'],
    protocol: {
      added: ADDED,
      steps: [
        { text: 'With any bleeding after birth, examine the whole genital tract (cervix, vagina, perineum, including a rectal examination) and repair tears; repair sphincter injuries in theatre.', refs: [{ guidelineId: 'who-pph-2025' }, { guidelineId: 'rcog-gtg-29', locator: '§6.1, §7' }] },
        { text: 'Suspect a haematoma with severe perineal or rectal pain, restlessness, urinary retention or tenesmus within hours of birth. A supralevator (broad ligament) haematoma can present with shock and an enlarging mass.', refs: [{ guidelineId: SA, locator: 'pp.3–4' }] },
        { text: 'Analgesia, check whether it is expanding, estimate blood loss, resuscitate as needed: IV access, group and save, FBC, clotting if bleeding.', refs: [{ guidelineId: SA, locator: 'pp.4–5' }] },
        { text: 'Under 3 cm and not expanding: ice packs and analgesia.', refs: [{ guidelineId: SA, locator: 'p.4' }] },
        { text: 'Large or expanding: theatre. Incise, evacuate, place deep sutures at the base, leave the incision open, vaginal pack for 12–24 hours, catheter.', refs: [{ guidelineId: SA, locator: 'pp.4–5' }] },
        { text: 'Supralevator: evacuate and pack for 24 hours; if bleeding continues, embolisation (or balloon occlusion) or internal iliac ligation.', refs: [{ guidelineId: SA, locator: 'p.4' }] },
        { text: 'Consider broad-spectrum antibiotics. No rectal analgesics.', refs: [{ guidelineId: SA, locator: 'p.5' }] },
      ],
      related: [
        { slug: 'postpartum-haemorrhage', section: 'first-response', label: 'PPH first response' },
        { slug: 'perineal-tears-oasis', section: 'stepwise', label: 'Perineal tears: step-by-step' },
      ],
    },
  },
];

export const emergencyById = (id: string) => EMERGENCIES.find((e) => e.id === id);
