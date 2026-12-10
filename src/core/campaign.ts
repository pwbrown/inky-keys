/**
 * The Apprentice campaign (DESIGN §4): the notebook is a typing course. Each
 * chapter teaches one or two new keys, learned like runes, on top of every
 * key from earlier chapters. Finishing the last chapter completes the
 * notebook. Practice mode keeps the free key choice and endless chapters.
 */
import type { KeyboardLayout } from '../content/layouts/types';
import { COURSE_CHAPTERS, LETTER_CHAPTERS } from '../content/layouts/pairs';
import { ENTER_CHAPTER_OFFSET } from '../content/layouts/partTwo';
import { US_QWERTY } from '../content/layouts/us-qwerty';
import { pageGrade, type Grade } from './grade';
import { accuracy, type Stats } from './stats';
import { GAME_CONFIG, type BossKind, type PageParams, type TargetKind } from './config';

/**
 * The Daily Page is one short seeded notebook, the same for everyone that day (core/daily.ts).
 * An accent chapter (core/accents.ts) is one short notebook teaching a few accented letters.
 */
export type GameMode = 'apprentice' | 'practice' | 'daily' | 'accents';

export interface Lesson {
  /** Keys introduced in this chapter. */
  newKeys: string[];
}

/**
 * A layout's lessons (its `lessons` data). A beginner starts with the two
 * home keys under the index fingers (F and J on QWERTY, the keys with
 * bumps), then space, then two keys a chapter, the same finger on both hands:
 * the rest of the home row, then the other letters (and period and comma) in
 * an order for the layout and words language (content/layouts/pairs.ts).
 */
export function lessonsFor(layout: KeyboardLayout): Lesson[] {
  return layout.lessons.map((keys) => ({ newKeys: [...keys] }));
}

/** Every layout has this many chapters (checked by tests): the letters, then part two. */
export const APPRENTICE_CHAPTERS = COURSE_CHAPTERS;

/**
 * The letters' last chapter (0-based): its Finale finishes the letters
 * (`apprentice.completed`), and part two follows. The Daily Page and the
 * accent chapters use the keys learned by here.
 */
export const LAST_LETTER_CHAPTER = LETTER_CHAPTERS - 1;
/** The chapter (0-based) that teaches Enter, at the end of each line of A few lines (milestone 53c): part two's second, with the right hand's capitals. */
export const ENTER_CHAPTER = LETTER_CHAPTERS + ENTER_CHAPTER_OFFSET;

/** Every key learned by the end of `chapter` (0-based), in teaching order. */
export function apprenticeKeys(layout: KeyboardLayout, chapter: number): string[] {
  return layout.lessons.slice(0, Math.min(chapter, layout.lessons.length - 1) + 1).flatMap((keys) => [...keys]);
}

/** The keys a chapter introduces. */
export function newKeysFor(layout: KeyboardLayout, chapter: number): string[] {
  return [...(layout.lessons[Math.min(chapter, layout.lessons.length - 1)] ?? [])];
}

/**
 * What a chapter's card and Contents line are about: its new keys, one hand's
 * capitals (`capitalsLeft`: the left hand's letters, with the right Shift), or
 * the review at the end of part two, which has no new keys.
 */
export type ChapterTopic = 'keys' | 'capitalsLeft' | 'capitalsRight' | 'review';

export function chapterTopic(chapter: number): ChapterTopic {
  if (chapter === APPRENTICE_CHAPTERS - 1) return 'review';
  if (chapter === LETTER_CHAPTERS) return 'capitalsLeft';
  if (chapter === LETTER_CHAPTERS + 1) return 'capitalsRight';
  return 'keys';
}

/** First chapter (0-based) where space is known, so phrases are possible (the same on every layout). */
const SPACE_CHAPTER = 1;

/**
 * Pages in an Apprentice chapter. Every chapter opens with drips, where the
 * new key comes up often, and ends with Scrawlers, from chapter 1 on. With
 * too few keys for real words, Scrawlers carry short made-up strings of the
 * keys learned so far ("fjf"), see generator.ts. Pages are only ever drips
 * or Scrawlers: Run-ons (once space is learned) are sprinkled
 * into Scrawler pages instead (GAME_CONFIG.sprinkles).
 */
export function apprenticePlan(chapter: number): TargetKind[] {
  // Part two (milestone 53b): two drip pages for the new reaches, then words; its review is all words.
  if (chapter >= APPRENTICE_CHAPTERS - 1) return ['blotling', 'blotling', 'blotling', 'blotling'];
  if (chapter > LAST_LETTER_CHAPTER) return ['drip', 'blotling', 'drip', 'blotling'];
  // Counted on QWERTY's English course, so every layout and language has the
  // same pages (stars line up): 2, 3, 5, 7… keys by chapter.
  const keys = apprenticeKeys(US_QWERTY, chapter).length;
  if (keys <= 8) return ['drip', 'drip', 'blotling'];
  if (keys < 16) return ['drip', 'blotling', 'drip', 'blotling'];
  // With plenty of keys, words are the main wave: one drip page to warm up
  // on the new key, then Scrawlers. (Five pages, as before, so stars line up.)
  return ['drip', 'blotling', 'blotling', 'blotling', 'blotling'];
}

/** Chapter (0-based) where space is learned. */
export { SPACE_CHAPTER };

/**
 * Hard and Expert ease in over the first Apprentice chapters: page settings
 * start partway between Normal and the chosen difficulty and reach it by
 * `profileEaseChapters`. `normal` is the same page at Normal difficulty.
 */
export function easeDifficulty(params: PageParams, normal: PageParams, chapter: number): PageParams {
  const a = GAME_CONFIG.apprentice;
  const weight = Math.min(1, a.profileEaseFloor + (1 - a.profileEaseFloor) * (chapter / a.profileEaseChapters));
  if (weight >= 1) return params;
  const mix = (n: number, d: number) => n + (d - n) * weight;
  return {
    ...params,
    speed: mix(normal.speed, params.speed),
    spawnIntervalMs: mix(normal.spawnIntervalMs, params.spawnIntervalMs),
    maxOnScreen: Math.round(mix(normal.maxOnScreen, params.maxOnScreen)),
    complexity: mix(normal.complexity, params.complexity),
    inkLoss: Math.round(mix(normal.inkLoss, params.inkLoss)),
  };
}

/**
 * Apprentice chapters are many and small, so difficulty climbs much more
 * slowly than in Practice: speed, spawn rate, word length and tougher
 * variants follow this "effective" chapter rather than the real one.
 */
export function effectiveChapter(chapter: number): number {
  // The space chapter adds one key, so counting starts after it. Part two's new
  // keys (Shift, numbers, punctuation) are new reaches: it stays a step below the letters' Finale.
  if (chapter > LAST_LETTER_CHAPTER) return GAME_CONFIG.apprentice.partTwo.effectiveChapter;
  return Math.floor(Math.max(0, chapter - 1) * GAME_CONFIG.apprentice.pace);
}

/**
 * Extra-gentle settings for a beginner's first chapters: slower, sparser,
 * shorter pages, easing off over the first `easeChapters` chapters.
 */
export function easeForBeginners(params: PageParams, chapter: number): PageParams {
  const a = GAME_CONFIG.apprentice;
  const ease = Math.max(0, 1 - chapter / a.easeChapters);
  if (ease === 0) return params;
  return {
    ...params,
    speed: params.speed * (1 - a.easeSpeed * ease),
    spawnIntervalMs: params.spawnIntervalMs * (1 + a.easeInterval * ease),
    maxOnScreen: Math.max(1, params.maxOnScreen - Math.round(a.easeOnScreen * ease)),
    size: Math.max(6, Math.round(params.size * (1 - a.easeSize * ease))),
  };
}

/**
 * An ordinary Learn to Type page after `losses` lost tries in a row at it
 * (GAME_CONFIG.apprentice.streakEase): shorter, sparser and fewer on screen.
 */
export function easeAfterLosses(params: PageParams, losses: number): PageParams {
  const e = GAME_CONFIG.apprentice.streakEase;
  const steps = losses - e.afterLosses + 1;
  if (steps <= 0) return params;
  const share = Math.max(e.minShare, 1 - e.step * steps);
  return {
    ...params,
    size: Math.max(4, Math.round(params.size * share)),
    spawnIntervalMs: params.spawnIntervalMs / share,
    maxOnScreen: Math.max(Math.min(e.minOnScreen, params.maxOnScreen), params.maxOnScreen - steps),
  };
}

/**
 * The boss on a chapter's last page (0-based chapter), or null before
 * bosses start. They take turns, one per chapter (`bossOrder`).
 */
/**
 * Is this chapter's boss page the Finale (GAME_CONFIG.boss.finale)? The
 * last chapter of Learn to Type's letters and of the whole course, and every
 * tenth Free Play chapter's.
 */
export function isFinale(mode: GameMode, chapter: number): boolean {
  const f = GAME_CONFIG.boss.finale;
  if (f.onTrial) return false;
  // Two Finales: the letters' last chapter, and the course's.
  if (mode === 'apprentice') return chapter === LAST_LETTER_CHAPTER || chapter === APPRENTICE_CHAPTERS - 1;
  if (mode === 'practice') return (chapter + 1) % f.everyFreePlayChapters === 0;
  return false;
}

export function bossFor(mode: GameMode, chapter: number, turn = 0): BossKind | null {
  const b = GAME_CONFIG.boss;
  // Accent chapters are short lessons: no boss.
  if (mode === 'accents') return null;
  const from = mode === 'apprentice' ? b.fromApprenticeChapter : b.fromChapter;
  if (chapter < from) return null;
  if (isFinale(mode, chapter)) return finaleBosses(mode)[0]!;
  const order = bossOrder(mode);
  return order[(chapter - from + turn) % order.length]!;
}

/** The bosses that take turns in a mode, easiest first: Learn to Type leaves some out (GAME_CONFIG.boss.apprenticeLeavesOut). */
export function bossOrder(mode: GameMode): readonly BossKind[] {
  const b = GAME_CONFIG.boss;
  return mode === 'apprentice' ? b.order.filter((k) => !b.apprenticeLeavesOut.includes(k)) : b.order;
}

/** The Finale's bosses, in order, for a mode. */
export function finaleBosses(mode: GameMode): readonly BossKind[] {
  const f = GAME_CONFIG.boss.finale;
  return mode === 'apprentice' ? f.apprenticeBosses : f.bosses;
}

/** How much more often a chapter's new keys appear than the others. */
export const NEW_KEY_WEIGHT = 3;

/**
 * Is this page graded (are its stars earned by how it was typed)? Not in Learn
 * to Type's first `apprentice.ungradedChapters` chapters, where a beginner is
 * still finding the keys: those pages say "Page done!" and earn all three.
 */
export function isGraded(mode: GameMode, chapter: number): boolean {
  return mode !== 'apprentice' || chapter >= GAME_CONFIG.apprentice.ungradedChapters;
}

/**
 * Does the page card show the numbers (score, speed, accuracy and the rest)?
 * Not in Learn to Type's first `apprentice.statsFromChapter` chapters: those
 * show only the letters typed.
 */
export function showsStats(mode: GameMode, chapter: number): boolean {
  return mode !== 'apprentice' || chapter >= GAME_CONFIG.apprentice.statsFromChapter;
}

/**
 * Does the page card stamp a red letter grade? Not in Learn to Type, which
 * shows only stars, on a beginner scale (`beginnerStars`).
 */
export function showsGrade(mode: GameMode): boolean {
  return mode !== 'apprentice';
}

/**
 * Stars for a Learn to Type page, on a beginner scale (`apprentice.stars`):
 * one for finishing it, two from `twoAt` accuracy, three from `threeAt` with
 * nothing reaching the red line.
 */
export function beginnerStars(stats: Pick<Stats, 'correct' | 'errors' | 'leaks'>): 1 | 2 | 3 {
  const { twoAt, threeAt } = GAME_CONFIG.apprentice.stars;
  const acc = accuracy(stats);
  if (acc >= threeAt && stats.leaks === 0) return 3;
  return acc >= twoAt ? 2 : 1;
}

/**
 * Stars a cleared page earns: all three for finishing an ungraded page, the
 * beginner scale in Learn to Type, and from the page grade elsewhere.
 */
export function pageStars(mode: GameMode, chapter: number, stats: Pick<Stats, 'correct' | 'errors' | 'leaks'>, pageSize: number): 1 | 2 | 3 {
  if (!isGraded(mode, chapter)) return 3;
  return mode === 'apprentice' ? beginnerStars(stats) : starsForGrade(pageGrade(stats, pageSize));
}

/** Stars for a page grade: A+ or A earn 3, B or C earn 2, anything else 1. */
export function starsForGrade(grade: Grade): 1 | 2 | 3 {
  return grade === 'A+' || grade === 'A' ? 3 : grade === 'B' || grade === 'C' ? 2 : 1;
}

/** Key used to store a page's best stars. */
export function starKey(chapter: number, page: number): string {
  return `${chapter}-${page}`;
}

/** Stars earned in a chapter and the most possible. */
export function chapterStars(stars: Readonly<Record<string, number>>, chapter: number): { earned: number; max: number } {
  const pages = apprenticePlan(chapter).length;
  let earned = 0;
  for (let page = 0; page < pages; page++) earned += stars[starKey(chapter, page)] ?? 0;
  return { earned, max: pages * 3 };
}

/** Stars earned across the whole notebook and the most possible. */
export function totalStars(stars: Readonly<Record<string, number>>): { earned: number; max: number } {
  let earned = 0;
  let max = 0;
  for (let c = 0; c < APPRENTICE_CHAPTERS; c++) {
    const s = chapterStars(stars, c);
    earned += s.earned;
    max += s.max;
  }
  return { earned, max };
}

/** Stars as text, e.g. ★★☆ for 2 of 3. */
export function starText(earned: number, max = 3): string {
  return '★'.repeat(earned) + '☆'.repeat(Math.max(0, max - earned));
}
