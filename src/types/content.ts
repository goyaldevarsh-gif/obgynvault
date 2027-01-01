/**
 * Core content model. Mirrors the planned backend schema (docs/PLAN.md §4) so the
 * static sample data in src/data can be swapped for API calls without touching UI code.
 */

export type Specialty = 'obstetrics' | 'gynaecology';

/** Guideline-issuing bodies. Priority order for display: FOGSI, ACOG, RCOG, NICE, then the rest. */
export type SourceId = 'FOGSI' | 'ACOG' | 'RCOG' | 'NICE' | 'WHO' | 'FIGO' | 'MOHFW' | 'ESHRE' | 'ASRM' | 'BSH' | 'SMFM' | 'ISUOG' | 'ICMR' | 'AAFP' | 'NHS' | 'USPSTF' | 'ASCCP' | 'IMS' | 'NAMS' | 'IMSI' | 'CDC' | 'RANZCOG' | 'ATA' | 'EOTTD' | 'ESC' | 'BMS' | 'HSE' | 'ENDO' | 'EAU' | 'ESGO' | 'IUGA' | 'LIT' | 'LOCAL' | 'BOOK';

export interface GuidelineSource {
  id: SourceId;
  shortName: string;
  fullName: string;
  region: string;
  priority: number; // lower = shown first
  color: string; // badge accent
}

/**
 * Every record carries a verification status. The UI must never present
 * anything other than 'verified' as clinical guidance.
 */
export type VerificationStatus = 'sample' | 'draft' | 'in_review' | 'verified';

export interface Guideline {
  id: string;
  sourceId: SourceId;
  title: string;
  documentType: string; // e.g. "Practice Bulletin", "Green-top Guideline", "NICE guideline"
  reference?: string; // e.g. "No. 222", "NG133"
  year?: number;
  specialty: Specialty;
  topicSlugs: string[];
  summary: string;
  status: VerificationStatus;
  officialUrl?: string;
}

/** Pointer into a guideline: which document and where in it (rec number, section, page). */
export interface Citation {
  guidelineId: string;
  locator?: string; // e.g. "1.5.3", "§6.2", "p. 14"
}

/** One statement shown to the user. Clinical statements must carry at least one citation. */
/** Source and courtesy line under a figure. Needed for every image that was not made for this app; list one per panel for combined images. */
export interface FigureCredit {
  text: string;
  /** Where the original can be seen. */
  url?: string;
  /** Licence name, e.g. CC BY-SA 4.0. */
  licence?: string;
}

export interface CitedPoint {
  /** Optional sub-heading shown above this point (starts a new sub-section). */
  heading?: string;
  text: string;
  refs?: Citation[];
  /** Optional table shown under the text (e.g. shock classification, monitoring schedule). */
  /** `compact` keeps a real table on phones; only for short cells (numbers, yes/no). Others stack as cards there. */
  /**
   * `look` draws a two-column table as a picture instead: `bars` (second column is a percentage), `scale` (rows run from
   * safe to dangerous) or `tiles` (first column large, second column small).
   */
  table?: { caption?: string; columns: string[]; rows: string[][]; compact?: boolean; look?: 'bars' | 'scale' | 'tiles' };
  /**
   * Optional flowchart (stepwise algorithm) shown under the text. Use only where a
   * guideline sets out an ordered pathway; every step must come from the cited source.
   */
  flow?: FlowChart;
  /** Optional illustration: file in public/figures/, with a caption. `dark` = same figure drawn for dark mode. */
  figure?: { src: string; dark?: string; alt: string; caption?: string; credit?: FigureCredit | FigureCredit[] };
  /**
   * Set by the weekly Guideline Watch job when this statement was added or changed from a new guideline.
   * Shown to readers as "Updated <date> · not yet verified" until a clinician removes it.
   */
  update?: { date: string; guidelineId: string };
  /** Render as a bullet in a list rather than a paragraph. */
  bullet?: boolean;
}

export interface FlowStep {
  title: string;
  text?: string;
  /** start = entry point, decision = question with branches, urgent = escalate now. */
  tone?: 'start' | 'action' | 'decision' | 'urgent';
  branches?: Array<{ when: string; then: string }>;
}

export interface FlowChart {
  caption?: string;
  steps: FlowStep[];
}

export interface SectionLead {
  title: string;
  tiles: Array<{ value: string; label: string }>;
  refs: Citation[];
}

export interface TopicSection {
  id: string;
  title: string;
  icon: string; // lucide icon key, resolved in components/content/sectionIcons
  /**
   * Key figures shown above the text, for a section with no image, flowchart or table to open with.
   * A summary of the section only: a test checks that every number here is also in the section's text.
   */
  lead?: SectionLead;
  body: CitedPoint[];
}

/** "Where guidelines differ": one clinical question, answered per source in that source's own words. */
export interface GuidelinePosition {
  domain: string;
  entries: Array<{ guidelineId: string; text: string; locator?: string }>;
}

export interface Topic {
  slug: string;
  title: string;
  subtitle: string;
  specialty: Specialty;
  category: string;
  tags: string[];
  overview: string;
  keyPoints: CitedPoint[];
  sections: TopicSection[];
  /** Every section opens with something to look at (image, flowchart, classification, key figures), then the text. */
  pictureFirst?: boolean;
  positions?: GuidelinePosition[];
  /** Plain-language note on what was and wasn't verifiable when the draft was written. */
  editorNote?: string;
  guidelineIds: string[];
  updatedAt: string; // ISO date
  status: VerificationStatus;
  emergency?: boolean;
}

export interface UpdateItem {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  to: string;
}

export type BookmarkKind = 'topic' | 'guideline';

export interface Bookmark {
  kind: BookmarkKind;
  id: string; // topic slug or guideline id
  savedAt: string;
}

export interface Note {
  id: string;
  kind: BookmarkKind;
  targetId: string;
  text: string;
  updatedAt: string;
}

/** What a reader has read of one topic, and whether they marked it complete. */
export interface TopicProgress {
  slug: string;
  /** Ids of the parts read (section ids; older saves also hold 'key-steps'). */
  read: string[];
  completedAt: string | null;
  /** Last tap on Mark complete / not complete; decides which device wins when syncing. '' = never tapped. */
  changedAt: string;
}

export interface HistoryEntry {
  kind: BookmarkKind;
  id: string;
  viewedAt: string;
}
