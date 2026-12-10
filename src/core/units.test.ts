import { describe, expect, it } from 'vitest';
import { APPRENTICE_CHAPTERS, ENTER_CHAPTER, LAST_LETTER_CHAPTER, chapterTopic } from './campaign';
import { COURSE_UNITS, endsUnit, startsUnit, unitFinished, unitIndexOf, unitOf } from './units';

describe('course units', () => {
  it('are six, one after another, covering every chapter', () => {
    expect(COURSE_UNITS).toHaveLength(6);
    expect(COURSE_UNITS[0]!.first).toBe(0);
    expect(COURSE_UNITS.at(-1)!.last).toBe(APPRENTICE_CHAPTERS - 1);
    for (let i = 1; i < COURSE_UNITS.length; i++) expect(COURSE_UNITS[i]!.first).toBe(COURSE_UNITS[i - 1]!.last + 1);
  });

  it('match the agreed split: 1–6, 7–10, 11–15, 16–17, 18–22, 23–25', () => {
    expect(COURSE_UNITS.map((u) => [u.first + 1, u.last + 1])).toEqual([
      [1, 6],
      [7, 10],
      [11, 15],
      [16, 17],
      [18, 22],
      [23, 25],
    ]);
  });

  it('end the letters and the course with the Finales', () => {
    expect(endsUnit(LAST_LETTER_CHAPTER)).toBe(true);
    expect(endsUnit(APPRENTICE_CHAPTERS - 1)).toBe(true);
    expect(unitOf(ENTER_CHAPTER).id).toBe('capitals');
    expect(chapterTopic(unitOf(APPRENTICE_CHAPTERS - 1).last)).toBe('review');
  });

  it('find a chapter’s unit, first and last', () => {
    expect(unitIndexOf(0)).toBe(0);
    expect(unitIndexOf(6)).toBe(1);
    expect(startsUnit(6)).toBe(true);
    expect(startsUnit(7)).toBe(false);
    expect(endsUnit(5)).toBe(true);
    expect(endsUnit(4)).toBe(false);
  });

  it('are finished once the next chapter opens, or the letters or course are done', () => {
    const [home, , letters, capitals] = COURSE_UNITS;
    expect(unitFinished(home!, { unlocked: 6, completed: false })).toBe(false);
    expect(unitFinished(home!, { unlocked: 7, completed: false })).toBe(true);
    expect(unitFinished(letters!, { unlocked: 15, completed: true })).toBe(true);
    expect(unitFinished(capitals!, { unlocked: 16, completed: true })).toBe(false);
    expect(unitFinished(capitals!, { unlocked: 25, completed: true, finished: true })).toBe(true);
  });
});
