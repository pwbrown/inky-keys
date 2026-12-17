/**
 * Holding creatures back (M39, REQUIREMENTS §13f). Every correct key stops
 * the creature it lands on for a moment, as in Typer Shark, so fast typing
 * holds it still; nothing shakes or squashes (milestone 30). Each word
 * finished on a crimson or violet creature, before its last, slides it back
 * towards the right. A ghost that slides back stays shown. Tuning in
 * GAME_CONFIG.pushBack.
 */
import { bossGroup } from './bosses';
import { GAME_CONFIG } from './config';
import { REVEALED_X, WORLD_WIDTH, estimateWidth, type Target, type World } from './world';

/** A correct key landed on `target`: hold it (and the rest of its boss) still for a moment. */
export function stall(world: World, target: Target): void {
  const p = GAME_CONFIG.pushBack;
  const ms = p.stallMs[world.difficulty] * (target.boss ? p.bossStallFactor : 1);
  const group = bossGroup(target);
  for (const t of world.targets) {
    // Restarted by each key, never added up.
    // A team creature's words (co-op) hold still together.
    if (t === target || (target.boss && t.boss && bossGroup(t) === group) || (target.team !== undefined && t.team === target.team)) t.stallMs = ms;
  }
}

/** A word was finished on a crimson or violet creature that has more to go: send it sliding back. */
export function knockBack(world: World, target: Target): void {
  // Bosses hold their ground, except the Doubler, whose parts are ordinary crimson and violet creatures.
  if ((target.boss && target.bossKind !== 'doubler') || target.bottle) return;
  target.knockPx = GAME_CONFIG.pushBack.knockbackPx;
  // A ghost's word was typed, so it was showing: sliding back past its reveal line mustn't hide it again.
  if (target.ghost) target.revealX = REVEALED_X;
  world.events.push({ type: 'knockback', target, fromX: target.x });
}

/** How far right a creature may slide: on the page, and behind anything further back in its lane. */
function furthestBack(world: World, target: Target): number {
  const width = estimateWidth(target, world.targetScale);
  let limit = WORLD_WIDTH - GAME_CONFIG.entry.marginPx - width;
  for (const other of world.targets) {
    if (other === target || other.lane !== target.lane || other.x <= target.x) continue;
    limit = Math.min(limit, other.x - width - GAME_CONFIG.entry.gapPx);
  }
  return Math.max(target.x, limit);
}

/**
 * Move a creature that isn't rushing in for one step. Returns false if it
 * moves on as usual (`speed` already includes the Paperweight).
 */
export function heldBack(world: World, target: Target, stepMs: number): boolean {
  if (target.knockPx && target.knockPx > 0) {
    // Ease out: most of the slide straight away, the last of it gently.
    const step = Math.max(1, target.knockPx * (1 - Math.exp((-GAME_CONFIG.pushBack.knockbackEase * stepMs) / 1000)));
    const limit = furthestBack(world, target);
    const move = Math.min(step, target.knockPx, limit - target.x);
    target.x += move;
    target.knockPx -= move;
    if (move < Math.min(step, target.knockPx + move)) {
      // Up against the right edge or the creature behind: the rest of the push becomes a hold,
      // as long as it would take to walk that far (the first crimson one is often still by the edge).
      const p = GAME_CONFIG.pushBack;
      const holdMs = target.speed > 0 ? Math.min(p.knockbackMaxHoldMs, (target.knockPx / target.speed) * 1000) : 0;
      target.stallMs = Math.max(target.stallMs ?? 0, holdMs);
      target.knockPx = 0;
    }
    if (target.knockPx < 0.5) target.knockPx = 0;
    return true;
  }
  if (target.stallMs && target.stallMs > 0) {
    target.stallMs = Math.max(0, target.stallMs - stepMs);
    return true;
  }
  return false;
}
