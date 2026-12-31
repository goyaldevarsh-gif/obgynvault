import type { Topic } from '@/types/content';

/**
 * DRAFT, pending clinician verification. Management-first.
 * Written 2026-11-28 from RCOG GTG 20b (2017, third-party copy), NICE NG201, ACOG PB 221 (summary only),
 * a Scottish NHS guideline adapted from RCOG GTG 20a (2020) and a JOGI editorial (2005).
 */
const R = 'rcog-gtg-20b';
const N = 'nice-ng201';
const AC = 'acog-pb-221';
const S = 'nhs-scot-breech-ecv-2020';
const J = 'jogi-parikh-2005';

export const breechEcv: Partial<Topic> = {
  status: 'draft',
  pictureFirst: true,
  updatedAt: '2026-12-25',
  overview:
    'Breech falls from about 20% at 28 weeks to 3–4% at term. Check presentation by palpation from 36+0 weeks and confirm suspected breech by ultrasound. Offer external cephalic version (ECV) to women without contraindications, from 36+0 weeks in nulliparous and 37+0 in multiparous women, where caesarean is available; tocolysis improves success (about 50% overall) and Rh-negative women need anti-D. If ECV fails or is declined, discuss planned caesarean (perinatal mortality about 0.5/1000 after 39 weeks) against planned vaginal breech birth (about 2.0/1000, with about 40% needing emergency caesarean), which needs careful selection and an experienced attendant.',
  keyPoints: [
    { text: 'Palpate for presentation at every visit from 36+0 weeks; scan if breech is suspected. For confirmed uncomplicated breech, discuss ECV, vaginal breech birth and planned caesarean.', refs: [{ guidelineId: N, locator: '1.2.36–1.2.38' }, { guidelineId: AC }] },
    { text: 'Offer ECV from 36+0 weeks (nulliparous) or 37+0 weeks (multiparous). Success about 50% (about 60% multiparous, 40% nulliparous). Emergency caesarean within 24 hours about 0.5%.', refs: [{ guidelineId: S, locator: 'p.2' }] },
    { text: 'Tocolysis improves ECV success; ACOG adds that neuraxial analgesia with tocolysis is reasonable. Do ECV only where caesarean is readily available, with fetal testing before and after.', refs: [{ guidelineId: AC }, { guidelineId: S, locator: 'p.2' }] },
    { text: 'Tocolysis improves success (one NHS protocol: terbutaline 0.5 mg SC). Give anti-D to Rh-negative women after ECV, whether it succeeds or fails.', refs: [{ guidelineId: S, locator: 'pp.3, 5' }, { guidelineId: S, locator: 'p.5' }] },
    { text: 'Planned caesarean after 39+0 weeks: perinatal mortality about 0.5/1000, vs about 2.0/1000 with planned vaginal breech birth and 1.0/1000 with planned cephalic birth.', refs: [{ guidelineId: R, locator: '§4.1' }] },
    { text: 'Vaginal breech birth is higher risk with hyperextended neck, estimated weight over 3.8 kg or below the 10th centile, footling breech or fetal compromise; not recommended without experienced staff.', refs: [{ guidelineId: R, locator: '§5' }] },
    { text: 'Routine caesarean is not recommended for spontaneous preterm breech labour or for a breech second twin.', refs: [{ guidelineId: R, locator: '§7–8' }] },
  ],
  sections: [
    {
      id: 'types',
      title: 'Types of Breech',
      icon: 'definition',
      body: [
        {
          text: 'The type decides the risk of cord prolapse.',
          refs: [{ guidelineId: 'emedicine-breech', locator: 'Types' }],
          update: { date: '2026-12-25', guidelineId: 'emedicine-breech' },
          table: {
            columns: ['Type', 'Legs', 'Share', 'Cord prolapse'],
            rows: [
              ['Frank (extended)', 'Hips flexed, knees straight', '65%', '0.5%'],
              ['Complete (flexed)', 'Hips and knees flexed', '10%', '5%'],
              ['Footling or incomplete', 'One or both feet or knees lowest', '25%', '17% (footling)'],
            ],
          },
        },
        { heading: 'What each type looks like', text: 'Look at the hips, knees and feet.', refs: [{ guidelineId: 'emedicine-breech', locator: 'Types' }], update: { date: '2026-12-25', guidelineId: 'emedicine-breech' }, figure: { src: 'fig-breech-types.webp', alt: 'Five drawings of a fetus in breech: complete with crossed feet by the buttocks, frank with legs straight up, single footling with one leg down, one leg up with the other foot by the buttocks, and kneeling', caption: 'Top left: complete. Top right: frank. Centre: footling. Bottom left and bottom right (knee): incomplete.', credit: { text: 'Alves et al., Rev Bras Ginecol Obstet 2024 (drawing: Felipe L. Starling)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11075396/', licence: 'CC BY 4.0' } } },
      ],
    },
    {
      id: 'stepwise',
      title: 'Step-by-step Management',
      icon: 'management',
      body: [
        {
          text: 'Pathway for a singleton breech at term.',
          refs: [{ guidelineId: N, locator: '1.2.36–1.2.38' }, { guidelineId: S }, { guidelineId: R }, { guidelineId: AC }],
          flow: {
            caption: 'Breech at term',
            steps: [
              { title: 'From 36+0 weeks', text: 'Palpate at every visit; ultrasound if breech suspected (NICE).', tone: 'start' },
              { title: 'Any contraindication to ECV?', tone: 'decision', branches: [
                { when: 'No', then: 'Offer ECV: 36+0 wk nulliparous, 37+0 wk multiparous' },
                { when: 'Yes, or declined', then: 'Counsel on planned caesarean vs vaginal breech birth' },
              ] },
              { title: 'ECV', text: 'CTG before and after; tocolysis; caesarean facilities on site; anti-D if Rh negative.', tone: 'action' },
              { title: 'Result', tone: 'decision', branches: [
                { when: 'Cephalic', then: 'Routine care; few revert' },
                { when: 'Still breech', then: 'Planned caesarean after 39+0 weeks, or selected vaginal breech birth with experienced attendant' },
              ] },
            ],
          },
        },
      ],
    },
    {
      id: 'ecv',
      title: 'External Cephalic Version',
      icon: 'fetus',
      body: [
        { heading: 'Forward roll', text: 'CTG before and after the procedure. The figure shows the usual forward-roll technique; the sources read do not describe hand technique.', refs: [{ guidelineId: S, locator: 'pp.2, 5' }], figure: { src: 'fig-ecv-hands.webp', alt: 'External cephalic version: one hand lifting the breech from the pelvis, the other guiding the fetal head down in a forward roll, ultrasound inset', caption: 'Forward roll: lift the breech out of the pelvis, guide the head down.' } },
        { heading: 'Timing and success', text: 'Offer from 36+0 weeks in nulliparous and 37+0 weeks in multiparous women. Success about 50% (about 60% multiparous, 40% nulliparous). After a failed attempt at 36+0 weeks or later, few breech babies turn spontaneously.', refs: [{ guidelineId: S, locator: 'p.2' }] },
        {
          heading: 'Contraindications',
          text: 'Listed in a Scottish NHS guideline adapted from RCOG GTG 20a.',
          refs: [{ guidelineId: S, locator: 'p.3' }],
          table: {
            columns: ['Absolute', 'Relative'],
            rows: [
              ['Another indication for caesarean', 'Rhesus isoimmunisation'],
              ['Major placenta praevia', 'Minor antepartum haemorrhage'],
              ['Uterine anomaly', 'Ruptured membranes'],
              ['Significant antepartum haemorrhage', 'Oligohydramnios'],
              ['Multiple pregnancy (except after first twin delivered)', 'IUGR; pre-eclampsia'],
            ],
          },
        },
        { heading: 'Previous caesarean', text: 'ECV after one caesarean appears to carry no greater risk than with an unscarred uterus (NHS, from RCOG 20a). An older JOGI editorial lists previous caesarean as a contraindication.', refs: [{ guidelineId: S, locator: 'p.2' }, { guidelineId: J, locator: 'p.407' }] },
        { heading: 'Procedure', text: 'CTG before and repeat CTG after (ACOG: nonstress test or BPP before and after; JOGI: monitor 30 minutes after). Tocolysis improves success; one NHS protocol uses terbutaline 0.5 mg subcutaneously unless contraindicated. Anti-D for Rh-negative women whether ECV succeeds or not.', refs: [{ guidelineId: S, locator: 'pp.2, 5' }, { guidelineId: AC }, { guidelineId: J, locator: 'p.408' }] },
        { heading: 'Risks', text: 'Emergency caesarean within 24 hours about 1 in 200. After successful ECV, labour has slightly higher caesarean and instrumental birth rates than spontaneous cephalic labour.', refs: [{ guidelineId: S, locator: 'p.2' }] },
        { heading: 'Moxibustion', text: 'Moxibustion at BL67 reduced the need for ECV in a Cochrane review (RR 0.47) as cited in a JOGI editorial; no guideline read recommends it.', refs: [{ guidelineId: J, locator: 'p.409' }] },
      ],
    },
    {
      id: 'mode',
      title: 'Planned Caesarean vs Vaginal Breech Birth',
      icon: 'counselling',
      lead: {
        title: 'Deaths per 1000 births',
        refs: [{ guidelineId: R, locator: '§4.1' }, { guidelineId: R, locator: '§4.2–4.3' }],
        tiles: [
          { value: '0.5', label: 'Planned caesarean after 39+0 weeks' },
          { value: '1.0', label: 'Planned cephalic birth' },
          { value: '2.0', label: 'Planned vaginal breech birth' },
          { value: '40%', label: 'of planned vaginal breech births end in emergency caesarean' },
        ],
      },
      body: [
        { text: 'Perinatal mortality about 0.5/1000 with caesarean after 39+0 weeks, about 2.0/1000 with planned vaginal breech birth and about 1.0/1000 with planned cephalic birth. Vaginal breech birth increases low Apgar scores and short-term neonatal complications; no increase in long-term morbidity has been shown.', refs: [{ guidelineId: R, locator: '§4.1' }] },
        { text: 'About 40% of planned vaginal breech births end in emergency caesarean (range 29–45%). Planned caesarean modestly increases short-term maternal morbidity (RR 1.29) and affects future pregnancies (scar rupture about 0.5% in VBAC; invasive placenta 0.31% after one caesarean rising to 2.33% after four).', refs: [{ guidelineId: R, locator: '§4.2–4.3' }] },
        { heading: 'Higher-risk features for vaginal breech birth', text: 'Hyperextended fetal neck on ultrasound; estimated fetal weight over 3.8 kg or below the 10th centile; footling presentation; antenatal fetal compromise; another indication for caesarean. The role of pelvimetry is unclear. Do not recommend vaginal breech birth if experienced staff cannot be provided.', refs: [{ guidelineId: R, locator: '§5' }] },
      ],
    },
    {
      id: 'labour',
      title: 'Conduct of Vaginal Breech Birth',
      icon: 'delivery',
      body: [
        {
          heading: 'Second stage',
          text: 'Second stage and delivery.',
          refs: [{ guidelineId: R, locator: '§6.6–6.8' }],
          flow: {
            caption: 'Second stage of vaginal breech birth (RCOG)',
            steps: [
              { title: 'Passive second stage', text: 'Allow descent. If the breech is not visible within 2 hours, caesarean is normally recommended.' },
              { title: 'Hands off the breech', text: 'Semirecumbent or all-fours. No traction; hold by the pelvic girdle only; never hyperextend the neck. Episiotomy only if needed.', tone: 'action' },
              { title: 'Arms', text: 'Flex across the chest; Løvset’s manoeuvre for nuchal arms.', tone: 'action' },
              { title: 'Head', text: 'Mauriceau-Smellie-Veit or forceps, with suprapubic pressure for flexion. Burns-Marshall not advised.', tone: 'action' },
              { title: 'Intervene to expedite if', text: 'Poor fetal condition, more than 5 minutes from buttocks to head, or more than 3 minutes from umbilicus to head.', tone: 'urgent' },
            ],
          },
        },
        { heading: 'First stage', text: 'Induction is not usually recommended. Oxytocin augmentation only for infrequent contractions (fewer than 4 in 10 minutes) with an epidural. Consider caesarean for slow progress. Continuous EFM may improve outcomes; if declined, intermittent auscultation. No fetal blood sampling from the buttocks.', refs: [{ guidelineId: R, locator: '§6' }] },
        { heading: 'Delivering the head', text: 'The two methods RCOG names.', refs: [{ guidelineId: R, locator: '§6.6–6.8' }], update: { date: '2026-12-25', guidelineId: R }, figure: { src: 'fig-breech-head.webp', alt: 'Left, Mauriceau-Smellie-Veit: one hand under the baby on the cheekbones, the other over the shoulders. Right, Piper forceps applied to the after-coming head while the body is held up', caption: 'Add suprapubic pressure to keep the head flexed. Cropped and put side by side.', credit: { text: 'Alves et al., Rev Bras Ginecol Obstet 2024 (drawings: Felipe L. Starling)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11075396/', licence: 'CC BY 4.0' } } },
        { heading: 'Head entrapment (mainly preterm)', text: 'Lateral cervical incisions at 2, 6 and 10 o’clock; at caesarean, extend the uterine incision.', refs: [{ guidelineId: R, locator: '§6.8' }] },
      ],
    },
    {
      id: 'special',
      title: 'Preterm Breech & Twins',
      icon: 'complications',
      lead: {
        title: 'Not routine',
        refs: [{ guidelineId: R, locator: '§7' }, { guidelineId: R, locator: '§8' }],
        tiles: [
          { value: 'Preterm breech', label: 'No routine caesarean in spontaneous labour' },
          { value: '22 to 25+6 weeks', label: 'Caesarean not routine' },
          { value: 'Second twin breech', label: 'No routine caesarean' },
        ],
      },
      body: [
        { text: 'Routine caesarean is not recommended for spontaneous preterm breech labour; individualise. It is not routinely recommended at 22 to 25+6 weeks. Planned caesarean is recommended when delivery is planned for maternal or fetal compromise.', refs: [{ guidelineId: R, locator: '§7' }] },
        { text: 'Routine caesarean for a breech second twin is not recommended, at term or preterm (Grade B).', refs: [{ guidelineId: R, locator: '§8' }] },
      ],
    },
  ],
  positions: [
    {
      domain: 'Analgesia for ECV',
      entries: [
        { guidelineId: AC, text: 'Neuraxial with tocolysis is reasonable (Level B).' },
        { guidelineId: J, text: 'Anaesthesia generally best avoided.', locator: 'pp.407–408' },
      ],
    },
    {
      domain: 'ECV after previous caesarean',
      entries: [
        { guidelineId: S, text: 'After one caesarean, no greater risk.', locator: 'p.2' },
        { guidelineId: J, text: 'Listed as a contraindication.', locator: 'p.407' },
      ],
    },
  ],
  editorNote:
    'Read on 28 Nov 2026. RCOG GTG 20a (ECV, 2017) could not be read; ECV timing, success, contraindications and risk figures come from a Scottish NHS guideline (2020) that states it is adapted from 20a. RCOG GTG 20b was read from a third-party copy of the 2017 PDF; the wording on a breech first twin was not confirmed and is left out. ACOG PB 221 was read only as a recommendation summary (no terbutaline dose, success rate or contraindication list); ACOG CO 745, NICE NG192, RANZCOG and SOGC not read. No FOGSI guideline on breech or ECV was found; the JOGI 2005 item is an editorial, not a guideline. Anti-D dose after ECV is not stated in the sources read: see the Rh isoimmunisation topic.',
};
