/**
 * The Speed Test together (REQUIREMENTS §13e: Ink Race in milestone 36,
 * either kind of test from milestone 45): 2–4 players on the same network
 * type one passage, or a timed test, side by side. Each player types with
 * Fair Copy's rules plus `mustFix` (mistakes must be fixed), so the first to
 * finish a passage wins, and a timed test ranks by net speed. The host keeps
 * this state and sends standings to everyone.
 *
 * Times are each racer's own: from "Go" on their clock, so a small clock
 * offset can't change who won. Progress carries that time too, so every
 * device can draw teammates' carets smoothly (core/teamCarets.ts).
 */
import { GAME_CONFIG } from './config';
import { accentMethod, howToType } from './accents';
import type { Language } from './languages';
import { PASSAGES, PassageDeck, drawPassages, timedChars, type Passage } from './fairCopy';
import { seeded } from './rng';
import type { KeyboardLayout, Platform } from '../content/layouts/types';

export interface RacerResult {
  ms: number;
  netWpm: number;
  /** 0..1. */
  accuracy: number;
  errors: number;
}

export interface Racer {
  id: string;
  /** Characters typed right from the start (Fair Copy's `correctPrefix`). */
  at: number;
  /** When `at` was reached: ms after "Go" on the racer's own clock. */
  ms: number;
  result: RacerResult | null;
  left: boolean;
}

/** What's being typed: one passage, or a timed test of passages dealt from `seed` (the same on every device). */
export type RaceTest = { kind: 'passage'; passageId: string } | { kind: 'timed'; seconds: number; seed: number };

export interface Race {
  test: RaceTest;
  lang: Language;
  /** The text's length in characters: a passage's finish line (a timed test's text is longer than anyone types). */
  length: number;
  /** When the countdown ends and typing starts, on the host's clock. */
  startAt: number;
  racers: Racer[];
}

export function createRace(test: RaceTest, lang: Language, length: number, startAt: number, ids: readonly string[]): Race {
  return { test, lang, length, startAt, racers: ids.map((id) => ({ id, at: 0, ms: 0, result: null, left: false })) };
}

const update = (race: Race, id: string, change: (r: Racer) => Racer): Race => ({
  ...race,
  racers: race.racers.map((r) => (r.id === id && !r.left && !r.result ? change(r) : r)),
});

/** A racer's progress at `ms` after their "Go". Older samples (they can arrive late) are ignored. */
export function applyProgress(race: Race, id: string, at: number, ms: number): Race {
  return update(race, id, (r) => (ms < r.ms ? r : { ...r, at: Math.max(0, Math.min(race.length, Math.round(at))), ms: Math.max(0, ms) }));
}

/** A racer is done. A passage ends at its finish line; a timed test where its time ran out (`at`). */
export function applyFinish(race: Race, id: string, result: RacerResult, at = race.length): Race {
  return update(race, id, (r) => ({ ...r, at: Math.max(0, Math.min(race.length, Math.round(at))), ms: result.ms, result }));
}

export function markLeft(race: Race, id: string): Race {
  return { ...race, racers: race.racers.map((r) => (r.id === id && !r.result ? { ...r, left: true } : r)) };
}

/**
 * Finishers first (a passage by time, a timed test by net speed), then those
 * still typing by progress, then those who left.
 */
export function standings(race: Pick<Race, 'test' | 'racers'>): Racer[] {
  const rank = (r: Racer) => (r.result ? 0 : r.left ? 2 : 1);
  const timed = race.test.kind === 'timed';
  const byResult = (a: RacerResult, b: RacerResult) => (timed ? b.netWpm - a.netWpm : a.ms - b.ms);
  return [...race.racers].sort(
    (a, b) => rank(a) - rank(b) || (a.result && b.result ? byResult(a.result, b.result) : 0) || b.at - a.at || a.id.localeCompare(b.id),
  );
}

/**
 * What a test together types, the same on every device: its one passage, or
 * a timed test's passages dealt from its seed in the words language. Null if
 * the passage isn't one this copy of the game has.
 */
export function racePassages(test: RaceTest, lang: Language, passages: readonly Passage[] = PASSAGES): Passage[] | null {
  if (test.kind === 'passage') {
    const passage = passages.find((p) => p.id === test.passageId);
    return passage ? [passage] : null;
  }
  const inLanguage = passages.filter((p) => p.lang === lang);
  if (inLanguage.length === 0) return null;
  return drawPassages(new PassageDeck(seeded(test.seed, 'timed'), inLanguage), timedChars(test.seconds));
}

/** How long a race can run: a passage's time limit, or a timed test's length and a moment for the last results to come in. */
export function raceLimitMs(test: RaceTest): number {
  return test.kind === 'timed' ? test.seconds * 1000 + GAME_CONFIG.race.timedGraceMs : GAME_CONFIG.race.maxMs;
}

/** Everyone has finished or left, or the race has run its time. */
export function isOver(race: Race, now: number): boolean {
  return race.racers.every((r) => r.result || r.left) || now - race.startAt >= raceLimitMs(race.test);
}

/**
 * Whether this player races with forgiving matching: some character in the
 * passage isn't on their own keyboard layout. Typing it the computer's way
 * (Mac Option keys, Windows' US-International setting) isn't asked for
 * mid-race, where there's no key help, so they'd be stuck on it.
 */
export function needsForgiving(text: string, layout: KeyboardLayout, platform: Platform): boolean {
  const computerMethod = accentMethod(layout, platform) !== 'layout';
  return [...new Set(text)].some((c) => {
    if (/^[\x20-\x7e\n]$/.test(c)) return false;
    return computerMethod || howToType(c, layout, platform) === null;
  });
}
