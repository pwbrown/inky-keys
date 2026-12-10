/**
 * Learn to Type's part two (milestone 53, docs/REQUIREMENTS.md "Part two"):
 * the chapters after the letters' Finale. Capitals with the opposite hand's
 * Shift, numbers in finger pairs, sentence punctuation, then a review
 * chapter with no new keys, ending with the course's second Finale. Keys are
 * characters, so a Mac (which moves a few symbols) has the same chapters;
 * where they are is looked up when they're shown.
 */
import type { KeyboardLayout, LayoutKey } from './types';

/** Chapters after the letters, on every layout. */
export const PART_TWO_CHAPTERS = 10;

/** Numbers two a chapter, the same finger on each hand, by physical key. */
const DIGIT_PAIRS: readonly (readonly [string, string])[] = [
  ['Digit4', 'Digit7'],
  ['Digit3', 'Digit8'],
  ['Digit2', 'Digit9'],
  ['Digit1', 'Digit0'],
  ['Digit5', 'Digit6'],
];

/** Sentence punctuation, the last two chapters. */
const PUNCTUATION: readonly (readonly string[])[] = [
  ['?', '!'],
  ["'", '"', ':', '-'],
];

/** Taught in part one but needing Shift on some layouts (AZERTY's period): they come with the capitals. */
const SHIFTED_MARKS = ['.', ','];

/**
 * Chapter (0-based, counting part one) whose card introduces Enter: the
 * second capitals chapter. From there A few lines asks for Enter at line ends.
 */
export const ENTER_CHAPTER_OFFSET = 1;

/** A plain letter key: its Shift level is its capital (`a`/`A`, `ñ`/`Ñ`). */
function isLetterKey(key: LayoutKey): boolean {
  return /^\p{L}$/u.test(key.base) && key.shift !== undefined && key.shift !== key.base && key.shift === key.base.toUpperCase();
}

function onLevel(layout: KeyboardLayout, ch: string): { key: LayoutKey; shifted: boolean } | undefined {
  for (const key of layout.rows.flat()) {
    if (key.base === ch && !key.dead?.includes('base')) return { key, shifted: false };
    if (key.shift === ch && !key.dead?.includes('shift')) return { key, shifted: true };
  }
  return undefined;
}

/**
 * Part two's chapters on this layout, after part one's `letters` (its
 * lessons, in order):
 * 1. capitals of the left hand's letters (typed with the right Shift), and any
 *    of part one's marks that need Shift on that hand;
 * 2. the same for the right hand (left Shift);
 * 3–7. numbers: 4 7, 3 8, 2 9, 1 0, 5 6;
 * 8. ? !
 * 9. ' " : -
 * 10. nothing new: a review of part two, ending with the Finale.
 * A key that's already taught, or that the layout can't type with plain keys
 * or Shift, is left out.
 */
export function partTwoLessons(layout: KeyboardLayout, letters: readonly (readonly string[])[]): string[][] {
  const taught = new Set(letters.flat());
  const keys = layout.rows.flat();
  const capitals = (hand: 'left' | 'right') => {
    const out: string[] = [];
    for (const ch of letters.flat()) {
      const key = keys.find((k) => k.base === ch);
      if (key && isLetterKey(key) && key.hand === hand) out.push(key.shift!);
    }
    for (const mark of SHIFTED_MARKS) {
      const at = onLevel(layout, mark);
      if (!taught.has(mark) && at?.shifted && at.key.hand === hand) out.push(mark);
    }
    return out;
  };
  const typeable = (chars: readonly string[]) => chars.filter((ch) => !taught.has(ch) && onLevel(layout, ch) !== undefined);
  const digits = DIGIT_PAIRS.map((pair) =>
    pair.map((code) => {
      const key = keys.find((k) => k.code === code)!;
      // The digit is plain on most layouts and on Shift on AZERTY.
      return /^\d$/.test(key.base) ? key.base : key.shift!;
    }),
  );
  return [capitals('left'), capitals('right'), ...digits, ...PUNCTUATION.map(typeable), []];
}

/** For a key typed with Shift: the Shift on the other hand, as touch typists use. */
export function shiftHandFor(layout: KeyboardLayout, ch: string): 'left' | 'right' | null {
  const at = onLevel(layout, ch);
  if (!at?.shifted) return null;
  return at.key.hand === 'left' ? 'right' : 'left';
}
