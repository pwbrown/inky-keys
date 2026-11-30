/**
 * The welcome a brand-new browser gets (M38, REQUIREMENTS §13f): a name and
 * ink colour, a keyboard and words language guessed from the browser, then
 * one question, "New to typing?", whose answer decides where the player
 * starts. Every answer only sets things the player can change later, so the
 * save format doesn't change.
 */
import { HOME_LAYOUTS } from '../content/layouts';
import type { LayoutId } from '../content/layouts/types';
import { GAME_CONFIG, type Difficulty } from './config';
import type { Language } from './languages';
import type { MechanicId } from './mechanics';

export const EXPERIENCES = ['new', 'some', 'fast'] as const;
/** "I'm new to typing", "I know my way around", "I type quickly". */
export type Experience = (typeof EXPERIENCES)[number];

export interface StartPlan {
  /** Learn to Type from chapter 1, or Free Play. */
  mode: 'apprentice' | 'practice';
  difficulty: Difficulty;
  /** The default letters (letters, capitals and space), or every key on the keyboard. */
  keys: 'default' | 'everything';
  /** Tips marked as seen, so they don't show. */
  skipTips: readonly MechanicId[];
}

export function startPlan(experience: Experience): StartPlan {
  return GAME_CONFIG.onboarding[experience];
}

/** The keyboard and words language to suggest: the menu language's own, which comes from the browser. */
export function guessSetup(menuLanguage: Language): { layout: LayoutId; wordsLanguage: Language } {
  return { layout: HOME_LAYOUTS[menuLanguage], wordsLanguage: menuLanguage };
}

/**
 * A browser that has never played: no list of players and no save. A browser
 * from before players existed has a save but no list, so it isn't new.
 */
export function isBrandNew(hasPlayerList: boolean, hasSave: boolean): boolean {
  return !hasPlayerList && !hasSave;
}

/** Links that bring their own first screen (a challenge, a transfer, Play together) skip the welcome. */
export function opensFromLink(hash: string): boolean {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  return ['c', 't', 'join', 'answer'].some((key) => params.has(key));
}
