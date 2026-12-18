import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COSMETICS,
  HOLIDAY_SETS,
  RANKS,
  UNLOCKS,
  calendarSet,
  everydayItems,
  inkForLevel,
  inkForPage,
  isUnlocked,
  levelForInk,
  levelProgress,
  lockedSets,
  newUnlocks,
  rankForLevel,
  stickerUnlocks,
  wornCosmetics,
  type Unlock,
} from './rewards';
import { CALENDAR_HOLIDAYS } from './seasons';
import { isStickerId } from './stickers';

describe('levels', () => {
  it('start at level 1 and need more ink each level', () => {
    expect(inkForLevel(1)).toBe(0);
    expect(inkForLevel(2)).toBe(200);
    expect(inkForLevel(3)).toBe(600);
    expect(inkForLevel(4) - inkForLevel(3)).toBeGreaterThan(inkForLevel(3) - inkForLevel(2));
    expect(levelForInk(0)).toBe(1);
    expect(levelForInk(199)).toBe(1);
    expect(levelForInk(200)).toBe(2);
    expect(levelForInk(10000)).toBeGreaterThan(9);
  });

  it('report progress within a level', () => {
    expect(levelProgress(300)).toEqual({ level: 2, into: 100, needed: 400 });
  });

  it('earn ink from score and stars', () => {
    expect(inkForPage(940)).toBe(94);
    expect(inkForPage(940, 3)).toBe(139);
    expect(inkForPage(-5)).toBe(0);
  });
});

describe('ranks and unlocks', () => {
  it('rank up with level', () => {
    expect(rankForLevel(1)).toBe('scribbler');
    expect(rankForLevel(5)).toBe('scribe');
    expect(rankForLevel(99)).toBe('master');
    expect(RANKS[0]?.from).toBe(1);
  });

  it('start with one of each cosmetic unlocked', () => {
    for (const slot of Object.keys(UNLOCKS) as (keyof typeof UNLOCKS)[]) {
      expect(Object.values(UNLOCKS[slot])).toContain(1);
    }
    expect(isUnlocked('nib', 'classic', 1)).toBe(true);
    expect(isUnlocked('nib', 'gold', 13)).toBe(false);
  });

  it('spread unlocks out: never more than one per level, and none for most levels', () => {
    const levels = Object.values(UNLOCKS)
      .flatMap((items) => Object.values(items as Record<string, Unlock>))
      .filter((l): l is number => typeof l === 'number' && l > 1);
    expect(new Set(levels).size).toBe(levels.length);
    expect(Math.max(...levels)).toBeGreaterThanOrEqual(14);
  });

  it('list what a level-up unlocks', () => {
    expect(newUnlocks(1, 4)).toEqual([
      { slot: 'nib', item: 'quill' },
      { slot: 'splatter', item: 'crimson' },
      { slot: 'hat', item: 'beret' },
    ]);
    expect(newUnlocks(5, 5)).toEqual([]);
    expect(newUnlocks(6, 7)).toEqual([]);
  });

  it('give holiday keepsakes with their stickers, never by level', () => {
    expect(newUnlocks(1, 100).some(({ item }) => ['pilgrim', 'santa', 'harvest', 'winter'].includes(item))).toBe(false);
    expect(stickerUnlocks(['harvestHelper'])).toEqual([
      { slot: 'paper', item: 'harvest' },
      { slot: 'hat', item: 'pilgrim' },
    ]);
    expect(stickerUnlocks(['snowScribe', 'firstPage'])).toEqual([
      { slot: 'paper', item: 'winter' },
      { slot: 'hat', item: 'santa' },
    ]);
    expect(isUnlocked('hat', 'santa', 99)).toBe(false);
    expect(isUnlocked('hat', 'santa', 1, ['snowScribe'])).toBe(true);
    expect(isUnlocked('hat', 'none', 1)).toBe(true);
  });

  it('only use stickers that exist for keepsakes', () => {
    for (const items of Object.values(UNLOCKS)) {
      for (const rule of Object.values(items as Record<string, Unlock>)) {
        if (typeof rule !== 'number') expect(isStickerId(rule.sticker), rule.sticker).toBe(true);
      }
    }
  });
});

describe('the Desk in tabs (milestone 60)', () => {
  it('keeps holiday things off the everyday lists', () => {
    expect(everydayItems('hat')).toEqual(['none', 'beret', 'bowler', 'topHat']);
    expect(everydayItems('paper')).toEqual(['ruled', 'graph', 'parchment']);
    expect(everydayItems('nib')).toEqual(['classic', 'quill', 'brush', 'gold']);
  });

  it('gives every holiday set the keepsakes its sticker unlocks, in calendar order', () => {
    for (const set of HOLIDAY_SETS) {
      expect(UNLOCKS.hat[set.hat]).toEqual({ sticker: set.sticker });
      expect(UNLOCKS.paper[set.paper]).toEqual({ sticker: set.sticker });
    }
    const order = CALENDAR_HOLIDAYS.map((look) => look.id);
    const looks = HOLIDAY_SETS.map((set) => order.indexOf(set.look));
    expect([...looks].sort((a, b) => a - b)).toEqual(looks);
  });

  it('wears the holiday set with Wear the calendar on, once earned', () => {
    const mine = { ...DEFAULT_COSMETICS, hat: 'beret' as const, nib: 'quill' as const };
    expect(wornCosmetics(mine, 'christmas', true, ['snowScribe'])).toEqual({ ...mine, hat: 'santa', paper: 'winter' });
    expect(wornCosmetics(mine, 'christmas', false, ['snowScribe'])).toBe(mine);
    expect(wornCosmetics(mine, 'christmas', true, [])).toBe(mine);
    expect(wornCosmetics(mine, 'winter', true, ['snowScribe'])).toBe(mine);
    expect(wornCosmetics(mine, null, true, ['snowScribe'])).toBe(mine);
    expect(calendarSet('thanksgiving', true, ['harvestHelper'])?.hat).toBe('pilgrim');
  });

  it('folds locked sets into a count and names the next', () => {
    const dec18 = new Date(2026, 11, 18, 15);
    expect(lockedSets([], dec18)).toEqual({ count: 3, next: { look: 'christmas', now: true, start: new Date(2026, 11, 1) } });
    // Christmas earned: New Year is next, on Dec 31.
    expect(lockedSets(['snowScribe'], dec18).next).toMatchObject({ look: 'newYear', now: false, start: new Date(2026, 11, 31) });
    const jan = lockedSets(['snowScribe', 'countdown'], new Date(2027, 0, 5));
    expect(jan.count).toBe(1);
    expect(jan.next).toMatchObject({ look: 'thanksgiving', now: false, start: new Date(2027, 10, 11) });
    expect(lockedSets(['snowScribe', 'harvestHelper', 'countdown'], dec18)).toEqual({ count: 0, next: null });
  });
});
