/**
 * Steady WPM (2.47.0): a Speed Test speed that one lucky or unlucky run
 * doesn't swing. The mean net speed of the player's last few runs of the
 * same kind of test, once there are enough of them.
 */
import { GAME_CONFIG } from './config';

export interface RecentRun {
  /** Net words per minute. */
  wpm: number;
  /** ISO timestamp. */
  at: string;
}

/** The mean of the last `runs` net speeds, or null with fewer than `minRuns`. */
export function steadyWpm(recent: readonly RecentRun[], config = GAME_CONFIG.fairCopy.steady): number | null {
  return steadyOf(recent, config)?.wpm ?? null;
}

/** Steady WPM and how many runs it's the mean of (up to `runs`), or null with fewer than `minRuns`. */
export function steadyOf(recent: readonly RecentRun[], config = GAME_CONFIG.fairCopy.steady): { wpm: number; runs: number } | null {
  const last = recent.slice(-config.runs);
  if (last.length < config.minRuns) return null;
  return { wpm: last.reduce((sum, run) => sum + run.wpm, 0) / last.length, runs: last.length };
}

/** Add a run to the list, keeping only as many as Steady WPM reads. */
export function pushRecent(recent: readonly RecentRun[], run: RecentRun, config = GAME_CONFIG.fairCopy.steady): RecentRun[] {
  return [...recent, run].slice(-config.runs);
}
