/**
 * Hidden features the game points out (milestone 57): which there are, and
 * when each fits. A note on a chapter's end card names one that fits the
 * moment, at most one a chapter, each only once; the main menu's "Did you
 * know?" line (57c) names one not yet named or used. Both stay quiet while
 * the player has tips turned off. Rules only: `src/main.ts` gathers the facts,
 * shows the note and keeps `DiscoveryState` in the save.
 */
import type { GameMode } from './campaign';
import type { Difficulty } from './config';

/** In the order they're offered when more than one fits. */
export const DISCOVERIES = ['powersOff', 'anotherLayout', 'layoutRequest'] as const;
export type DiscoveryId = (typeof DISCOVERIES)[number];

/** Which features were named to this player, and which they found and used themselves. */
export interface DiscoveryState {
  named: DiscoveryId[];
  used: DiscoveryId[];
  /** The player has picked another keyboard layout at least once (for "My layout isn't here"). */
  changedLayout: boolean;
}

export const DEFAULT_DISCOVERIES: DiscoveryState = { named: [], used: [], changedLayout: false };

export function isDiscoveryId(value: unknown): value is DiscoveryId {
  return typeof value === 'string' && (DISCOVERIES as readonly string[]).includes(value);
}

/** What the end of a chapter looks like, for `cardDiscovery`. */
export interface ChapterEndFacts {
  mode: GameMode;
  difficulty: Difficulty;
  /** Playing alone (not in a L-Ink party). */
  solo: boolean;
  /** The player has tips on (Settings › Help & hints). */
  tips: boolean;
  /** Either kind of power is switched on. */
  powersOn: boolean;
  /** Learn to Type's whole course has been finished. */
  courseFinished: boolean;
}

/** Whether a feature fits the end of this chapter. `layoutRequest` is for the menu line only. */
function fitsChapterEnd(id: DiscoveryId, f: ChapterEndFacts): boolean {
  const freePlay = f.mode === 'practice';
  switch (id) {
    case 'powersOff':
      return freePlay && f.powersOn && (f.difficulty === 'hard' || f.difficulty === 'expert');
    case 'anotherLayout':
      return f.courseFinished || (freePlay && f.difficulty === 'expert');
    case 'layoutRequest':
      return false;
  }
}

/** The feature to name on this chapter's end card, or null. */
export function cardDiscovery(facts: ChapterEndFacts, state: DiscoveryState): DiscoveryId | null {
  if (!facts.tips || !facts.solo) return null;
  return DISCOVERIES.find((id) => !state.named.includes(id) && !state.used.includes(id) && fitsChapterEnd(id, facts)) ?? null;
}

/** The state after a feature was named on a card or the menu. */
export function markNamed(state: DiscoveryState, id: DiscoveryId): DiscoveryState {
  return state.named.includes(id) ? state : { ...state, named: [...state.named, id] };
}

/** The state after the player used a feature (it's never named after that). */
export function markUsed(state: DiscoveryState, id: DiscoveryId): DiscoveryState {
  return state.used.includes(id) ? state : { ...state, used: [...state.used, id] };
}

/** What the main menu knows about the player, for `menuDiscovery` (milestone 57c). */
export interface MenuFacts {
  tips: boolean;
  powersOn: boolean;
  courseFinished: boolean;
  /** Has played Free Play on Hard or Expert. */
  playedHard: boolean;
  /** Has played Free Play on Expert. */
  playedExpert: boolean;
}

/** Whether a feature fits the main menu's "Did you know?" line, from what the player has done. */
function fitsMenu(id: DiscoveryId, f: MenuFacts, state: DiscoveryState): boolean {
  switch (id) {
    case 'powersOff':
      return f.powersOn && f.playedHard;
    case 'anotherLayout':
      return f.courseFinished || f.playedExpert;
    case 'layoutRequest':
      return state.changedLayout;
  }
}

/**
 * The feature for the main menu's "Did you know?" line, or null. It stays
 * until the player opens it or puts it away (`markNamed`), or uses it.
 */
export function menuDiscovery(facts: MenuFacts, state: DiscoveryState): DiscoveryId | null {
  if (!facts.tips) return null;
  return DISCOVERIES.find((id) => !state.named.includes(id) && !state.used.includes(id) && fitsMenu(id, facts, state)) ?? null;
}
