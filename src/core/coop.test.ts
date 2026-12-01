import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from './config';
import { byPlayers, lockedByOthers, locks, removeTeammate, setCoop, teamChance, teamScore, type TaggedEvent } from './coop';
import { cycleLockAs, typeChar, typeCharAs } from './input';
import { createWorld, spawnTarget, spawnTeam, stepWorld, type World } from './world';

const ADA = { id: 'host', name: 'Ada', badge: 'teal' };
const SAM = { id: 'p1', name: 'Sam', badge: 'gold' };
const KIT = { id: 'p2', name: 'Kit', badge: 'crimson' };

function coopWorld(players = [SAM]): World {
  const world = createWorld({ random: () => 0.5, keys: ['a', 'b', 'c'] });
  world.phase = 'playing';
  setCoop(world, ADA, players);
  return world;
}

const add = (world: World, text: string, x: number, lane: number) =>
  spawnTarget(world, { text, x, prevX: x, lane, kind: text.length > 1 ? 'blotling' : 'drip' })!;

describe('co-op Free Play', () => {
  it('gives each player their own lock, and a first letter skips one a teammate has', () => {
    const world = coopWorld();
    const near = add(world, 'abc', 300, 0);
    const far = add(world, 'acb', 700, 1);
    typeChar(world, 'a');
    expect(world.lockedId).toBe(near.id);
    typeCharAs(world, 'p1', 'a');
    expect(locks(world).get('p1')).toBe(far.id);
    // The local player's lock is untouched by the teammate's key.
    expect(world.lockedId).toBe(near.id);
    expect(lockedByOthers(world)).toEqual(new Set([far.id]));
  });

  it('credits keys and points to whoever typed them, and adds them up for the team', () => {
    const world = coopWorld();
    add(world, 'a', 300, 0);
    add(world, 'b', 400, 1);
    typeChar(world, 'a');
    typeCharAs(world, 'p1', 'b');
    typeCharAs(world, 'p1', 'c'); // a miss
    const sam = world.coop!.teammates[0]!.state;
    expect(world.stats).toMatchObject({ correct: 1, errors: 0, destroyed: 1 });
    expect(sam.stats).toMatchObject({ correct: 1, errors: 1, destroyed: 1 });
    expect(world.stats.hitKeys).toEqual({ a: 1 });
    expect(sam.stats.hitKeys).toEqual({ b: 1 });
    expect(teamScore(world)).toBe(world.stats.score + sam.stats.score);
  });

  it('tags what a teammate caused, so the renderer can flick ink from their Nib', () => {
    const world = coopWorld();
    add(world, 'ab', 300, 0);
    typeChar(world, 'a');
    world.events.length = 0;
    add(world, 'ba', 500, 1);
    typeCharAs(world, 'p1', 'b');
    const events = world.events as TaggedEvent[];
    expect(events.map((e) => [e.type, e.by])).toEqual([
      ['locked', 'p1'],
      ['progress', 'p1'],
    ]);
  });

  it('shares the ink: a teammate’s mistake costs the same well', () => {
    const world = coopWorld();
    world.page.chapter = 9;
    add(world, 'a', 300, 0);
    const before = world.ink;
    typeCharAs(world, 'p1', 'c');
    expect(world.ink).toBeLessThanOrEqual(before);
    expect(world.events.find((e) => e.type === 'error')).toMatchObject({ by: 'p1' });
  });

  it('Tab only moves among creatures nobody else has', () => {
    const world = coopWorld();
    const a = add(world, 'ab', 300, 0);
    const b = add(world, 'ba', 400, 1);
    const c = add(world, 'ca', 500, 2);
    typeChar(world, 'a');
    cycleLockAs(world, 'p1');
    expect(locks(world).get('p1')).toBe(b.id);
    cycleLockAs(world, 'p1');
    expect(locks(world).get('p1')).toBe(c.id);
    cycleLockAs(world, 'p1');
    expect(locks(world).get('p1')).toBe(b.id);
    expect(world.lockedId).toBe(a.id);
  });

  it('lets go of a lock when its creature leaves the page', () => {
    const world = coopWorld();
    const t = add(world, 'ab', 300, 0);
    typeCharAs(world, 'p1', 'a');
    world.targets = world.targets.filter((x) => x !== t);
    stepWorld(world, 16);
    expect(locks(world).get('p1')).toBeNull();
  });
});

describe('team creatures', () => {
  it('bring one word per player on every other lane, moving as one', () => {
    const world = coopWorld([SAM, KIT]);
    expect(spawnTeam(world)).toBe(true);
    const parts = world.targets;
    expect(world.events.filter((e) => e.type === 'teamSpawned')).toHaveLength(1);
    expect(parts.map((t) => t.owner)).toEqual(['host', 'p1', 'p2']);
    expect(new Set(parts.map((t) => t.team)).size).toBe(1);
    const lanes = parts.map((t) => t.lane);
    const gap = GAME_CONFIG.coop.laneGap;
    expect(lanes).toEqual([lanes[0], lanes[0]! + gap, lanes[0]! + 2 * gap]);
    for (let i = 0; i < 200; i++) stepWorld(world, 16);
    expect(new Set(world.targets.map((t) => Math.round(t.x))).size).toBe(1);
  });

  it('only let each word be typed by its owner, with a bonus for the last one', () => {
    const world = coopWorld();
    spawnTeam(world);
    for (const t of world.targets) Object.assign(t, { x: 400, prevX: 400, entering: false });
    const [mine, sams] = world.targets;
    mine!.text = 'ab';
    sams!.text = 'ab';
    typeChar(world, 'a');
    expect(world.lockedId).toBe(mine!.id);
    typeChar(world, 'b');
    expect(world.targets).toEqual([sams]);
    expect(world.events.some((e) => e.type === 'teamDone')).toBe(false);
    // The local player can't start Sam's word.
    typeChar(world, 'a');
    expect(world.lockedId).toBeNull();
    typeCharAs(world, 'p1', 'a');
    typeCharAs(world, 'p1', 'b');
    expect(world.targets).toEqual([]);
    const done = world.events.find((e) => e.type === 'teamDone') as TaggedEvent & { points: number };
    expect(done).toMatchObject({ by: 'p1', points: GAME_CONFIG.coop.teamBonus });
  });

  it('hold still together when any word is typed', () => {
    const world = coopWorld();
    spawnTeam(world);
    for (const t of world.targets) Object.assign(t, { x: 600, prevX: 600, entering: false });
    const sams = world.targets[1]!;
    typeCharAs(world, 'p1', sams.text[0]!);
    expect(world.targets.every((t) => (t.stallMs ?? 0) > 0)).toBe(true);
  });

  it('never come when playing alone', () => {
    const world = createWorld({ random: () => 0.5, keys: ['a', 'b'] });
    expect(spawnTeam(world)).toBe(false);
  });
});

describe('no drip pages together', () => {
  it('swaps drip pages for Scrawler pages in co-op Free Play, and leaves solo alone', async () => {
    const { startPractice } = await import('./input');
    const solo = createWorld({ random: () => 0.5, keys: [...'abcdefghijklmnopqrstuvwxyz'] });
    startPractice(solo);
    expect(solo.page.params.kind).toBe('drip');
    const together = createWorld({ random: () => 0.5, keys: [...'abcdefghijklmnopqrstuvwxyz'] });
    setCoop(together, ADA, [SAM]);
    startPractice(together);
    expect(together.page.params.kind).toBe('blotling');
    expect(together.coop).not.toBeNull();
  });
});

describe('clash grace', () => {
  it('forgives a first letter a teammate just used to lock that creature', () => {
    const world = coopWorld();
    add(world, 'abc', 300, 0);
    typeCharAs(world, 'p1', 'a');
    typeChar(world, 'a');
    expect(world.stats.errors).toBe(0);
    expect(world.events.some((e) => e.type === 'error')).toBe(false);
    // Said once, as a toast (core/mechanics.ts 'clash').
    expect(world.events.at(-1)).toEqual({ type: 'clashForgiven', key: 'a' });
  });

  it('only for a moment, and only for the letter the teammate used', () => {
    const world = coopWorld();
    add(world, 'abc', 300, 0);
    typeCharAs(world, 'p1', 'a');
    typeChar(world, 'b');
    expect(world.stats.errors).toBe(1);
    for (let ms = 0; ms <= GAME_CONFIG.coop.clashGraceMs + 20; ms += 16) stepWorld(world, 16);
    typeChar(world, 'a');
    expect(world.stats.errors).toBe(2);
  });

  it('never forgives your own key typed again', () => {
    const world = coopWorld();
    add(world, 'a', 300, 0);
    typeChar(world, 'a'); // pops it
    typeChar(world, 'a'); // nothing left: your own slip, not a clash
    expect(world.stats.errors).toBe(1);
  });
});

describe('leaving', () => {
  it('passes a leaving teammate’s team words to the host, and goes solo when nobody is left', () => {
    const world = coopWorld([SAM, KIT]);
    spawnTeam(world);
    removeTeammate(world, 'p1');
    expect(world.targets.map((t) => t.owner)).toEqual(['host', 'host', 'p2']);
    expect(world.coop!.teammates.map((m) => m.id)).toEqual(['p2']);
    removeTeammate(world, 'p2');
    expect(world.coop).toBeNull();
  });
});

describe('tuned by how many play', () => {
  it('picks the setting for the team size, the nearest one for more', () => {
    const table = { 2: 0.3, 3: 0.25, 4: 0.2 };
    expect(byPlayers(table, 2)).toBe(0.3);
    expect(byPlayers(table, 4)).toBe(0.2);
    expect(byPlayers(table, 6)).toBe(0.2);
  });

  it('brings team creatures less often in bigger teams, and fills bigger pages', async () => {
    const { startPractice } = await import('./input');
    const keys = [...'abcdefghijklmnopqrstuvwxyz'];
    const pageFor = (players: typeof SAM[]) => {
      const world = createWorld({ random: () => 0.5, keys });
      if (players.length > 0) setCoop(world, ADA, players);
      startPractice(world);
      return world;
    };
    const two = pageFor([SAM]);
    const three = pageFor([SAM, KIT]);
    expect(teamChance(three)).toBeLessThan(teamChance(two));
    expect(three.page.params.size).toBeGreaterThan(two.page.params.size);
    expect(three.page.params.maxOnScreen).toBeGreaterThanOrEqual(two.page.params.maxOnScreen);
  });
});
