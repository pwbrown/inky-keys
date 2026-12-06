import { describe, expect, it } from 'vitest';
import { createContentSource } from '../content/contentSource';
import { aboutToSquirt, bossToCome, bossWordCount, bossWordsFor, lampEveryMs, lampWaitMs, spillWaitMs, lureAt, vanishShown, vanished, canStart, squidGuards } from './bosses';
import { ALL_BOSS_KINDS, GAME_CONFIG, bossEaseScale, type BossKind } from './config';
import { retryChapter, typeChar, useBlotter } from './input';
import { MARGIN_X, WORLD_WIDTH, bossEase, createPage, createWorld, estimateWidth, laneY, pageDone, pageTotal, spawnBoss, spawnTarget, stepWorld, type Target, type World } from './world';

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
      const e = world.events.find((ev) => ev.type === 'bossSpawn');
      if (e && e.type === 'bossSpawn') return e.drip;
    }
    return undefined;
  };

  it('drips in its own ink: violet while violet, crimson while crimson, plain once plain', () => {
    const { world, boss } = bossWorld('spill');
    settle(world);
    boss.speed = 0;
    const violet = nextDrip(world);
    expect(violet?.kind).toBe('drip');
    expect(violet?.lives).toBe(3);
    expect(violet!.x).toBeGreaterThan(boss.x);
    expect(GAME_CONFIG.boss.spill.dripLanes).toContain(violet!.lane - boss.lane);
    type(world, boss.text);
    expect(boss.lives).toBe(2);
    expect(nextDrip(world)?.lives).toBe(2);
    type(world, boss.text);
    expect(boss.lives).toBe(1);
    expect(nextDrip(world)?.lives).toBe(1);
  });

  it('sends a drip stuck behind it, or under it, to a free lane, back up to speed', () => {
    const { world, boss } = bossWorld('spill');
    settle(world);
    world.targets = world.targets.filter((t) => t.boss);
    const x = boss.x + estimateWidth(boss, world.targetScale) + 12;
    const stuck = spawnTarget(world, { kind: 'drip', lane: boss.lane, x, prevX: x, y: laneY(boss.lane, world.laneStep), ghost: false })!;
    const under = spawnTarget(world, { kind: 'drip', lane: boss.lane + 1, x: boss.x + 10, prevX: boss.x + 10, y: laneY(boss.lane + 1, world.laneStep), ghost: false })!;
    expect(stuck.speed).toBeLessThanOrEqual(boss.speed);
    stepWorld(world, 16);
    for (const d of [stuck, under]) {
      expect(Math.abs(d.lane - boss.lane)).toBeGreaterThanOrEqual(2);
      expect(d.speed).toBeGreaterThan(boss.speed);
    }
    // It slides over rather than jumping.
    expect(stuck.y).not.toBe(laneY(stuck.lane, world.laneStep));
    for (let i = 0; i < 120; i++) stepWorld(world, 16);
    expect(stuck.y).toBe(laneY(stuck.lane, world.laneStep));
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

  it('tells the renderer each copy came out of it', () => {
    const { world, boss } = bossWorld('doubler');
    settle(world);
    for (const t of world.targets) t.speed = 0;
    world.events.length = 0;
    typeWord(world, boss);
    const born = world.events.filter((e) => e.type === 'bossSpawn');
    expect(born).toHaveLength(2);
    expect(born.every((e) => e.type === 'bossSpawn' && e.target === boss && e.drip.partOf === boss.id)).toBe(true);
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

describe('Vanishing Ink (on trial)', () => {
  const v = GAME_CONFIG.boss.vanish;
  /** A key that isn't the next letter of `t`'s word. */
  const wrongFor = (t: Target) => [...'zqxjkvw'].find((k) => k !== [...t.text][t.typed])!;
  const started = () => {
    const { world, boss } = bossWorld('vanish');
    settle(world);
    boss.speed = 0;
    typeChar(world, boss.text[0]!);
    return { world, boss };
  };

  it('shows its whole word until you start it, then only what you have typed', () => {
    const { world, boss } = bossWorld('vanish');
    settle(world);
    expect(vanishShown(world, boss)).toBeUndefined();
    typeChar(world, boss.text[0]!);
    expect(vanishShown(world, boss)).toBe(1);
    expect(vanished(world, boss, 0)).toBe(false);
    expect(vanished(world, boss, 1)).toBe(true);
  });

  it('lets a letter seep back after each pause, and none while you keep typing', () => {
    const { world, boss } = started();
    const pause = v.pauseMs[world.difficulty];
    stepWorld(world, pause - 100);
    expect(vanishShown(world, boss)).toBe(1);
    typeChar(world, boss.text[1]!);
    stepWorld(world, pause - 100);
    expect(vanishShown(world, boss)).toBe(2);
    stepWorld(world, 200);
    expect(vanishShown(world, boss)).toBe(3);
    stepWorld(world, pause + 50);
    expect(vanishShown(world, boss) ?? [...boss.text].length).toBe(Math.min(4, [...boss.text].length));
  });

  it('lets the next letter seep back on a slip, and shows the whole word on the second', () => {
    const { world, boss } = started();
    typeChar(world, wrongFor(boss));
    expect(vanishShown(world, boss)).toBe(2);
    typeChar(world, wrongFor(boss));
    // Nothing is left out of sight.
    expect(vanishShown(world, boss)).toBeUndefined();
    expect(boss.seepTo).toBe([...boss.text].length);
  });

  it('starts each new word out of sight again, and is beaten after its three words', () => {
    const { world, boss } = started();
    typeChar(world, wrongFor(boss));
    typeChar(world, wrongFor(boss));
    type(world, boss.text.slice(1));
    expect(boss.lives).toBe(2);
    expect(boss.slips).toBe(0);
    expect(vanishShown(world, boss)).toBeUndefined();
    typeChar(world, boss.text[0]!);
    expect(vanishShown(world, boss)).toBe(1);
    type(world, boss.text.slice(1));
    type(world, boss.text);
    expect(world.targets).toEqual([]);
    expect(world.events.some((e) => e.type === 'bossDefeated')).toBe(true);
  });

  it('keeps the combo for a word typed with letters seeped back: only a slip breaks it', () => {
    const { world, boss } = started();
    const before = world.stats.combo;
    const pause = v.pauseMs[world.difficulty];
    for (let i = 0; i < [...boss.text].length; i++) stepWorld(world, pause + 50);
    expect(vanishShown(world, boss)).toBeUndefined();
    world.events.length = 0;
    type(world, boss.text.slice(1));
    expect(boss.lives).toBe(2);
    expect(world.stats.combo).toBe(before + [...boss.text].length - 1);
    expect(world.events.some((e) => e.type === 'comboBroken')).toBe(false);
  });

  it('shows it all while the Highlighter is on', () => {
    const { world, boss } = started();
    world.highlightMs = 1000;
    expect(vanishShown(world, boss)).toBeUndefined();
  });
});

describe('the Night Writer (on trial)', () => {
  /** Step until it brings something, and return it (or undefined). */
  const nextSpawn = (world: World): Target | undefined => {
    world.events.length = 0;
    for (let ms = 0; ms < lampEveryMs(3) * 3; ms += 50) {
      stepWorld(world, 50);
      const e = world.events.find((ev) => ev.type === 'bossSpawn');
      if (e && e.type === 'bossSpawn') return e.drip;
    }
    return undefined;
  };

  it('keeps swimming while its lure swings round it, sometimes back over its own word', () => {
    const { world, boss } = bossWorld('lamp');
    settle(world);
    const x = boss.x;
    const { reach } = GAME_CONFIG.boss.lamp.lure;
    const lures = new Set<string>();
    let overItself = false;
    for (let i = 0; i < 100; i++) {
      stepWorld(world, 100);
      const { x: lx, y: ly } = lureAt(world, boss);
      // It stays close: never further ahead of its nose than it reaches.
      expect(boss.x - lx).toBeLessThanOrEqual(reach[1] + 1);
      if (lx > boss.x) overItself = true;
      lures.add(`${Math.round(lx / 60)},${Math.round(ly / 60)}`);
    }
    expect(boss.x).toBeLessThan(x);
    expect(overItself).toBe(true);
    // The light gets about.
    expect(lures.size).toBeGreaterThan(6);
  });

  it('spits out Scrawlers in its own ink, clear of its body: violet, then crimson, then plain', () => {
    const { world, boss } = bossWorld('lamp');
    settle(world);
    boss.speed = 0;
    const violet = nextSpawn(world)!;
    expect(violet.kind).toBe('blotling');
    expect(violet.lives).toBe(3);
    expect(violet.boss).toBeUndefined();
    expect(Math.abs(violet.x - boss.x)).toBeLessThan(60);
    expect(Math.abs(violet.lane - boss.lane)).toBeGreaterThanOrEqual(2);
    expect(Math.abs(violet.lane - boss.lane)).toBeLessThanOrEqual(GAME_CONFIG.boss.lamp.laneReach);
    type(world, boss.text);
    expect(nextSpawn(world)!.lives).toBe(2);
    type(world, boss.text);
    const plain = nextSpawn(world)!;
    expect(plain.kind).toBe('blotling');
    expect(plain.lives).toBe(1);
  });

  it('spits slowly while violet, and quicker as it weakens', () => {
    expect(lampEveryMs(3)).toBeGreaterThan(lampEveryMs(2));
    expect(lampEveryMs(2)).toBeGreaterThan(lampEveryMs(1));
  });

  it('drips less often on easier difficulties and when eased, like the Night Writer', () => {
    const { world } = bossWorld('spill');
    world.difficulty = 'normal';
    expect(spillWaitMs(world)).toBe(GAME_CONFIG.boss.spill.dripMs);
    world.difficulty = 'relaxed';
    const relaxed = spillWaitMs(world);
    expect(relaxed).toBeGreaterThan(GAME_CONFIG.boss.spill.dripMs);
    world.bossLosses = 99;
    expect(spillWaitMs(world)).toBeCloseTo(relaxed / GAME_CONFIG.boss.ease.minScale);
  });

  it('spits less often on easier difficulties, and when it has been eased after losses', () => {
    const { world } = bossWorld('lamp');
    world.difficulty = 'normal';
    expect(lampWaitMs(world, 3)).toBe(lampEveryMs(3));
    world.difficulty = 'relaxed';
    const relaxed = lampWaitMs(world, 3);
    expect(relaxed).toBeGreaterThan(lampEveryMs(3));
    world.bossLosses = 99;
    // Eased page time already runs slower, so in real time the wait grows by 1 / minScale².
    expect(lampWaitMs(world, 3)).toBeCloseTo(relaxed / GAME_CONFIG.boss.ease.minScale);
  });

  it('can be typed any time, and is beaten after its own words', () => {
    const { world, boss } = bossWorld('lamp');
    settle(world);
    expect(canStart(world, boss)).toBe(true);
    for (let life = 0; life < GAME_CONFIG.boss.lives; life++) type(world, boss.text);
    expect(world.targets).not.toContain(boss);
    expect(world.events.some((e) => e.type === 'bossDefeated')).toBe(true);
  });
});

describe('the Finale (on trial)', () => {
  const f = GAME_CONFIG.boss.finale;
  /** Beat whatever boss is on the page, word by word, letting the next one in between. */
  const beatAll = (world: World): BossKind[] => {
    const met: BossKind[] = [];
    for (let i = 0; i < 20000 && world.phase === 'playing'; i++) {
      stepWorld(world, 16);
      for (const e of world.events) if (e.type === 'boss') met.push(e.target.bossKind!);
      world.events.length = 0;
      for (const t of world.targets) t.speed = 0;
      const next = world.targets.find((t) => !t.entering && t.x < WORLD_WIDTH && canStart(world, t));
      if (next) type(world, next.text.slice(next.typed));
    }
    return met;
  };

  it('brings its bosses one after another on one page, and clears once the last is beaten', () => {
    const world = createWorld({ random: seeded(), content: createContentSource({ keys: [...'abcdefghijklmnopqrstuvwxyz'] }) });
    world.phase = 'playing';
    world.page.hasBoss = true;
    world.page.bossKind = f.bosses[0]!;
    world.page.finale = { next: f.bosses.slice(1), gapMs: 0 };
    world.page.params.size = 0;
    const first = spawnBoss(world);
    world.events.length = 0;
    const total = f.bosses.reduce((sum, k) => sum + bossWordsFor(k), 0);
    expect(pageTotal(world.page)).toBe(total);
    const met = [first.bossKind!, ...beatAll(world)];
    expect(met).toEqual([...f.bosses]);
    expect(world.phase).toBe('pageCleared');
    expect(world.page.bossWords).toBe(total);
    expect(world.stats.errors).toBe(0);
  });

  it('waits a breath between bosses', () => {
    const world = createWorld({ random: seeded(), content: createContentSource({ keys: [...'abcdefghijklmnopqrstuvwxyz'] }) });
    world.phase = 'playing';
    world.page.hasBoss = true;
    world.page.bossKind = 'spill';
    world.page.finale = { next: ['squid'], gapMs: 0 };
    world.page.spawned = world.page.params.size;
    const spill = spawnBoss(world);
    settle(world);
    spill.speed = 0;
    for (let life = 0; life < GAME_CONFIG.boss.lives; life++) type(world, spill.text);
    world.targets = world.targets.filter((t) => t.boss);
    stepWorld(world, f.gapMs - 100);
    expect(world.targets.some((t) => t.bossKind === 'squid')).toBe(false);
    stepWorld(world, 200);
    expect(world.targets.some((t) => t.bossKind === 'squid')).toBe(true);
    expect(world.phase).toBe('playing');
  });
});

describe('Carbon Copy', () => {
  const c = GAME_CONFIG.boss.carbon;
  const copies = (world: World) => world.targets.filter((t) => t.bossKind === 'carbon');

  it('stamps each word again and again, faster each time, the last copies blank, and is beaten after them all', () => {
    const { world, boss } = bossWorld('carbon');
    const seen: Target[] = [boss];
    let typedWords = 0;
    world.events.length = 0;
    for (let i = 0; i < 4000 && (world.targets.length > 0 || bossToCome(world)); i++) {
      stepWorld(world, 16);
      for (const t of copies(world)) if (!seen.includes(t)) seen.push(t);
      // Type each copy as soon as it's in, so the next one comes at once.
      const ready = copies(world).find((t) => !t.entering);
      if (ready) {
        for (const t of world.targets) t.speed = 0;
        type(world, ready.text);
        typedWords++;
      }
    }
    expect(typedWords).toBe(c.words * c.copies);
    expect(seen).toHaveLength(c.words * c.copies);
    expect(new Set(seen.map((t) => t.text)).size).toBe(c.words);
    for (let w = 0; w < c.words; w++) {
      const stamp = seen.slice(w * c.copies, (w + 1) * c.copies);
      expect(new Set(stamp.map((t) => t.text)).size).toBe(1);
      expect(stamp.map((t) => t.memory === true)).toEqual(stamp.map((_, i) => i >= c.copies - c.blank));
    }
    expect(world.events.filter((e) => e.type === 'bossDefeated')).toHaveLength(1);
    expect(world.page.bossWords).toBe(bossWordCount(boss));
    expect(world.stats.errors).toBe(0);
  });

  it('brings each copy faster than the last', () => {
    const { world, boss } = bossWorld('carbon');
    settle(world);
    const first = boss.speed;
    type(world, boss.text);
    stepWorld(world, 16);
    expect(copies(world)[0]!.speed).toBeGreaterThan(first);
  });

  it('stamps the next copy on a timer even while one is still on the page', () => {
    const { world } = bossWorld('carbon');
    for (let ms = 0; ms < c.stampMs + 100; ms += 50) stepWorld(world, 50);
    expect(c.copies - c.blank).toBeGreaterThanOrEqual(2);
    expect(copies(world).length).toBeGreaterThanOrEqual(2);
    expect(new Set(copies(world).map((t) => t.lane)).size).toBe(copies(world).length);
  });

  it('holds a blank copy back while a copy with its letters showing is on the page, and a new word until the last is gone', () => {
    const { world } = bossWorld('carbon');
    for (let ms = 0; ms < c.stampMs * (c.copies + 2); ms += 50) stepWorld(world, 50);
    expect(copies(world)).toHaveLength(c.copies - c.blank);
    expect(copies(world).some((t) => t.memory)).toBe(false);
    world.targets = [];
    stepWorld(world, 16);
    expect(copies(world).every((t) => t.memory)).toBe(true);
  });

  it('shows a blank copy again after a slip on it', () => {
    const { world } = bossWorld('carbon');
    world.page.carbon!.stamped = c.copies - c.blank;
    world.targets = [];
    stepWorld(world, 16);
    const blank = copies(world).find((t) => t.memory)!;
    expect(blank).toBeDefined();
    world.targets = [blank];
    settle(world);
    typeChar(world, blank.text[0]!);
    const wrong = [...'zqxjkv'].find((k) => k !== blank.text[1])!;
    typeChar(world, wrong);
    expect(blank.memory).toBe(false);
  });

  it('keeps the page from clearing while copies are still to come', () => {
    const { world, boss } = bossWorld('carbon');
    settle(world);
    type(world, boss.text);
    world.targets.length = 0;
    stepWorld(world, 16);
    expect(world.phase).toBe('playing');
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
    for (const kind of ALL_BOSS_KINDS) expect(bossWordsFor(kind)).toBe(words(kind));
    expect(words('vanish')).toBe(GAME_CONFIG.boss.lives);
    expect(words('lamp')).toBe(GAME_CONFIG.boss.lives);
    expect(words('carbon')).toBe(GAME_CONFIG.boss.carbon.words * GAME_CONFIG.boss.carbon.copies);
  });
});

describe('easing a boss after lost tries in a row', () => {
  /** Game time until the Spill's first drip. */
  const msToFirstDrip = (world: World): number => {
    settle(world);
    world.events.length = 0;
    for (let ms = 0; ms < 20000; ms += 16) {
      stepWorld(world, 16);
      if (world.events.some((e) => e.type === 'bossSpawn' && e.drip)) return ms;
    }
    return Infinity;
  };

  it('starts after a few losses and steps down to a floor', () => {
    const e = GAME_CONFIG.boss.ease;
    expect(bossEaseScale(0)).toBe(1);
    expect(bossEaseScale(e.afterLosses - 1)).toBe(1);
    expect(bossEaseScale(e.afterLosses)).toBeCloseTo(1 - e.step);
    expect(bossEaseScale(e.afterLosses + 1)).toBeCloseTo(1 - 2 * e.step);
    expect(bossEaseScale(100)).toBe(e.minScale);
  });

  it('slows the whole boss page, drips included, and says so once', () => {
    const normal = bossWorld('spill').world;
    const eased = bossWorld('spill').world;
    eased.bossLosses = GAME_CONFIG.boss.ease.afterLosses + 2;
    const scale = bossEase(eased);
    expect(scale).toBeLessThan(1);
    expect(msToFirstDrip(eased) * scale).toBeCloseTo(msToFirstDrip(normal), -2);
    stepWorld(eased, 16);
    // Its clock (and so the page's wpm) still runs at normal speed.
    const before = eased.pageStats.playMs;
    stepWorld(eased, 100);
    expect(eased.pageStats.playMs - before).toBe(100);
    expect(bossEase(normal)).toBe(1);
  });

  it('sends one bossEased event per page', () => {
    const { world } = bossWorld('spill');
    world.bossLosses = 10;
    world.events.length = 0;
    for (let i = 0; i < 50; i++) stepWorld(world, 16);
    expect(world.events.filter((e) => e.type === 'bossEased')).toEqual([{ type: 'bossEased', scale: GAME_CONFIG.boss.ease.minScale }]);
  });

  it('counts losses on boss pages only, and forgets them once the boss is beaten', () => {
    const { world } = bossWorld('spill');
    world.ink = 0;
    stepWorld(world, 16);
    expect(world.phase).toBe('gameOver');
    expect(world.bossLosses).toBe(1);
    // Retrying the chapter keeps the count.
    retryChapter(world);
    expect(world.bossLosses).toBe(1);

    const plain = createWorld({ random: seeded(), content: createContentSource({ keys: [...'fj'] }) });
    plain.phase = 'playing';
    plain.bossLosses = 4;
    plain.ink = 0;
    stepWorld(plain, 16);
    expect(plain.bossLosses).toBe(4);

    const beaten = bossWorld('spill').world;
    beaten.bossLosses = 4;
    beaten.targets = [];
    beaten.page.bossSpawned = true;
    stepWorld(beaten, 16);
    expect(beaten.phase).toBe('pageCleared');
    expect(beaten.bossLosses).toBe(0);
  });

  it('never eases the Daily Page', () => {
    const { world } = bossWorld('spill');
    world.bossLosses = 10;
    world.daily = { id: 1, counted: true };
    expect(bossEase(world)).toBe(1);
  });
});
