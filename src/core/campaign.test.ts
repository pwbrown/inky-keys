import { describe, expect, it } from 'vitest';
import { createContentSource } from '../content/contentSource';
import { DVORAK, US_QWERTY } from '../content/layouts';
import {
  APPRENTICE_CHAPTERS,
  LAST_LETTER_CHAPTER,
  effectiveChapter,
  apprenticeKeys,
  apprenticePlan,
  bossFor,
  bossOrder,
  finaleBosses,
  chapterStars,
  isFinale,
  newKeysFor,
  starKey,
  starText,
  starsForGrade,
  beginnerStars,
  showsGrade,
  isGraded,
  showsStats,
  pageStars,
  totalStars,
} from './campaign';
import { confirm, finishedNotebook, quitToMenu, retryChapter, startApprentice, startPractice } from './input';
import { BOSS_KINDS, BOSS_RANK, GAME_CONFIG } from './config';
import { pageGrade } from './grade';
import { createPage, createWorld, spawnTarget, type World } from './world';

describe('lessons', () => {
  it('teach every letter exactly once, starting with F and J, then space, then two keys at a time', () => {
    const all = US_QWERTY.lessons.flat();
    expect(new Set(all).size).toBe(all.length);
    for (const letter of 'abcdefghijklmnopqrstuvwxyz') expect(all).toContain(letter);
    expect(newKeysFor(US_QWERTY, 0)).toEqual(['f', 'j']);
    expect(newKeysFor(US_QWERTY, 1)).toEqual([' ']);
    for (let c = 2; c < LAST_LETTER_CHAPTER; c++) expect(newKeysFor(US_QWERTY, c)).toHaveLength(2);
    expect(newKeysFor(US_QWERTY, LAST_LETTER_CHAPTER)).toEqual(['q', 'p', 'z']);
    // Part two (milestone 53): capitals, numbers, punctuation, then a review with nothing new.
    expect(newKeysFor(US_QWERTY, LAST_LETTER_CHAPTER + 3)).toEqual(['4', '7']);
    expect(newKeysFor(US_QWERTY, APPRENTICE_CHAPTERS - 1)).toEqual([]);
  });

  it('has two Finales: the letters’ last chapter and the course’s', () => {
    const finales = Array.from({ length: APPRENTICE_CHAPTERS }, (_, c) => c).filter((c) => isFinale('apprentice', c));
    expect(finales).toEqual([LAST_LETTER_CHAPTER, APPRENTICE_CHAPTERS - 1]);
  });

  it('keeps part two a step below the letters’ Finale, without climbing', () => {
    expect(effectiveChapter(LAST_LETTER_CHAPTER + 1)).toBe(effectiveChapter(LAST_LETTER_CHAPTER) - 1);
    expect(effectiveChapter(APPRENTICE_CHAPTERS - 1)).toBe(effectiveChapter(LAST_LETTER_CHAPTER + 1));
  });

  it('start with drips only while there are few keys', () => {
    expect(apprenticePlan(0)).toEqual(['drip', 'drip', 'blotling']);
    expect(apprenticePlan(APPRENTICE_CHAPTERS - 1)).toContain('blotling');
  });

  it('build up keys chapter by chapter', () => {
    expect(apprenticeKeys(US_QWERTY, 0)).toEqual(newKeysFor(US_QWERTY, 0));
    expect(apprenticeKeys(US_QWERTY, 1)).toEqual([...newKeysFor(US_QWERTY, 0), ...newKeysFor(US_QWERTY, 1)]);
    expect(apprenticeKeys(US_QWERTY, APPRENTICE_CHAPTERS - 1)).toHaveLength(US_QWERTY.lessons.flat().length);
  });

  it('only plan Run-ons once space is learned', () => {
    for (let c = 0; c < APPRENTICE_CHAPTERS; c++) {
      if (apprenticePlan(c).includes('runon')) expect(apprenticeKeys(US_QWERTY, c)).toContain(' ');
      // Every chapter with new keys opens on drips; part two's review has none.
      if (c < APPRENTICE_CHAPTERS - 1) expect(apprenticePlan(c)[0]).toBe('drip');
    }
    expect(apprenticePlan(LAST_LETTER_CHAPTER + 1)).toEqual(['drip', 'blotling', 'drip', 'blotling']);
    expect(apprenticePlan(APPRENTICE_CHAPTERS - 1)).not.toContain('drip');
  });
});

describe('stars', () => {
  it('come from the page grade', () => {
    expect(starsForGrade('A+')).toBe(3);
    expect(starsForGrade('A')).toBe(3);
    expect(starsForGrade('B')).toBe(2);
    expect(starsForGrade('C')).toBe(2);
    expect(starsForGrade('D')).toBe(1);
    expect(starsForGrade('F')).toBe(1);
  });

  it('are all earned by finishing a page of an ungraded first chapter', () => {
    const first = GAME_CONFIG.apprentice.ungradedChapters;
    expect(first).toBeGreaterThan(0);
    expect(isGraded('apprentice', 0)).toBe(false);
    expect(isGraded('apprentice', first)).toBe(true);
    expect(isGraded('practice', 0)).toBe(true);
    const poor = { correct: 5, errors: 5, leaks: 3 };
    expect(pageStars('apprentice', 0, poor, 10)).toBe(3);
    expect(pageStars('apprentice', first, poor, 10)).toBe(1);
    expect(pageStars('practice', 0, poor, 10)).toBe(1);
  });

  it('use a beginner scale in Learn to Type, with no letter grade', () => {
    const { twoAt, threeAt } = GAME_CONFIG.apprentice.stars;
    const at = (acc: number, leaks = 0) => ({ correct: Math.round(acc * 1000), errors: 1000 - Math.round(acc * 1000), leaks });
    expect(beginnerStars(at(twoAt - 0.01))).toBe(1);
    expect(beginnerStars(at(twoAt))).toBe(2);
    expect(beginnerStars(at(threeAt))).toBe(3);
    // Something reached the red line: tidy typing still earns two, not three.
    expect(beginnerStars(at(threeAt, 1))).toBe(2);
    // A page a school grade calls a D (70%) earns two stars here.
    const d = at(0.72);
    expect(starsForGrade(pageGrade(d, 10))).toBe(1);
    expect(pageStars('apprentice', GAME_CONFIG.apprentice.ungradedChapters, d, 10)).toBe(2);
    expect(showsGrade('apprentice')).toBe(false);
    for (const mode of ['practice', 'daily', 'accents'] as const) expect(showsGrade(mode)).toBe(true);
  });

  it('come with the numbers only after the first chapters of Learn to Type', () => {
    const from = GAME_CONFIG.apprentice.statsFromChapter;
    expect(from).toBeGreaterThan(GAME_CONFIG.apprentice.ungradedChapters);
    expect(showsStats('apprentice', 0)).toBe(false);
    expect(showsStats('apprentice', from - 1)).toBe(false);
    expect(showsStats('apprentice', from)).toBe(true);
    for (const mode of ['practice', 'daily', 'accents'] as const) expect(showsStats(mode, 0)).toBe(true);
  });

  it('add up per chapter and in total', () => {
    const stars = { [starKey(0, 0)]: 3, [starKey(0, 2)]: 1, [starKey(1, 0)]: 2 };
    expect(chapterStars(stars, 0)).toEqual({ earned: 4, max: apprenticePlan(0).length * 3 });
    expect(totalStars(stars).earned).toBe(6);
    expect(starText(2)).toBe('★★☆');
  });
});

/** A world whose content tracks the keys it was given, like main.ts's. */
function apprenticeWorld(): World {
  return createWorld({
    random: () => 0.5,
    makeContent: (keys) => createContentSource({ keys }),
  });
}

describe('Apprentice flow', () => {
  it("teaches the player's own layout, and keeps it across notebooks", () => {
    const world = apprenticeWorld();
    world.layout = DVORAK;
    startApprentice(world, 0, 'normal');
    expect(world.layout).toBe(DVORAK);
    expect(world.keys).toEqual(['u', 'h']);
    startApprentice(world, 10, 'normal');
    expect(world.keys).toEqual(apprenticeKeys(DVORAK, 10));
    expect(world.keys).toContain('r');
  });

  it("starts a chapter on its new-keys card, with that chapter's keys", () => {
    const world = apprenticeWorld();
    startApprentice(world, 2, 'hard');
    expect(world.phase).toBe('intro');
    expect(world.mode).toBe('apprentice');
    expect(world.difficulty).toBe('hard');
    expect(world.keys).toEqual(apprenticeKeys(US_QWERTY, 2));
    expect(world.page.pageCount).toBe(apprenticePlan(2).length);
    confirm(world);
    expect(world.phase).toBe('playing');
  });

  it("plays at its own level without changing Free Play's choice, even after quitting", () => {
    const world = apprenticeWorld();
    world.selectedDifficulty = 'expert';
    startApprentice(world, 0, 'relaxed');
    expect(world.difficulty).toBe('relaxed');
    expect(world.selectedDifficulty).toBe('expert');
    quitToMenu(world);
    expect(world.selectedDifficulty).toBe('expert');
  });

  it('moves to the next chapter with new keys and a new card', () => {
    const world = apprenticeWorld();
    startApprentice(world, 0);
    confirm(world);
    world.page = createPage(world.difficulty, 0, world.page.pageCount - 1, world.content, 'apprentice');
    world.phase = 'pageCleared';
    confirm(world);
    expect(world.page.chapter).toBe(1);
    expect(world.phase).toBe('intro');
    expect(world.keys).toEqual(apprenticeKeys(US_QWERTY, 1));
  });

  it('completes the notebook after the last chapter', () => {
    const world = apprenticeWorld();
    const last = APPRENTICE_CHAPTERS - 1;
    startApprentice(world, last);
    world.page = createPage(world.difficulty, last, world.page.pageCount - 1, world.content, 'apprentice');
    world.phase = 'pageCleared';
    expect(finishedNotebook(world)).toBe(true);
    confirm(world);
    expect(world.phase).toBe('notebookComplete');
  });

  it('retries a chapter without leaving Apprentice mode', () => {
    const world = apprenticeWorld();
    startApprentice(world, 3);
    confirm(world);
    world.phase = 'gameOver';
    retryChapter(world);
    expect(world.mode).toBe('apprentice');
    expect(world.page.chapter).toBe(3);
    expect(world.keys).toEqual(apprenticeKeys(US_QWERTY, 3));
  });

  it('Practice never completes and keeps its own chapters', () => {
    const world = apprenticeWorld();
    startPractice(world);
    expect(world.mode).toBe('practice');
    expect(world.phase).toBe('playing');
    world.page = createPage(world.difficulty, 50, world.page.pageCount - 1, world.content);
    world.phase = 'pageCleared';
    expect(finishedNotebook(world)).toBe(false);
  });
});

describe('Apprentice pacing', () => {
  it('starts far gentler than Practice and eases in', () => {
    const first = createPage('normal', 0, 0, undefined, 'apprentice').params;
    const practice = createPage('normal', 0, 0, undefined, 'practice').params;
    expect(first.speed).toBeLessThan(practice.speed);
    expect(first.spawnIntervalMs).toBeGreaterThan(practice.spawnIntervalMs);
    expect(first.maxOnScreen).toBeLessThan(practice.maxOnScreen);
    expect(first.size).toBeLessThan(practice.size);

    const later = createPage('normal', 8, 0, undefined, 'apprentice').params;
    expect(later.speed).toBeGreaterThan(first.speed);
  });

  it('keeps tougher variants away from beginners', () => {
    for (let c = 0; c < 4; c++) {
      const v = createPage('normal', c, 0, undefined, 'apprentice').params.variants;
      expect(v).toEqual({ crimson: 0, violet: 0, ghost: 0 });
    }
  });

  it('eases Expert in from near Normal over the first chapters', () => {
    const ratio = (chapter: number, mode: 'apprentice' | 'practice') =>
      createPage('expert', chapter, 0, undefined, mode).params.speed / createPage('normal', chapter, 0, undefined, mode).params.speed;
    const full = ratio(0, 'practice');
    expect(ratio(0, 'apprentice')).toBeGreaterThan(1);
    expect(ratio(0, 'apprentice')).toBeLessThan(1 + (full - 1) * 0.5);
    expect(ratio(GAME_CONFIG.apprentice.profileEaseChapters, 'apprentice')).toBeCloseTo(full, 5);
  });

  it('never puts more drips on screen than the keys can tell apart', () => {
    for (const d of ['normal', 'expert'] as const) {
      for (let c = 0; c < 5; c++) {
        const world = createWorld({ difficulty: d });
        startApprentice(world, c, d);
        expect(world.page.params.maxOnScreen).toBeLessThanOrEqual(Math.max(2, world.keys.length - 1));
      }
    }
  });

  it('brings Scrawlers from chapter 1, made of the keys learned so far when no words fit', () => {
    const world = createWorld({ difficulty: 'normal' });
    startApprentice(world, 0, 'normal');
    world.page = createPage('normal', 0, 2, world.content, 'apprentice');
    expect(world.page.params.kind).toBe('blotling');
    expect(world.page.params.maxOnScreen).toBeLessThanOrEqual(2);
    world.phase = 'playing';
    for (let i = 0; i < 30; i++) {
      world.targets = [];
      const t = spawnTarget(world)!;
      expect(t.kind).toBe('blotling');
      expect(t.text).toMatch(/^[fj]{2,4}$/);
    }
  });

  it('keeps violets back until late in the course', () => {
    for (let c = 0; c < 10; c++) {
      expect(createPage('expert', c, 0, undefined, 'apprentice').params.variants.violet).toBe(0);
    }
    expect(createPage('normal', APPRENTICE_CHAPTERS - 1, 0, undefined, 'apprentice').params.variants.violet).toBeGreaterThan(0);
  });

  it('brings a boss once the basics are learned, a different one each chapter', () => {
    const from = GAME_CONFIG.boss.fromApprenticeChapter;
    expect(bossFor('apprentice', from - 1)).toBeNull();
    const order = bossOrder('apprentice');
    const kinds = Array.from({ length: order.length }, (_, i) => bossFor('apprentice', from + i));
    expect(new Set(kinds).size).toBe(order.length);
    expect(bossFor('apprentice', from + order.length)).toBe(kinds[0]);
    // Easiest first: each boss in turn is at least as hard as the one before.
    expect(kinds.map((k) => BOSS_RANK[k!])).toEqual([...kinds.map((k) => BOSS_RANK[k!])].sort((a, b) => a - b));
    // The Squid opens. The Spill and the Night Writer, tests of speed, are Free Play's alone.
    expect(kinds[0]).toBe('squid');
    expect(kinds).toEqual(['squid', 'carbon', 'vanish', 'doubler']);
    for (let ch = 0; ch < APPRENTICE_CHAPTERS; ch++) expect(['spill', 'lamp']).not.toContain(bossFor('apprentice', ch));
    expect(new Set(Array.from({ length: 12 }, (_, i) => bossFor('practice', 1 + i)))).toEqual(new Set(BOSS_KINDS));
    // Learn to Type's Finale has no Spill either.
    const finale = createPage('normal', APPRENTICE_CHAPTERS - 1, apprenticePlan(APPRENTICE_CHAPTERS - 1).length - 1, undefined, 'apprentice');
    expect([finale.bossKind, ...(finale.finale?.next ?? [])]).toEqual(finaleBosses('apprentice'));
    expect(finaleBosses('apprentice')).not.toContain('spill');
    // Free Write gets them from its second chapter.
    expect(bossFor('practice', 0)).toBeNull();
    expect(bossFor('practice', GAME_CONFIG.boss.fromChapter)).not.toBeNull();
  });

  it('puts the boss on the last page of a chapter only', () => {
    const chapter = GAME_CONFIG.boss.fromApprenticeChapter;
    const last = createPage('normal', chapter, apprenticePlan(chapter).length - 1, undefined, 'apprentice');
    expect(last.hasBoss).toBe(true);
    expect(last.bossKind).toBe(bossFor('apprentice', chapter));
    expect(createPage('normal', chapter, 0, undefined, 'apprentice').hasBoss).toBe(false);
  });
});

describe('the Finale', () => {
  it('takes the last Learn to Type chapter and every tenth Free Play chapter, once it is off trial', () => {
    const f = GAME_CONFIG.boss.finale as { onTrial: boolean };
    const was = f.onTrial;
    try {
      f.onTrial = false;
      expect(isFinale('apprentice', APPRENTICE_CHAPTERS - 1)).toBe(true);
      expect(isFinale('apprentice', APPRENTICE_CHAPTERS - 2)).toBe(false);
      expect(isFinale('practice', 9)).toBe(true);
      expect(isFinale('practice', 19)).toBe(true);
      expect(isFinale('practice', 10)).toBe(false);
      expect(isFinale('daily', 9)).toBe(false);
      expect(bossFor('practice', 9)).toBe(GAME_CONFIG.boss.finale.bosses[0]);
      f.onTrial = true;
      expect(isFinale('practice', 9)).toBe(false);
    } finally {
      f.onTrial = was;
    }
  });
});
