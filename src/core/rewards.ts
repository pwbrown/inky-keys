/**
 * Ink earned (XP), levels, ranks and cosmetic unlocks: the reward loop that
 * makes progress visible over many sessions. Pure data and functions.
 * Tuning numbers are in GAME_CONFIG.rewards.
 */
import { GAME_CONFIG } from './config';
import { nextWindow, type HolidayLookId, type LookId } from './seasons';

export type NibStyle = 'classic' | 'quill' | 'brush' | 'gold';
export type SplatterColor = 'ink' | 'crimson' | 'violet' | 'teal' | 'gold';
export type PaperStyle = 'ruled' | 'graph' | 'parchment' | 'harvest' | 'winter' | 'confetti';
/** A hat for the Nib: everyday ones by level (milestone 60), holiday keepsakes by sticker (M26). */
export type HatStyle = 'none' | 'beret' | 'bowler' | 'topHat' | 'pilgrim' | 'santa' | 'party';

export interface Cosmetics {
  nib: NibStyle;
  splatter: SplatterColor;
  paper: PaperStyle;
  hat: HatStyle;
}

export const DEFAULT_COSMETICS: Cosmetics = { nib: 'classic', splatter: 'ink', paper: 'ruled', hat: 'none' };

export type CosmeticSlot = keyof Cosmetics;

/** How a cosmetic unlocks: at a level, or with a sticker (the holiday ones). */
export type Unlock = number | { sticker: string };

/**
 * Level each cosmetic unlocks at. Spread out, with gaps growing, so each
 * new thing is something to work toward (most levels unlock nothing).
 * Holiday keepsakes come with the holiday stickers instead, and stay forever.
 */
export const UNLOCKS: { [S in CosmeticSlot]: Record<Cosmetics[S], Unlock> } = {
  nib: { classic: 1, quill: 4, brush: 8, gold: 14 },
  splatter: { ink: 1, crimson: 2, violet: 5, teal: 10, gold: 16 },
  paper: { ruled: 1, graph: 6, parchment: 12, harvest: { sticker: 'harvestHelper' }, winter: { sticker: 'snowScribe' }, confetti: { sticker: 'countdown' } },
  hat: { none: 1, beret: 3, bowler: 9, topHat: 18, pilgrim: { sticker: 'harvestHelper' }, santa: { sticker: 'snowScribe' }, party: { sticker: 'countdown' } },
};

/**
 * A holiday's set for the Desk's Holidays tab (milestone 60): what its sticker
 * brings, in calendar order. Holiday things live only on that tab.
 */
export interface HolidaySet {
  look: HolidayLookId;
  sticker: string;
  hat: HatStyle;
  paper: PaperStyle;
}

export const HOLIDAY_SETS: readonly HolidaySet[] = [
  { look: 'newYear', sticker: 'countdown', hat: 'party', paper: 'confetti' },
  { look: 'thanksgiving', sticker: 'harvestHelper', hat: 'pilgrim', paper: 'harvest' },
  { look: 'christmas', sticker: 'snowScribe', hat: 'santa', paper: 'winter' },
];

/** Whether an item belongs to a holiday set (shown on the Holidays tab, not with the everyday things). */
export function isHolidayItem(slot: CosmeticSlot, item: string): boolean {
  return HOLIDAY_SETS.some((set) => (slot === 'hat' && set.hat === item) || (slot === 'paper' && set.paper === item));
}

/** A slot's everyday items, in unlock order: the ones that come with levels. */
export function everydayItems<S extends CosmeticSlot>(slot: S): Cosmetics[S][] {
  return (Object.keys(UNLOCKS[slot]) as Cosmetics[S][]).filter((item) => !isHolidayItem(slot, item));
}

/**
 * What the Nib and page wear: the saved choice, or, with "Wear the calendar"
 * on, the set of the holiday `look` is in, if its sticker is earned. After the
 * holiday the saved choice comes back by itself.
 */
export function wornCosmetics(saved: Cosmetics, look: LookId | null, wearCalendar: boolean, stickers: Iterable<string>): Cosmetics {
  const set = calendarSet(look, wearCalendar, stickers);
  return set ? { ...saved, hat: set.hat, paper: set.paper } : saved;
}

/** The holiday set "Wear the calendar" puts on now, or null. */
export function calendarSet(look: LookId | null, wearCalendar: boolean, stickers: Iterable<string>): HolidaySet | null {
  if (!wearCalendar || !look) return null;
  const set = HOLIDAY_SETS.find((s) => s.look === look);
  return set && [...stickers].includes(set.sticker) ? set : null;
}

/**
 * The Holidays tab's folded line: how many sets aren't earned yet, and the
 * next one to come (`now` while its holiday is on), by when its window starts.
 */
export function lockedSets(stickers: Iterable<string>, today: Date): { count: number; next: { look: HolidayLookId; now: boolean; start: Date } | null } {
  const owned = [...stickers];
  const locked = HOLIDAY_SETS.filter((set) => !owned.includes(set.sticker));
  let next: { look: HolidayLookId; now: boolean; start: Date } | null = null;
  for (const set of locked) {
    const w = nextWindow(set.look, today);
    if (w && (!next || w.start < next.start)) next = { look: set.look, now: w.start <= today, start: w.start };
  }
  return { count: locked.length, next };
}

export type Rank = 'scribbler' | 'doodler' | 'scribe' | 'penman' | 'calligrapher' | 'illuminator' | 'master';

/** Rank by level: the title that grows with you. */
export const RANKS: readonly { rank: Rank; from: number }[] = [
  { rank: 'scribbler', from: 1 },
  { rank: 'doodler', from: 3 },
  { rank: 'scribe', from: 5 },
  { rank: 'penman', from: 8 },
  { rank: 'calligrapher', from: 12 },
  { rank: 'illuminator', from: 17 },
  { rank: 'master', from: 23 },
];

/** Total ink needed to reach `level` (level 1 needs none). Each level's gap grows by 2 × `levelStep`. */
export function inkForLevel(level: number): number {
  const n = Math.max(0, level - 1);
  return GAME_CONFIG.rewards.levelStep * n * (n + 1);
}

export function levelForInk(ink: number): number {
  let level = 1;
  while (inkForLevel(level + 1) <= ink) level++;
  return level;
}

export function rankForLevel(level: number): Rank {
  let current: Rank = 'scribbler';
  for (const r of RANKS) if (level >= r.from) current = r.rank;
  return current;
}

/** Progress toward the next level: ink so far in this level, and how much it takes. */
export function levelProgress(ink: number): { level: number; into: number; needed: number } {
  const level = levelForInk(ink);
  const start = inkForLevel(level);
  return { level, into: ink - start, needed: inkForLevel(level + 1) - start };
}

/** Ink earned for a cleared page: a share of its score, plus a bonus per star. */
export function inkForPage(pageScore: number, stars = 0): number {
  const r = GAME_CONFIG.rewards;
  return Math.max(0, Math.round(pageScore * r.inkPerScore)) + stars * r.inkPerStar;
}

/** Bonus ink for completing the Apprentice notebook. */
export const NOTEBOOK_BONUS = GAME_CONFIG.rewards.notebookBonus;

/** `stickers`: the ids of stickers the player has. */
export function isUnlocked<S extends CosmeticSlot>(slot: S, item: Cosmetics[S], level: number, stickers: Iterable<string> = []): boolean {
  const rule = (UNLOCKS[slot] as Record<string, Unlock>)[item];
  if (rule === undefined) return false;
  return typeof rule === 'number' ? level >= rule : [...stickers].includes(rule.sticker);
}

const allUnlocks = (): { slot: CosmeticSlot; item: string; rule: Unlock }[] =>
  (Object.keys(UNLOCKS) as CosmeticSlot[]).flatMap((slot) =>
    Object.entries(UNLOCKS[slot] as Record<string, Unlock>).map(([item, rule]) => ({ slot, item, rule })),
  );

/** Everything unlocked by reaching `to` that wasn't unlocked at `from`. */
export function newUnlocks(from: number, to: number): { slot: CosmeticSlot; item: string }[] {
  return allUnlocks()
    .filter(({ rule }) => typeof rule === 'number' && rule > from && rule <= to)
    .map(({ slot, item }) => ({ slot, item }));
}

/** Everything these newly earned stickers unlock. */
export function stickerUnlocks(stickers: readonly string[]): { slot: CosmeticSlot; item: string }[] {
  return allUnlocks()
    .filter(({ rule }) => typeof rule !== 'number' && stickers.includes(rule.sticker))
    .map(({ slot, item }) => ({ slot, item }));
}
