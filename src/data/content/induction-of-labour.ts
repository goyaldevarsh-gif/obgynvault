import type { Topic } from '@/types/content';

/**
 * DRAFT, pending clinician verification.
 * Written 2026-11-28 from:
 *  - FOGSI–ICOG GCPR Induction of Labour (2018)           -> fogsi-iol-gcpr
 *  - MoHFW Guidance Note on Use of Uterotonics (2015)     -> mohfw-uterotonics-2015
 *  - NICE NG207 Inducing labour (2021, updated May 2026)  -> nice-ng207
 *  - WHO 2011 IOL recommendations; WHO 2022 timing, outpatient, mechanical -> who-iol-2011, who-iol-2022, who-iol-outpatient-2022, who-iol-mechanical-2022
 *  - ACOG CPG No. 9 Cervical ripening (2025); ACOG ARRIVE advisory (2018); AAFP 2024 late-term review -> acog-cpg-9, acog-arrive-2018, aafp-postterm-2024
 *  - FIGO misoprostol dosing chart (2023)                 -> figo-miso-2023
 */
const F = 'fogsi-iol-gcpr';
const M = 'mohfw-uterotonics-2015';
const N = 'nice-ng207';
const W11 = 'who-iol-2011';
const W22 = 'who-iol-2022';
const WO = 'who-iol-outpatient-2022';
const WM = 'who-iol-mechanical-2022';
const A9 = 'acog-cpg-9';
const AR = 'acog-arrive-2018';
const AF = 'aafp-postterm-2024';
const FG = 'figo-miso-2023';

export const inductionOfLabour: Partial<Topic> = {
  status: 'draft',
  pictureFirst: true,
  updatedAt: '2026-12-25',
  overview:
    'Induction of labour (IOL) should be done only for a clear indication, after accurate dating, in a facility that can do a caesarean section and monitor the fetus. Indian guidance (MoHFW 2015, WHO) recommends induction for uncomplicated pregnancies once 41 weeks is reached with certainty, and not routinely before that; FOGSI 2018 and ACOG accept elective induction from 39 weeks in low-risk women where the setting is safe. Assess the cervix with the Bishop score. With an unfavourable cervix, ripen with prostaglandins (dinoprostone, or low-dose misoprostol) or a balloon catheter; with a favourable cervix, use amniotomy followed by oxytocin. Misoprostol is not approved by DCGI for induction (used off label) and is not used in women with a previous caesarean, where a balloon catheter followed by amniotomy and oxytocin is preferred. Watch continuously for tachysystole and fetal heart rate changes, and stop the uterotonic if they occur.',
  keyPoints: [
    { text: 'Uncomplicated pregnancy: induce once 41 weeks is reached with certainty (WHO, MoHFW). Routine induction before 41 weeks is not recommended by WHO; FOGSI and ACOG accept elective induction after 39 weeks in low-risk women.', refs: [{ guidelineId: W22, locator: 'Rec 1–2' }, { guidelineId: M, locator: 'p. 6' }, { guidelineId: F, locator: '§4.1' }, { guidelineId: AR }] },
    { text: 'Term PROM: induction is recommended (WHO, FOGSI). NICE offers a choice of induction or waiting up to about 24 hours, and immediate induction if GBS-positive.', refs: [{ guidelineId: W11, locator: 'Rec 5' }, { guidelineId: F, locator: '§4.2.1' }, { guidelineId: N, locator: '1.2.13–1.2.16' }] },
    { text: 'Do not induce for GDM alone before 41 weeks or for suspected macrosomia alone (WHO, MoHFW).', refs: [{ guidelineId: W11, locator: 'Rec 3–4' }, { guidelineId: M, locator: 'p. 6' }] },
    { text: 'Bishop score ≤6 (unfavourable): ripen the cervix with vaginal dinoprostone (gel 0.5 mg 6-hourly, max 3 doses in 24 h; or 10 mg insert), low-dose misoprostol (25 µg oral 2-hourly or vaginal 6-hourly; MoHFW max 50 µg a dose, 4 doses) or a balloon catheter. Bishop >6: amniotomy plus IV oxytocin.', refs: [{ guidelineId: N, locator: '1.3.7–1.3.9' }, { guidelineId: F, locator: '§3, §6.1' }, { guidelineId: F, locator: '§5.1.1–5.1.2' }, { guidelineId: M, locator: 'p. 7' }] },
    { text: 'Misoprostol (WHO, MoHFW): oral 25 mcg 2-hourly, or vaginal 25 mcg 6-hourly. It is not DCGI-approved for induction in India (off label).', refs: [{ guidelineId: W11, locator: 'Rec 8–9' }, { guidelineId: M, locator: 'p. 7' }, { guidelineId: F, locator: '§5.1.3' }] },
    { text: 'Previous caesarean: do not use misoprostol or prostaglandins. Use a balloon catheter for an unfavourable cervix, and amniotomy plus oxytocin when favourable.', refs: [{ guidelineId: W11, locator: 'Rec 10' }, { guidelineId: F, locator: '§4.2.8' }, { guidelineId: M, locator: 'p. 7, 9' }, { guidelineId: A9 }] },
    { text: 'Amniotomy alone is not recommended for induction.', refs: [{ guidelineId: W11, locator: 'Rec 7' }, { guidelineId: F, locator: '§6.2' }, { guidelineId: M, locator: 'p. 8' }] },
    { text: 'Hyperstimulation: stop oxytocin or remove the dinoprostone insert, give a tocolytic (betamimetic such as terbutaline 250 µg IV slowly over 5 min, MoHFW), assess the fetus, and expedite birth if the FHR stays abnormal.', refs: [{ guidelineId: F, locator: '§9.1' }, { guidelineId: W11, locator: 'Rec 16' }, { guidelineId: N, locator: '1.7.1' }, { guidelineId: M, locator: 'p. 8' }, { guidelineId: M }] },
    { text: 'Induce only where caesarean section and continuous monitoring are available. MoHFW: outpatient induction should never be performed; WHO 2022 does not recommend it routinely.', refs: [{ guidelineId: M, locator: 'p. 6' }, { guidelineId: F, locator: '§2' }, { guidelineId: WO }] },
  ],
  sections: [
    {
      id: 'indications',
      title: 'Indications & Timing',
      icon: 'definition',
      lead: {
        title: 'When to induce a low-risk pregnancy',
        refs: [{ guidelineId: W22, locator: 'Rec 1–2, remarks' }, { guidelineId: F, locator: '§4.1; pp. 34–35' }, { guidelineId: N, locator: '1.2.1–1.2.7' }, { guidelineId: AR }, { guidelineId: AF, locator: 'SORT' }],
        tiles: [
          { value: '41 weeks', label: 'WHO, MoHFW: not before' },
          { value: '39 weeks', label: 'ACOG: may be offered to nulliparous women; FOGSI: only after this' },
          { value: '41+0 weeks', label: 'NICE: explain that risks rise from here' },
          { value: '42 weeks', label: 'Extra fetal monitoring if she declines (NICE)' },
        ],
      },
      body: [
        { heading: 'Uncomplicated pregnancy', text: 'WHO 2022: induction is recommended for women known with certainty to have reached 41 weeks (≥41+0); routine induction before 41 weeks is not recommended. Dating by one ultrasound before 24 weeks is advised.', refs: [{ guidelineId: W22, locator: 'Rec 1–2, remarks' }] },
        { text: 'MoHFW (2015): induction can be performed only when 41 weeks is known with certainty; induction at term is not recommended in normal pregnancies.', refs: [{ guidelineId: M, locator: 'p. 6' }] },
        { text: 'FOGSI GCPR §4.1: induction for a low-risk pregnancy only after 39 weeks. (Its background chapter separately advises induction at or beyond 41 weeks; the document is internally inconsistent.)', refs: [{ guidelineId: F, locator: '§4.1; pp. 34–35' }] },
        { text: 'NICE: give women every opportunity to go into spontaneous labour; explain that risks rise from 41+0 weeks and induction from then may reduce them. Offer extra fetal monitoring from 42 weeks if induction is declined.', refs: [{ guidelineId: N, locator: '1.2.1–1.2.7' }] },
        { text: 'ACOG (ARRIVE advisory): elective induction may be offered to low-risk nulliparous women at 39 weeks, depending on her values and the setting; non-medically indicated birth before 39+0 weeks is not appropriate. AAFP: consider induction from 41 weeks; recommended at 42 weeks.', refs: [{ guidelineId: AR }, { guidelineId: AF, locator: 'SORT' }] },
        { heading: 'Specific indications (FOGSI)', text: 'Term PROM (>37 weeks); preeclampsia at 37 weeks or earlier; GDM: not before 39 weeks if diet-controlled, 38 weeks if on insulin or oral agents; uncomplicated twins at 37 weeks; cholestasis at 37–38 weeks.', refs: [{ guidelineId: F, locator: '§4.2.1–4.2.6' }] },
        { text: 'MoHFW lists PROM at term, IUFD, FGR with fetal jeopardy, chorioamnionitis, eclampsia or severe preeclampsia, and abruption; GDM alone and suspected macrosomia are not indications.', refs: [{ guidelineId: M, locator: 'p. 6' }] },
        { heading: 'PPROM', text: 'NICE: do not induce before 34+0 weeks without another obstetric indication; at 34+0–37+0 weeks, share the decision between expectant management and induction; induce or deliver immediately if GBS-positive.', refs: [{ guidelineId: N, locator: '1.2.10–1.2.12' }] },
        { heading: 'Other situations', text: 'NICE: breech induction is not generally recommended unless birth must be expedited; do not induce with FGR and confirmed fetal compromise; do not routinely induce for a history of precipitate labour.', refs: [{ guidelineId: N, locator: '1.2.21–1.2.26' }] },
      ],
    },
    {
      id: 'contraindications',
      title: 'Contraindications',
      icon: 'risk',
      lead: {
        title: 'Do not induce',
        refs: [{ guidelineId: F, locator: '§4.3' }],
        tiles: [
          { value: 'Praevia', label: 'Placenta or vasa praevia' },
          { value: 'Cord', label: 'Cord presentation' },
          { value: 'Lie', label: 'Transverse lie or footling breech' },
          { value: 'Scar', label: 'Classical or inverted-T' },
        ],
      },
      body: [
        { text: 'FOGSI: placenta or vasa praevia, cord presentation, transverse lie or footling breech, and a previous classical or inverted-T uterine incision.', refs: [{ guidelineId: F, locator: '§4.3' }] },
        { text: 'NICE: check scans for a low-lying placenta before a membrane sweep or induction.', refs: [{ guidelineId: N, locator: '1.7.6' }] },
      ],
    },
    {
      id: 'assessment',
      title: 'Before Induction',
      icon: 'diagnosis',
      body: [
        {
          heading: 'Bishop score',
          text: 'Add the five items (maximum 13).',
          refs: [{ guidelineId: 'lit-bishop-table', locator: 'Table 1' }, { guidelineId: 'nice-ng207', locator: '1.3.4' }],
          update: { date: '2026-12-25', guidelineId: 'lit-bishop-table' },
          table: {
            columns: ['Item', 'Points'],
            rows: [
              ['Dilatation (cm)', 'Closed = 0 · 1–2 = 1 · 3–4 = 2 · 5 or more = 3'],
              ['Effacement (%)', '0–30 = 0 · 40–50 = 1 · 60–70 = 2 · 80 or more = 3'],
              ['Station', '−3 = 0 · −2 = 1 · −1 or 0 = 2 · +1 or +2 = 3'],
              ['Consistency', 'Firm = 0 · medium = 1 · soft = 2'],
              ['Position', 'Posterior = 0 · mid = 1 · anterior = 2'],
            ],
          },
        },
        { heading: 'Key points', text: 'Assess the cervix by vaginal examination and record the Bishop score. NICE uses ≤6 vs >6 to choose the method; ACOG notes thresholds of 3 to 8 have been used.', refs: [{ guidelineId: N, locator: '1.3.4, 1.3.7–1.3.9' }, { guidelineId: A9 }] },
        { text: 'FOGSI recommends a non-stress test before induction; NICE recommends CTG to confirm the absence of significant contractions, and CTG facilities wherever induction starts.', refs: [{ guidelineId: F, locator: '§7' }, { guidelineId: N, locator: '1.5.1–1.5.2' }] },
        { text: 'Induce only in a facility with caesarean capability (FOGSI; MoHFW: First Referral Unit or District Hospital).', refs: [{ guidelineId: F, locator: '§2' }, { guidelineId: M, locator: 'p. 6, Annexure II' }] },
      ],
    },
    {
      id: 'methods',
      title: 'Methods',
      icon: 'management',
      body: [
        {
          text: 'Choosing the method (NICE NG207, FOGSI GCPR, WHO, MoHFW).',
          refs: [{ guidelineId: N, locator: '1.3–1.7' }, { guidelineId: F }, { guidelineId: W22 }, { guidelineId: M }],
          flow: {
            caption: 'Induction of labour',
            steps: [
              { title: 'Before induction', text: 'Confirm indication; facility with caesarean capability; NST/CTG; record Bishop score.', tone: 'start' },
              { title: 'Bishop score', tone: 'decision', branches: [
                { when: 'Over 6 (favourable)', then: 'Amniotomy + IV oxytocin (start within 2 h, FOGSI)' },
                { when: '6 or less', then: 'Ripen: dinoprostone gel 0.5 mg 6-hourly (max 3/24 h), misoprostol oral 25 mcg 2-hourly or vaginal 25 mcg 6-hourly, or balloon catheter' },
                { when: 'Previous caesarean', then: 'No misoprostol; balloon if unfavourable, amniotomy + oxytocin if favourable' },
              ] },
              { title: 'Monitor', text: 'Never leave unattended on uterotonics; CTG and contractions; partogram.' },
              { title: 'Tachysystole or abnormal FHR?', tone: 'urgent', text: 'Stop oxytocin or remove pessary; tocolysis (terbutaline 250 mcg IV, MoHFW); expedite birth if FHR stays abnormal. Suspected rupture: category 1 caesarean.' },
              { title: 'Failed induction', text: 'No regular contractions after one ripening cycle: reassess, repeat, or caesarean.' },
            ],
          },
        },
        { heading: 'Membrane sweep', text: 'Recommended to reduce formal induction (WHO). NICE: offer after 39+0 weeks with consent, and repeat if labour does not start. It only improves the chance of spontaneous labour (FOGSI).', refs: [{ guidelineId: W11, locator: 'Rec 15' }, { guidelineId: N, locator: '1.3.2–1.3.3' }, { guidelineId: F, locator: '§5.4' }] },
        {
          heading: 'Ripening and induction agents at a glance',
          text: 'Doses as stated by each source; follow your unit protocol.',
          refs: [{ guidelineId: F, locator: '§4.2.8, §5.1.1–5.2, §6.2' }, { guidelineId: A9, locator: 'Box 1' }, { guidelineId: W11, locator: 'Rec 7–9' }, { guidelineId: M, locator: 'p. 7' }, { guidelineId: WM, locator: 'Rec 1–2' }, { guidelineId: N, locator: '1.3.5, 1.3.8–1.3.9' }],
          table: {
            columns: ['Method', 'Regimen', 'Notes'],
            rows: [
              ['Dinoprostone gel', '0.5 mg; repeat after 6 h; max 3 doses in 24 h (FOGSI, ACOG)', 'Not with a uterine scar'],
              ['Dinoprostone 10 mg insert', 'FOGSI: remove at 24 h. ACOG: up to 12 h', 'Oxytocin from 30 min after removal (FOGSI)'],
              ['Misoprostol, oral', '25 mcg every 2 h (WHO, MoHFW)', 'Off label in India (not DCGI-approved)'],
              ['Misoprostol, vaginal', '25 mcg every 6 h (WHO, MoHFW). MoHFW: no response after 2 doses, 50 mcg 6-hourly; never over 50 mcg a dose, max 4 doses (200 mcg)', 'Not with a uterine scar'],
              ['Balloon catheter', 'Leave until it falls out, or 24 h (FOGSI)', 'Recommended by WHO; less hyperstimulation (NICE); used with a scar; avoid with praevia or ruptured membranes'],
              ['Amniotomy + oxytocin', 'Bishop over 6; start oxytocin at once or within 2 h of amniotomy (FOGSI)', 'Amniotomy alone is not recommended'],
            ],
          },
        },
        { text: 'Other misoprostol regimens differ: ACOG gives oral 50–100 mcg every 4 h or 20–25 mcg every 2 h, and vaginal 25 mcg every 3–6 h; the FIGO 2023 chart gives vaginal 25–50 mcg every 4 h. Sublingual or buccal use is not recommended for viable pregnancies. Follow your unit protocol.', refs: [{ guidelineId: A9, locator: 'Box 1' }, { guidelineId: FG }] },
        { heading: 'Amniotomy and oxytocin', text: 'Amniotomy alone is not recommended. With a favourable cervix (Bishop >6), offer amniotomy plus IV oxytocin; FOGSI starts oxytocin immediately or within 2 hours of amniotomy. WHO: if prostaglandins are unavailable, IV oxytocin alone may be used; NICE does not support oxytocin alone.', refs: [{ guidelineId: W11, locator: 'Rec 7' }, { guidelineId: N, locator: '1.3.9–1.3.10, 1.4.1' }, { guidelineId: F, locator: '§6.2' }] },
        {
          heading: 'Oxytocin regimens',
          text: 'Upper limit 40 mU/min (FOGSI). See the note for the full MoHFW drip schedule, and the Oxytocin drip calculator for drops/min.',
          refs: [{ guidelineId: F, locator: '§6.1' }, { guidelineId: M, locator: 'pp. 7–8' }],
          table: {
            columns: ['Regimen', 'Start', 'Increase'],
            rows: [
              ['Low dose (FOGSI)', '1–2 mU/min', 'By 1–2 mU/min every 30 min'],
              ['High dose (FOGSI)', '4–6 mU/min', 'By 4–6 mU/min every 15–30 min'],
              ['MoHFW', '2.5 IU in 500 mL at 10 drops/min', 'By 10 drops/min every 30 min'],
            ],
          },
        },
        { heading: 'Not recommended', text: 'NICE does not support castor oil, sexual intercourse or herbal supplements for induction.', refs: [{ guidelineId: N, locator: '1.4.2' }] },
      ],
    },
    {
      id: 'previous-cs',
      title: 'Previous Caesarean',
      icon: 'delivery',
      lead: {
        title: 'With a uterine scar',
        refs: [{ guidelineId: W11, locator: 'Rec 10' }, { guidelineId: M, locator: 'p. 7' }, { guidelineId: A9 }, { guidelineId: F, locator: '§4.2.8' }, { guidelineId: N, locator: '1.2.17' }, { guidelineId: M, locator: 'p. 9' }, { guidelineId: N, locator: '1.2.17–1.2.18' }],
        tiles: [
          { value: 'No misoprostol', label: 'WHO, MoHFW, ACOG' },
          { value: 'Favourable cervix', label: 'Amniotomy, then oxytocin' },
          { value: 'Unfavourable cervix', label: 'Balloon catheter' },
        ],
      },
      body: [
        { text: 'Misoprostol is not recommended (WHO, MoHFW) and is contraindicated with a uterine scar (ACOG). FOGSI contraindicates prostaglandins with a scarred uterus; NICE notes the marketing authorisations of dinoprostone and misoprostol contraindicate them with a scar.', refs: [{ guidelineId: W11, locator: 'Rec 10' }, { guidelineId: M, locator: 'p. 7' }, { guidelineId: A9 }, { guidelineId: F, locator: '§4.2.8' }, { guidelineId: N, locator: '1.2.17' }] },
        { text: 'Favourable cervix: amniotomy then oxytocin. Unfavourable cervix: transcervical balloon catheter (FOGSI, MoHFW, ACOG). NICE: if birth must be expedited, offer a choice of induction or planned caesarean, discussing the infection risk of mechanical methods.', refs: [{ guidelineId: F, locator: '§4.2.8' }, { guidelineId: M, locator: 'p. 9' }, { guidelineId: A9 }, { guidelineId: N, locator: '1.2.17–1.2.18' }] },
        { text: 'FIGO 2023: misoprostol is not recommended at ≥28 weeks with a prior caesarean.', refs: [{ guidelineId: FG }] },
      ],
    },
    {
      id: 'monitoring',
      title: 'Monitoring',
      icon: 'monitoring',
      lead: {
        title: 'While inducing',
        refs: [{ guidelineId: M, locator: 'pp. 6–8' }, { guidelineId: F, locator: '§7' }, { guidelineId: N, locator: '1.5.3' }, { guidelineId: N, locator: '1.7.5' }],
        tiles: [
          { value: 'Never alone', label: 'Once she has had a uterotonic' },
          { value: 'Stop', label: 'No more doses if FHR is abnormal or contractions are excessive' },
          { value: 'Partogram', label: 'to track progress' },
          { value: 'Continuous CTG', label: 'After rupture if the presenting part is unstable' },
        ],
      },
      body: [
        { text: 'Monitor contractions and the fetal heart rate continually during induction; women receiving uterotonics must never be left unattended (MoHFW). Track progress on a partogram (FOGSI).', refs: [{ guidelineId: M, locator: 'pp. 6–8' }, { guidelineId: F, locator: '§7' }] },
        { text: 'If the FHR is abnormal or contractions are excessive, give no further doses and remove any vaginal pessary or delivery system if possible.', refs: [{ guidelineId: N, locator: '1.5.3' }] },
        { text: 'Continuous CTG after membrane rupture if the presenting part is unstable.', refs: [{ guidelineId: N, locator: '1.7.5' }] },
      ],
    },
    {
      id: 'complications',
      title: 'Hyperstimulation & Failed Induction',
      icon: 'complications',
      lead: {
        title: 'Spot it, stop it',
        refs: [{ guidelineId: F, locator: 'Appendix A' }, { guidelineId: A9 }, { guidelineId: N, locator: 'Terms used' }, { guidelineId: F, locator: '§9.1' }, { guidelineId: W11, locator: 'Rec 16' }, { guidelineId: M, locator: 'p. 8' }, { guidelineId: N, locator: '1.7.1' }, { guidelineId: N, locator: '1.7.7' }, { guidelineId: N, locator: '1.7.4' }, { guidelineId: AR }],
        tiles: [
          { value: 'Over 5 in 10 min', label: 'Tachysystole, averaged over 30 minutes' },
          { value: '250 mcg', label: 'Terbutaline IV over 5 minutes (MoHFW)' },
          { value: 'Category 1', label: 'Caesarean if rupture is suspected' },
          { value: '12–18 hours', label: 'Oxytocin after rupture before calling it failed (ACOG)' },
        ],
      },
      body: [
        { heading: 'Tachysystole', text: 'More than 5 contractions in 10 minutes averaged over 30 minutes (FOGSI, ACOG). NICE (May 2026 PDF): 5 or more contractions per 10 minutes for at least 20 minutes; hypertonicity is a contraction lasting at least 2 minutes.', refs: [{ guidelineId: F, locator: 'Appendix A' }, { guidelineId: A9 }, { guidelineId: N, locator: 'Terms used' }] },
        { heading: 'Management', text: 'Stop oxytocin or remove the dinoprostone pessary; give a tocolytic (a betamimetic is preferred; WHO recommends betamimetics); expedite delivery if the FHR remains abnormal. MoHFW names terbutaline 250 mcg IV slowly over 5 minutes.', refs: [{ guidelineId: F, locator: '§9.1' }, { guidelineId: W11, locator: 'Rec 16' }, { guidelineId: M, locator: 'p. 8' }, { guidelineId: N, locator: '1.7.1' }] },
        { heading: 'Uterine rupture', text: 'If suspected, carry out an immediate category 1 caesarean birth.', refs: [{ guidelineId: N, locator: '1.7.7' }] },
        { heading: 'Failed induction', text: 'FOGSI: failure to achieve regular contractions (every 3 minutes) after one cycle of ripening. NICE: labour not starting after one cycle of treatment; options include rest and reassessment, expectant management, a further attempt, or caesarean. ACOG/ARRIVE: allow oxytocin for at least 12–18 hours after membrane rupture before calling it failed.', refs: [{ guidelineId: F, locator: 'Appendix A' }, { guidelineId: N, locator: '1.7.4' }, { guidelineId: AR }] },
      ],
    },
    {
      id: 'outpatient',
      title: 'Outpatient Induction',
      icon: 'management',
      lead: {
        title: 'Can she go home?',
        refs: [{ guidelineId: M, locator: 'p. 6' }, { guidelineId: F, locator: '§2, Appendix C' }, { guidelineId: WO }, { guidelineId: N, locator: '1.6.1–1.6.4' }, { guidelineId: A9 }],
        tiles: [
          { value: 'India: no', label: 'MoHFW: never; FOGSI: admit' },
          { value: 'WHO: not routine', label: 'Only in a well-organised programme' },
          { value: 'NICE, ACOG: consider', label: 'Low-risk women, with safety steps' },
        ],
      },
      body: [
        { text: 'India: MoHFW says outpatient induction should never be performed, and FOGSI requires admission to a facility with caesarean capability.', refs: [{ guidelineId: M, locator: 'p. 6' }, { guidelineId: F, locator: '§2, Appendix C' }] },
        { text: 'WHO 2022: routine outpatient induction is not recommended; it may be considered in a well-organised programme for women who live near the facility with good transport. NICE and ACOG consider outpatient ripening (dinoprostone or mechanical) for low-risk women with safety procedures in place.', refs: [{ guidelineId: WO }, { guidelineId: N, locator: '1.6.1–1.6.4' }, { guidelineId: A9 }] },
      ],
    },
  ],
  positions: [
    {
      domain: 'Routine induction, uncomplicated pregnancy',
      entries: [
        { guidelineId: F, text: 'Only after 39 weeks (§4.1); background text says ≥41 weeks.', locator: '§4.1' },
        { guidelineId: M, text: 'Only when 41 weeks is reached with certainty.', locator: 'p. 6' },
        { guidelineId: N, text: 'Discuss from 41+0 weeks; extra monitoring from 42 weeks if declined.', locator: '1.2.3–1.2.7' },
        { guidelineId: W22, text: 'Recommended at ≥41 weeks; not routinely before.', locator: 'Rec 1–2' },
        { guidelineId: AR, text: 'May offer elective induction to low-risk nulliparas at 39 weeks.' },
      ],
    },
    {
      domain: 'Oral misoprostol regimen',
      entries: [
        { guidelineId: W11, text: '25 mcg every 2 hours.', locator: 'Rec 8' },
        { guidelineId: M, text: '25 mcg every 2 hours.', locator: 'p. 7' },
        { guidelineId: N, text: 'Low-dose 25 mcg tablets; follow manufacturer guidance.', locator: '1.3.7' },
        { guidelineId: A9, text: '50–100 mcg every 4 h or 20–25 mcg every 2 h.', locator: 'Box 1' },
      ],
    },
    {
      domain: 'Outpatient induction',
      entries: [
        { guidelineId: M, text: 'Never.', locator: 'p. 6' },
        { guidelineId: WO, text: 'Not routinely; only within a well-organised programme.' },
        { guidelineId: N, text: 'Consider with dinoprostone or mechanical methods if no complications.', locator: '1.6.1' },
        { guidelineId: A9, text: 'Outpatient ripening is safe and effective (conditional).' },
      ],
    },
  ],
  editorNote:
    'Sources read on 27–28 Nov 2026 through a fetch tool that summarises pages, so exact wording must be checked. FOGSI–ICOG GCPR (2018) read except its last ~5%; it is internally inconsistent on timing (39 vs 41 weeks), the Bishop favourable cut-off and dinoprostone interval, and its misoprostol appendix gives no doses. The FOGSI EEBR 2025 "Induction of Labor" book could not be read. MoHFW 2015 drip schedule beyond the first step (60 drops, 5 IU and 10 IU concentrations) is summarised, not quoted. WHO 2011 recommendation numbers came from a summary and need checking against the printed table; WHO 2022 documents were read from mirror copies. NICE NG207 tachysystole wording differs between the web page ("more than 5") and the May 2026 PDF ("5 or more"). ACOG CPG No. 9 read from a hosted copy; ACOG Practice Bulletin 146 and Committee Opinion 828 only via the AAFP review; whether the 2018 ARRIVE advisory is still current was not confirmed. The FIGO 2023 chart was read as raw text with lost column alignment; its oral dose wording was unclear and is not used. No RCOG induction guideline was found. Doses are quoted from the guidelines for reference only; confirm against the original and your unit protocol.',
};
