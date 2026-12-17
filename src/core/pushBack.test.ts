import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from './config';
import { spawnBoss } from './bosses';
import { typeChar } from './input';
import { MARGIN_X, WORLD_WIDTH, createWorld, estimateWidth, isRevealed, pastMargin, spawnTarget, stepWorld, type World } from './world';

function playingWorld(): World {
  const world = createWorld({ random: () => 0.5, keys: [...'abcdefghijklmnopqrstuvwxyz'] });
  world.phase = 'playing';
  // Nothing else arrives while a test runs.
  world.page.spawned = world.page.params.size;
  return world;
}

const STEP = 10;
const run = (world: World, ms: number) => {
  for (let t = 0; t < ms; t += STEP) stepWorld(world, STEP);
};
const stallMs = (world: World) => GAME_CONFIG.pushBack.stallMs[world.difficulty];

describe('the margin', () => {
  it('only counts a creature once all of it is past the line', () => {
    const world = playingWorld();
    const t = spawnTarget(world, { kind: 'drip', text: 'a', x: MARGIN_X - 10, prevX: MARGIN_X - 10, lane: 0, speed: 0 })!;
    expect(pastMargin(t, world.targetScale)).toBe(false);
    stepWorld(world, STEP);
    expect(world.targets).toContain(t);
    expect(world.stats.leaks).toBe(0);

    t.x = MARGIN_X - estimateWidth(t, world.targetScale);
    stepWorld(world, STEP);
    expect(world.targets).not.toContain(t);
    expect(world.stats.leaks).toBe(1);
  });

  it('puts a note on the first creature to come close, once ever', () => {
    const world = playingWorld();
    world.tips = true;
    const far = spawnTarget(world, { kind: 'drip', text: 'a', x: 900, prevX: 900, lane: 0, speed: 0 })!;
    stepWorld(world, STEP);
    expect(world.marginNote).toBeNull();
    const near = spawnTarget(world, { kind: 'drip', text: 'b', x: MARGIN_X + GAME_CONFIG.marginNotePx - 10, prevX: 0, lane: 1, speed: 0 })!;
    stepWorld(world, STEP);
    expect(world.marginNote).toBe(near.id);
    expect(world.seenMechanics).toContain('margin');
    expect(world.events.some((e) => e.type === 'marginNote')).toBe(true);
    expect(far.id).not.toBe(near.id);
  });

  it('leaves the margin note out when tips are off', () => {
    const world = playingWorld();
    world.tips = false;
    spawnTarget(world, { kind: 'drip', text: 'b', x: MARGIN_X + 20, prevX: MARGIN_X + 20, lane: 1, speed: 0 });
    stepWorld(world, STEP);
    expect(world.marginNote).toBeNull();
  });

  it('can still be typed while it is crossing', () => {
    const world = playingWorld();
    const t = spawnTarget(world, { kind: 'drip', text: 'a', x: MARGIN_X - 20, prevX: MARGIN_X - 20, lane: 0, speed: 0 })!;
    typeChar(world, 'a');
    expect(world.targets).not.toContain(t);
    expect(world.stats.leaks).toBe(0);
  });
});

describe('typing push-back', () => {
  it('holds a creature still for a moment after each correct key', () => {
    const world = playingWorld();
    const t = spawnTarget(world, { kind: 'blotling', text: 'inkwell', x: 600, prevX: 600, lane: 0, speed: 100 })!;
    typeChar(world, 'i');
    run(world, stallMs(world) - STEP);
    expect(t.x).toBe(600);
    run(world, 100);
    expect(t.x).toBeLessThan(600);
  });

  it('restarts with each key rather than adding up', () => {
    const world = playingWorld();
    const t = spawnTarget(world, { kind: 'blotling', text: 'inkwell', x: 600, prevX: 600, lane: 0, speed: 100 })!;
    typeChar(world, 'i');
    run(world, 50);
    typeChar(world, 'n');
    expect(t.stallMs).toBe(stallMs(world));
    run(world, stallMs(world) + 50);
    expect(t.x).toBeLessThan(600);
  });

  it('holds still for good when keys come faster than the stall', () => {
    const world = playingWorld();
    const t = spawnTarget(world, { kind: 'blotling', text: 'inkwell', x: 600, prevX: 600, lane: 0, speed: 100 })!;
    for (const ch of 'inkwel') {
      typeChar(world, ch);
      run(world, stallMs(world) - 2 * STEP);
    }
    expect(t.x).toBe(600);
  });

  it('does nothing for a wrong key', () => {
    const world = playingWorld();
    const t = spawnTarget(world, { kind: 'blotling', text: 'inkwell', x: 600, prevX: 600, lane: 0, speed: 100 })!;
    typeChar(world, 'i');
    run(world, stallMs(world) + STEP);
    const x = t.x;
    typeChar(world, 'q');
    run(world, 50);
    expect(t.x).toBeLessThan(x);
  });

  it('holds a whole Squid still together, for a shorter time', () => {
    const world = playingWorld();
    const body = spawnBoss(world, 'squid');
    const segments = world.targets.filter((t) => t.bossKind === 'squid');
    expect(segments.length).toBeGreaterThan(1);
    for (const t of segments) {
      t.entering = false;
      t.x -= 700;
    }
    const head = segments.find((t) => t.partOf === body.id)!;
    typeChar(world, [...head.text][0]!);
    expect(world.lockedId).toBe(head.id);
    const expected = stallMs(world) * GAME_CONFIG.pushBack.bossStallFactor;
    for (const t of segments) expect(t.stallMs).toBe(expected);
  });

  it('is shorter on harder difficulties', () => {
    const s = GAME_CONFIG.pushBack.stallMs;
    expect(s.relaxed).toBeGreaterThan(s.normal);
    expect(s.normal).toBeGreaterThan(s.hard);
    expect(s.hard).toBeGreaterThan(s.expert);
  });
});

describe('word knockback', () => {
  it('slides a crimson creature back after its first word, easing out', () => {
    const world = playingWorld();
    const t = spawnTarget(world, { kind: 'blotling', text: 'ink', lives: 2, x: 500, prevX: 500, lane: 0, speed: 0 })!;
    for (const ch of 'ink') typeChar(world, ch);
    expect(world.events.some((e) => e.type === 'knockback')).toBe(true);
    stepWorld(world, STEP);
    const first = t.x - 500;
    expect(first).toBeGreaterThan(0);
    run(world, 1500);
    expect(t.x).toBeCloseTo(500 + GAME_CONFIG.pushBack.knockbackPx, 0);
    // Most of it straight away, the rest gently.
    expect(first).toBeGreaterThan(GAME_CONFIG.pushBack.knockbackPx / 20);
  });

  it('never slides off the page or into the creature behind it', () => {
    const world = playingWorld();
    const edge = WORLD_WIDTH - GAME_CONFIG.entry.marginPx;
    const near = spawnTarget(world, { kind: 'blotling', text: 'ink', lives: 3, x: edge - 120, prevX: edge - 120, lane: 0, speed: 0 })!;
    for (const ch of 'ink') typeChar(world, ch);
    run(world, 1500);
    expect(near.x + estimateWidth(near, world.targetScale)).toBeLessThanOrEqual(edge + 0.01);

    // Room for only 30 of its 90 pixels before it would crowd the drip behind it.
    const front = spawnTarget(world, { kind: 'blotling', text: 'pen', lives: 2, x: 400, prevX: 400, lane: 1, speed: 0 })!;
    for (const ch of 'pen') typeChar(world, ch);
    const room = 30;
    const behindX = 400 + estimateWidth(front, world.targetScale) + GAME_CONFIG.entry.gapPx + room;
    spawnTarget(world, { kind: 'drip', text: 'z', x: behindX, prevX: behindX, lane: 1, speed: 0 });
    run(world, 1500);
    expect(front.x).toBeCloseTo(400 + room, 0);
  });

  it('holds a creature by the right edge instead, when there is no room to slide', () => {
    // The first crimson creature, slowed for its guided try, is often finished just after it comes onto the page.
    const world = playingWorld();
    const edge = WORLD_WIDTH - GAME_CONFIG.entry.marginPx;
    const t = spawnTarget(world, { kind: 'blotling', text: 'ink', lives: 2, x: 0, prevX: 0, lane: 0, speed: 60 })!;
    for (const ch of 'ink') typeChar(world, ch);
    // Now carrying its second word, right up against the edge.
    t.x = edge - estimateWidth(t, world.targetScale);
    const x = t.x;
    run(world, 1000);
    expect(t.x).toBeCloseTo(x, 0);
    // As long as walking the push back would take, then it carries on.
    run(world, (GAME_CONFIG.pushBack.knockbackPx / 60) * 1000);
    expect(t.x).toBeLessThan(x);
  });

  it('never holds for long, however slow the creature', () => {
    const world = playingWorld();
    const edge = WORLD_WIDTH - GAME_CONFIG.entry.marginPx;
    const t = spawnTarget(world, { kind: 'blotling', text: 'ink', lives: 2, x: 0, prevX: 0, lane: 0, speed: 5 })!;
    for (const ch of 'ink') typeChar(world, ch);
    t.x = edge - estimateWidth(t, world.targetScale);
    stepWorld(world, STEP);
    expect(t.stallMs).toBeLessThanOrEqual(GAME_CONFIG.pushBack.knockbackMaxHoldMs);
  });

  it('keeps a ghost shown once its word has shown, though it slides back past the line', () => {
    const world = playingWorld();
    // Typed quickly, just after its word showed.
    const t = spawnTarget(world, { kind: 'blotling', text: 'ink', lives: 2, ghost: true, revealX: 600, x: 590, prevX: 590, lane: 0, speed: 0 })!;
    // Something else on the page, so the lone-ghost rule doesn't show it anyway.
    spawnTarget(world, { kind: 'drip', text: 'z', x: 900, prevX: 900, lane: 1, speed: 0 });
    expect(isRevealed(t)).toBe(true);
    for (const ch of 'ink') typeChar(world, ch);
    run(world, 1500);
    expect(t.x).toBeGreaterThan(600);
    expect(isRevealed(t)).toBe(true);
  });

  it('leaves plain creatures where they are when beaten', () => {
    const world = playingWorld();
    spawnTarget(world, { kind: 'blotling', text: 'ink', lives: 1, x: 500, prevX: 500, lane: 0, speed: 0 });
    for (const ch of 'ink') typeChar(world, ch);
    expect(world.events.some((e) => e.type === 'knockback')).toBe(false);
  });
});

describe('an empty page', () => {
  it('brings the next creature soon after the last one goes', () => {
    const world = createWorld({ random: () => 0.5, keys: [...'abcdefghijklmnopqrstuvwxyz'], difficulty: 'relaxed' });
    world.phase = 'playing';
    world.page.spawnTimerMs = world.page.params.spawnIntervalMs;
    expect(world.page.params.spawnIntervalMs).toBeGreaterThan(GAME_CONFIG.emptyPageSpawnMs * 2);
    const before = world.page.spawned;
    run(world, GAME_CONFIG.emptyPageSpawnMs + STEP);
    expect(world.page.spawned).toBe(before + 1);
  });

  it('keeps the usual gap while something is still on the page', () => {
    const world = playingWorld();
    world.page.spawned = 0;
    spawnTarget(world, { kind: 'drip', text: 'a', x: 900, prevX: 900, lane: 0, speed: 0 });
    world.page.spawnTimerMs = world.page.params.spawnIntervalMs;
    run(world, GAME_CONFIG.emptyPageSpawnMs + STEP);
    expect(world.page.spawned).toBe(0);
  });
});
