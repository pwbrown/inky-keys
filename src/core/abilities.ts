/**
 * Abilities (GAME_CONFIG.abilities): which exist, when each unlocks, and how
 * hard they are to earn on a given chapter. Using them lives in input.ts.
 */
import { GAME_CONFIG, type Difficulty } from './config';

export type AbilityId = 'blotter' | 'eraser' | 'paperweight' | 'highlighter' | 'blottingPaper' | 'penPals';

/** In unlock order. */
// The Eraser comes first: it asks nothing of a beginner. Then one power to press at a
// time, further apart each time, with the passive Blotting paper between them.
export const ABILITIES: readonly AbilityId[] = ['eraser', 'paperweight', 'blotter', 'blottingPaper', 'highlighter', 'penPals'];

/** Abilities the player fires with a key, spending charges. In key order: 1, 2, 3, 4 (and on the Enter wheel). */
export type ActiveAbility = 'paperweight' | 'highlighter' | 'blotter' | 'penPals';
export const ACTIVE_ABILITIES: readonly ActiveAbility[] = ['paperweight', 'highlighter', 'blotter', 'penPals'];

/** An active ability's number on the Enter wheel (1–4): its place in ACTIVE_ABILITIES, clockwise from the top. */
export const wheelNumber = (id: ActiveAbility): number => ACTIVE_ABILITIES.indexOf(id) + 1;

/** The ability a number key picks on the wheel, if any. */
export function wheelPick(key: string): ActiveAbility | null {
  return /^[1-9]$/.test(key) ? (ACTIVE_ABILITIES[Number(key) - 1] ?? null) : null;
}

/**
 * Learn to Type (and its accent chapters) fires a power with its number key
 * alone, no Enter to hold, while the course isn't teaching digits: none of
 * `keys` (the keys being practised) is a digit. Today that's the whole course.
 */
export function oneKeyPowers(mode: string, keys: readonly string[]): boolean {
  return (mode === 'apprentice' || mode === 'accents') && !keys.some((k) => /^\d$/.test(k));
}

/**
 * The power a key press fires on its own (see `oneKeyPowers`), or null to type
 * it as usual. `digit` is the number on the physical key (Digit3 → '3'), and
 * `char` what the layout typed there: a key being practised is always typed,
 * so AZERTY's é and è (on the 2 and 7 keys) still work in accent chapters.
 */
export function oneKeyPower(mode: string, keys: readonly string[], digit: string | null, char: string): ActiveAbility | null {
  if (!digit || !oneKeyPowers(mode, keys) || keys.includes(char) || keys.includes(char.toLowerCase())) return null;
  return wheelPick(digit);
}

export function isActive(id: AbilityId): id is ActiveAbility {
  return (ACTIVE_ABILITIES as readonly string[]).includes(id);
}

/** Charges an active ability costs on this difficulty. */
export function abilityCost(id: ActiveAbility, difficulty: Difficulty = 'normal'): number {
  const cost: number | Record<Difficulty, number> = GAME_CONFIG.abilities[id].cost;
  return typeof cost === 'number' ? cost : cost[difficulty];
}

/**
 * Abilities a player has: `chapterReached` is the furthest Apprentice chapter
 * they have opened (0-based) and `level` their player level. Either is enough,
 * so players who only use Practice still earn them. `seen` (the tips already
 * shown) keeps a power its card has handed over, so moving an unlock later
 * never takes one away.
 */
export function unlockedAbilities(chapterReached: number, level: number, seen: readonly string[] = []): AbilityId[] {
  return ABILITIES.filter((id) => {
    const { fromChapter, fromLevel } = GAME_CONFIG.abilities[id];
    return chapterReached >= fromChapter || level >= fromLevel || seen.includes(id);
  });
}

/** Which kinds of power a player has switched on (Settings, per player): passive ones, and ones fired from the wheel. */
export interface PowerSwitches {
  passive: boolean;
  triggered: boolean;
}

/** The unlocked abilities the player's switches leave on. */
export function enabledAbilities(unlocked: readonly AbilityId[], powers: PowerSwitches): AbilityId[] {
  return unlocked.filter((id) => (isActive(id) ? powers.triggered : powers.passive));
}

/** The ability that first unlocks on reaching this Apprentice chapter (0-based), if any. */
export function abilityUnlockedAt(chapter: number): AbilityId | null {
  return ABILITIES.find((id) => GAME_CONFIG.abilities[id].fromChapter === chapter) ?? null;
}

/** Correct keys in a row that earn one charge on this chapter (0-based) and difficulty. */
export function chargeKeys(chapter: number, difficulty: Difficulty = 'normal'): number {
  const { chargeKeys: c, chargeKeysFactor } = GAME_CONFIG.abilities;
  return Math.ceil(Math.min(c.max, c.base + c.perChapter * chapter) * chargeKeysFactor[difficulty]);
}

/** Correct keys in a row that re-arm the Eraser on this chapter (0-based). */
export function eraserKeys(chapter: number): number {
  const e = GAME_CONFIG.abilities.eraser;
  return Math.min(e.maxKeys, e.keys + e.keysPerChapter * chapter);
}
