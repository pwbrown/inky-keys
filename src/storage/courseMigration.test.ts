import { describe, expect, it } from 'vitest';
import { apprenticePlan } from '../core/campaign';
import { LETTER_CHAPTERS } from '../content/layouts/pairs';
import { layoutById } from '../content/layouts';
import { migrateCourse, oldLessons } from './courseMigration';
import { migrate, SAVE_VERSION } from './schema';

/** A version-26 save on the old 27-chapter course. */
function v26(apprentice: Record<string, unknown>, extra: Record<string, unknown> = {}) {
  return { version: 26, layout: 'us-qwerty', wordsLanguage: 'en', apprentice: { stars: {}, completed: false, ...apprentice }, ...extra };
}

/** Every page of old chapters 0..n-1 at `value` stars. */
function oldStars(n: number, value = 3): Record<string, number> {
  const out: Record<string, number> = {};
  for (let c = 0; c < n; c++) for (let p = 0; p < 3; p++) out[`${c}-${p}`] = value;
  return out;
}

describe('course migration (save v27, milestone 52)', () => {
  it('keeps the old course frozen: 27 chapters on every layout', () => {
    for (const id of ['us-qwerty', 'dvorak', 'colemak', 'fr-azerty', 'es-iso'] as const) expect(oldLessons(id)).toHaveLength(27);
  });

  it('leaves a new player at chapter 1', () => {
    const out = migrateCourse(v26({ unlocked: 1 }));
    expect(out.apprentice).toMatchObject({ unlocked: 1, stars: {}, completed: false });
  });

  it('opens the new course up to the first chapter with a letter the player has not learned', () => {
    // Old chapters finished: f j, the home row, space and e (i not yet).
    expect(migrateCourse(v26({ unlocked: 12, stars: oldStars(11) })).apprentice).toMatchObject({ unlocked: 7 });
    // Up to n: e i r u t y o w n learned, but not c, so chapter 9 (c ,) is next.
    expect(migrateCourse(v26({ unlocked: 21, stars: oldStars(20) })).apprentice).toMatchObject({ unlocked: 9 });
  });

  it('follows the layout and words language', () => {
    const out = migrateCourse(v26({ unlocked: 12, stars: oldStars(11) }, { layout: 'fr-azerty', wordsLanguage: 'fr' }));
    // f j, space, d k, s l, q m, g h known; e i is next (i not yet learned).
    expect(out.apprentice).toMatchObject({ unlocked: 7 });
  });

  it('gives passed chapters stars from the old chapters that taught their keys', () => {
    const stars = { ...oldStars(11, 3), '1-0': 1, '1-1': 1, '1-2': 1, '2-0': 1, '2-1': 1, '2-2': 1 }; // d and k: one star
    const out = migrateCourse(v26({ unlocked: 12, stars })) as { apprentice: { stars: Record<string, number> } };
    expect(out.apprentice.stars['0-0']).toBe(3); // f j
    expect(out.apprentice.stars['2-0']).toBe(1); // d k
    expect(out.apprentice.stars['3-0']).toBe(3); // s l
    expect(Object.keys(out.apprentice.stars)).toHaveLength([0, 1, 2, 3, 4, 5].reduce((n, c) => n + apprenticePlan(c).length, 0));
  });

  it('keeps a finished course finished, with every chapter open', () => {
    const out = migrateCourse(v26({ unlocked: 27, completed: true, stars: oldStars(27, 2) })) as { apprentice: { unlocked: number; completed: boolean; stars: Record<string, number> } };
    expect(out.apprentice.unlocked).toBe(LETTER_CHAPTERS);
    expect(out.apprentice.completed).toBe(true);
    expect(out.apprentice.stars[`${LETTER_CHAPTERS - 1}-0`]).toBe(2);
  });

  it('stops short of the Finale for a player still on the old last chapters', () => {
    expect(migrateCourse(v26({ unlocked: 27, stars: oldStars(26) })).apprentice).toMatchObject({ unlocked: LETTER_CHAPTERS, completed: false });
  });

  it('moves A few lines visits to the chapter covering the same keys', () => {
    // Old chapter 12 (0-based) taught r: the new chapter 8 (r u) covers e i r. AZERTY's old 15 (y) needs t y: chapter 12.
    const out = migrateCourse(v26({ unlocked: 20 }, { fewLines: { 'en:us-qwerty:12': 3, 'fr:fr-azerty:15': 2, junk: 4 } }));
    expect(out.fewLines).toEqual({ 'en:us-qwerty:7': 3, 'fr:fr-azerty:11': 2 });
  });

  it("drops Learn to Type's notebook, page bests and boss losses, and keeps Free Play's", () => {
    const notebook = { mode: 'practice', chapter: 4 };
    const out = migrateCourse(
      v26(
        { unlocked: 5 },
        { notebook, bossLosses: { mode: 'apprentice', chapter: 3, losses: 2 }, records: { pageBest: { 'apprentice:normal:2-1': 300, 'practice:normal:2-1': 400 } } },
      ),
    );
    expect(out.notebook).toEqual(notebook);
    expect(out.bossLosses).toBeNull();
    expect(out.records).toEqual({ pageBest: { 'practice:normal:2-1': 400 } });
    expect(migrateCourse(v26({ unlocked: 5 }, { notebook: { mode: 'apprentice', chapter: 4 } })).notebook).toBeNull();
  });

  it('moves a Learn to Type key selection to the new course and leaves others alone', () => {
    // Old chapter 12 open: f j d k s l a ; g h, space, e, i.
    const out = migrateCourse(v26({ unlocked: 12 }, { keys: [...'fjdksla;gh ei'] }));
    expect([...(out.keys as string[])].sort()).toEqual([...layoutById('us-qwerty').lessons.slice(0, 7).flat()].sort());
    expect(migrateCourse(v26({ unlocked: 12 }, { keys: ['q', 'z'] })).keys).toEqual(['q', 'z']);
  });

  it('runs as part of loading an old save', () => {
    const save = migrate(v26({ unlocked: 21, stars: oldStars(20) }));
    expect(save.version).toBe(SAVE_VERSION);
    expect(save.apprentice.unlocked).toBe(9);
  });
});
