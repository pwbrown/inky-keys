/**
 * Learn to Type's word pages keep to the player's own typing speed (milestone 49).
 *
 * The player's speed is measured in correct keys per minute of real time while
 * they're typing a word or words are waiting (world.ts `typingBusy`), so
 * waiting for the next word doesn't count against a fast player, and a page
 * that runs slower doesn't change what is measured.
 * A word page's demand is the letters it sends per minute at normal speed.
 * Tuning: GAME_CONFIG.apprentice.wordPace.
 */
import type { ContentSource } from '../content/contentSource';
import { GAME_CONFIG, type PageParams } from './config';
import { seeded } from './rng';
import { charCount } from './text';

/** Mean letters per word on a page of this complexity, from a sample drawn with its own seed. */
export function meanWordChars(content: Pick<ContentSource, 'nextWord'>, complexity: number, ...salt: readonly (string | number)[]): number {
  const { sampleWords } = GAME_CONFIG.apprentice.wordPace;
  const random = seeded(0, 'wordPace', ...salt);
  let letters = 0;
  for (let i = 0; i < sampleWords; i++) letters += charCount(content.nextWord(complexity, random));
  return letters / sampleWords;
}

/** Letters a page sends per minute at normal speed: one word every `spawnIntervalMs`. */
export function demandCpm(params: Pick<PageParams, 'spawnIntervalMs'>, meanChars: number): number {
  return params.spawnIntervalMs > 0 ? (meanChars * 60_000) / params.spawnIntervalMs : 0;
}

/**
 * How fast a word page runs for a player typing `typingCpm` (0 = not measured
 * yet): slow enough that it sends at most `headroom` × their speed, never
 * below `minScale`, never faster than normal.
 */
export function wordPaceScale(typingCpm: number, demand: number): number {
  const { headroom, minScale } = GAME_CONFIG.apprentice.wordPace;
  if (typingCpm <= 0 || demand <= 0) return 1;
  const scale = (headroom * typingCpm) / demand;
  return Math.min(1, Math.max(minScale, Math.round(scale * 100) / 100));
}

/**
 * The player's speed after a word page: `correct` keys typed over `busyMs` of
 * words on the page, blended into `typingCpm` (0 = the first measurement). A
 * page with too few keys to tell leaves it as it was.
 */
export function nextTypingCpm(typingCpm: number, correct: number, busyMs: number): number {
  const { minKeys, weight } = GAME_CONFIG.apprentice.wordPace;
  if (correct < minKeys || busyMs <= 0) return typingCpm;
  const page = correct / (busyMs / 60_000);
  const blended = typingCpm > 0 ? typingCpm * (1 - weight) + page * weight : page;
  return Math.round(blended * 10) / 10;
}
