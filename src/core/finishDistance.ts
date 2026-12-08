/**
 * Finish distance (milestone 48): how far a word had come when the player
 * finished it, from where it appeared (the right edge, 0) to the red margin
 * (1). Losses and leaks only show a page is too hard; a player who finishes
 * words just after they appear, page after page, finds it too easy. It will
 * decide when The Snob unlocks.
 */
import type { Stats } from './stats';
import { MARGIN_X, WORLD_WIDTH, type Target } from './world';

/** Where a word at `x` is, from 0 (the right edge or beyond) to 1 (the margin or past it). */
export function finishPoint(x: number): number {
  const along = (WORLD_WIDTH - x) / (WORLD_WIDTH - MARGIN_X);
  return Math.min(1, Math.max(0, along));
}

/**
 * Does finishing this target say how quick the player is? Words the player
 * defends against do; ink bottles (a bonus to catch) and bosses (which move
 * by their own rules) don't.
 */
export function countsForFinish(target: Pick<Target, 'bottle' | 'boss'>): boolean {
  return !target.bottle && !target.boss;
}

/** Note a word finished at `x`. */
export function recordFinish(stats: Pick<Stats, 'finishSum' | 'finishCount'>, x: number): void {
  stats.finishSum += finishPoint(x);
  stats.finishCount++;
}

/** The mean finish point, or null when no word counted. */
export function meanFinish(stats: Pick<Stats, 'finishSum' | 'finishCount'>): number | null {
  return stats.finishCount > 0 ? stats.finishSum / stats.finishCount : null;
}
