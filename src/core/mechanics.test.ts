import { describe, expect, it } from 'vitest';
import { US_QWERTY } from '../content/layouts/us-qwerty';
import { apprenticeKeys, bossOrder } from './campaign';
import { abilityCost } from './abilities';
import { GAME_CONFIG } from './config';
import { confirm, startApprentice, startPractice } from './input';
import { MAX_BRIEFINGS, MECHANICS, TIP_STYLE, guidedSpawn, mechanicsForPage, pendingBriefings, tipForEvent } from './mechanics';
import { createPage, createWorld, stepWorld, type World } from './world';

const LETTERS = [...'abcdefghijklmnopqrstuvwxyz;', ' '];

function apprentice(chapter: number, page = 0, abilities: World['abilities'] = []): World {
  const world = createWorld({ random: () => 0.5, keys: LETTERS, abilities });
  world.mode = 'apprentice';
  world.page = createPage('normal', chapter, page, world.content, 'apprentice');
  // The chapter's own keys, for what the page can show (content stays broad so fixed-random spawns never stall).
  world.keys = apprenticeKeys(US_QWERTY, chapter);
  return world;
}

describe('mechanicsForPage', () => {
  it('starts with just the basics', () => {
    expect(mechanicsForPage(apprentice(0))).toEqual(['basics']);
  });

  it('adds Scrawlers on the first word page', () => {
    const world = apprentice(0, 2);
    expect(world.page.params.kind).toBe('blotling');
    expect(mechanicsForPage(world)).toEqual(['basics', 'blotling', 'combo', 'recovery']);
  });

  it('follows the rules for when tougher things arrive', () => {
    const firstWith = (id: string) => {
      for (let chapter = 0; chapter < 27; chapter++) {
        const pages = createPage('normal', chapter, 0, undefined, 'apprentice').pageCount;
        for (let page = 0; page < pages; page++) if (mechanicsForPage(apprentice(chapter, page)).includes(id as never)) return chapter;
      }
      return -1;
    };
    // The first boss comes once the basics are learned; each boss is taught the first time it comes.
    expect(firstWith(GAME_CONFIG.boss.order[0]!)).toBe(GAME_CONFIG.boss.fromApprenticeChapter);
    expect(firstWith('doubler')).toBe(GAME_CONFIG.boss.fromApprenticeChapter + bossOrder('apprentice').indexOf('doubler'));
    // Learn to Type leaves out the Spill and the Night Writer, so their tips never come there.
    expect(firstWith('spill')).toBe(-1);
    expect(firstWith('lamp')).toBe(-1);
    expect(firstWith('mistakes')).toBe(GAME_CONFIG.mistakes.fromApprenticeChapter);
    expect(firstWith('runon')).toBe(GAME_CONFIG.sprinkles.runon.fromApprenticeChapter);
    expect(firstWith('crimson')).toBeGreaterThan(0);
    expect(firstWith('violet')).toBeGreaterThan(firstWith('crimson'));
  });

  it('never teaches ink-costing mistakes on Relaxed', () => {
    const world = apprentice(20);
    world.difficulty = 'relaxed';
    expect(mechanicsForPage(world)).not.toContain('mistakes');
  });

  it('includes unlocked abilities, in teaching order', () => {
    const got = mechanicsForPage(apprentice(3, 0, ['eraser', 'blotter']));
    expect(got.slice(-2)).toEqual(['eraser', 'blotter']);
    expect(got).toEqual(MECHANICS.filter((id) => got.includes(id)));
  });
});

describe('the spacebar briefing', () => {
  const practice = (keys: string[]) => {
    const world = createWorld({ random: () => 0.5, keys, abilities: [] });
    world.page = createPage('normal', 0, 0, world.content);
    return world;
  };

  it('comes the first time a drip page can show ␣', () => {
    const world = practice(LETTERS);
    expect(world.page.params.kind).toBe('drip');
    expect(mechanicsForPage(world).slice(0, 2)).toEqual(['basics', 'space']);
    expect(mechanicsForPage(practice([...'asdf']))).not.toContain('space');
  });

  it('sends a lone space drip for its guided try', () => {
    expect(guidedSpawn('space')).toMatchObject({ kind: 'drip', text: ' ' });
  });

  it('reaches the Apprentice course once space is learned', () => {
    const space = US_QWERTY.lessons.findIndex((keys) => keys.includes(' '));
    expect(mechanicsForPage(apprentice(space - 1))).not.toContain('space');
    expect(mechanicsForPage(apprentice(space))).toContain('space');
  });
});

describe('briefings', () => {
  it('show only what is new, a few cards a page', () => {
    const world = apprentice(0, 2);
    expect(MAX_BRIEFINGS).toBe(5);
    expect(pendingBriefings(world, [])).toEqual(['basics', 'blotling']);
    expect(pendingBriefings(world, [], 1)).toEqual(['basics']);
    expect(pendingBriefings(world, ['basics'])).toEqual(['blotling']);
    // Runs and winning ink back are taught when they happen, not on a card.
    expect(pendingBriefings(world, ['basics', 'blotling'])).toEqual([]);
    expect(pendingBriefings(world, [...MECHANICS])).toEqual([]);
  });

  it('are skipped when tips are off', () => {
    const world = createWorld({ random: () => 0.5, keys: LETTERS });
    startPractice(world);
    expect(world.phase).toBe('playing');
  });

  it('come before the page, then mark what was shown as seen', () => {
    const world = createWorld({ random: () => 0.5, keys: LETTERS, abilities: [] });
    world.tips = true;
    startApprentice(world, 0);
    expect(world.phase).toBe('intro');
    confirm(world);
    expect(world.phase).toBe('briefing');
    expect(world.briefing).toEqual(['basics']);
    confirm(world);
    expect(world.phase).toBe('playing');
    expect(world.seenMechanics).toEqual(['basics']);
  });

  it('hand over a new ability ready to try', () => {
    const world = createWorld({ random: () => 0.5, keys: LETTERS, abilities: ['blotter', 'eraser'] });
    world.tips = true;
    world.seenMechanics = MECHANICS.filter((id) => id !== 'blotter' && id !== 'eraser');
    startPractice(world);
    // The Eraser works by itself, so it's taught by a toast the first time it does.
    expect(world.briefing).toEqual(['blotter']);
    confirm(world);
    expect(world.charges).toBe(abilityCost('blotter', world.difficulty));
  });

  it('teach a tougher creature by the note on its guided try, with no card', () => {
    const world = apprentice(8, 0);
    world.tips = true;
    world.seenMechanics = MECHANICS.filter((id) => TIP_STYLE[id] !== 'note');
    expect(mechanicsForPage(world)).toContain('crimson');
    world.phase = 'intro';
    confirm(world);
    expect(world.phase).toBe('playing');
    expect(world.guide?.id).toBe('crimson');
    expect(world.seenMechanics).toContain('crimson');
  });
});

describe('toast tips', () => {
  const target = {} as never;
  it('come from what happens in play', () => {
    expect(tipForEvent({ type: 'comboStep', multiplier: 2 })).toBe('combo');
    expect(tipForEvent({ type: 'error', key: 'a', targetId: null, pointsLost: 5, inkLost: 1 })).toBe('mistakes');
    expect(tipForEvent({ type: 'error', key: 'a', targetId: null, pointsLost: 5, inkLost: 0 })).toBeNull();
    expect(tipForEvent({ type: 'inkRestored', amount: 1, source: 'streak' })).toBe('recovery');
    expect(tipForEvent({ type: 'bottleSpawned', target })).toBe('bottle');
    expect(tipForEvent({ type: 'eraserUsed', key: 'a', targetId: null })).toBe('eraser');
    expect(tipForEvent({ type: 'shieldUsed', target })).toBe('blottingPaper');
    expect(tipForEvent({ type: 'teamSpawned', target })).toBe('team');
    expect(tipForEvent({ type: 'clashForgiven', key: 'a' })).toBe('clash');
    expect(tipForEvent({ type: 'locked', targetId: 1 })).toBeNull();
  });

  it('cover every mechanic that is not on a card or a note', () => {
    const taught = new Set(['comboStep', 'error', 'inkRestored', 'bottleSpawned', 'eraserUsed', 'shieldUsed', 'teamSpawned', 'clashForgiven']);
    // The ability wheel's toast comes from the app (main.ts), when Enter is tapped with a choice of powers,
    // and so does the one-key power's, when a number fires one.
    expect(MECHANICS.filter((id) => TIP_STYLE[id] === 'toast' && id !== 'wheel' && id !== 'oneKey').length).toBe(taught.size);
  });
});

describe('guided first try', () => {
  it('sends the new creature alone and slowed, and holds the page until it is dealt with', () => {
    const world = apprentice(0, 2);
    world.tips = true;
    world.seenMechanics = ['basics'];
    world.phase = 'intro';
    confirm(world);
    expect(world.briefing).toContain('blotling');
    confirm(world);
    expect(world.guide?.id).toBe('blotling');

    stepWorld(world, 16);
    expect(world.targets).toHaveLength(1);
    const first = world.targets[0]!;
    expect(first.kind).toBe('blotling');
    expect(first.speed).toBeLessThan(world.page.params.speed);
    expect(world.events.some((e) => e.type === 'guide')).toBe(true);

    // Nothing else arrives while it's on the page…
    for (let i = 0; i < 200; i++) stepWorld(world, 16);
    expect(world.targets).toEqual([first]);

    // …and the page carries on once it's gone.
    world.targets = [];
    for (let i = 0; i < 400 && world.targets.length === 0; i++) stepWorld(world, 16);
    expect(world.guide).toBeNull();
    expect(world.targets.length).toBeGreaterThan(0);
  });

  it('gives a crimson creature two lives', () => {
    const world = apprentice(8, 0);
    world.phase = 'briefing';
    world.briefing = ['crimson'];
    confirm(world);
    stepWorld(world, 16);
    expect(world.targets[0]?.lives).toBe(2);
  });
});
