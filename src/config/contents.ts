/**
 * Contents: the clinical library as a hierarchy, UpToDate-style.
 * Specialty -> Category -> (optional grey sub-heading) -> Topic. Every topic sits in exactly one place
 * (checked by a test). This is presentation only: topic data (specialty/category fields) is untouched.
 */
export interface ContentsGroup {
  /** Grey sub-heading inside a category list; omitted when the category has no sub-groups. */
  heading?: string;
  slugs: string[];
}
export interface ContentsCategory {
  id: string;
  label: string;
  groups: ContentsGroup[];
}
export interface ContentsSpecialty {
  id: string;
  label: string;
  hint: string;
  categories: ContentsCategory[];
}

export const CONTENTS: ContentsSpecialty[] = [
  {
    id: 'obstetrics',
    label: 'Obstetrics',
    hint: 'Pregnancy, labour and the postnatal period',
    categories: [
      { id: 'early-pregnancy', label: 'Early pregnancy', groups: [{ slugs: ['miscarriage-rpl', 'ectopic-pregnancy', 'hyperemesis-gravidarum', 'gestational-trophoblastic-disease'] }] },
      { id: 'antenatal-care', label: 'Antenatal care', groups: [{ slugs: ['antenatal-care'] }] },
      {
        id: 'medical-disorders',
        label: 'Medical disorders in pregnancy',
        groups: [
          { heading: 'Hypertension', slugs: ['preeclampsia'] },
          { heading: 'Endocrine & metabolic', slugs: ['gestational-diabetes', 'thyroid-in-pregnancy'] },
          { heading: 'Blood, heart & liver', slugs: ['anaemia-in-pregnancy', 'vte-in-pregnancy', 'heart-disease-pregnancy', 'cholestasis-of-pregnancy'] },
          { heading: 'Infections', slugs: ['hiv-hbv-syphilis-pregnancy'] },
        ],
      },
      { id: 'fetal-medicine', label: 'Fetal medicine', groups: [{ slugs: ['fetal-growth-restriction', 'twin-pregnancy', 'rh-isoimmunisation', 'stillbirth-iufd'] }] },
      { id: 'bleeding-placenta', label: 'Bleeding in pregnancy & placenta', groups: [{ slugs: ['antepartum-haemorrhage', 'placenta-accreta-spectrum'] }] },
      {
        id: 'labour-delivery',
        label: 'Labour & delivery',
        groups: [
          { heading: 'Onset of labour', slugs: ['preterm-labour', 'prom-pprom', 'induction-of-labour'] },
          { heading: 'Intrapartum care', slugs: ['normal-labour', 'fetal-monitoring-labour', 'vbac', 'breech-ecv', 'intrapartum-fever-sepsis', 'shoulder-dystocia'] },
          { heading: 'Operative birth & perineum', slugs: ['assisted-vaginal-birth', 'caesarean-section', 'perineal-tears-oasis'] },
          { heading: 'Third stage', slugs: ['postpartum-haemorrhage'] },
        ],
      },
      { id: 'postnatal-care', label: 'Postnatal care', groups: [{ slugs: ['postpartum-contraception'] }] },
    ],
  },
  {
    id: 'gynaecology',
    label: 'Gynaecology',
    hint: 'Benign gynaecology and urogynaecology',
    categories: [
      { id: 'menstrual-uterine', label: 'Menstrual & uterine disorders', groups: [{ slugs: ['abnormal-uterine-bleeding', 'uterine-fibroids', 'endometriosis'] }] },
      { id: 'pelvic-adnexal', label: 'Pelvic & adnexal conditions', groups: [{ slugs: ['ovarian-cyst-adnexal-mass', 'pid-vaginal-discharge'] }] },
      { id: 'urogynaecology', label: 'Urogynaecology', groups: [{ slugs: ['pelvic-organ-prolapse', 'urinary-incontinence'] }] },
    ],
  },
  {
    id: 'reproductive',
    label: 'Reproductive medicine & family planning',
    hint: 'Endocrinology, fertility, contraception, MTP',
    categories: [
      { id: 'reproductive-endocrinology', label: 'Reproductive endocrinology', groups: [{ slugs: ['pcos', 'amenorrhoea-poi', 'menopause'] }] },
      { id: 'fertility', label: 'Fertility', groups: [{ slugs: ['infertility-evaluation'] }] },
      { id: 'family-planning', label: 'Family planning & abortion', groups: [{ slugs: ['contraception-ec', 'mtp-india'] }] },
    ],
  },
  {
    id: 'oncology',
    label: 'Gynaecological oncology',
    hint: 'Screening, pre-cancer and gynaecological cancers',
    categories: [
      { id: 'screening-precancer', label: 'Screening & pre-cancer', groups: [{ slugs: ['cervical-screening', 'endometrial-hyperplasia', 'postmenopausal-bleeding'] }] },
      { id: 'cancers', label: 'Gynaecological cancers', groups: [{ slugs: ['cervical-vulval-cancer', 'endometrial-ovarian-cancer'] }] },
    ],
  },
];

export const categorySlugs = (c: ContentsCategory) => c.groups.flatMap((g) => g.slugs);
export const specialtySlugs = (s: ContentsSpecialty) => s.categories.flatMap(categorySlugs);
export const getSpecialty = (id: string | undefined) => CONTENTS.find((s) => s.id === id);

/** Where a topic lives in Contents, for breadcrumbs and "more in this category". */
export function locateTopic(slug: string): { specialty: ContentsSpecialty; category: ContentsCategory } | null {
  for (const specialty of CONTENTS) for (const category of specialty.categories) if (categorySlugs(category).includes(slug)) return { specialty, category };
  return null;
}

/** Link to a category; a one-topic category opens its topic directly (no near-empty screen). */
export function categoryHref(s: ContentsSpecialty, c: ContentsCategory): string {
  const slugs = categorySlugs(c);
  return slugs.length === 1 ? `/topics/${slugs[0]}` : `/library/${s.id}/${c.id}`;
}
