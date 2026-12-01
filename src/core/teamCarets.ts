/**
 * Teammates' carets in a Speed Test together (milestone 45, REQUIREMENTS
 * §13e). Each device hears where a teammate is about ten times a second, as
 * (ms after their "Go", characters typed right). Drawing the latest sample
 * would make the caret hop a few letters at a time, so it's drawn a little
 * behind real time (`GAME_CONFIG.race.caretDelayMs`), between the two samples
 * either side, where it glides like the pacing ghost (core/ghost.ts).
 *
 * Everyone's times run from "Go" on their own clock, so a sample means the
 * same on every device and no clock offset is needed. Mistakes must be fixed
 * in a test together, so a caret is always at its last correct character.
 * When samples stop (a teammate pauses, or their link stalls) the caret waits
 * at the last one, and it never jumps backwards: a caret that has to move back
 * eases there.
 */
import { GAME_CONFIG } from './config';

export interface CaretSample {
  /** ms after the teammate's "Go", on their clock. */
  ms: number;
  /** Characters typed right by then. */
  at: number;
}

/** One teammate's recent samples, oldest first. */
export interface CaretTrack {
  samples: CaretSample[];
  /** Where the caret was drawn last frame, in characters (fractional), or null before the first frame. */
  shown: number | null;
}

export const createTrack = (): CaretTrack => ({ samples: [], shown: null });

/** Adds a sample, if it's newer than the last; drops samples too old to be drawn. */
export function addSample(track: CaretTrack, sample: CaretSample, keepMs: number = GAME_CONFIG.race.caretKeepMs): void {
  const last = track.samples.at(-1);
  if (last && sample.ms <= last.ms) {
    // The same moment again (standings repeat the latest sample): keep the newer count.
    if (sample.ms === last.ms) last.at = sample.at;
    return;
  }
  track.samples.push({ ms: sample.ms, at: sample.at });
  const cutoff = sample.ms - keepMs;
  // Keep one sample before the cutoff, so there's always something to glide from.
  while (track.samples.length > 2 && track.samples[1]!.ms < cutoff) track.samples.shift();
}

/** Where the caret should be at `ms` (already delayed): between the samples either side, from (0, 0) at "Go". */
export function positionAt(samples: readonly CaretSample[], ms: number): number {
  if (ms <= 0 || samples.length === 0) return 0;
  let before: CaretSample = { ms: 0, at: 0 };
  for (const sample of samples) {
    if (sample.ms >= ms) {
      const span = sample.ms - before.ms;
      return span <= 0 ? sample.at : before.at + (sample.at - before.at) * ((ms - before.ms) / span);
    }
    before = sample;
  }
  // Past the newest sample: wait there for the next.
  return before.at;
}

/**
 * The caret to draw this frame, `nowMs` after this device's "Go". It follows
 * the delayed position with a little smoothing, so a late sample doesn't
 * make it stutter. Moving back is smoothed the same way, so it never jumps.
 */
export function caretFrame(
  track: CaretTrack,
  nowMs: number,
  frameMs: number,
  options: { delayMs?: number; smoothMs?: number; reducedMotion?: boolean } = {},
): number {
  const { delayMs = GAME_CONFIG.race.caretDelayMs, smoothMs = GAME_CONFIG.race.caretSmoothMs, reducedMotion = false } = options;
  const target = positionAt(track.samples, nowMs - delayMs);
  if (track.shown === null || reducedMotion || smoothMs <= 0) {
    track.shown = target;
    return target;
  }
  const k = 1 - Math.exp(-Math.max(0, frameMs) / smoothMs);
  track.shown += (target - track.shown) * k;
  // Close enough: settle on it, so a resting caret sits exactly on its letter.
  if (Math.abs(target - track.shown) < 0.01) track.shown = target;
  return track.shown;
}
