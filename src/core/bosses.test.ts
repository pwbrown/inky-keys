import { describe, expect, it } from 'vitest';
import { createContentSource } from '../content/contentSource';
import { aboutToSquirt, bossWordCount, canStart, squidGuards } from './bosses';
import { GAME_CONFIG, type BossKind } from './config';
import { typeChar, useBlotter } from './input';
import { MARGIN_X, WORLD_WIDTH, createPage, createWorld, estimateWidth, pageDone, pageTotal, spawnBoss, stepWorld, type Target, type World } from './world';

/** A small seeded random source, so runs repeat but never get stuck on one value. */
function seeded(seed = 7): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

function bossWorld(kind: BossKind): { world: World; boss: Target } {
  const world = createWorld({ random: seeded(), content: createContentSource({ keys: [...'abcdefghijklmnopqrstuvwxyz'] }) });
  world.phase = 'playing';
  world.page.hasBoss = true;
  world.page.bossKind = kind;
  // No ordinary spawns: just the boss.
  world.page.spawned = world.page.params.size;
  const boss = spawnBoss(world);
  return { world, boss };
}

/** Let everything finish rushing in. */
function settle(world: World): void {
  for (let i = 0; i < 200 && world.targets.some((t) => t.entering); i++) stepWorld(world, 16);
}

const type = (world: World, text: string) => {
  for (const ch of text) typeChar(world, ch);
};

describe('the Spill', () => {
  /** Step until the Spill drips, and return the drip (or undefined). */
  const nextDrip = (world: World): Target | undefined => {
    world.events.length = 0;
    for (let ms = 0; ms < GAME_CONFIG.boss.spill.dripMs * 2; ms += 50) {
      stepWorld(world, 50);
      const e = world.events.find((ev) => ev.type === 'spillDrip');
      if (e && e.type === 'spillDrip') return e.drip;
    }
    return undefined;
  };

  it('drips crimson while violet, plain while crimson, and stops once plain', () => {
    const { world, boss } = bossWorld('spill');
    settle(world);
    boss.speed = 0;
    const crimson = nextDrip(world);
    expect(crimson?.kind).toBe('drip');
    expect(crimson?.lives).toBe(2);
    expect(crimson!.x).toBeGreaterThan(boss.x);
    expect(GAME_CONFIG.boss.spill.dripLanes).toContain(crimson!.lane - boss.lane);
    type(world, boss.text);
    expect(boss.lives).toBe(2);
    expect(nextDrip(world)?.lives).toBe(1);
    type(world, boss.text);
    expect(boss.lives).toBe(1);
    expect(nextDrip(world)).toBeUndefined();
  });

  it('is defeated with its last word, and its drips are left to clear', () => {
    const { world, boss } = bossWorld('spill');
    settle(world);
    boss.speed = 0;
    expect(nextDrip(world)).toBeDefined();
    world.events.length = 0;
    for (let life = 0; life < GAME_CONFIG.boss.lives; life++) type(world, boss.text);
    expect(world.targets).not.toContain(boss);
    expect(world.events.some((e) => e.type === 'bossDefeated')).toBe(true);
    expect(world.targets.some((t) => t.kind === 'drip')).toBe(true);
  });
});

describe('the Doubler', () => {
  /** Type a part's current word, letting it settle first so its next word is on the page. */
  const typeWord = (world: World, part: Target) => {
    type(world, part.text);
    for (let i = 0; i < 10; i++) stepWorld(world, 16);
    for (const t of world.targets) t.speed = 0;
  };
  const parts = (world: World) => world.targets.filter((t) => t.bossKind === 'doubler');

  it('steps down and doubles up with each word: 1 violet, 3 crimson, then 9 plain, 13 words in all', () => {
    const { world, boss } = bossWorld('doubler');
    settle(world);
    for (const t of world.targets) t.speed = 0;
    let words = 0;
    expect(boss.lives).toBe(3);

    // One word on the violet one: it turns crimson, slides back, and two crimson copies join it.
    const x = boss.x;
    typeWord(world, boss);
    words++;
    expect(boss.lives).toBe(2);
    expect(boss.x).toBeGreaterThan(x);
    const crimson = parts(world);
    expect(crimson).toHaveLength(3);
    expect(crimson.every((t) => t.lives === 2)).toBe(true);
    expect(crimson.filter((t) => t !== boss).every((t) => t.partOf === boss.id && canStart(world, t))).toBe(true);
    expect(new Set(crimson.map((t) => t.lane)).size).toBe(3);
    // Staggered: the copy above sits behind it, the one below ahead.
    const above = crimson.find((t) => t.lane < boss.lane)!;
    const below = crimson.find((t) => t.lane > boss.lane)!;
    expect(above.x).toBeGreaterThan(below.x);

    // One word on each crimson: each turns plain and brings two plain copies.
    for (const part of crimson) {
      typeWord(world, part);
      words++;
      expect(part.lives).toBe(1);
    }
    const plain = parts(world);
    expect(plain).toHaveLength(9);
    expect(plain.every((t) => t.lives === 1)).toBe(true);
    expect(new Set(plain.map((t) => t.lane)).size).toBe(9);
    expect(world.events.some((e) => e.type === 'bossDefeated')).toBe(false);

    // One word each on the nine plain ones, and nothing more comes.
    for (const part of plain) {
      typeWord(world, part);
      words++;
    }
    expect(words).toBe(13);
    expect(world.targets).toEqual([]);
    expect(world.stats.errors).toBe(0);
    expect(world.events.filter((e) => e.type === 'bossDefeated')).toHaveLength(1);
  });

  it('gives its copies first letters nothing else on the page starts with', () => {
    const { world, boss } = bossWorld('doubler');
    settle(world);
    for (const t of world.targets) t.speed = 0;
    typeWord(world, boss);
    const firsts = parts(world).map((t) => t.text[0]);
    expect(new Set(firsts).size).toBe(firsts.length);
  });
});

describe('the Inkwell Squid', () => {
  it('guards its body with tentacles that must go first', () => {
    const { world, boss } = bossWorld('squid');
    settle(world);
    const tentacles = world.targets.filter((t) => t.partOf === boss.id);
    expect(tentacles).toHaveLength(GAME_CONFIG.boss.squid.tentacles);
    expect(canStart(world, boss)).toBe(false);
    for (const tentacle of tentacles) type(world, tentacle.text);
    expect(canStart(world, boss)).toBe(true);
    for (let life = 0; life < GAME_CONFIG.boss.squid.lives; life++) type(world, boss.text);
    expect(world.targets).toEqual([]);
    expect(world.events.some((e) => e.type === 'bossDefeated')).toBe(true);
  });

  it('keeps its tentacles attached as it moves, and loses a guard for each one beaten', () => {
    const { world, boss } = bossWorld('squid');
    settle(world);
    const tentacles = world.targets.filter((t) => t.partOf === boss.id);
    const offsets = tentacles.map((t) => t.x - boss.x);
    for (let i = 0; i < 40; i++) stepWorld(world, 50);
    expect(tentacles.map((t) => t.x - boss.x)).toEqual(offsets);
    expect(squidGuards(world, boss).left.size).toBe(tentacles.length);
    expect(squidGuards(world, boss).total).toBe(tentacles.length);
    type(world, tentacles[0]!.text);
    expect(squidGuards(world, boss).left.has(tentacles[0]!.partIndex!)).toBe(false);
    expect(squidGuards(world, boss).left.size).toBe(tentacles.length - 1);
  });

  it('warns before a tentacle squirts, but not while it is being typed', () => {
    const { world, boss } = bossWorld('squid');
    settle(world);
    const tentacle = world.targets.find((t) => t.partOf === boss.id)!;
    tentacle.bossTimerMs = GAME_CONFIG.boss.squid.warnMs + 100;
    expect(aboutToSquirt(world, tentacle)).toBe(false);
    tentacle.bossTimerMs = GAME_CONFIG.boss.squid.warnMs - 100;
    expect(aboutToSquirt(world, tentacle)).toBe(true);
    world.lockedId = tentacle.id;
    expect(aboutToSquirt(world, tentacle)).toBe(false);
  });

  it('squirts ink over a lane when a tentacle is left alone', () => {
    const { world, boss } = bossWorld('squid');
    settle(world);
    boss.speed = 0;
    for (const t of world.targets) t.speed = 0;
    let squirted = false;
    for (let ms = 0; ms < GAME_CONFIG.boss.squid.squirtMs * 2 && !squirted; ms += 50) {
      stepWorld(world, 50);
      squirted = world.events.some((e) => e.type === 'squirt');
    }
    expect(squirted).toBe(true);
    expect(world.smudges.length).toBeGreaterThan(0);
    // It lands on the page, in line with where it came from.
    for (const smudge of world.smudges) {
      expect(smudge.x).toBeGreaterThan(MARGIN_X);
      expect(smudge.x).toBeLessThan(WORLD_WIDTH);
    }
    stepWorld(world, GAME_CONFIG.boss.squid.smudgeMs + 16);
    // That smudge has worn off (another tentacle may have squirted meanwhile).
    expect(world.smudges.every((s) => s.ms <= GAME_CONFIG.boss.squid.smudgeMs)).toBe(true);
  });
});

describe('every boss', () => {
  it('rushes in fully on the page, and the Blotter cannot touch any part of it', () => {
    for (const kind of GAME_CONFIG.boss.order) {
      const { world, boss } = bossWorld(kind);
      settle(world);
      expect(boss.x + estimateWidth(boss, world.targetScale)).toBeLessThanOrEqual(WORLD_WIDTH);
      const count = world.targets.length;
      world.charges = GAME_CONFIG.abilities.maxCharges;
      useBlotter(world);
      expect(world.targets).toHaveLength(count);
    }
  });
});

describe('a boss page', () => {
  it('brings the boss alone, and clears once it is beaten', () => {
    const world = createWorld({ random: seeded(), content: createContentSource({ keys: [...'abcdefghijklmnopqrstuvwxyz'] }) });
    const chapter = GAME_CONFIG.boss.fromChapter;
    const last = createPage(world.difficulty, chapter, 0, world.content).pageCount - 1;
    world.page = createPage(world.difficulty, chapter, last, world.content);
    expect(world.page.hasBoss).toBe(true);
    expect(world.page.params.size).toBe(0);
    world.page.bossKind = 'squid';
    world.phase = 'playing';
    for (let i = 0; i < 300; i++) stepWorld(world, 16);
    expect(world.targets.length).toBeGreaterThan(0);
    expect(world.targets.every((t) => t.boss)).toBe(true);
    const body = world.targets.find((t) => t.partOf === undefined)!;
    expect(pageTotal(world.page)).toBe(bossWordCount(body));
    expect(pageDone(world.page, 0)).toBe(0);
    for (const t of world.targets.filter((t) => t.partOf === body.id)) {
      for (const t2 of world.targets) t2.speed = 0;
      for (const ch of t.text) typeChar(world, ch);
    }
    expect(pageDone(world.page, 0)).toBe(GAME_CONFIG.boss.squid.tentacles);
    for (let life = 0; life < GAME_CONFIG.boss.squid.lives; life++) for (const ch of body.text) typeChar(world, ch);
    expect(world.page.bossWords).toBe(pageTotal(world.page));
    stepWorld(world, 16);
    expect(world.phase).toBe('pageCleared');
  });

  it('counts every word its boss takes', () => {
    const words = (kind: BossKind) => bossWordCount(bossWorld(kind).boss);
    expect(words('spill')).toBe(GAME_CONFIG.boss.lives);
    expect(words('squid')).toBe(GAME_CONFIG.boss.squid.tentacles + GAME_CONFIG.boss.squid.lives);
    expect(words('doubler')).toBe(13);
  });
});
