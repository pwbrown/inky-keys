/**
 * Mirrored key pairs for Learn to Type (milestone 52, docs/course-review/).
 *
 * Each letter chapter teaches two keys: the same finger's key on both hands,
 * found by physical position, so every layout gets its pairs from one rule.
 * The course is f j, then space, then the rest of the home row in pairs, then
 * the other pairs in an order for each layout and words language (stored in
 * `courseOrders.ts`, worked out by `npm run course:coverage -- --pairs`).
 */
import type { Language } from '../../core/languages';
import { COURSE_ORDERS } from './courseOrders';
import { PART_TWO_CHAPTERS, partTwoLessons } from './partTwo';
import type { KeyboardLayout, LayoutKey } from './types';

/** Mirror positions by KeyboardEvent.code: left-hand key, right-hand key. */
const HOME_PAIRS: readonly (readonly [string, string])[] = [
  ['KeyD', 'KeyK'],
  ['KeyS', 'KeyL'],
  ['KeyA', 'Semicolon'],
  ['KeyG', 'KeyH'],
];
const OTHER_PAIRS: readonly (readonly [string, string])[] = [
  ['KeyR', 'KeyU'],
  ['KeyE', 'KeyI'],
  ['KeyW', 'KeyO'],
  ['KeyQ', 'KeyP'],
  ['KeyT', 'KeyY'],
  ['KeyV', 'KeyM'],
  ['KeyC', 'Comma'],
  ['KeyX', 'Period'],
  ['KeyZ', 'Slash'],
  ['KeyB', 'KeyN'],
];
/**
 * Chapters on every layout (decided 2026-12-10). Where pairing would make
 * more, a lone leftover joins the pair of the same finger (QWERTY: q p z).
 */
export const LETTER_CHAPTERS = 15;

/** The whole course: the letters, then part two (capitals, numbers, punctuation; milestone 53). */
export const COURSE_CHAPTERS = LETTER_CHAPTERS + PART_TWO_CHAPTERS;

/**
 * The latest chapter (1-based) for the pairs holding period or comma, so A
 * few lines' sentences can use them for most of the course.
 */
export const PUNCTUATION_BY_CHAPTER = 10;

/** The two index home keys, the first chapter on every layout. */
export const FIRST_PAIR = ['KeyF', 'KeyJ'] as const;

/** Finger order for pairing leftovers: neighbours first. */
const FINGER_RANK = {
  pinky: 0,
  ring: 1,
  middle: 2,
  index: 3,
  thumb: 4,
} as const;

/**
 * Keys part one teaches: a to z and ñ, plus period and comma where they're
 * plain keys (accented letters have their own chapters, core/accents.ts). On the home row the mirror of a letter is taught too (QWERTY's `;`),
 * since the home-row chapters teach where the fingers rest.
 */
export function isTaughtChar(ch: string): boolean {
  return /^[a-zñ.,]$/.test(ch);
}

function keyByCode(layout: KeyboardLayout, code: string): LayoutKey | undefined {
  return layout.rows.flat().find((k) => k.code === code);
}

function keyOf(layout: KeyboardLayout, ch: string): LayoutKey | undefined {
  return layout.rows.flat().find((k) => k.base === ch);
}

function taughtBase(key: LayoutKey | undefined): string | undefined {
  if (!key || key.dead?.includes('base')) return undefined;
  return isTaughtChar(key.base) ? key.base : undefined;
}

/** The home-row chapters' keys: f j's partners aside, the four other home pairs. */
export function homePairs(layout: KeyboardLayout): string[][] {
  return HOME_PAIRS.map(([l, r]) => {
    const left = keyByCode(layout, l);
    const right = keyByCode(layout, r);
    const keys = [left, right].filter((k): k is LayoutKey => !!k && !k.dead?.includes('base')).map((k) => k.base);
    // A home key that isn't a letter still comes with its partner when the partner is one.
    return keys.some(isTaughtChar) ? keys : [];
  }).filter((keys) => keys.length > 0);
}

/**
 * The other pairs, unordered: true mirrors first, then leftovers (a taught
 * key whose mirror isn't taught) paired with the nearest leftover on the
 * same hand, or alone if none is left. A lone key joins its finger's pair if
 * the layout would otherwise pass LETTER_CHAPTERS, so a chapter has one to
 * three keys (AZERTY's c alone, QWERTY's q p z).
 */
export function otherPairs(layout: KeyboardLayout): string[][] {
  const pairs: string[][] = [];
  const leftovers: LayoutKey[] = [];
  for (const [l, r] of OTHER_PAIRS) {
    const left = keyByCode(layout, l);
    const right = keyByCode(layout, r);
    const a = taughtBase(left);
    const b = taughtBase(right);
    if (a && b) pairs.push([a, b]);
    else if (a) leftovers.push(left!);
    else if (b) leftovers.push(right!);
  }
  // Letters on keys outside the mirror table (none today) would be missed; tests check every letter is taught.
  for (const hand of ['left', 'right'] as const) {
    const mine = leftovers.filter((k) => k.hand === hand).sort((x, y) => FINGER_RANK[x.finger] - FINGER_RANK[y.finger]);
    for (let i = 0; i < mine.length; i += 2) pairs.push(mine.slice(i, i + 2).map((k) => k.base));
  }
  // Too many chapters: each lone key joins the true pair of its finger on its hand.
  const fixed = 2 + homePairs(layout).length;
  for (let i = pairs.length - 1; i >= 0 && fixed + pairs.length > LETTER_CHAPTERS; i--) {
    if (pairs[i]!.length !== 1) continue;
    const lone = keyOf(layout, pairs[i]![0]!);
    const host = pairs.find(
      (keys) =>
        keys.length === 2 &&
        keys.some((k) => {
          const key = keyOf(layout, k);
          return key?.hand === lone?.hand && key?.finger === lone?.finger;
        }),
    );
    if (!host) continue;
    host.push(...pairs[i]!);
    pairs.splice(i, 1);
  }
  return pairs;
}

/** Learn to Type's chapters on this layout for a words language (`KeyboardLayout.lessons`): the letters, then part two. */
export function courseLessons(layout: KeyboardLayout, lang: Language): string[][] {
  const letters = pairedLessons(
    layout,
    COURSE_ORDERS[layout.id][lang].map((keys) => [...keys]),
  );
  return [...letters, ...partTwoLessons(layout, letters)];
}

/** The letter chapters' keys (part one): f j, space, the home pairs, then `others` in the given order. */
export function pairedLessons(layout: KeyboardLayout, others: readonly (readonly string[])[]): string[][] {
  const first = FIRST_PAIR.map((code) => keyByCode(layout, code)!.base);
  return [first, [' '], ...homePairs(layout), ...others.map((keys) => [...keys])];
}
