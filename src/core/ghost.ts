/**
 * A pacing ghost for the Speed Test (M40, REQUIREMENTS §13f), like the
 * world-record line in a swimming race. Only a run's time is kept, not its
 * keystrokes: the ghost glides along the text at that run's average speed,
 * steadily, from your first key. Your saved best is raced: on each passage,
 * and in each timed test (milestone 46), so it lasts after the window closes.
 */
/** A finished run's pace: how many characters were on the page, in how long. */
export interface Pace {
  chars: number;
  ms: number;
  /** Net words a minute, for the label. */
  wpm: number;
}

/** The pace of a finished run, or null if there's nothing to pace (no time, or nothing typed). */
export function paceOf(chars: number, ms: number, wpm: number): Pace | null {
  return chars > 0 && ms > 0 ? { chars, ms, wpm } : null;
}

/** Where the ghost is `elapsedMs` after the first key: a steady glide that stops at the end of the run. */
export function pacePosition(pace: Pace, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0;
  return Math.min(pace.chars, (pace.chars * elapsedMs) / pace.ms);
}

/**
 * The ghost of a saved best, or null if it can't be raced. A timed test's
 * best from before paces were kept (version 18) glides at its net speed.
 */
export function savedPace(best: { wpm: number; pace?: { chars: number; ms: number } } | undefined, seconds: number | null): Pace | null {
  if (!best) return null;
  if (best.pace) return paceOf(best.pace.chars, best.pace.ms, best.wpm);
  return seconds === null ? null : paceOf(Math.round((best.wpm * 5 * seconds) / 60), seconds * 1000, best.wpm);
}
