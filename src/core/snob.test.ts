import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from './config';
import { snobChapter, snobRun, unlocksSnob, watchesForSnob, watchPage, type ChapterWatch } from './snob';

const U = GAME_CONFIG.snob.unlock;

/** A page's stats: `words` words finished at `finish`, and `leaks` past the red line. */
const stats = (words: number, finish: number, leaks = 0) => ({ leaks, finishSum: words * finish, finishCount: words });

/** A whole chapter of `pages` pages, watched from its first. */
function chapter(pages: number, words: number, finish: number, leaks = 0): ChapterWatch | null {
  let watch: ChapterWatch | null = null;
  for (let index = 0; index < pages; index++) watch = watchPage(watch, { chapter: 2, index }, stats(words, finish, index === 0 ? leaks : 0));
  return watch;
}

describe('watchesForSnob', () => {
  it('watches solo Free Play on Expert only', () => {
    const solo = { mode: 'practice', difficulty: 'expert' as const, coop: null, daily: null };
    expect(watchesForSnob(solo)).toBe(true);
    expect(watchesForSnob({ ...solo, difficulty: 'hard' })).toBe(false);
    expect(watchesForSnob({ ...solo, difficulty: 'snob' })).toBe(false);
    expect(watchesForSnob({ ...solo, mode: 'apprentice' })).toBe(false);
    expect(watchesForSnob({ ...solo, coop: {} })).toBe(false);
  });
});

describe('watchPage and snobChapter', () => {
  it('passes a whole chapter with words finished early and nothing past the line', () => {
    expect(snobChapter(chapter(3, 10, U.maxFinish - 0.05), 3)).toBe(true);
  });

  it('fails a chapter finished late, with a leak, or with too few words', () => {
    expect(snobChapter(chapter(3, 10, U.maxFinish + 0.05), 3)).toBe(false);
    expect(snobChapter(chapter(3, 10, 0.1, U.leaksAllowed + 1), 3)).toBe(false);
    expect(snobChapter(chapter(1, U.minWords - 1, 0.1), 1)).toBe(false);
  });

  it("doesn't judge a chapter resumed part way through", () => {
    const resumed = watchPage(null, { chapter: 2, index: 1 }, stats(10, 0.1));
    expect(resumed).toBeNull();
    expect(snobChapter(watchPage(resumed, { chapter: 2, index: 2 }, stats(10, 0.1)), 3)).toBeNull();
  });

  it('starts over on a chapter retried from its first page', () => {
    const lost = watchPage(null, { chapter: 2, index: 0 }, stats(10, 0.1, 3));
    const again = watchPage(lost, { chapter: 2, index: 0 }, stats(10, 0.1));
    expect(again).toMatchObject({ pages: 1, leaks: 0 });
  });
});

describe('snobRun and unlocksSnob', () => {
  it('counts good chapters in a row, resets on a bad one, and ignores unjudged ones', () => {
    expect(snobRun(1, true)).toBe(2);
    expect(snobRun(2, false)).toBe(0);
    expect(snobRun(2, null)).toBe(2);
  });

  it('unlocks after enough in a row', () => {
    expect(unlocksSnob(U.chapters - 1)).toBe(false);
    expect(unlocksSnob(U.chapters)).toBe(true);
  });
});
