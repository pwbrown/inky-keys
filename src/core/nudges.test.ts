import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from './config';
import { DEFAULT_NUDGES, afterChapter, answered, courseStep, easierThan, harderThan, nudgesFor, smoothRun, type ChapterResult } from './nudges';

const letters = [...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', ' '];
const everything = [...letters, ...'1234567890!@#'];
const result = (over: Partial<ChapterResult> = {}): ChapterResult => ({
  mode: 'practice',
  chapter: GAME_CONFIG.nudges.fromChapter - 1,
  grades: ['A', 'A+', 'A', 'A'],
  pages: 4,
  difficulty: 'normal',
  keys: letters,
  everything,
  ...over,
});

describe('ready for more? (nudges)', () => {
  it('offers more keys and a harder difficulty after a whole chapter of top grades', () => {
    expect(nudgesFor(result(), DEFAULT_NUDGES)).toEqual(['everything', 'harder']);
  });

  it('waits until chapter 5', () => {
    expect(nudgesFor(result({ chapter: 3 }), DEFAULT_NUDGES)).toEqual([]);
    expect(nudgesFor(result({ chapter: 4 }), DEFAULT_NUDGES)).not.toEqual([]);
  });

  it('needs every page of the chapter at A or better', () => {
    expect(nudgesFor(result({ grades: ['A', 'B', 'A+', 'A'] }), DEFAULT_NUDGES)).toEqual([]);
    expect(nudgesFor(result({ grades: ['A', 'A'] }), DEFAULT_NUDGES)).toEqual([]);
  });

  it('is only for Free Write', () => {
    expect(nudgesFor(result({ mode: 'apprentice' }), DEFAULT_NUDGES)).toEqual([]);
    expect(nudgesFor(result({ mode: 'daily' }), DEFAULT_NUDGES)).toEqual([]);
  });

  it('only offers what is left', () => {
    expect(nudgesFor(result({ keys: everything }), DEFAULT_NUDGES)).toEqual(['harder']);
    expect(nudgesFor(result({ difficulty: 'expert' }), DEFAULT_NUDGES)).toEqual(['everything']);
    expect(nudgesFor(result({ keys: everything, difficulty: 'expert' }), DEFAULT_NUDGES)).toEqual([]);
  });

  it('waits a few chapters after an answer, and stops when asked', () => {
    let state = answered(DEFAULT_NUDGES);
    for (let i = 0; i < GAME_CONFIG.nudges.waitChapters; i++) {
      expect(nudgesFor(result(), state)).toEqual([]);
      state = afterChapter(state);
    }
    expect(nudgesFor(result(), state)).not.toEqual([]);
    expect(nudgesFor(result(), answered(DEFAULT_NUDGES, true))).toEqual([]);
    expect(nudgesFor(result(), afterChapter(afterChapter(afterChapter(afterChapter(answered(DEFAULT_NUDGES, true))))))).toEqual([]);
  });

  it('knows the next difficulty', () => {
    expect(harderThan('relaxed')).toBe('normal');
    expect(harderThan('hard')).toBe('expert');
    expect(harderThan('expert')).toBeNull();
    // The Snob is never suggested, nor suggested leaving.
    expect(harderThan('snob')).toBeNull();
    expect(easierThan('snob')).toBeNull();
  });
});

describe("Learn to Type's hidden level", () => {
  const after = GAME_CONFIG.nudges.stuck.afterLosses;
  const { chapters, upTo } = GAME_CONFIG.nudges.steady;

  it('steps down after a few lost pages in a row', () => {
    expect(courseStep('apprentice', 'normal', after - 1, 0)).toBeNull();
    expect(courseStep('apprentice', 'normal', after, 0)).toBe('relaxed');
    // Losing wins over an earlier smooth run.
    expect(courseStep('apprentice', 'normal', after, chapters)).toBe('relaxed');
  });

  it('never goes below Relaxed', () => {
    expect(courseStep('apprentice', 'relaxed', after + 5, 0)).toBeNull();
  });

  it('steps up after a few smooth chapters, never past Normal', () => {
    expect(upTo).toBe('normal');
    expect(courseStep('apprentice', 'relaxed', 0, chapters - 1)).toBeNull();
    expect(courseStep('apprentice', 'relaxed', 0, chapters)).toBe('normal');
    expect(courseStep('apprentice', 'normal', 0, chapters + 5)).toBeNull();
  });

  it('counts only smooth chapters from the first that counts, allowing a leak or so', () => {
    const { fromChapter, leaksAllowed } = GAME_CONFIG.nudges.steady;
    expect(fromChapter).toBeGreaterThan(1);
    // The first chapters leave the run as it is, smooth or not.
    expect(smoothRun(0, 0, 0, false)).toBe(0);
    expect(smoothRun(1, fromChapter - 1, 99, true)).toBe(1);
    expect(smoothRun(0, fromChapter, leaksAllowed, false)).toBe(1);
    expect(smoothRun(1, fromChapter + 1, 0, false)).toBe(2);
    expect(smoothRun(1, fromChapter, leaksAllowed + 1, false)).toBe(0);
    expect(smoothRun(1, fromChapter, 0, true)).toBe(0);
  });

  it('only runs in Learn to Type', () => {
    for (const mode of ['practice', 'daily', 'accents']) {
      expect(courseStep(mode, 'normal', after, 0)).toBeNull();
      expect(courseStep(mode, 'relaxed', 0, chapters)).toBeNull();
    }
  });

  it('steps down one difficulty at a time', () => {
    expect(easierThan('expert')).toBe('hard');
    expect(easierThan('normal')).toBe('relaxed');
    expect(easierThan('relaxed')).toBeNull();
  });
});
