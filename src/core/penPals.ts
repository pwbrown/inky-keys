/**
 * Pen Pals (an active ability, GAME_CONFIG.abilities.penPals): for a few
 * seconds, helpers type creatures alongside the player. Grown from the
 * co-op demo bots (`?coop=demo`), but without co-op's rules: the page isn't
 * made bigger, there are no team words, tips still show, and the score stays
 * the player's own.
 *
 * Each Pal has a teammate's own fields (lock, runs, stats; coop.ts
 * PLAYER_FIELDS) and takes its turn the same way, swapped into the world for
 * the moment its key takes (`asPal`). Its events are tagged with its id, so
 * the ink flies from its Nib and the player's sounds and tips stay theirs.
 *
 * The rules that keep it a help, not a hijack:
 * - a Pal only goes for creatures at least `reachShare` of the way across
 *   the page from the right edge, so new arrivals are left to the player;
 * - nobody may start a creature someone else has locked (coop.ts mayStart),
 *   so a Pal never takes the player's word, nor the player a Pal's;
 * - a Pal never misses, and its runs never earn charges or refill ink.
 */
import { canStart } from './bosses';
import { GAME_CONFIG } from './config';
import { freshState, mayStart, put, take, type CoopPlayer, type PlayerState, type TaggedEvent } from './coop';
import { typeChar } from './input';
import { WORLD_WIDTH, isRevealed, type Target, type World } from './world';

export interface Pal extends CoopPlayer {
  state: PlayerState;
  /** Time until its next key (ms). */
  nextMs: number;
}

/** Every Pal's id starts with this (events tagged `by` a Pal). */
export const PAL_ID_PREFIX = 'pal';

/** The Pals' ink colours (storage/profiles.ts badges), in order. */
export const PAL_BADGES = ['teal', 'gold', 'crimson', 'moss'] as const;

/** Milliseconds between a Pal's keys at `wpm` (five characters a word), before jitter. */
export const keyInterval = (wpm: number) => 60_000 / (wpm * 5);

/** Whether a Pal may go for `target`: on the page, shown, and far enough across it. */
export function inPalReach(target: Target): boolean {
  const reach = GAME_CONFIG.abilities.penPals.reachShare;
  return !target.entering && isRevealed(target) && target.x <= WORLD_WIDTH * (1 - reach);
}

/** Pen Pals arrive (input.ts useAbility). Not in co-op, which has teammates of its own. */
export function startPals(world: World): void {
  const config = GAME_CONFIG.abilities.penPals;
  world.palsMs = config.durationMs;
  const interval = keyInterval(config.wpm);
  world.pals = Array.from({ length: config.pals }, (_, i) => ({
    id: `${PAL_ID_PREFIX}${i + 1}`,
    name: 'Pal',
    badge: PAL_BADGES[i % PAL_BADGES.length]!,
    state: freshState(),
    // Staggered, so they don't type in step.
    nextMs: interval * (0.5 + i * 0.5),
  }));
}

/** Pen Pals leave: their locks let go with them. */
export function endPals(world: World): void {
  world.palsMs = 0;
  world.pals = [];
}

/** Runs `fn` as Pal `pal`: its lock and runs are the world's for the moment, and the events it adds are tagged with it. */
export function asPal<T>(world: World, pal: Pal, fn: () => T): T {
  if (world.palTurn || world.coop) return fn();
  const from = world.events.length;
  world.palTurn = { id: pal.id, stash: take(world) };
  put(world, pal.state);
  try {
    return fn();
  } finally {
    // A Pal's runs earn nothing shared: no charges, no ink back.
    world.chargeRun = 0;
    world.cleanRun = 0;
    pal.state = take(world);
    put(world, world.palTurn.stash);
    world.palTurn = null;
    for (let i = from; i < world.events.length; i++) (world.events[i] as TaggedEvent).by = pal.id;
  }
}

/** The key Pal `pal` presses next: the next letter of what it has locked, or the first of the nearest creature in reach. */
export function palKey(world: World, pal: Pal): string | null {
  return asPal(world, pal, () => {
    const locked = world.targets.find((t) => t.id === world.lockedId);
    if (locked) {
      const at = locked.kind === 'runon' ? [...(locked.buffer ?? '')].length : locked.typed;
      return [...locked.text][at] ?? null;
    }
    let best: Target | null = null;
    for (const t of world.targets) {
      if (!inPalReach(t) || !canStart(world, t) || !mayStart(world, t)) continue;
      if (t.kind === 'runon' && t.buffer) continue;
      if (!best || t.x < best.x) best = t;
    }
    if (!best) return null;
    return [...best.text][best.kind === 'runon' ? 0 : best.typed] ?? null;
  });
}

/**
 * Once a step (world.ts stepWorld): Pen Pals run down, and each Pal types
 * when its next key is due. Uses the world's random numbers, so it repeats
 * in tests.
 */
export function stepPals(world: World, stepMs: number): void {
  if (world.pals.length === 0) return;
  world.palsMs = Math.max(0, world.palsMs - stepMs);
  if (world.palsMs === 0) {
    endPals(world);
    world.events.push({ type: 'abilityEnded', id: 'penPals' });
    return;
  }
  const config = GAME_CONFIG.abilities.penPals;
  const live = new Set(world.targets.map((t) => t.id));
  for (const pal of world.pals) {
    if (pal.state.lockedId !== null && !live.has(pal.state.lockedId)) pal.state.lockedId = null;
    pal.nextMs -= stepMs;
    if (pal.nextMs > 0) continue;
    pal.nextMs += keyInterval(config.wpm) * (1 - config.jitter + world.random() * 2 * config.jitter);
    const key = palKey(world, pal);
    if (key !== null) asPal(world, pal, () => typeChar(world, key));
  }
}
