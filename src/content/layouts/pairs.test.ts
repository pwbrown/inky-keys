import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../../core/languages';
import { COURSE_ORDERS } from './courseOrders';
import { LAYOUTS } from './index';
import { LETTER_CHAPTERS, PUNCTUATION_BY_CHAPTER, homePairs, isTaughtChar, otherPairs, pairedLessons } from './pairs';

const sorted = (pairs: readonly (readonly string[])[]) => pairs.map((keys) => [...keys].sort().join('')).sort();

describe('mirrored pairs (milestone 52)', () => {
  for (const layout of LAYOUTS) {
    describe(layout.id, () => {
      it('has four home pairs', () => {
        expect(homePairs(layout)).toHaveLength(4);
        for (const keys of homePairs(layout)) expect(keys).toHaveLength(2);
      });

      it('teaches every plain letter, period and comma once', () => {
        const plain = layout.rows
          .flat()
          .filter((k) => !k.dead?.includes('base') && isTaughtChar(k.base))
          .map((k) => k.base);
        const taught = pairedLessons(layout, otherPairs(layout)).flat();
        expect(new Set(taught).size).toBe(taught.length);
        for (const ch of plain) expect(taught).toContain(ch);
      });

      for (const lang of LANGUAGES) {
        it(`stores an order for ${lang} words with the layout's own pairs`, () => {
          const order = COURSE_ORDERS[layout.id][lang].map((keys) => [...keys]);
          expect(sorted(order)).toEqual(sorted(otherPairs(layout)));
          const lessons = pairedLessons(layout, order);
          expect(lessons).toHaveLength(LETTER_CHAPTERS);
          lessons.forEach((keys, i) => {
            if (keys.includes('.') || keys.includes(',')) expect(i + 1).toBeLessThanOrEqual(PUNCTUATION_BY_CHAPTER);
          });
        });
      }
    });
  }
});
