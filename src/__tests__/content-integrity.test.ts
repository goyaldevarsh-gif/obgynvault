import { describe, expect, it } from 'vitest';
import { GUIDELINES, TOPICS, getGuideline } from '@/data';
import { SECTION_ICONS } from '@/components/content/sectionIcons';
import type { CitedPoint } from '@/types/content';

/**
 * Safety net for clinical content: every citation must point to a real guideline entry,
 * so no statement in the app can appear without a traceable source.
 */
const authored = TOPICS.filter((t) => t.status !== 'sample');

function points(t: (typeof TOPICS)[number]): CitedPoint[] {
  return [...t.keyPoints, ...t.sections.flatMap((s) => s.body)];
}

describe('content integrity', () => {
  it('has authored topic reviews', () => {
    expect(authored.length).toBeGreaterThanOrEqual(20);
  });

  it('guideline ids are unique', () => {
    const ids = GUIDELINES.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const t of authored) {
    describe(t.slug, () => {
      it('every citation resolves to a guideline', () => {
        for (const p of points(t)) for (const r of p.refs ?? []) expect(getGuideline(r.guidelineId), `${t.slug}: ${r.guidelineId}`).toBeDefined();
        for (const pos of t.positions ?? []) for (const e of pos.entries) expect(getGuideline(e.guidelineId), `${t.slug}: ${e.guidelineId}`).toBeDefined();
      });

      it('every key point and section paragraph is cited', () => {
        for (const p of points(t)) expect(p.refs?.length ?? 0, `${t.slug}: "${p.text.slice(0, 60)}"`).toBeGreaterThan(0);
      });

      it('section ids are unique and icons exist', () => {
        const ids = t.sections.map((s) => s.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const s of t.sections) expect(SECTION_ICONS[s.icon], `${t.slug}/${s.id}: ${s.icon}`).toBeDefined();
      });

      it('has no empty sections or blank lines', () => {
        expect(t.keyPoints.length, `${t.slug}: key points`).toBeGreaterThan(0);
        for (const s of t.sections) {
          expect(s.body.length, `${t.slug}/${s.id}: empty section`).toBeGreaterThan(0);
          for (const p of s.body) expect(Boolean(p.text?.trim() || p.table || p.flow || p.figure), `${t.slug}/${s.id}: blank point`).toBe(true);
        }
        for (const p of t.keyPoints) expect(p.text?.trim(), `${t.slug}: blank key point`).toBeTruthy();
      });

      it('tables are rectangular', () => {
        for (const p of points(t)) if (p.table) for (const row of p.table.rows) expect(row.length, `${t.slug}: ${p.table.caption ?? p.text.slice(0, 40)}`).toBe(p.table.columns.length);
      });

      it('opens every section with something to look at, and key figures match the text', () => {
        for (const s of t.sections) {
          const first = s.body[0];
          if (t.pictureFirst) expect.soft(Boolean(s.lead || first.figure || first.table || first.flow), `${t.slug}/${s.id}: opens with text`).toBe(true);
          for (const r of s.lead?.refs ?? []) expect(getGuideline(r.guidelineId), `${t.slug}/${s.id}: ${r.guidelineId}`).toBeDefined();
          const nums = (x: string) => x.match(/\d+(?:\.\d+)?/g) ?? [];
          const body = new Set(nums(JSON.stringify(s.body.map((p) => [p.text, p.table?.rows, p.flow]))));
          for (const tile of s.lead?.tiles ?? []) for (const n of nums(`${tile.value} ${tile.label}`)) expect.soft(body.has(n), `${t.slug}/${s.id}: ${n} in "${tile.value} ${tile.label}" is not in the text`).toBe(true);
          for (const p of s.body) if (p.table?.look) expect(p.table.columns.length, `${t.slug}/${s.id}: look needs two columns`).toBe(2);
        }
      });

      it('is not marked verified in the content file', () => {
        expect(t.status).not.toBe('verified');
      });
    });
  }
});
