import { describe, expect, it } from 'vitest';
import { GAME_CONFIG, OPEN_DIFFICULTIES, partyDifficulty } from './config';
import {
  autoPause,
  canRestart,
  confirm,
  finishedNotebook,
  startAccents,
  moveSelection,
  multiplier,
  quitToMenu,
  restartPage,
  retryAfterLoss,
  retriesPage,
  retryChapter,
  selectDifficulty,
  startApprentice,
  startPractice,
  togglePause,
  typeChar,
} from './input';
import { MARGIN_X, WORLD_WIDTH, bossEase, createPage, createWorld, spawnTarget, stepWorld, type World } from './world';
import { createContentSource } from '../content/contentSource';

function playingWorld(): World {
  const world = createWorld({ random: () => 0.5, keys: ['a', 'b'] });
  world.phase = 'playing';
  return world;
}

/** Put a visible target on the page. */
function addTarget(world: World, text: string, x: number, lane: number) {
  return spawnTarget(world, { text, x, prevX: x, lane, kind: text.length > 1 ? 'blotling' : 'drip' })!;
}

describe('multiplier', () => {
  it('rises every combo step up to the cap', () => {
    const { step, maxMultiplier } = GAME_CONFIG.combo;
    expect(multiplier(0)).toBe(1);
    expect(multiplier(step - 1)).toBe(1);
    expect(multiplier(step)).toBe(2);
    expect(multiplier(step * 100)).toBe(maxMultiplier);
  });
});

describe('typeChar', () => {
  it('destroys a drip in one keystroke and scores it', () => {
    const world = playingWorld();
    const drip = addTarget(world, 'a', 600, 0);

    typeChar(world, 'a');

    expect(world.targets).not.toContain(drip);
    expect(world.lockedId).toBeNull();
    expect(world.stats.correct).toBe(1);
    expect(world.stats.destroyed).toBe(1);
    expect(world.stats.score).toBe(GAME_CONFIG.points.perChar + GAME_CONFIG.points.perTarget);
    expect(world.events.map((e) => e.type)).toEqual(['locked', 'destroyed']);
    expect(world.events[1]).toMatchObject({ points: GAME_CONFIG.points.perChar + GAME_CONFIG.points.perTarget });
  });

  it('notes how far a finished word had come, on the page and the notebook', () => {
    const world = playingWorld();
    addTarget(world, 'a', (WORLD_WIDTH + MARGIN_X) / 2, 0);

    typeChar(world, 'a');

    expect(world.pageStats.finishCount).toBe(1);
    expect(world.pageStats.finishSum).toBeCloseTo(0.5);
    expect(world.stats.finishCount).toBe(1);
  });

  it('leaves ink bottles out of the finish distance', () => {
    const world = playingWorld();
    const bottle = addTarget(world, 'a', 600, 0);
    bottle.bottle = true;

    typeChar(world, 'a');

    expect(world.pageStats.finishCount).toBe(0);
  });

  it('targets the matching drip closest to the margin', () => {
    const world = playingWorld();
    const far = addTarget(world, 'a', 900, 0);
    const near = addTarget(world, 'a', 400, 1);
    const other = addTarget(world, 'b', 200, 2);

    typeChar(world, 'a');

    expect(world.targets).toContain(far);
    expect(world.targets).not.toContain(near);
    expect(world.targets).toContain(other);
  });

  it('ignores targets that have not entered the page yet', () => {
    const world = playingWorld();
    addTarget(world, 'a', WORLD_WIDTH + 10, 0);
    typeChar(world, 'a');
    expect(world.stats.errors).toBe(1);
    expect(world.targets).toHaveLength(1);
  });

  it('locks onto a word and stays locked until it is finished', () => {
    const world = playingWorld();
    const ink = addTarget(world, 'ink', 500, 0);
    const nib = addTarget(world, 'nib', 300, 1);

    typeChar(world, 'i');
    expect(world.lockedId).toBe(ink.id);

    // 'n' matches nib's first letter too, but we're locked on ink.
    typeChar(world, 'n');
    expect(ink.typed).toBe(2);
    expect(nib.typed).toBe(0);

    typeChar(world, 'k');
    expect(world.targets).not.toContain(ink);
    expect(world.lockedId).toBeNull();
  });

  it('counts a wrong key against the locked target and breaks the combo', () => {
    const world = playingWorld();
    const ink = addTarget(world, 'ink', 500, 0);
    typeChar(world, 'i');
    typeChar(world, 'x');

    expect(ink.typed).toBe(1);
    expect(world.lockedId).toBe(ink.id);
    expect(world.stats.errors).toBe(1);
    expect(world.stats.combo).toBe(0);
    expect(world.stats.missedKeys).toEqual({ n: 1 });
    expect(world.stats.hitKeys).toEqual({ i: 1 });
  });

  it('blames a stray key on the most urgent target', () => {
    const world = playingWorld();
    addTarget(world, 'a', 900, 0);
    addTarget(world, 'b', MARGIN_X + 50, 1);

    typeChar(world, 'z');

    expect(world.stats.missedKeys).toEqual({ b: 1 });
    expect(world.pageStats.missedKeys).toEqual({ b: 1 });
  });

  it('does nothing unless playing', () => {
    const world = playingWorld();
    addTarget(world, 'a', 600, 0);
    world.phase = 'paused';
    typeChar(world, 'a');
    expect(world.targets).toHaveLength(1);
    expect(world.stats.correct).toBe(0);
  });
});

describe('new-notebook screen', () => {
  it('starts on Normal', () => {
    expect(createWorld().selectedDifficulty).toBe('normal');
  });

  it('arrow keys move the selection and wrap around', () => {
    const world = createWorld();
    moveSelection(world, 1);
    expect(world.selectedDifficulty).toBe('hard');
    moveSelection(world, 2);
    expect(world.selectedDifficulty).toBe('relaxed');
    moveSelection(world, -1);
    expect(world.selectedDifficulty).toBe('expert');
  });

  it('number keys pick a difficulty', () => {
    const world = createWorld();
    typeChar(world, '1');
    expect(world.selectedDifficulty).toBe('relaxed');
    typeChar(world, '4');
    expect(world.selectedDifficulty).toBe('expert');
    typeChar(world, '9');
    expect(world.selectedDifficulty).toBe('expert');
  });

  it('Enter starts a notebook at the selected difficulty', () => {
    const world = createWorld();
    selectDifficulty(world, 'hard');
    confirm(world);
    expect(world.phase).toBe('playing');
    expect(world.difficulty).toBe('hard');
    expect(world.page.params.speed).toBe(createWorld({ difficulty: 'hard' }).page.params.speed);
  });

  it('ignores selection outside the new-notebook screen', () => {
    const world = playingWorld();
    selectDifficulty(world, 'expert');
    moveSelection(world, 1);
    expect(world.selectedDifficulty).toBe('normal');
  });
});

describe('phases', () => {
  it('Enter starts the game from the new-notebook screen', () => {
    const world = createWorld();
    confirm(world);
    expect(world.phase).toBe('playing');
  });

  it('Esc pauses and resumes', () => {
    const world = playingWorld();
    togglePause(world);
    expect(world.phase).toBe('paused');
    togglePause(world);
    expect(world.phase).toBe('playing');
  });

  it('auto-pause only pauses a game in progress', () => {
    const world = createWorld();
    autoPause(world);
    expect(world.phase).toBe('ready');
  });

  it('Enter turns to the next page in the chapter with fresh page stats', () => {
    const world = playingWorld();
    world.stats.score = 500;
    world.pageStats.score = 500;
    const complexity = world.page.params.complexity;
    world.phase = 'pageCleared';

    confirm(world);

    expect(world.phase).toBe('playing');
    expect(world.page.chapter).toBe(0);
    expect(world.page.index).toBe(1);
    expect(world.page.params.complexity).toBeGreaterThan(complexity);
    expect(world.pageStats.score).toBe(0);
    expect(world.stats.score).toBe(500);
  });

  it('Enter after the last page starts the next chapter', () => {
    const world = playingWorld();
    world.page = createPage(world.difficulty, 0, world.page.pageCount - 1);
    world.inkRefilled = 30;
    world.phase = 'pageCleared';

    confirm(world);

    expect(world.page.chapter).toBe(1);
    expect(world.page.index).toBe(0);
    expect(world.inkRefilled).toBe(0);
  });

  it('Enter after game over retries the chapter, keeping the difficulty', () => {
    const world = createWorld();
    selectDifficulty(world, 'hard');
    confirm(world);
    world.phase = 'gameOver';
    world.ink = 0;

    confirm(world);
    expect(world.phase).toBe('playing');
    expect(world.difficulty).toBe('hard');
    expect(world.page.index).toBe(0);
    expect(world.ink).toBe(GAME_CONFIG.maxInk);
  });

});

describe('The Snob', () => {
  /** A Snob notebook on chapter 2, page 2, just lost. */
  function lostSnob(): World {
    const world = createWorld({ random: () => 0.5, keys: ['a', 'b'] });
    world.pickable = [...OPEN_DIFFICULTIES, 'snob'];
    startPractice(world, 'snob');
    world.page = createPage('snob', 1, 1);
    world.stats.score = 900;
    world.phase = 'gameOver';
    return world;
  }

  it('has no powers, passive ones included', () => {
    const world = createWorld({ difficulty: 'snob' });
    expect(world.abilities).toEqual([]);
    expect(createWorld({ difficulty: 'expert' }).abilities.length).toBeGreaterThan(0);
  });

  it('gives no second tries: no Restart page, and a loss starts a new notebook', () => {
    const world = lostSnob();
    expect(canRestart(world)).toBe(false);
    retryChapter(world);
    expect(world.phase).toBe('gameOver');
    confirm(world);
    expect(world.difficulty).toBe('snob');
    expect(world.page.chapter).toBe(0);
    expect(world.page.index).toBe(0);
    expect(world.stats.score).toBe(0);
    expect(world.phase).not.toBe('gameOver');
  });

  it('never slows a boss after lost tries', () => {
    const world = createWorld({ difficulty: 'snob' });
    world.page.hasBoss = true;
    world.bossLosses = 5;
    expect(bossEase(world)).toBe(1);
    const expert = createWorld({ difficulty: 'expert' });
    expert.page.hasBoss = true;
    expert.bossLosses = 5;
    expect(bossEase(expert)).toBeLessThan(1);
  });

  it('is picked by key 5 only once the picker offers it', () => {
    const world = createWorld();
    typeChar(world, '5');
    expect(world.selectedDifficulty).toBe('normal');
    moveSelection(world, -2);
    expect(world.selectedDifficulty).toBe('expert');
    world.pickable = [...OPEN_DIFFICULTIES, 'snob'];
    typeChar(world, '5');
    expect(world.selectedDifficulty).toBe('snob');
  });

  it('is solo only: a party plays it on Expert', () => {
    expect(partyDifficulty('snob')).toBe('expert');
    expect(partyDifficulty('hard')).toBe('hard');
  });
});

describe('restart, retry and quit', () => {
  /** A notebook on chapter 1, page 2, with some progress since the page began. */
  function midChapter(): World {
    const world = createWorld({ random: () => 0.5, keys: ['a', 'b'] });
    confirm(world); // page 1 begins
    world.stats.score = 100;
    world.ink = 80;
    world.phase = 'pageCleared';
    confirm(world); // page 2 begins with score 100, ink 80
    world.stats.score = 250;
    world.ink = 40;
    world.pageStats.correct = 9;
    spawnTarget(world, { text: 'a', x: 500, prevX: 500, lane: 0 });
    world.lockedId = world.targets[0]!.id;
    return world;
  }

  it('restarts the page with the ink and score it began with', () => {
    const world = midChapter();
    world.phase = 'paused';
    restartPage(world);
    expect(world.phase).toBe('playing');
    expect(world.page.index).toBe(1);
    expect(world.page.spawned).toBe(0);
    expect(world.stats.score).toBe(100);
    expect(world.ink).toBe(80);
    expect(world.pageStats.correct).toBe(0);
    expect(world.targets).toEqual([]);
    expect(world.lockedId).toBeNull();
    expect(world.events).toContainEqual({ type: 'reset' });
  });

  it('retries the chapter from its first page', () => {
    const world = midChapter();
    world.phase = 'gameOver';
    retryChapter(world);
    expect(world.phase).toBe('playing');
    expect(world.page.index).toBe(0);
    expect(world.stats.score).toBe(0);
    expect(world.ink).toBe(GAME_CONFIG.maxInk);
  });

  it('tries a lost boss page again on its own, with at least the ink the chapter began with', () => {
    const world = midChapter();
    world.page.hasBoss = true;
    world.chapterStart.ink = 90;
    world.inkLost = { leaks: 30, mistakes: 10 };
    world.phase = 'gameOver';
    confirm(world);
    expect(world.phase).toBe('playing');
    expect(world.page.index).toBe(1);
    expect(world.stats.score).toBe(100);
    expect(world.ink).toBe(90);
    // The new try starts with a clean tally of where the ink went.
    expect(world.inkLost).toEqual({ leaks: 0, mistakes: 0 });

    // Reaching the boss with more ink than the chapter began with keeps it.
    const flush = midChapter();
    flush.page.hasBoss = true;
    flush.chapterStart.ink = 50;
    flush.phase = 'gameOver';
    retryAfterLoss(flush);
    expect(flush.ink).toBe(80);
  });

  it('still sends a lost ordinary Free Play page back to the chapter start', () => {
    const world = midChapter();
    world.mode = 'practice';
    world.phase = 'gameOver';
    expect(retriesPage(world)).toBe(false);
    retryAfterLoss(world);
    expect(world.page.index).toBe(0);
    expect(world.stats.score).toBe(0);
  });

  it('tries a lost Learn to Type page again on its own, with at least the chapter start ink', () => {
    const world = midChapter();
    world.mode = 'apprentice';
    world.pageStart.ink = 25;
    world.chapterStart.ink = 100;
    world.phase = 'gameOver';
    expect(retriesPage(world)).toBe(true);
    confirm(world);
    expect(world.phase).toBe('playing');
    expect(world.page.index).toBe(1);
    expect(world.stats.score).toBe(100);
    expect(world.ink).toBe(100);
  });

  it('starts every Learn to Type page with a full ink well, and no chapter refill', () => {
    const world = createWorld({ random: () => 0.5, makeContent: (keys) => createContentSource({ keys }) });
    startApprentice(world, 3);
    while (world.phase !== 'playing') confirm(world);
    // Page to page within the chapter.
    world.ink = 30;
    world.phase = 'pageCleared';
    confirm(world);
    expect(world.page.index).toBe(1);
    expect(world.ink).toBe(world.maxInk);
    // A lost page is retried with the full well it began with.
    world.ink = 0;
    stepWorld(world, 16);
    expect(world.phase).toBe('gameOver');
    confirm(world);
    expect(world.ink).toBe(world.maxInk);
    // The last page of the chapter: no "+ink" refill, the next chapter starts full.
    while ((world.phase as string) !== 'playing') confirm(world);
    world.page = createPage(world.difficulty, 3, world.page.pageCount - 1, world.content, 'apprentice');
    world.page.spawned = world.page.params.size;
    world.page.hasBoss = false;
    world.targets = [];
    world.ink = 40;
    stepWorld(world, 16);
    expect(world.phase).toBe('pageCleared');
    expect(world.inkRefilled).toBe(0);
    confirm(world);
    expect(world.page.chapter).toBe(4);
    expect(world.ink).toBe(world.maxInk);
  });

  it('carries ink from page to page in Free Play', () => {
    const world = playingWorld();
    world.ink = 30;
    world.phase = 'pageCleared';
    confirm(world);
    expect(world.page.index).toBe(1);
    expect(world.ink).toBe(30);
  });

  it('eases a Learn to Type page lost several times in a row, until it is cleared', () => {
    const world = createWorld({ random: () => 0.5, makeContent: (keys) => createContentSource({ keys }) });
    startApprentice(world, 12);
    while (world.phase !== 'playing') confirm(world);
    const full = { ...world.page.params };
    const e = GAME_CONFIG.apprentice.streakEase;
    const lose = () => {
      world.ink = 0;
      stepWorld(world, 16);
      expect(world.phase).toBe('gameOver');
      confirm(world);
    };
    for (let i = 1; i < e.afterLosses; i++) lose();
    expect(world.page.params.size).toBe(full.size);
    lose();
    expect(world.streakLosses).toBe(e.afterLosses);
    expect(world.page.params.size).toBeLessThan(full.size);
    expect(world.page.params.spawnIntervalMs).toBeGreaterThan(full.spawnIntervalMs);
    for (let i = 0; i < 20; i++) lose();
    expect(world.page.params.size).toBeGreaterThanOrEqual(Math.round(full.size * e.minShare));
    expect(world.page.params.maxOnScreen).toBeGreaterThanOrEqual(Math.min(e.minOnScreen, full.maxOnScreen));
    // Clearing the page resets the streak.
    world.targets = [];
    world.page.spawned = world.page.params.size;
    stepWorld(world, 16);
    expect(world.phase).toBe('pageCleared');
    expect(world.streakLosses).toBe(0);
  });

  it('quits to the menu, clearing the page', () => {
    const world = midChapter();
    world.phase = 'paused';
    quitToMenu(world);
    expect(world.phase).toBe('ready');
    expect(world.targets).toEqual([]);
    expect(world.selectedDifficulty).toBe(world.difficulty);
  });

  it('ignores restart and retry when there is nothing to restart', () => {
    const world = createWorld();
    restartPage(world);
    retryChapter(world);
    expect(world.phase).toBe('ready');
  });
});

describe('accented letters', () => {
  it('matches accented letters as single characters, even outside the BMP', () => {
    const world = playingWorld();
    const target = addTarget(world, 'été', 600, 0);
    for (const ch of 'été') typeChar(world, ch);
    expect(world.targets.includes(target)).toBe(false);
    expect(world.stats.errors).toBe(0);
  });

  it('counts a plain letter for an accented one as a mistake by default', () => {
    const world = playingWorld();
    addTarget(world, 'fête', 600, 0);
    typeChar(world, 'f');
    typeChar(world, 'e');
    expect(world.stats.errors).toBe(1);
  });

  it('a dead key then the wrong letter is a miss', () => {
    const world = playingWorld();
    addTarget(world, 'fête', 600, 0);
    typeChar(world, 'f');
    // ^ then a gives â, which isn't ê.
    typeChar(world, 'â');
    expect(world.stats.errors).toBe(1);
  });

  it('with Forgiving accents, e counts for ê, and the word keeps its accent', () => {
    const world = playingWorld();
    world.forgivingAccents = true;
    const target = addTarget(world, 'fête', 600, 0);
    for (const ch of 'fete') typeChar(world, ch);
    expect(world.targets.includes(target)).toBe(false);
    expect(target.text).toBe('fête');
    expect(world.stats.errors).toBe(0);
  });

  it('with Forgiving accents, a plain letter can lock onto a word starting with an accent', () => {
    const world = playingWorld();
    world.forgivingAccents = true;
    const target = addTarget(world, 'été', 600, 0);
    typeChar(world, 'e');
    expect(world.lockedId).toBe(target.id);
    expect(target.typed).toBe(1);
  });
});

describe('accent chapters', () => {
  it('are a short notebook with no boss that finishes after its last page', () => {
    const world = createWorld({ random: () => 0.5, keys: ['a', 'b', 'é'] });
    startAccents(world, 2, ['ç'], 'normal');
    expect(world.mode).toBe('accents');
    expect(world.phase).not.toBe('intro');
    expect(world.page.pageCount).toBe(GAME_CONFIG.accents.plan.length);
    expect(world.page.chapter).toBe(2);
    for (let i = 0; i < world.page.pageCount; i++) {
      expect(createPage('normal', 2, i, world.content, 'accents').hasBoss).toBe(false);
    }
    world.page = createPage('normal', 2, world.page.pageCount - 1, world.content, 'accents');
    expect(finishedNotebook(world)).toBe(true);
  });
});

describe('accent hint', () => {
  it('a miss on an accented letter marks that creature to show its keys', () => {
    const world = playingWorld();
    const target = addTarget(world, 'fête', 600, 0);
    typeChar(world, 'f');
    typeChar(world, 'e');
    expect(world.accentHint).toEqual({ targetId: target.id, char: 'ê', key: 'e' });
  });

  it('a miss on a plain letter doesn’t', () => {
    const world = playingWorld();
    addTarget(world, 'fête', 600, 0);
    typeChar(world, 'g');
    expect(world.accentHint).toBeNull();
  });
});
