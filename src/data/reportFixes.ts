/**
 * Reader problem reports that Claude has already fixed in the topic text.
 * Written by the daily "reader reports" job (docs/READER-REPORTS.md). Keyed by the report id `<slug>__<uid>`;
 * `reportAt` is the report's own time, so if the same reader sends a new report later it shows as open again.
 * Admin → Reader reports shows these as "Done by Claude" until an editor checks the change and closes it.
 */
export interface ReportFix {
  reportAt: string;
  date: string; // ISO day the fix was pushed
  summary: string; // what changed, one or two plain lines
}

export const REPORT_FIXES: Record<string, ReportFix> = {
  'antenatal-care__cGNDM8bR5QN55wH5PibbUOY5Ikm1': {
    reportAt: '2026-12-18T13:12:07.345Z',
    date: '2026-12-18',
    summary:
      'Added the ISUOG 2023 11–14-week scan to Ultrasound: scan at 11+0–14+0 weeks (CRL 45–84 mm), NT technique, nasal bone as an additional marker. ISUOG’s own window ends at 14+0, not 13+6. Flagged not yet verified.',
  },
};
