/**
 * Emergency quick access (shared by the Emergency page and search). Each card shows the cited summary points for the emergency and
 * opens the exact section of the topic review in one tap. Nothing here is written separately from the reviews.
 */
export interface EmergencyDef {
  title: string;
  chip: string;
  slug: string;
  keyPointIdx: number[];
  sections: string[];
  /** Extra words people type for this emergency (search). */
  terms: string[];
}

export const EMERGENCIES: EmergencyDef[] = [
  { title: 'Postpartum haemorrhage', chip: 'Postpartum haemorrhage', slug: 'postpartum-haemorrhage', keyPointIdx: [2, 4, 5, 6], sections: ['recognition', 'first-response', 'mechanical-surgical', 'blood-products'], terms: ['pph', 'postpartum haemorrhage', 'postpartum hemorrhage', 'bleeding after delivery', 'atonic', 'atony'] },
  { title: 'Eclampsia & severe hypertension', chip: 'Eclampsia / severe BP', slug: 'preeclampsia', keyPointIdx: [3, 4], sections: ['antihypertensives', 'magnesium-eclampsia', 'hellp'], terms: ['eclampsia', 'fits', 'seizure', 'convulsion', 'severe bp', 'severe hypertension', 'hypertensive crisis', 'mgso4', 'magnesium'] },
  { title: 'Preterm labour (before 34 weeks)', chip: 'Preterm labour', slug: 'preterm-labour', keyPointIdx: [2, 3, 4], sections: ['steroids', 'magnesium', 'tocolysis', 'pprom'], terms: ['preterm labour', 'preterm labor', 'ptl', 'steroids', 'tocolysis'] },
  { title: 'Shoulder dystocia', chip: 'Shoulder dystocia', slug: 'shoulder-dystocia', keyPointIdx: [0, 1, 2, 3], sections: ['management', 'avoid'], terms: ['shoulder dystocia', 'sd', 'mcroberts', 'helperr'] },
  { title: 'Maternal sepsis & fever in labour', chip: 'Sepsis / fever in labour', slug: 'intrapartum-fever-sepsis', keyPointIdx: [4, 5, 6], sections: ['recognition', 'sepsis-management', 'chorioamnionitis'], terms: ['sepsis', 'septic', 'fever in labour', 'chorioamnionitis', 'chorio'] },
  { title: 'Uterine rupture (VBAC)', chip: 'Uterine rupture', slug: 'vbac', keyPointIdx: [5], sections: ['rupture', 'labour'], terms: ['uterine rupture', 'scar rupture', 'rupture'] },
  { title: 'Ruptured / suspected ectopic pregnancy', chip: 'Ruptured ectopic pregnancy', slug: 'ectopic-pregnancy', keyPointIdx: [0, 5], sections: ['presentation', 'diagnosis', 'surgery'], terms: ['ruptured ectopic', 'ectopic', 'haemoperitoneum'] },
  { title: 'Acute heavy uterine bleeding', chip: 'Acute heavy uterine bleeding', slug: 'abnormal-uterine-bleeding', keyPointIdx: [4], sections: ['acute', 'adolescents'], terms: ['acute heavy uterine bleeding', 'heavy bleeding', 'menorrhagia', 'acute aub'] },
];
