/**
 * Learn to Type's units (milestone 54): the course's 25 chapters in six short
 * groups, each a goal of its own. Contents lists the units, and finishing one
 * earns its sticker (core/stickers.ts). Units 3 and 6 end with the two Finales.
 * "Notebook" stays the word for a run; these are units.
 */
import { APPRENTICE_CHAPTERS, ENTER_CHAPTER, LAST_LETTER_CHAPTER } from './campaign';

export type UnitId = 'homeRow' | 'firstReaches' | 'letters' | 'capitals' | 'numbers' | 'punctuation';

export interface CourseUnit {
  id: UnitId;
  /** First and last chapter, 0-based, inclusive. */
  first: number;
  last: number;
}

/** f j, space and the home row's four pairs. */
const HOME_ROW_LAST = 5;
/** Then the first half of the other letter pairs. */
const FIRST_REACHES_LAST = 9;
/** Numbers, two a chapter by finger: 4 7, 3 8, 2 9, 1 0, 5 6. */
const NUMBERS_LAST = ENTER_CHAPTER + 5;

export const COURSE_UNITS: readonly CourseUnit[] = [
  { id: 'homeRow', first: 0, last: HOME_ROW_LAST },
  { id: 'firstReaches', first: HOME_ROW_LAST + 1, last: FIRST_REACHES_LAST },
  { id: 'letters', first: FIRST_REACHES_LAST + 1, last: LAST_LETTER_CHAPTER },
  { id: 'capitals', first: LAST_LETTER_CHAPTER + 1, last: ENTER_CHAPTER },
  { id: 'numbers', first: ENTER_CHAPTER + 1, last: NUMBERS_LAST },
  { id: 'punctuation', first: NUMBERS_LAST + 1, last: APPRENTICE_CHAPTERS - 1 },
];

/** The unit (0-based index) a chapter belongs to. */
export function unitIndexOf(chapter: number): number {
  const i = COURSE_UNITS.findIndex((u) => chapter >= u.first && chapter <= u.last);
  return i < 0 ? COURSE_UNITS.length - 1 : i;
}

export function unitOf(chapter: number): CourseUnit {
  return COURSE_UNITS[unitIndexOf(chapter)]!;
}

/** The chapter is its unit's last: clearing it finishes the unit. */
export function endsUnit(chapter: number): boolean {
  return unitOf(chapter).last === chapter;
}

/** The chapter is its unit's first: its card opens the unit. */
export function startsUnit(chapter: number): boolean {
  return unitOf(chapter).first === chapter;
}

/**
 * Whether a unit is finished, from the save's course progress: its last
 * chapter cleared (the next one open), or the letters or the course finished.
 */
export function unitFinished(unit: CourseUnit, progress: { unlocked: number; completed: boolean; finished?: boolean }): boolean {
  if (progress.finished) return true;
  if (progress.completed && unit.last <= LAST_LETTER_CHAPTER) return true;
  return progress.unlocked > unit.last + 1;
}
