import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from './config';
import { setCoop } from './coop';
import { useAbility, typeChar } from './input';
import { inPalReach, keyInterval, stepPals } from './penPals';
import { WORLD_WIDTH, createWorld, spawnTarget, stepWorld, type World } from './world';

const P = GAME_CONFIG.abilities.penPals;
const REACH_X = WORLD_WIDTH * (1 - P.reachShare);

function playingWorld(): World {
  const world = createWorld({ random: () => 0.5, keys: [...'abcdefghijklmnopqrstuvwxyz'] });
  world.phase = 'playing';
  world.charges = GAME_CONFIG.abilities.maxCharges;
  return world;
}

const word = (world: World, text: string, x: number, lane: number) =>
  spawnTarget(world, { kind: 'blotling', text, x, prevX: x, lane, entering: false })!;

/** Let the Pals type for `ms`, in game steps. */
const run = (world: World, ms: number) => {
  for (let t = 0; t < ms; t += 10) stepPals(world, 10);
};

describe('Pen Pals', () => {
  it('arrive for a while, then leave', () => {
    const world = playingWorld();
    expect(useAbility(world, 'penPals')).toBe(true);
    expect(world.pals).toHaveLength(P.pals);
    expect(world.charges).toBe(GAME_CONFIG.abilities.maxCharges - P.cost);
    // Only one lot at a time.
    expect(useAbility(world, 'penPals')).toBe(false);
    run(world, P.durationMs);
    expect(world.pals).toEqual([]);
    expect(world.events.some((e) => e.type === 'abilityEnded' && e.id === 'penPals')).toBe(true);
  });

  it('only go for creatures a third of the way across the page', () => {
    const world = playingWorld();
    const far = word(world, 'far', REACH_X + 20, 0);
    expect(inPalReach(far)).toBe(false);
    useAbility(world, 'penPals');
    run(world, 2000);
    expect(world.targets).toContain(far);
    expect(far.typed).toBe(0);
    const near = word(world, 'near', REACH_X - 20, 1);
    run(world, 2000);
    expect(world.targets).not.toContain(near);
    expect(world.targets).toContain(far);
  });

  it('never take the creature the player is typing, and earn the player nothing', () => {
    const world = playingWorld();
    const mine = word(world, 'inkwell', 300, 0);
    const theirs = word(world, 'pot', 500, 1);
    typeChar(world, 'i');
    expect(world.lockedId).toBe(mine.id);
    const score = world.stats.score;
    const charges = world.charges;
    useAbility(world, 'penPals');
    const from = world.events.length;
    run(world, keyInterval(P.wpm) * 8);
    expect(mine.typed).toBe(1);
    expect(world.targets).not.toContain(theirs);
    expect(world.lockedId).toBe(mine.id);
    expect(world.stats.score).toBe(score);
    expect(world.charges).toBe(charges - P.cost);
    // Their keys are tagged as theirs.
    expect(world.events.slice(from).filter((e) => e.type === 'progress').length).toBeGreaterThan(0);
    expect(world.events.slice(from).filter((e) => e.type === 'progress').every((e) => (e as { by?: string }).by?.startsWith('pal'))).toBe(true);
  });

  it('are not offered in co-op, which has teammates of its own', () => {
    const world = playingWorld();
    setCoop(world, { id: 'host', name: 'Host', badge: 'moss' }, [{ id: 'p1', name: 'Sam', badge: 'teal' }]);
    expect(useAbility(world, 'penPals')).toBe(false);
    expect(world.pals).toEqual([]);
  });
});

describe('the ability wheel slowing the game', () => {
  it('moves creatures and timers at its time scale', () => {
    const normal = playingWorld();
    const slowed = playingWorld();
    slowed.timeScale = GAME_CONFIG.abilities.wheel.timeScale;
    for (const world of [normal, slowed]) {
      world.page.params.size = 0;
      word(world, 'ink', 900, 0).speed = 100;
      world.slowMs = 0;
      useAbility(world, 'penPals');
      stepWorld(world, 1000);
    }
    const moved = (w: World) => 900 - w.targets[0]!.x;
    expect(moved(slowed)).toBeCloseTo(moved(normal) * GAME_CONFIG.abilities.wheel.timeScale, 5);
    expect(P.durationMs - slowed.palsMs).toBeCloseTo((P.durationMs - normal.palsMs) * GAME_CONFIG.abilities.wheel.timeScale, 5);
  });
});
