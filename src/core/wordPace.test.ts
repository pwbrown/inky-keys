import { describe, expect, it } from 'vitest';
import { createContentSource } from '../content/contentSource';
import { GAME_CONFIG } from './config';
import { demandCpm, meanWordChars, nextTypingCpm, wordPaceScale } from './wordPace';
import { createPage, createWorld, pageFor, stepWorld, wordPace, type World } from './world';

const W = GAME_CONFIG.apprentice.wordPace;

describe('word pages keep to the player (wordPace)', () => {
  it('measures demand in letters per minute', () => {
    expect(demandCpm({ spawnIntervalMs: 2000 }, 5)).toBe(150);
    expect(demandCpm({ spawnIntervalMs: 0 }, 5)).toBe(0);
  });

  it('estimates word length the same way every time, without touching the game’s randomness', () => {
    const content = createContentSource({ keys: [...'asdfjkl'] });
    const a = meanWordChars(content, 0.5, 3, 1);
    expect(a).toBe(meanWordChars(content, 0.5, 3, 1));
    expect(a).toBeGreaterThan(1);
  });

  it('slows a page sending more than the player types, to a floor, and never speeds one up', () => {
    expect(wordPaceScale(0, 150)).toBe(1);
    expect(wordPaceScale(1000, 150)).toBe(1);
    expect(wordPaceScale(50, 150)).toBeCloseTo((W.headroom * 50) / 150, 2);
    expect(wordPaceScale(1, 150)).toBe(W.minScale);
  });

  it('blends each page into the measure, and ignores pages too short to tell', () => {
    expect(nextTypingCpm(0, W.minKeys - 1, 60_000)).toBe(0);
    expect(nextTypingCpm(0, 60, 60_000)).toBe(60);
    expect(nextTypingCpm(60, 120, 60_000)).toBeCloseTo(60 * (1 - W.weight) + 120 * W.weight, 1);
    expect(nextTypingCpm(60, 120, 0)).toBe(60);
  });
});

describe('Learn to Type word pages in play', () => {
  const course = (over: Partial<World> = {}): World => {
    const world = createWorld({ random: () => 0.5, content: createContentSource({ keys: [...'asdfjklgh'] }) });
    world.mode = 'apprentice';
    Object.assign(world, over);
    return world;
  };
  /** The first ordinary word page of the course, by the page plan. */
  const wordPage = (world: World) => {
    for (let chapter = 0; chapter < 20; chapter++)
      for (let index = 0; index < 6; index++) {
        const page = createPage(world.difficulty, chapter, index, world.content, 'apprentice');
        if (page.params.kind === 'blotling' && !page.hasBoss) return pageFor(world, chapter, index);
      }
    throw new Error('no word page');
  };

  it('knows what a word page sends, but not a letter page or another mode', () => {
    const world = course();
    expect(wordPage(world).demandCpm).toBeGreaterThan(0);
    const practice = course({ mode: 'practice' });
    expect(pageFor(practice, 3, 0).demandCpm).toBeUndefined();
  });

  it('runs a word page slower for a slow typist, quietly, without slowing its clock', () => {
    const world = course({ typingCpm: 20 });
    world.page = wordPage(world);
    world.phase = 'playing';
    expect(wordPace(world)).toBeLessThan(1);
    world.events.length = 0;
    for (let i = 0; i < 10; i++) stepWorld(world, 100);
    expect(world.pageStats.playMs).toBe(1000);
    expect(world.events.some((e) => e.type === 'paceEased')).toBe(false);
    // Before the first measurement it runs as written.
    expect(wordPace(course())).toBe(1);
  });

  it('measures the player only while words are on the page, when the page ends', () => {
    const world = course();
    world.page = wordPage(world);
    world.phase = 'playing';
    stepWorld(world, 100);
    world.page.busyMs = 60_000;
    world.pageStats.correct = 40;
    world.ink = 0;
    stepWorld(world, 16);
    expect(world.phase).toBe('gameOver');
    expect(world.typingCpm).toBeCloseTo(40 / ((60_000 + 16) / 60_000), 0);
  });
});
