# Guideline Watch (twice a month)

Runs on the 2nd and 16th of every month at 8:47 AM IST as a scheduled task ("ObGynVault guideline check (2nd & 16th)"), in a fresh session.
Changed on 5 Dec 2026 from monthly on the 4th (owner wanted a check every 15 days).

## Policy (owner, 28 Nov 2026)
- Guideline changes go **straight into the topic text on main**. No pull requests, no waiting for approval.
- Every added or changed statement is flagged so readers see it is **not yet verified**:
  `update: { date: 'YYYY-MM-DD', guidelineId: '<source>' }` on the `CitedPoint`. The same guideline must be in `refs`.
- `WATCH.pending[slug]` in `src/data/watch.ts` holds `{ guidelineId, note, detected, changes[] }`. The topic shows an amber
  "Updated … not yet verified" banner and What's new lists it under "Updated, not yet verified".
- Also add a `kind: 'guideline'` entry at the top of `WATCH_FEED` in `src/data/watch.ts` (Guidelines tab of What's new).
- Readers can record "Matches source" or "Found a problem" on any topic (Firestore `readerChecks`). Problems appear in Admin.
- The run ends with a Hinglish summary listing each changed line for the owner to verify.

## Clearing a flag after verification
A clinician removes `update` from the checked points and deletes the `WATCH.pending[slug]` entry, then pushes.

## Rules
- If a section has a `lead` (key figures above the text), update it together with the text. A test fails when a number in it is no longer in the section.
- Never invent recommendations or doses; cite guidelineId + locator for every point.
- Record unread sources in the topic's `editorNote`.
- Run `npx tsc --noEmit -p .` and `npx vitest run` before pushing (tests enforce the flag rules).
