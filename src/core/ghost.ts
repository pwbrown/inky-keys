/**
 * A pacing ghost for the Speed Test (M40, REQUIREMENTS §13f), like the
 * world-record line in a swimming race. Only a run's time is kept, not its
 * keystrokes: the ghost glides along the text at that run's average speed,
 * steadily, from your first key. It's offered on the result card, to copy
 * the same text again against it, and lasts only while the test is open.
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

/** The quicker of two paces on the same text (characters per millisecond), keeping the first on a tie. */
export function quicker(a: Pace | null, b: Pace): Pace {
  return a && a.chars / a.ms >= b.chars / b.ms ? a : b;
}
