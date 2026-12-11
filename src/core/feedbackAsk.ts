/**
 * The gentle "What do you think of Inky Keys?" (milestone 58): asked at two
 * moments at most, each once. On the card after Learn to Type's last Finale
 * it speaks to a grown-up and opens the website's feedback page; on the main
 * menu, once the player has played on enough different days, it opens the
 * feedback card. Off with "Show a tip", never in a L-Ink party, and the menu
 * line gives way to a "Did you know?" line. Rules only: `src/main.ts` gathers
 * the facts, shows the ask and keeps `FeedbackAskState` in the save.
 */
import { GAME_CONFIG } from './config';

export const FEEDBACK_ASKS = ['courseEnd', 'week'] as const;
export type FeedbackAskId = (typeof FEEDBACK_ASKS)[number];

/** Kept per player as `SaveData.feedbackAsk`. */
export interface FeedbackAskState {
  /** Different days played (a count, not a list of dates). */
  days: number;
  /** The last day played, as `localDay` writes it (YYYY-MM-DD), or null. */
  lastDay: string | null;
  /** Asks already shown or answered; each is asked once. */
  asked: FeedbackAskId[];
}

export const DEFAULT_FEEDBACK_ASK: FeedbackAskState = { days: 0, lastDay: null, asked: [] };

export function isFeedbackAskId(value: unknown): value is FeedbackAskId {
  return typeof value === 'string' && (FEEDBACK_ASKS as readonly string[]).includes(value);
}

/** The state after the player played on `day`: a new day adds one. */
export function notePlayDay(state: FeedbackAskState, day: string): FeedbackAskState {
  return state.lastDay === day ? state : { ...state, days: state.days + 1, lastDay: day };
}

/** The state after an ask was shown, answered or put away (or the player found the card in About). */
export function markAsked(state: FeedbackAskState, id: FeedbackAskId): FeedbackAskState {
  return state.asked.includes(id) ? state : { ...state, asked: [...state.asked, id] };
}

export interface AskFacts {
  /** The player has tips on (Settings › Help & hints). */
  tips: boolean;
  /** Playing alone (not in a L-Ink party). */
  solo: boolean;
}

/** Whether the card after Learn to Type's last Finale asks a grown-up. */
export function courseEndAsk(facts: AskFacts & { courseEnd: boolean }, state: FeedbackAskState): boolean {
  return facts.tips && facts.solo && facts.courseEnd && !state.asked.includes('courseEnd');
}

/** Whether the main menu asks: enough days played, and no "Did you know?" line in its place. */
export function menuAsk(facts: AskFacts & { otherLine: boolean }, state: FeedbackAskState): boolean {
  return facts.tips && facts.solo && !facts.otherLine && state.days >= GAME_CONFIG.feedbackAsk.days && !state.asked.includes('week');
}
