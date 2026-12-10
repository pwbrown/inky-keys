import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../../core/languages';
import { FR_AZERTY, LAYOUTS, US_QWERTY, findKey, findKeyLevel, forPlatform, layoutById } from './index';
import { COURSE_CHAPTERS, LETTER_CHAPTERS } from './pairs';
import { PART_TWO_CHAPTERS, shiftHandFor } from './partTwo';

const DIGITS = [...'0123456789'];
const MARKS = ['?', '!', "'", '"', ':', '-'];

describe('Learn to Type part two (milestone 53)', () => {
  it('adds ten chapters after the letters', () => {
    expect(COURSE_CHAPTERS).toBe(LETTER_CHAPTERS + PART_TWO_CHAPTERS);
    expect(PART_TWO_CHAPTERS).toBe(10);
  });

  for (const base of LAYOUTS) {
    describe(base.id, () => {
      for (const lang of LANGUAGES) {
        const lessons = layoutById(base.id, lang).lessons;
        const letters = lessons.slice(0, LETTER_CHAPTERS).flat();
        const part = lessons.slice(LETTER_CHAPTERS);

        it(`${lang}: capitals of every letter, left hand then right hand`, () => {
          const [left, right] = part;
          const letterKeys = letters.filter((ch) => /^\p{L}$/u.test(ch));
          const capitals = [...left!, ...right!].filter((ch) => /^\p{L}$/u.test(ch));
          expect(capitals.sort()).toEqual(letterKeys.map((ch) => ch.toUpperCase()).sort());
          for (const ch of left!) expect(findKey(base, ch)?.hand, ch).toBe('left');
          for (const ch of right!) expect(findKey(base, ch)?.hand, ch).toBe('right');
        });

        it(`${lang}: numbers in finger pairs, then ? ! and ' " : -, then a review with nothing new`, () => {
          expect(part.slice(2, 7)).toEqual([['4', '7'], ['3', '8'], ['2', '9'], ['1', '0'], ['5', '6']]);
          expect([...part[7]!, ...part[8]!].sort()).toEqual(MARKS.filter((ch) => !letters.includes(ch)).sort());
          expect(part[9]).toEqual([]);
        });

        it(`${lang}: teaches each key once, so the whole course has every digit and mark`, () => {
          const all = lessons.flat();
          expect(new Set(all).size).toBe(all.length);
          for (const ch of [...DIGITS, ...MARKS, '.', ',']) expect(all, ch).toContain(ch);
        });
      }

      it('types every part-two key plainly or with Shift, on a PC and on a Mac', () => {
        for (const layout of [base, forPlatform(base, 'mac')]) {
          for (const ch of base.lessons.slice(LETTER_CHAPTERS).flat()) {
            expect(['base', 'shift'], ch).toContain(findKeyLevel(layout, ch)?.level);
          }
        }
      });
    });
  }

  it('brings AZERTY’s period, on Shift, with the right hand’s capitals', () => {
    const right = FR_AZERTY.lessons[LETTER_CHAPTERS + 1]!;
    expect(right).toContain('.');
    expect(FR_AZERTY.lessons.slice(0, LETTER_CHAPTERS).flat()).not.toContain('.');
  });

  it('names the other hand’s Shift for a shifted key, and none for a plain one', () => {
    expect(shiftHandFor(US_QWERTY, 'A')).toBe('right');
    expect(shiftHandFor(US_QWERTY, 'P')).toBe('left');
    expect(shiftHandFor(US_QWERTY, '?')).toBe('left');
    expect(shiftHandFor(US_QWERTY, '!')).toBe('right');
    expect(shiftHandFor(US_QWERTY, '4')).toBeNull();
    expect(shiftHandFor(FR_AZERTY, '4')).toBe('right');
  });
});
