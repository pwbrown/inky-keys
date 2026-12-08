/**
 * The Snob's unlock (milestone 48): a hidden difficulty above Expert, offered
 * once a player has done very well on Expert (GAME_CONFIG.snob.unlock). Pure:
 * main.ts feeds each cleared page in, keeps the run in the save and shows the
 * toast.
 */
import { GAME_CONFIG, type Difficulty } from './config';
import { meanFinish } from './finishDistance';
import type { Stats } from './stats';

/** One chapter being watched, page by page. */
export interface ChapterWatch {
  /** 0-based. */
  chapter: number;
  /** Pages cleared in a row from the chapter's first. */
  pages: number;
  leaks: number;
  finishSum: number;
  finishCount: number;
}

/** Does this game count towards the unlock? Solo Free Play on Expert. */
export function watchesForSnob(world: { mode: string; difficulty: Difficulty; coop: unknown; daily: unknown }): boolean {
  return world.mode === 'practice' && world.difficulty === 'expert' && !world.coop && !world.daily;
}

/**
 * Add a cleared page. A chapter's first page starts a new watch; a page that
 * doesn't follow on (a resumed chapter) leaves no watch, so that chapter won't count.
 */
export function watchPage(
  watch: ChapterWatch | null,
  page: { chapter: number; index: number },
  stats: Pick<Stats, 'leaks' | 'finishSum' | 'finishCount'>,
): ChapterWatch | null {
  const base =
    page.index === 0
      ? { chapter: page.chapter, pages: 0, leaks: 0, finishSum: 0, finishCount: 0 }
      : watch && watch.chapter === page.chapter && watch.pages === page.index
        ? watch
        : null;
  if (!base) return null;
  return {
    chapter: page.chapter,
    pages: base.pages + 1,
    leaks: base.leaks + stats.leaks,
    finishSum: base.finishSum + stats.finishSum,
    finishCount: base.finishCount + stats.finishCount,
  };
}

/** Was this whole chapter (`pageCount` pages) good enough? Null when it wasn't watched from its first page. */
export function snobChapter(watch: ChapterWatch | null, pageCount: number): boolean | null {
  if (!watch || watch.pages !== pageCount) return null;
  const { leaksAllowed, minWords, maxFinish } = GAME_CONFIG.snob.unlock;
  const mean = meanFinish(watch);
  return watch.leaks <= leaksAllowed && watch.finishCount >= minWords && mean !== null && mean <= maxFinish;
}

/** The run of good Expert chapters after one more ends: +1 if good, back to 0 if not, unchanged if it didn't count. */
export function snobRun(run: number, good: boolean | null): number {
  if (good === null) return run;
  return good ? run + 1 : 0;
}

/** Enough good chapters in a row to unlock The Snob? */
export function unlocksSnob(run: number): boolean {
  return run >= GAME_CONFIG.snob.unlock.chapters;
}
