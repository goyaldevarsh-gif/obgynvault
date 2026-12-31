import type { Topic } from '@/types/content';

/**
 * DRAFT, pending clinician verification.
 * Written 2026-11-27 from:
 *  - FOGSI GCPR on Ectopic Pregnancy, v01 Sept 2020 (full PDF read)     -> fogsi-ectopic
 *  - NICE NG126 recommendations page (read)                             -> nice-ng126
 *  - ACOG positions via AAFP 2020 review (PB 193 not readable)          -> acog-ectopic-aafp
 *  - RCOG GTG 21 (summary page only; full text Wiley-blocked)           -> rcog-gtg-21
 */
const F = 'fogsi-ectopic';
const N = 'nice-ng126';
const A = 'acog-ectopic-aafp';
const R = 'rcog-gtg-21';
const H = 'hse-ectopic-2024';

export const ectopicPregnancy: Partial<Topic> = {
  status: 'draft',
  pictureFirst: true,
  updatedAt: '2026-12-31',
  overview:
    'Ectopic pregnancy is implantation outside the endometrial cavity, most often in the fallopian tube. It accounts for about 1–2% of pregnancies in Indian studies, and genital tuberculosis is an important local risk factor. Diagnosis rests on transvaginal ultrasound interpreted with serial serum hCG, not on a single hCG value. Stable women with small, unruptured tubal ectopics and low hCG can be managed expectantly or with single-dose methotrexate. Surgery (laparoscopic salpingectomy in most cases) is needed for higher hCG, cardiac activity, pain or rupture.',
  keyPoints: [
    { text: 'Consider ectopic pregnancy in every woman of reproductive age with pain or bleeding, and do a pregnancy test even if symptoms are vague. About a third have no risk factor.', refs: [{ guidelineId: N, locator: '1.3.2–1.3.8' }, { guidelineId: F, locator: 'Risk factors' }] },
    { text: 'Use transvaginal ultrasound. Do not use a single hCG value to locate the pregnancy; use two values 48 hours apart to judge trophoblast activity.', refs: [{ guidelineId: N, locator: '1.4.1, 1.4.24–1.4.27' }, { guidelineId: F, locator: 'Diagnosis' }] },
    { text: 'Expectant management (NICE): stable, pain-free, mass <35 mm, no heartbeat and hCG ≤1000 IU/L (consider up to 1500).', refs: [{ guidelineId: N, locator: '1.6.3–1.6.4' }] },
    { text: 'Methotrexate: stable, unruptured, mass <35 mm, no heartbeat, no intrauterine pregnancy, able to follow up. NICE offers it below 1500 IU/L and as a choice up to 5000. FOGSI uses ≤5000, single dose 50 mg/m² IM.', refs: [{ guidelineId: N, locator: '1.6.8–1.6.10' }, { guidelineId: F, locator: 'Medical management' }] },
    { text: 'After methotrexate, check hCG on days 4 and 7. A fall of 15% or more between them means weekly hCG until negative; a smaller fall means a second dose or surgery.', refs: [{ guidelineId: F, locator: 'Follow-up' }, { guidelineId: A }, { guidelineId: N, locator: '1.6.11' }] },
    { text: 'Surgery first line for significant pain, mass ≥35 mm, visible heartbeat, hCG ≥5000 IU/L, rupture or doubtful follow-up. Do it laparoscopically; salpingectomy unless the other tube is damaged.', refs: [{ guidelineId: N, locator: '1.6.9, 1.6.12–1.6.16' }, { guidelineId: F, locator: 'Surgical management' }] },
    { text: 'Anti-D: NICE (2026) gives none up to 11+6 weeks, medical or surgical, and at least 250 IU at 12+0–12+6 weeks. FOGSI offers it to all Rh-negative women treated medically or surgically.', update: { date: '2026-12-17', guidelineId: N }, refs: [{ guidelineId: N, locator: '1.18.1–1.18.2 [2026]' }, { guidelineId: F, locator: 'Rh prophylaxis' }] },
  ],
  sections: [
    {
      id: 'epidemiology',
      title: 'Definition & Epidemiology',
      icon: 'epidemiology',
      body: [
        { text: 'Ectopic pregnancy is implantation outside the uterine cavity. About 97% are in the fallopian tube; the rest are in the cervix, ovary, peritoneal cavity or a uterine scar.', figure: { src: 'photo-tubal-ectopic.webp', alt: 'Laparoscopic view of a swollen, congested right fallopian tube, marked by an arrow', caption: 'Unruptured tubal ectopic at laparoscopy: swollen, congested right tube (arrow).', credit: { text: 'Shrivastava et al., Cureus 2026', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13356928/', licence: 'CC BY 4.0' } }, refs: [{ guidelineId: F, locator: 'Definition' }] },
        { text: 'Incidence is 0.25–2.0% of pregnancies worldwide and 1–2% in Indian studies. Case fatality in Indian series ranges from 0% to 3.5%. Genital tuberculosis was found in 13.2% of cases in one Indian study.', refs: [{ guidelineId: F, locator: 'Incidence' }] },
        { text: 'In the UK the incidence is about 11 per 1000 pregnancies, about 11,000 diagnoses a year.', refs: [{ guidelineId: R, locator: 'Summary' }] },
      ],
    },
    {
      id: 'risk-factors',
      title: 'Risk Factors',
      icon: 'risk',
      body: [
        { text: 'Ask about each of these in the history.', refs: [{ guidelineId: F, locator: 'Risk factors' }, { guidelineId: R, locator: 'Summary' }], table: { look: 'tiles', caption: 'Risk factors', columns: ['Group', 'Risk factors'], rows: [['Infection', 'PID including pelvic tuberculosis; sexually transmitted infections'], ['Past history', 'Previous ectopic pregnancy; tubal surgery'], ['Fertility', 'Infertility; ovulation induction or ART'], ['This pregnancy', 'IUD in place; smoking']] } },
        { text: 'Most women have no identifiable risk factor; NICE says about a third have none, so exclude ectopic pregnancy even without them.', refs: [{ guidelineId: N, locator: '1.3.8' }, { guidelineId: F, locator: 'Risk factors' }] },
      ],
    },
    {
      id: 'presentation',
      title: 'Clinical Presentation & Referral',
      icon: 'diagnosis',
      body: [
        {
          text: 'Symptoms can be vague, so keep a low threshold for a pregnancy test.',
          refs: [{ guidelineId: N, locator: '1.3.1–1.3.7, 1.3.10–1.3.11' }],
          flow: {
            caption: 'Where should she go? (NICE NG126)',
            steps: [
              { title: 'Positive pregnancy test with pain or bleeding', tone: 'start' },
              { title: 'Haemodynamically unstable, or significant pain or bleeding', text: 'Straight to emergency care.', tone: 'urgent' },
              { title: 'Otherwise', tone: 'decision', branches: [
                { when: 'Pain, abdominal or pelvic tenderness, or cervical motion tenderness', then: 'Refer immediately to an early pregnancy assessment service' },
                { when: 'Bleeding without pain, under 6 weeks, no risk factors', then: 'Can be managed expectantly: repeat urine pregnancy test after 7–10 days, return if symptoms worsen' },
              ] },
            ],
          },
        },
        { text: 'Common symptoms: abdominal or pelvic pain, missed period, vaginal bleeding with or without clots. Others: breast tenderness, GI symptoms, dizziness or fainting, shoulder-tip pain, urinary symptoms, passing tissue, rectal pressure or pain on defecation.', refs: [{ guidelineId: N, locator: '1.3.2–1.3.3' }] },
        { text: 'Signs: pelvic, adnexal or abdominal tenderness; cervical motion tenderness; rebound or peritonism; pallor; distension; pulse over 100 or BP under 100/60; shock or collapse; orthostatic hypotension.', refs: [{ guidelineId: N, locator: '1.3.4' }] },
      ],
    },
    {
      id: 'diagnosis',
      title: 'Diagnosis: Ultrasound & hCG',
      icon: 'diagnosis',
      body: [
        { heading: 'Ultrasound', text: 'Transvaginal ultrasound is preferred; use transabdominal scanning if the uterus is enlarged or the woman declines TVS. MRI is reserved for unusual sites.', figure: { src: 'photo-tubal-ectopic-tvs.webp', alt: 'Transvaginal ultrasound with an arrow on a round, thick-walled adnexal sac with a yolk sac and fetal pole inside', caption: 'Tubal ectopic on transvaginal scan: sac in the left adnexa with a yolk sac and fetal pole (arrow). 7 weeks; confirmed at surgery. Cropped.', credit: { text: 'Bhatia et al., Cureus 2026', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13890391/', licence: 'CC BY 4.0' } }, refs: [{ guidelineId: N, locator: '1.4.1–1.4.3' }, { guidelineId: F, locator: 'Diagnosis' }] },
        {
          heading: 'What the scan shows',
          text: 'Ultrasound findings for tubal ectopic (NICE):',
          refs: [{ guidelineId: N, locator: '1.4.17–1.4.21' }],
          table: {
            columns: ['Certainty', 'Finding'],
            rows: [
              ['Diagnostic', 'Adnexal mass moving separately from the ovary ("sliding sign") containing a gestational sac with yolk sac, or a sac with fetal pole (with or without heartbeat)'],
              ['High probability', 'Adnexal mass with an empty sac ("tubal ring" or "bagel sign"), or a complex inhomogeneous mass separate from the ovary'],
              ['Possible', 'Empty uterus, or a pseudo-sac (distinguish from an early sac with double decidual sign)'],
              ['Associated', 'Moderate or large free fluid in the pouch of Douglas (possible haemoperitoneum); always check for heterotopic pregnancy'],
            ],
          },
        },
        { heading: 'hCG', text: 'Do not use hCG to determine location. Take two serum hCG levels as close to 48 hours apart as possible and give more weight to symptoms than to hCG. Do not use progesterone to diagnose location.', refs: [{ guidelineId: N, locator: '1.4.24–1.4.27, 1.4.32' }, { guidelineId: F, locator: 'Diagnosis' }] },
        { text: 'FOGSI: hCG is typically 50–100 IU/L on the day of the missed period, and a healthy intrauterine pregnancy doubles every 1.4–2.1 days. A rise of under 50% in 48 hours suggests an abnormal pregnancy. Use paired hCG with TVS.', refs: [{ guidelineId: F, locator: 'Diagnosis' }] },
        { text: 'ACOG (via AAFP): a discriminatory level as high as 3500 mIU/mL may be used to avoid unnecessary intervention in a possibly viable pregnancy.', refs: [{ guidelineId: A }] },
        { text: 'FOGSI does not recommend routine endometrial curettage to look for an Arias-Stella reaction.', refs: [{ guidelineId: F, locator: 'Diagnosis' }] },
      ],
    },
    {
      id: 'pul',
      title: 'Pregnancy of Unknown Location',
      icon: 'lab',
      body: [
        {
          text: 'NICE interpretation of two hCG values 48 hours apart:',
          refs: [{ guidelineId: N, locator: '1.4.29–1.4.31' }],
          table: {
            columns: ['hCG change in 48 h', 'Likely meaning', 'Action'],
            rows: [
              ['Rise >63%', 'Developing intrauterine pregnancy (ectopic not excluded)', 'TVS in 7–14 days, earlier if hCG ≥1500 IU/L; senior review if IUP not seen'],
              ['Fall >50%', 'Failing pregnancy', 'Urine pregnancy test at 14 days; return within 24 h if positive'],
              ['Rise <63% or fall <50%', 'Uncertain; ectopic possible', 'Clinical review in the early pregnancy unit within 24 h'],
            ],
          },
        },
        { text: 'Give every woman written advice and a 24-hour contact number, whatever the hCG result.', refs: [{ guidelineId: N, locator: '1.4.28' }] },
        { text: 'ACOG (via AAFP) suggests uterine aspiration in selected women with pregnancy of unknown location.', refs: [{ guidelineId: A }] },
        {
          heading: 'Is hCG falling fast enough?',
          text: 'Slowest fall expected when a pregnancy of unknown location is failing by itself. A slower fall suggests retained tissue or an ectopic. The NICE 48-hour rule above decides the next step.',
          refs: [{ guidelineId: 'williams-obs-24', locator: 'Table 19-1, p.381' }],
          update: { date: '2026-12-31', guidelineId: 'williams-obs-24' },
          table: {
            compact: true,
            columns: ['First hCG (IU/L)', 'Day 2', 'Day 4', 'Day 7'],
            rows: [
              ['50', '12%', '26%', '34%'],
              ['100', '16%', '35%', '47%'],
              ['300', '22%', '45%', '62%'],
              ['500', '24%', '50%', '68%'],
              ['1000', '28%', '55%', '74%'],
              ['2000', '31%', '60%', '79%'],
              ['3000', '33%', '63%', '81%'],
              ['4000', '34%', '64%', '83%'],
              ['5000', '35%', '66%', '84%'],
            ],
          },
        },
      ],
    },
    {
      id: 'choosing',
      title: 'Choosing Management: Flowchart',
      icon: 'management',
      body: [
        {
          text: 'Tubal ectopic pregnancy: which option, by NICE criteria, with FOGSI differences noted.',
          refs: [{ guidelineId: N, locator: '1.6.3–1.6.10' }, { guidelineId: F, locator: 'Medical management' }],
          flow: {
            caption: 'Tubal ectopic: choosing management (NICE NG126; FOGSI)',
            steps: [
              { title: 'Tubal ectopic confirmed on TVS', text: 'Assess pain, haemodynamic state, mass size, heartbeat, hCG and whether she can return for follow-up.' },
              { title: 'Surgery first line if any of:', text: 'Significant pain, signs of rupture or haemoperitoneum, mass 35 mm or more, visible heartbeat, hCG 5000 IU/L or more, or cannot return for follow-up.', tone: 'urgent' },
              { title: 'Otherwise, by hCG (stable, no pain, mass under 35 mm, no heartbeat):', tone: 'decision', branches: [
                { when: 'hCG 1000 IU/L or less', then: 'Offer expectant management (consider up to 1500); hCG days 2, 4, 7' },
                { when: 'hCG under 1500 IU/L', then: 'Offer methotrexate (no intrauterine pregnancy, able to return)' },
                { when: 'hCG 1500–4999 IU/L', then: 'Choice of methotrexate or surgery (FOGSI: methotrexate if 5000 or less)' },
              ] },
              { title: 'After methotrexate', text: 'hCG days 4 and 7: fall of 15% or more means weekly hCG until negative; less than 15% means second dose or surgery.' },
            ],
          },
        },
      ],
    },
    {
      id: 'expectant',
      title: 'Expectant Management',
      icon: 'monitoring',
      lead: { title: 'Offer expectant management when', refs: [{ guidelineId: N, locator: '1.6.3–1.6.5' }], tiles: [{ value: '≤1000 IU/L', label: 'hCG (consider up to 1500)' }, { value: '<35 mm', label: 'Tubal ectopic, no heartbeat, stable and pain-free' }, { value: 'Days 2, 4, 7', label: 'Repeat hCG' }, { value: '≥15% fall', label: 'each time: then weekly until under 20 IU/L' }] },
      body: [
        { text: 'Offer if the woman is stable and pain-free, the tubal ectopic is under 35 mm with no heartbeat, hCG is 1000 IU/L or less, and she can return for follow-up. Consider it if hCG is 1000–1500 IU/L with the same criteria.', refs: [{ guidelineId: N, locator: '1.6.3–1.6.4' }] },
        { text: 'Check hCG on days 2, 4 and 7. If it falls by 15% or more each time, repeat weekly until under 20 IU/L. If not, seek senior review.', refs: [{ guidelineId: N, locator: '1.6.5' }] },
        { text: 'Limited evidence shows no difference from methotrexate in resolution, rupture, need for further treatment, future fertility or mental health.', refs: [{ guidelineId: N, locator: '1.6.6–1.6.7' }] },
      ],
    },
    {
      id: 'methotrexate',
      title: 'Medical Management: Methotrexate',
      icon: 'drug',
      body: [
        {
          heading: 'Success by starting hCG',
          text: 'Success drops once the starting hCG is 5000 or more (ACOG via AAFP).',
          refs: [{ guidelineId: A }],
          table: { look: 'bars', caption: 'Single-dose success by starting hCG (mIU/mL)', columns: ['Initial hCG (mIU/mL)', 'Success'], rows: [['<1000', '98%'], ['1000–1999', '94%'], ['2000–4999', '96%'], ['5000–9999', '85%'], ['≥10,000', '81%']] },
        },
        { heading: 'Eligibility', text: 'NICE: no significant pain; unruptured tubal ectopic under 35 mm with no heartbeat; hCG under 1500 IU/L; no intrauterine pregnancy; able to return. With hCG 1500–5000 IU/L, offer a choice of methotrexate or surgery (methotrexate more often needs further treatment).', refs: [{ guidelineId: N, locator: '1.6.8, 1.6.10' }] },
        { text: 'FOGSI: haemodynamically stable; hCG 5000 IU/L or less; mean sac diameter under 3.5 cm with no cardiac activity; follow-up feasible. The same criteria apply to selected scar and cervical ectopics.', refs: [{ guidelineId: F, locator: 'Medical management' }] },
        { heading: 'Contraindications', text: 'Haemodynamic instability; intrauterine pregnancy (including heterotopic with a viable IUP); signs of rupture; significant blood, kidney or liver abnormality; immunodeficiency; active lung disease (e.g. TB); peptic ulcer; hypersensitivity; breastfeeding. Check blood count, renal and liver function first.', refs: [{ guidelineId: F, locator: 'Contraindications' }, { guidelineId: A }] },
        {
          heading: 'Regimens',
          text: 'As stated in the source:',
          refs: [{ guidelineId: F, locator: 'Regimens' }, { guidelineId: A }],
          table: {
            columns: ['Regimen', 'Protocol', 'Notes'],
            rows: [
              ['Single dose', 'Methotrexate 50 mg/m² IM on day 1', 'FOGSI recommends this regimen only; lowest side-effect risk (ACOG via AAFP)'],
              ['Two dose', '50 mg/m² IM on days 0 and 4', 'ACOG (AAFP): consider for higher hCG, especially >5000'],
              ['Multiple dose', '1 mg/kg IM on days 1, 3, 5, 7 with folinic acid 0.1 mg/kg IM on days 2, 4, 6, 8', 'Not preferred (more toxicity)'],
            ],
          },
        },
        { heading: 'Follow-up', text: 'Measure hCG on days 4 and 7 (it often rises on day 4). If it falls by 15% or more between days 4 and 7, check weekly until negative. If it falls by less than 15%, give a second dose (or refer for surgery) and recheck. If there is no fall after two doses, consider surgery. A plateau or rise during weekly follow-up suggests persistent ectopic.', refs: [{ guidelineId: F, locator: 'Follow-up' }, { guidelineId: A }, { guidelineId: N, locator: '1.6.11' }] },
      ],
    },
    {
      id: 'surgery',
      title: 'Surgical Management',
      icon: 'surgery',
      lead: { title: 'Surgery first line if any one of these', refs: [{ guidelineId: N, locator: '1.6.9' }, { guidelineId: F, locator: 'Surgical management' }], tiles: [{ value: 'Rupture', label: 'or haemoperitoneum, or significant pain' }, { value: 'Heartbeat', label: 'visible on scan' }, { value: '≥35 mm', label: 'Mass size' }, { value: '≥5000 IU/L', label: 'hCG' }, { value: 'No follow-up', label: 'She cannot return for hCG checks' }] },
      body: [
        { heading: 'Indications', text: 'Surgery is first line if the woman cannot return for follow-up, or has significant pain, a mass of 35 mm or more, a visible heartbeat, hCG 5000 IU/L or more, or signs of rupture or haemoperitoneum; and when medical treatment fails.', refs: [{ guidelineId: N, locator: '1.6.9' }, { guidelineId: F, locator: 'Surgical management' }] },
        { heading: 'Approach', text: 'Use laparoscopy whenever possible; laparotomy if laparoscopy is unavailable or for life-saving surgery. FOGSI advises taking consent for laparotomy before laparoscopy when adhesions are likely (PID, previous surgery), and looking for pelvic tuberculosis at surgery.', refs: [{ guidelineId: N, locator: '1.6.12–1.6.14' }, { guidelineId: F, locator: 'Surgical management' }] },
        { heading: 'Salpingectomy or salpingotomy', text: 'Offer salpingectomy unless the woman has other risk factors for infertility, such as damage to the other tube, in which case consider salpingotomy. FOGSI prefers salpingectomy for a ruptured, damaged tube. Up to 1 in 5 women after salpingotomy need further treatment.', refs: [{ guidelineId: N, locator: '1.6.15–1.6.17' }, { guidelineId: F, locator: 'Surgical management' }] },
        { text: 'After salpingotomy, check hCG at 7 days and then weekly until negative. After salpingectomy, do a urine pregnancy test at 3 weeks. Send all tissue for histopathology.', refs: [{ guidelineId: N, locator: '1.6.18–1.6.19' }, { guidelineId: F, locator: 'Surgical management' }] },
      ],
    },
    {
      id: 'special-sites',
      title: 'Non-tubal Ectopic Pregnancy',
      icon: 'complications',
      body: [
        { heading: 'Scar pregnancy on scan', text: 'Transvaginal scan, long section of the uterus.', refs: [{ guidelineId: 'lit-csp-2023', locator: 'Classification' }], update: { date: '2026-12-25', guidelineId: 'lit-csp-2023' }, figure: { src: 'photo-scar-pregnancy-tvs.webp', alt: 'Transvaginal ultrasound with an arrow on a small sac in the front lower wall of the uterus, a red line along the outer surface and a green line along the cavity', caption: 'Arrow: sac in the niche of the old scar. Red line: outer (serosal) surface, which the sac crosses. Green line: the uterine cavity, not involved.', credit: { text: 'Rudaitis et al., Acta Med Litu 2022', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9428636/', licence: 'CC BY 4.0' } } },
        {
          text: 'FOGSI management by site (refer to a tertiary centre):',
          heading: 'Management by site',
          refs: [{ guidelineId: F, locator: 'Special sites' }],
          table: {
            columns: ['Site', 'Diagnostic clue', 'Management'],
            rows: [
              ['Cervical', 'Sac in the cervix below the internal os', 'Medical first line; surgery if it fails or bleeding is life-threatening'],
              ['Caesarean scar', 'Sac in the anterior lower segment at the scar', 'Surgery preferred'],
              ['Interstitial', 'Less than 5 mm myometrium around the sac; interstitial line sign', 'Medical first line; cornual resection or salpingotomy if surgery needed'],
              ['Cornual / rudimentary horn', 'Sac in a rudimentary horn', 'Surgery; check for urinary tract anomalies'],
              ['Ovarian', 'Sac within the ovary', 'Surgery'],
              ['Heterotopic', 'Intrauterine plus ectopic pregnancy', 'Medical or conservative only if the IUP is not viable'],
              ['Abdominal', 'Sac in the peritoneal cavity', 'Early laparoscopy; laparotomy if advanced; placenta may be left in place'],
            ],
          },
        },
        {
          text: 'Irish national guideline (HSE/IOG 2024) by site. Involve a consultant in every decision; caesarean scar pregnancy goes to a multidisciplinary team.',
          refs: [{ guidelineId: H, locator: 'Rec 22–37' }],
          table: {
            columns: ['Site', 'HSE 2024 recommendation'],
            rows: [
              ['Interstitial', 'TVUS first line; serum β-hCG at diagnosis. Expectant only with caution (falling β-hCG, non-viable). IM or local methotrexate (50 mg/m²) if asymptomatic. Surgery (laparoscopic where expertise exists) if ruptured or chosen; follow β-hCG to <5 U/L. Next caesarean generally after 37 weeks.'],
              ['Cervical', 'Suspect with sac below the internal os, no sliding sign and Doppler flow. Methotrexate (systemic, or local intra-sac ± KCl if cardiac activity), surgery or uterine artery embolisation. Methotrexate works best under 9 weeks.'],
              ['Caesarean scar', 'High-resolution TVUS. MDT decision. Options: US-guided local methotrexate (single dose ~74% success, ~89% with a second dose), US-guided vacuum aspiration or laparoscopic resection. Avoid sharp curettage. If treatment is declined, manage as placenta accreta spectrum.'],
              ['Ovarian', 'Mass on the ovary with negative sliding sign, separate from the corpus luteum. Surgery is the treatment of choice, conserving healthy ovary; methotrexate if surgical risk is high. Weekly β-hCG to <5 U/L if ovary retained.'],
              ['Rudimentary horn', 'Excise the horn by laparoscopy or laparotomy.'],
            ],
          },
        },
        { text: 'After surgical management, give anti-D to non-sensitised RhD-negative women, review at 6–9 weeks, and offer an early scan at 6 weeks in every future pregnancy.', refs: [{ guidelineId: H, locator: 'Rec 38, 39, 42' }] },
        {
          heading: 'Caesarean scar pregnancy types',
          text: 'Look at the myometrium between the sac and the bladder.',
          refs: [{ guidelineId: 'lit-csp-2023', locator: 'Classification' }],
          update: { date: '2026-12-25', guidelineId: 'lit-csp-2023' },
          table: {
            columns: ['Type', 'Scan', 'Behaviour'],
            rows: [
              ['On the scar (type I, endogenic)', 'Measurable myometrium in front; grows towards the cavity', 'Better outlook, may progress to later pregnancy'],
              ['In the niche (types II–III, exogenic)', 'Little or no myometrium (under 3 mm); grows towards the bladder', 'Early rupture or placenta accreta more likely'],
            ],
          },
        },
      ],
    },
    {
      id: 'anti-d-counselling',
      title: 'Anti-D, Counselling & Future Fertility',
      icon: 'followup',
      lead: { title: 'Anti-D for RhD-negative women', refs: [{ guidelineId: N, locator: '1.18.1–1.18.5 [2026]' }, { guidelineId: F, locator: 'Rh prophylaxis' }], tiles: [{ value: 'None', label: 'up to 11+6 weeks (NICE 2026)' }, { value: '250 IU or more', label: 'at 12+0–12+6 weeks, medical or surgical (NICE 2026)' }, { value: 'Offer to all', label: 'treated medically or surgically (FOGSI)' }] },
      body: [
        { text: 'NICE (2026): no anti-D for ectopic pregnancy or miscarriage, including threatened miscarriage, up to and including 11+6 weeks, whether managed medically or surgically; if scan and LMP dates differ, go by the scan. At 12+0–12+6 weeks, offer at least 250 IU (50 µg) to RhD-negative women having medical or surgical management, and consider it for threatened miscarriage with heavy or recurrent bleeding. Explain that anti-D is a filtered plasma product with no blood cells. No Kleihauer test.', update: { date: '2026-12-17', guidelineId: N }, refs: [{ guidelineId: N, locator: '1.18.1–1.18.5 [2026]' }] },
        { text: 'FOGSI: offer anti-D to all Rh-negative women treated medically or surgically.', refs: [{ guidelineId: F, locator: 'Rh prophylaxis' }] },
        { text: 'Future fertility is similar whichever management is used, unless there is previous subfertility or tubal disease; then expectant or medical management gives better reproductive outcomes (FOGSI).', refs: [{ guidelineId: F, locator: 'Counselling' }, { guidelineId: N, locator: '1.6.6' }] },
        { text: 'Treat women with dignity, give clear written information and a 24-hour contact number, offer follow-up, and let women with a previous ectopic self-refer early in future pregnancies.', refs: [{ guidelineId: N, locator: '1.1.1–1.1.4, 1.6.1–1.6.2' }] },
      ],
    },
  ],
  positions: [
    {
      domain: 'Methotrexate hCG ceiling',
      entries: [
        { guidelineId: F, text: '≤5000 IU/L; single dose only.', locator: 'Medical management' },
        { guidelineId: A, text: 'Single dose usually <3600; two-dose for higher levels, especially >5000.' },
        { guidelineId: N, text: 'Offer <1500 IU/L; choice with surgery at 1500–4999; surgery at ≥5000.', locator: '1.6.8–1.6.10' },
      ],
    },
    {
      domain: 'Anti-D',
      entries: [
        { guidelineId: F, text: 'All Rh-negative women, medical or surgical.', locator: 'Rh prophylaxis' },
        { guidelineId: N, text: 'None up to 11+6 weeks; 12+0–12+6: at least 250 IU (2026).', locator: '1.18.1–1.18.2' },
      ],
    },
    {
      domain: 'Tube choice at surgery',
      entries: [
        { guidelineId: F, text: 'Salpingectomy if ruptured or damaged; salpingotomy if unruptured or fertility factors.' },
        { guidelineId: N, text: 'Salpingectomy unless other infertility risk factors.', locator: '1.6.15–1.6.16' },
      ],
    },
  ],
  editorNote:
    '17 Dec 2026 Guideline Watch: the NICE NG126 anti-D chapter (recs 1.18.1–1.18.5, June 2026) was read and the anti-D lines updated (not yet verified). Sources read on 27 Nov 2026: FOGSI GCPR on Ectopic Pregnancy (2020) in full; NICE NG126 recommendations. ACOG positions come from the 2020 AAFP review because Practice Bulletin 193 could not be accessed; some AAFP details came from a partial summary. RCOG GTG 21 recommendations (Wiley) could not be accessed, so only its summary is cited. All doses are quoted from the source for clinician review.',
};
