import type { Topic } from '@/types/content';

/**
 * DRAFT, pending clinician verification.
 * Written 2026-11-27 from:
 *  - FOGSI–ICOG GCPR, Placenta Previa & PAS (file dated March 2024), read in full -> fogsi-pas-gcpr
 *  - RCOG GTG 27a (2018), NHS England copy, read to section 8.6                 -> rcog-gtg-27a
 *  - ACOG/SMFM Obstetric Care Consensus No. 7 (2018), SMFM copy                  -> acog-occ-7
 *  - FIGO 2018 PAS papers (diagnosis, surgery, conservative), manuscripts        -> figo-pas-*
 *  - FIGO 2019 clinical classification, accepted manuscript                       -> figo-pas-classification
 *  - RCOG GTG 27a (2026 update, Jauniaux et al. BJOG), PMC copy read in full -> rcog-gtg-27a-2026 (2 Jan 2027)
 *  NICE was not searched for this topic.
 */
const F = 'fogsi-pas-gcpr';
const R = 'rcog-gtg-27a';
const R26 = 'rcog-gtg-27a-2026';
const A = 'acog-occ-7';
const FD = 'figo-pas-diagnosis';
const FS = 'figo-pas-surgery';
const FC = 'figo-pas-conservative';
const FG = 'figo-pas-classification';

export const placentaAccretaSpectrum: Partial<Topic> = {
  status: 'draft',
  pictureFirst: true,
  updatedAt: '2027-01-02',
  overview:
    'Placenta accreta spectrum (PAS) is a placenta that is abnormally adherent to, or invades through, the uterine wall. Its main driver is a previous caesarean combined with a placenta praevia, so the risk climbs steeply with every repeat caesarean. Every woman with a low-lying placenta or praevia and a uterine scar should be screened by an experienced sonographer and, if PAS is suspected, referred to a specialist centre with a multidisciplinary team and massive-transfusion support. The 2026 RCOG update gives two windows for planned delivery if there is no bleeding or preterm risk: 36+1–37+0 weeks in its key recommendations and 35+0–36+6 weeks in section 10.2. Others say 35–36 weeks (FOGSI) or 34–35 weeks (ACOG). The usual operation is a caesarean hysterectomy with the placenta left in situ; forcing the placenta off is strongly discouraged. Leaving the placenta to resorb is an option only for carefully selected women in expert centres. Methotrexate is not recommended.',
  keyPoints: [
    { text: 'With placenta praevia, accreta risk is about 3%, 11%, 40%, 61% and 67% after 1, 2, 3, 4 and 5 or more caesareans.', refs: [{ guidelineId: R, locator: '7.1' }, { guidelineId: A, locator: 'Risk factors' }] },
    { text: 'Localise the placenta at the anomaly scan. If it is low-lying or praevia and she has a prior caesarean, look for PAS signs and refer any suspicious scan to a specialist team.', refs: [{ guidelineId: R, locator: '4.2, 7.2.1' }, { guidelineId: FD, locator: 'Recommendations' }, { guidelineId: F }] },
    { text: 'Ultrasound by an experienced operator is the main test (pooled sensitivity about 91%, specificity about 97%). MRI is not essential; it helps with posterior placentas and suspected pelvic extension.', refs: [{ guidelineId: FD, locator: 'Table 1' }, { guidelineId: A, locator: 'Diagnosis' }, { guidelineId: F, locator: 'MRI' }] },
    { text: 'A normal scan does not rule PAS out. Risk factors matter as much as ultrasound signs.', refs: [{ guidelineId: F }, { guidelineId: A, locator: 'Grade 1A' }] },
    { text: 'Deliver in a centre with a multidisciplinary team, ICU, NICU and blood bank able to run massive transfusion. Optimise haemoglobin beforehand.', refs: [{ guidelineId: FS, locator: 'Strong' }, { guidelineId: A, locator: 'Grade 1B' }, { guidelineId: R, locator: '7.3' }, { guidelineId: F, locator: 'Level 1B' }] },
    { text: 'Planned delivery for PAS without bleeding or preterm risk: RCOG 2026 contradicts itself, with 36+1–37+0 weeks in the key recommendations but 35+0–36+6 weeks in section 10.2, so agree the date with the specialist team. FOGSI 35+0–36+6 weeks; ACOG/SMFM 34+0–35+6 weeks and not beyond 36+0.', update: { date: '2027-01-02', guidelineId: R26 }, refs: [{ guidelineId: R26, locator: 'Key recommendations (GPP); §10.2 (GPP)' }, { guidelineId: F, locator: 'Level 1A' }, { guidelineId: A, locator: 'Grade 1A' }] },
    { text: 'Open the uterus above the placenta and do not try to separate it. Usual operation: caesarean hysterectomy with the placenta left in situ, total preferred. RCOG 2026: uterus-preserving surgery is preferable where possible, but only by expert surgeons.', update: { date: '2027-01-02', guidelineId: R26 }, refs: [{ guidelineId: FS }, { guidelineId: A, locator: 'Surgical management' }, { guidelineId: R26, locator: '§11.3 (B, GPP)' }] },
    { text: 'Methotrexate is not recommended when the placenta is left in situ (RCOG, ACOG, FIGO, FOGSI).', update: { date: '2027-01-02', guidelineId: R26 }, refs: [{ guidelineId: R26, locator: '§11.6 (D)' }, { guidelineId: A }, { guidelineId: FC }, { guidelineId: F }] },
  ],
  sections: [
    {
      id: 'definition',
      title: 'Definitions & FIGO Grading',
      icon: 'definition',
      body: [
        {
          heading: 'FIGO grades',
          text: 'FIGO clinical grading at surgery:',
          refs: [{ guidelineId: FG }],
          table: {
            columns: ['Grade', 'Findings at laparotomy'],
            rows: [
              ['1: Adherent (creta)', 'No obvious distension over the placental bed; little or no new vessels.'],
              ['2: Increta', 'Bluish or purple discolouration, placental bulge and marked hypervascularity; no tissue breaching the serosa. "Dimple sign" with cord traction.'],
              ['3a: Percreta to serosa', 'Placenta reaches the serosa; a clear surgical plane remains between bladder and uterus.'],
              ['3b: Percreta into bladder', 'No clear plane between bladder and uterus.'],
              ['3c: Percreta beyond', 'Invades the broad ligament, vaginal wall, pelvic sidewall or another pelvic organ.'],
            ],
          },
        },
        { heading: 'PAS', text: 'Covers placenta accreta (adherent), increta (villi into the myometrium) and percreta (villi through the whole uterine wall, sometimes into the bladder or other organs).', refs: [{ guidelineId: R, locator: '2.2' }], update: { date: '2026-12-25', guidelineId: R } },
        { heading: 'Placenta praevia', text: 'The placenta lies directly over the internal os. A low-lying placenta has its edge less than 20 mm from the os after 16 weeks. The terms "partial" and "marginal" are no longer recommended.', refs: [{ guidelineId: R, locator: '4.2' }, { guidelineId: F }] },
      ],
    },
    {
      id: 'risk',
      title: 'Risk Factors',
      icon: 'risk',
      body: [
        {
          text: 'Accreta risk with placenta praevia, by number of previous caesareans:',
          refs: [{ guidelineId: R, locator: '7.1' }, { guidelineId: A }],
          table: {
            columns: ['Previous caesareans', 'Risk of accreta'],
            rows: [['None', 'About 3%'], ['1', '3%'], ['2', '11%'], ['3', '40%'], ['4', '61%'], ['5 or more', '67%']],
          },
        },
        { text: 'Placenta praevia is present in over 80% of accretas. Without praevia, the risk is 0.3% after one caesarean and 6.7% after five or more.', refs: [{ guidelineId: A }] },
        { text: 'ACOG reports US incidence of 1 in 272 deliveries (2016), up from 1 in 533 in 1982–2002.', refs: [{ guidelineId: A }] },
        { text: 'Other risk factors: maternal age over 35, multiparity, previous uterine surgery (myomectomy, curettage), Asherman syndrome, IVF and smoking.', refs: [{ guidelineId: F, locator: 'Grade B' }, { guidelineId: A }, { guidelineId: R, locator: '4.1' }] },
        { text: 'RCOG 2026: PAS is not only linked to praevia or a previous caesarean. Any surgical trauma to the endometrium raises the risk: curettage, postpartum endometritis, hysteroscopic surgery, endometrial ablation, uterine artery embolisation and myomectomy.', update: { date: '2026-12-17', guidelineId: R26 }, refs: [{ guidelineId: R26, locator: '9.1, Table 2' }] },
        { text: 'RCOG 2026: a caesarean scar ectopic pregnancy can be a precursor of both praevia and PAS. A woman with a live caesarean scar pregnancy at the end of the first trimester must be told of these risks.', update: { date: '2026-12-17', guidelineId: R26 }, refs: [{ guidelineId: R26, locator: '8 (Grade B)' }] },
        { text: 'A continuing caesarean scar pregnancy carries a PAS risk that approaches 100%.', refs: [{ guidelineId: F }] },
      ],
    },
    {
      id: 'diagnosis',
      title: 'Ultrasound & MRI',
      icon: 'imaging',
      body: [
        {
          text: 'Standard ultrasound signs (EW-AIP definitions):',
          refs: [{ guidelineId: FD, locator: 'Table 2' }, { guidelineId: R, locator: '7.2.1' }, { guidelineId: F }],
          table: {
            columns: ['Sign', 'What it looks like'],
            rows: [
              ['Loss of clear zone', 'Loss or irregularity of the hypoechoic plane under the placental bed'],
              ['Abnormal lacunae', 'Many large, irregular "moth-eaten" spaces, often with turbulent flow'],
              ['Bladder wall interruption', 'Loss of the bright bladder wall line'],
              ['Myometrial thinning', 'Myometrium under 1 mm or not visible'],
              ['Placental bulge / exophytic mass', 'Placenta bulging into or through the uterine outline'],
              ['Hypervascularity', 'Uterovesical or subplacental vessels; bridging vessels crossing the myometrium and serosa'],
            ],
          },
        },
        { heading: 'Lacunae on scan', text: 'Compare with the “moth-eaten” spaces in the table above.', refs: [{ guidelineId: FD, locator: 'Table 2' }], update: { date: '2026-12-25', guidelineId: FD }, figure: { src: 'photo-pas-lacunae.webp', alt: 'Transvaginal ultrasound of a placenta with several large, irregular dark spaces that run into each other', caption: 'Large, joined lacunae in a placenta that had grown through the uterine wall to the bladder (found at caesarean). Cropped to panel B.', credit: { text: 'Zhang et al., BMC Pregnancy Childbirth 2023', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10405485/', licence: 'CC BY 4.0' } } },
        {
          text: 'Accuracy of single signs (FIGO pooled data):',
          refs: [{ guidelineId: FD, locator: 'Table 1' }],
          table: {
            columns: ['Sign', 'Sensitivity', 'Specificity'],
            rows: [
              ['Lacunae', '77%', '95%'],
              ['Loss of clear zone', '66%', '96%'],
              ['Uterus–bladder interface abnormality', '50%', '99.8%'],
              ['Colour Doppler abnormality', '91%', '88%'],
            ],
          },
        },
        { text: 'Pooled ultrasound accuracy across 23 studies (3,707 pregnancies) was 90.7% sensitivity and 96.9% specificity. ACOG notes this likely overstates real-world performance; agreement between observers is only moderate (kappa 0.47).', refs: [{ guidelineId: FD }, { guidelineId: A }] },
        { text: 'ACOG/SMFM suggest scans at about 18–20, 28–30 and 32–34 weeks for asymptomatic women at risk.', refs: [{ guidelineId: A }] },
        { heading: 'MRI', text: 'Pooled sensitivity 94.4% and specificity 84.0%. Not essential or mandatory. Consider it for a posterior placenta, an inconclusive scan, very high suspicion or suspected pelvic extension of a percreta. RCOG 2026: MRI is not recommended in routine antenatal evaluation when expert ultrasound, including TVS, is available.', update: { date: '2026-12-17', guidelineId: R26 }, refs: [{ guidelineId: F, locator: 'Grade C' }, { guidelineId: FD }, { guidelineId: R26, locator: '9.3 (C)' }, { guidelineId: A }] },
        { heading: 'First trimester', text: 'In a woman with a caesarean scar, look at the implantation site early. Signs of scar pregnancy include a sac in the scar defect, high-velocity low-resistance flow and a negative "sliding organs" sign.', refs: [{ guidelineId: FD }, { guidelineId: F, locator: '11–14 wk' }] },
        { text: 'Maternal serum AFP is too nonspecific to use for diagnosis (ACOG); FOGSI lists an unexplained raised MSAFP as a risk marker.', refs: [{ guidelineId: A }, { guidelineId: F }] },
      ],
    },
    {
      id: 'praevia-followup',
      title: 'Praevia: Follow-up Scans & Cervical Length',
      icon: 'monitoring',
      lead: {
        title: 'Scan plan',
        refs: [{ guidelineId: R, locator: 'GPP' }, { guidelineId: FD }, { guidelineId: F }, { guidelineId: R, locator: '4.2, Grade D' }, { guidelineId: R26, locator: '5.1.2 (evidence 2+)' }, { guidelineId: R, locator: 'Evidence text' }],
        tiles: [
          { value: '18+6–21+6 weeks', label: 'Localise the placenta' },
          { value: '32 weeks', label: 'Repeat transvaginal scan if low' },
          { value: '36 weeks', label: 'Again if it persists' },
          { value: '30 mm or less', label: 'Cervix at 28–34 weeks: linked to bleeding (RCOG 2026)' },
        ],
      },
      body: [
        { text: 'Localise the placenta at the anomaly scan (18+6–21+6 weeks). Ask every woman about a previous caesarean at this scan.', refs: [{ guidelineId: R, locator: 'GPP' }, { guidelineId: FD }, { guidelineId: F }] },
        { text: 'If the placenta is low-lying or praevia, repeat a transvaginal scan at 32 weeks, and again at about 36 weeks if it persists and she has no symptoms. Transvaginal scanning is more accurate than transabdominal and is safe.', refs: [{ guidelineId: R, locator: '4.2, Grade D' }, { guidelineId: F }] },
        { text: 'RCOG 2026: a cervical length of 30 mm or less at 28–34 weeks is associated with antenatal bleeding (evidence text, not a graded recommendation). The 2018 edition linked under 25 mm with a higher risk of massive haemorrhage.', update: { date: '2026-12-17', guidelineId: R26 }, refs: [{ guidelineId: R26, locator: '5.1.2 (evidence 2+)' }, { guidelineId: R, locator: 'Evidence text' }] },
      ],
    },
    {
      id: 'antenatal-bleeding',
      title: 'Antenatal Care & Bleeding in Praevia',
      icon: 'emergency',
      lead: {
        title: 'If she has praevia',
        refs: [{ guidelineId: R, locator: '4.4' }, { guidelineId: F, locator: 'GPP' }, { guidelineId: F }, { guidelineId: R26, locator: '5.2.3 (A), 5.2.2 (C)' }],
        tiles: [
          { value: 'Any bleeding', label: 'Come in at once; also for contractions or pain' },
          { value: 'Hb above 11 g/dL', label: 'Keep it there (FOGSI)' },
          { value: '24+0–34+6 weeks', label: 'Steroids if preterm birth is expected (RCOG)' },
          { value: 'No cerclage', label: 'FOGSI; RCOG only in trials' },
        ],
      },
      body: [
        { text: 'Decide on admission case by case. She should come in immediately with any bleeding, spotting, contractions or pain. Home care can be considered if she has no symptoms, support at home and quick access to hospital.', refs: [{ guidelineId: R, locator: '4.4' }, { guidelineId: F, locator: 'GPP' }] },
        { text: 'Bleeding before 29 weeks, repeated bleeds, a previous caesarean and a need for transfusion predict emergency delivery.', refs: [{ guidelineId: R, locator: '4.4' }] },
        { text: 'Assess VTE risk on admission.', refs: [{ guidelineId: R, locator: '4.4' }] },
        { text: 'FOGSI: keep Hb above 11 g/dL; give anti-D 300 mcg to Rh-negative women who bleed, guided by a Kleihauer test.', refs: [{ guidelineId: F }] },
        { text: 'Cerclage is not recommended (FOGSI; RCOG: only within trials).', refs: [{ guidelineId: F }, { guidelineId: R, locator: '4.4' }] },
        { text: 'RCOG 2026: offer antenatal corticosteroids between 24+0 and 34+6 weeks when preterm birth is expected, and magnesium sulphate up to 30+0 weeks; discuss the benefit after 35+0 weeks (the 2018 edition said one course at 34+0–35+6). Tocolysis may be considered for 48 hours to allow steroids, never to delay a delivery that is indicated.', update: { date: '2026-12-17', guidelineId: R26 }, refs: [{ guidelineId: R26, locator: '5.2.3 (A), 5.2.2 (C)' }] },
        { text: 'Deliver for heavy bleeding, a non-reassuring CTG or maternal instability.', refs: [{ guidelineId: F, locator: 'Grade C' }] },
      ],
    },
    {
      id: 'timing',
      title: 'Timing of Delivery',
      icon: 'delivery',
      body: [
        {
          text: 'Suspected PAS: from scan to surgery (FOGSI GCPR, RCOG GTG 27a, FIGO, ACOG/SMFM OCC 7).',
          refs: [{ guidelineId: F }, { guidelineId: R26, locator: '§10–11' }, { guidelineId: FS }, { guidelineId: A }],
          update: { date: '2027-01-02', guidelineId: R26 },
          flow: {
            caption: 'Placenta accreta spectrum',
            steps: [
              { title: 'At-risk woman', text: 'Previous caesarean + low-lying placenta: expert TVS with colour Doppler; MRI only if posterior or unclear.', tone: 'start' },
              { title: 'PAS suspected', tone: 'urgent', text: 'Refer to a specialist centre with a multidisciplinary team and massive-transfusion capacity.' },
              { title: 'Before birth', text: 'Hb above 11 g/dL (iron); come in at once with any bleeding; steroids if birth before 37 weeks; plan blood with the lab.' },
              { title: 'Planned caesarean', text: '35+0–36+6 weeks (FOGSI), 34+0–35+6 (ACOG); RCOG 2026 gives both 35+0–36+6 and 36+1–37+0. Earlier for heavy bleeding or instability.' },
              { title: 'At surgery', tone: 'decision', branches: [
                { when: 'Standard', then: 'Midline incision, fundal hysterotomy away from placenta, baby out, placenta left in situ, caesarean hysterectomy' },
                { when: 'Found unexpectedly', then: 'Do not pull the placenta; wait for team and blood, or close and transfer' },
                { when: 'Wants fertility (expert centre)', then: 'Conservative: placenta in situ, close follow-up' },
              ] },
            ],
          },
        },
        {
          text: 'Planned delivery gestation:',
          refs: [{ guidelineId: R26, locator: '§6.1 (A), 10.2 (GPP), Key recommendations' }, { guidelineId: R, locator: '5' }, { guidelineId: F }, { guidelineId: A }],
          update: { date: '2027-01-02', guidelineId: R26 },
          table: {
            columns: ['Situation', 'Gestation'],
            rows: [
              ['Uncomplicated praevia (RCOG 2026)', 'By symptoms; no later than 37+6 weeks'],
              ['Praevia with bleeding or other preterm risk (RCOG 2018)', 'Consider 34+0–36+6 weeks'],
              ['PAS (FOGSI)', '35+0–36+6 weeks'],
              ['PAS, no bleeding or preterm risk (RCOG 2026)', '36+1–37+0 weeks in the key recommendations; 35+0–36+6 weeks in section 10.2'],
              ['PAS, stable (ACOG/SMFM)', '34+0–35+6 weeks; not beyond 36+0'],
            ],
          },
        },
        { text: 'ACOG notes about half of women with PAS who go beyond 36 weeks need emergency delivery for bleeding. Give steroids if delivery is expected before 37 weeks.', refs: [{ guidelineId: A }] },
        { text: 'FIGO strongly recommends a planned, non-emergency delivery and discusses 34–38 weeks.', refs: [{ guidelineId: FS }] },
      ],
    },
    {
      id: 'mdt',
      title: 'Where & Who: Centre of Excellence',
      icon: 'referral',
      lead: {
        title: 'Who must be there',
        refs: [{ guidelineId: FS, locator: 'Strong' }, { guidelineId: A, locator: 'Grade 1B' }, { guidelineId: R, locator: '7.3' }, { guidelineId: F, locator: 'Level 1B' }, { guidelineId: A }, { guidelineId: F }],
        tiles: [
          { value: 'Surgeons', label: 'Complex pelvic surgery skills, urology' },
          { value: 'Anaesthesia', label: 'and critical care, ICU or HDU' },
          { value: 'Blood bank', label: 'Able to run massive transfusion' },
          { value: 'Neonatology', label: 'NICU on site' },
        ],
      },
      body: [
        { text: 'Suspected PAS should be delivered in a specialist centre (ACOG: level III or IV) by a dedicated multidisciplinary team.', refs: [{ guidelineId: FS, locator: 'Strong' }, { guidelineId: A, locator: 'Grade 1B' }, { guidelineId: R, locator: '7.3' }, { guidelineId: F, locator: 'Level 1B' }] },
        { text: 'The team includes obstetric/MFM surgeons with complex pelvic surgery skills, urology, interventional radiology (where available), anaesthesia, critical care and neonatology, with a blood bank able to run massive transfusion, ICU/HDU and NICU on site.', refs: [{ guidelineId: A }, { guidelineId: R, locator: '7.3' }, { guidelineId: F }] },
        { text: 'For praevia without PAS, deliver in a unit with on-site blood transfusion and critical care, with a consultant obstetrician and anaesthetist present.', refs: [{ guidelineId: R, locator: '5–6.1' }] },
      ],
    },
    {
      id: 'blood',
      title: 'Blood Preparation',
      icon: 'fluids',
      lead: {
        title: 'Ready before surgery',
        refs: [{ guidelineId: FS }, { guidelineId: F }, { guidelineId: R }, { guidelineId: F, locator: 'Grade D' }, { guidelineId: A, locator: 'Grade 1A' }],
        tiles: [
          { value: 'Hb above 11 g/dL', label: 'Oral or IV iron first (FOGSI)' },
          { value: '14–16 G', label: 'Wide-bore cannulas' },
          { value: '1:1:1 to 1:2:4', label: 'Red cells : FFP : platelets' },
          { value: 'Fibrinogen', label: 'Low level best predicts severe bleeding' },
        ],
      },
      body: [
        { text: 'Optimise haemoglobin before surgery with oral or IV iron. FOGSI aims for Hb above 11 g/dL.', refs: [{ guidelineId: FS }, { guidelineId: F }] },
        { text: 'Plan blood availability with the transfusion lab in advance and document it. Have rapid infusers, fluid warmers and wide-bore (14–16 G) cannulas ready.', refs: [{ guidelineId: R }, { guidelineId: F, locator: 'Grade D' }] },
        { text: 'For massive transfusion, ACOG/SMFM give red cells : FFP : platelets in ratios from 1:1:1 to 1:2:4. Low fibrinogen best predicts severe bleeding; viscoelastic testing can guide replacement.', refs: [{ guidelineId: A, locator: 'Grade 1A' }] },
        { text: 'Intraoperative cell salvage is beneficial and safe in placenta praevia (RCOG 2026, Grade B; was Grade D in 2018), especially for women who decline donor blood.', update: { date: '2026-12-17', guidelineId: R26 }, refs: [{ guidelineId: FS }, { guidelineId: R26, locator: '7.3 (B)' }, { guidelineId: F, locator: 'Grade D' }] },
      ],
    },
    {
      id: 'surgery',
      title: 'Surgery: Caesarean Hysterectomy',
      icon: 'surgery',
      lead: {
        title: 'Main steps',
        refs: [{ guidelineId: FS, locator: 'Weak' }, { guidelineId: A }, { guidelineId: F }, { guidelineId: R, locator: '6.4' }, { guidelineId: FS, locator: 'Strong' }, { guidelineId: R, locator: '8.4.1' }, { guidelineId: F, locator: 'Grade C' }],
        tiles: [
          { value: 'Midline skin cut', label: 'Consider for invasive PAS; map the edge by scan first' },
          { value: 'Uterus', label: 'Cut away from the placenta' },
          { value: 'Leave placenta', label: 'No uterotonics, no forced removal' },
          { value: 'Hysterectomy', label: 'with placenta in situ; tranexamic acid 1 g IV where available' },
        ],
      },
      body: [
        { heading: 'Incision', text: 'Consider a midline vertical skin incision for invasive PAS. Place the hysterotomy away from the placenta, usually above its upper edge (often fundal). Map the placental edge with ultrasound beforehand. Lithotomy position is commonly used.', refs: [{ guidelineId: FS, locator: 'Weak' }, { guidelineId: A }, { guidelineId: F }, { guidelineId: R, locator: '6.4' }] },
        { heading: 'Placenta in situ', text: 'After delivering the baby, leave the placenta in place and do not give uterotonics. Caesarean hysterectomy with the placenta in situ is the accepted approach; forced removal is strongly discouraged. Total hysterectomy is preferred over subtotal for increta or percreta with praevia.', refs: [{ guidelineId: FS, locator: 'Strong' }, { guidelineId: A }, { guidelineId: R, locator: '8.4.1' }, { guidelineId: F, locator: 'Grade C' }] },
        { heading: 'Unexpected PAS', text: 'If a percreta is found at an elective caesarean, delay until the right staff and blood are present, or close and transfer. If accreta is found after the baby is born, leave the placenta and proceed to hysterectomy. Unsure it is PAS: watch for up to 5 minutes for the placenta to separate by itself, without oxytocic drugs.', update: { date: '2027-01-02', guidelineId: R26 }, refs: [{ guidelineId: R }, { guidelineId: R26, locator: '§11.3, 11.5' }] },
        { heading: 'Bladder', text: 'Ureteric stents are not routine. Involve a urologist if the scan shows major remodelling and vessels between bladder and uterus. Cystoscopy may be needed if the bladder is involved.', update: { date: '2027-01-02', guidelineId: R26 }, refs: [{ guidelineId: R26, locator: '§11.3 (C)' }, { guidelineId: FS }, { guidelineId: A }] },
        { heading: 'Tranexamic acid', text: 'FIGO: where available, give tranexamic acid 1 g slow IV before or during surgery. ACOG/SMFM note its use in PAS is unstudied.', refs: [{ guidelineId: FS, locator: 'Strong' }, { guidelineId: A }] },
        { heading: 'Interventional radiology', text: 'Prophylactic balloon catheters are not routine; evidence is insufficient. Aortic balloon occlusion (REBOA) may help women who decline blood. Embolisation can help persistent bleeding. Prophylactic internal iliac ligation does not significantly reduce bleeding.', update: { date: '2027-01-02', guidelineId: R26 }, refs: [{ guidelineId: A }, { guidelineId: FS }, { guidelineId: R26, locator: '§11.3; §11.4 (C, GPP)' }] },
        { heading: 'Anaesthesia', text: 'Regional anaesthesia is considered safe and is linked to less haemorrhage than general anaesthesia; discuss conversion to general in case of complications. Involve the woman and her partner in choosing the anaesthetic.', update: { date: '2026-12-17', guidelineId: R26 }, refs: [{ guidelineId: R26, locator: '7.2 (GPP); Key recommendations (C)' }] },
        { text: 'Delayed hysterectomy (FOGSI: 3–7 days; FIGO: for percreta with extensive pelvic invasion) may be considered.', refs: [{ guidelineId: F }, { guidelineId: FS }] },
      ],
    },
    {
      id: 'conservative',
      title: 'Conservative Management',
      icon: 'management',
      body: [
        {
          text: 'Outcomes of leaving the placenta in situ (French series, 167 women):',
          refs: [{ guidelineId: FC }, { guidelineId: A }],
          table: {
            columns: ['Outcome', 'Rate'],
            rows: [
              ['Uterus preserved', '78% (56% with percreta)'],
              ['Delayed hysterectomy', '22% overall (44% percreta, 7% less invasive)'],
              ['Infection / sepsis', '28% / 4%'],
              ['Secondary PPH', '11%'],
              ['Severe maternal morbidity', '6% (one death)'],
              ['Spontaneous resorption', '75%, median 13.5 weeks'],
            ],
          },
        },
        { text: 'Approaches: leaving the placenta in situ, one-step conservative surgery, or the Triple-P procedure. Manual removal of a suspected PAS should be abandoned.', refs: [{ guidelineId: FC }] },
        { text: 'Suits only women who want to keep fertility, accept long follow-up and are treated in an expert centre. ACOG/SMFM consider it investigational, for carefully selected cases. Not for women who are bleeding heavily.', update: { date: '2027-01-02', guidelineId: R26 }, refs: [{ guidelineId: FC }, { guidelineId: A, locator: 'Grade 2C' }, { guidelineId: R26, locator: '§11.6' }] },
        { text: 'Follow up weekly for 2 months, then monthly, with symptoms, ultrasound, Hb, white count and vaginal swabs. Give prophylactic antibiotics.', refs: [{ guidelineId: FC }] },
        { heading: 'Next pregnancy', text: 'After conservative care PAS recurs in 22–29% (FIGO) or 10–30% (RCOG 2026) of later pregnancies, and the uterus ruptures in 3.3%. Tell her, and discuss contraception.', update: { date: '2027-01-02', guidelineId: R26 }, refs: [{ guidelineId: FC }, { guidelineId: R26, locator: '§12 (C)' }] },
        { text: 'FOGSI: partial myometrial resection can be considered where invasion is limited, in tertiary centres only. It also describes the Paily aorta clamp, an Indian low-resource technique that still awaits trials.', refs: [{ guidelineId: F, locator: 'Grade C' }] },
      ],
    },
    {
      id: 'methotrexate',
      title: 'Methotrexate: Not Recommended',
      icon: 'drug',
      lead: {
        title: 'Bottom line',
        refs: [{ guidelineId: R, locator: '8.5, Grade C' }, { guidelineId: A }, { guidelineId: FC }, { guidelineId: F }],
        tiles: [
          { value: 'Do not give it', label: 'All four sources advise against methotrexate when the placenta is left in situ' },
        ],
      },
      body: [
        { text: 'All four sources advise against methotrexate when the placenta is left in situ. RCOG 2026: unproven benefit, and linked to maternal illness and death.', update: { date: '2027-01-02', guidelineId: R26 }, refs: [{ guidelineId: R26, locator: '§11.6 (D)' }, { guidelineId: A }, { guidelineId: FC }, { guidelineId: F }] },
      ],
    },
  ],
  positions: [
    {
      domain: 'Planned delivery for PAS',
      entries: [
        { guidelineId: R26, text: '36+1–37+0 weeks in the key recommendations, 35+0–36+6 weeks in section 10.2 (2026).', locator: 'Key recs; §10.2 (GPP)' },
        { guidelineId: F, text: '35+0–36+6 weeks.', locator: 'Level 1A' },
        { guidelineId: A, text: '34+0–35+6 weeks; not beyond 36+0.', locator: 'Grade 1A' },
        { guidelineId: FS, text: 'Planned delivery; 34–38 weeks discussed.' },
      ],
    },
    {
      domain: 'MRI',
      entries: [
        { guidelineId: FD, text: 'Not essential; for pelvic extension or posterior placenta.' },
        { guidelineId: R26, text: 'Not routine when expert ultrasound with TVS is available (2026).', locator: '9.3 (C)' },
        { guidelineId: A, text: 'Added value unclear.' },
        { guidelineId: F, text: 'Not mandatory; for inconclusive scans or posterior placenta.', locator: 'Grade C' },
      ],
    },
    {
      domain: 'Prophylactic balloons',
      entries: [
        { guidelineId: A, text: 'Routine use not recommended.' },
        { guidelineId: FS, text: 'Evidence insufficient for firm recommendation.' },
        { guidelineId: R26, text: 'Insufficient evidence for any routine interventional radiology (2026).', locator: '§11.4 (C)' },
      ],
    },
    {
      domain: 'Conservative management',
      entries: [
        { guidelineId: FC, text: 'Option for selected women in expert centres.' },
        { guidelineId: A, text: 'Investigational; carefully selected cases only.', locator: 'Grade 2C' },
        { guidelineId: R26, text: 'Consider if hysterectomy is unacceptable or unsuitable; not with major bleeding (2026).', locator: '§11.6 (D)' },
        { guidelineId: F, text: 'Partial resection for limited invasion, tertiary centres.', locator: 'Grade C' },
      ],
    },
  ],
  editorNote:
    '2 Jan 2027 Guideline Watch: RCOG GTG 27a (2026) has now been read in full from the PMC copy, so the surgical, interventional radiology, conservative and recurrence lines cite it. Its PAS timing is inconsistent: 36+1–37+0 weeks in the key recommendations, 35+0–36+6 weeks in the section 10.2 table. Both are shown; check rcog.org.uk for an erratum. The 34+0–36+6 week window for praevia with bleeding is from 2018 and was not seen in 2026. Not yet verified. Earlier notes: Sources read on 27 Nov 2026: the FOGSI–ICOG GCPR in full (file dated March 2024); RCOG GTG 27a (2018) from the NHS England copy, up to section 8.6 (the rest and the Appendix III sign table were not read); ACOG/SMFM OCC 7 (2018) from the SMFM-hosted PDF, where some numbers were garbled in extraction; and four FIGO papers from submitted or accepted manuscripts, not the typeset versions. The FIGO epidemiology paper, NICE, the IOG Ireland 2023 and RANZCOG guidelines were not read. Reaffirmation of OCC 7 was not checked. 17 Dec 2026 Guideline Watch: RCOG published the GTG 27a update (BJOG, June 2026); read from the PMC copy up to section 10.1, so PAS delivery timing comes from the key recommendations (section number not seen) and the later PAS surgical sections (stents, balloons, conservative care) still cite 2018. Changed lines: PAS timing, risk factors, scar pregnancy, MRI, cervical length, steroids, cell salvage, anaesthesia. Check every number against the published versions.',
};
