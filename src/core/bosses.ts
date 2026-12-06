/**
 * Bosses (GAME_CONFIG.boss): one arrives first on the last page of a
 * chapter, taking turns chapter by chapter (bossFor in campaign.ts): the
 * Spill, the Inkwell Squid and the Doubler.
 *
 * Every boss is made of ordinary Scrawler targets with `boss: true`, so
 * typing, the zoom-in, the Blotter (which can't touch them) and page
 * clearing work as for any creature. What makes each one different lives
 * here: how it arrives, what it does each step, which of its parts can be
 * started, and what happens when a part is beaten.
 */
import { DIFFICULTY_PROFILES, GAME_CONFIG, type BossKind } from './config';
import { MARGIN_X, WORLD_WIDTH, estimateWidth, pageEase, laneCount, laneY, rngFor, spawnTarget, type Target, type World } from './world';

/** The word complexity bosses use: a notch above the page. */
function bossComplexity(world: World): number {
  return Math.min(1, world.page.params.complexity + GAME_CONFIG.boss.complexityBonus);
}

/** A fresh word for a boss, different from `previous` when possible. */
export function bossWord(world: World, previous = '', complexity = bossComplexity(world)): string {
  const random = rngFor(world, 'boss', world.page.chapter, world.page.index, previous);
  let word = world.content.nextWord(complexity, random);
  for (let i = 0; i < 12 && word === previous; i++) word = world.content.nextWord(complexity, random);
  return word;
}

/** A short, easy word for a Squid tentacle or a plain Doubler part (`part` numbers them, for seeded pages). */
export function partWord(world: World, part: number | string = 0): string {
  const max = GAME_CONFIG.boss.partWordMax;
  const random = rngFor(world, 'part', world.page.chapter, world.page.index, part);
  let best = world.content.nextWord(0, random);
  for (let i = 0; i < 10 && [...best].length > max; i++) {
    const next = world.content.nextWord(0, random);
    if ([...next].length < [...best].length) best = next;
  }
  return best;
}

/** The boss a part belongs to (a whole boss is its own group). */
export function bossGroup(target: Target): number {
  return target.partOf ?? target.id;
}

/** Bring on this page's boss. Returns its main target. */
export function spawnBoss(world: World, kind: BossKind): Target {
  const b = GAME_CONFIG.boss;
  const { params } = world.page;
  const middle = Math.floor(laneCount(world.laneStep) / 2);
  const main =
    kind === 'squid'
      ? spawnSquid(world, middle)
      : kind === 'carbon'
        ? stampCarbon(world)!
        : spawnTarget(world, {
          kind: 'blotling',
          lane: middle,
          text: bossWord(world),
          lives: b.lives,
          maxLives: b.lives,
          ghost: false,
          boss: true,
          bossKind: kind,
          speed: params.speed * (kind === 'lamp' ? b.lamp.speedFactor : b.speedFactor),
          ...(kind === 'spill' ? { bossTimerMs: spillWaitMs(world), dripped: 0 } : {}),
          ...(kind === 'vanish' ? { seepTo: 0, slips: 0 } : {}),
          ...(kind === 'lamp' ? { bossTimerMs: lampWaitMs(world, b.lives), dripped: 0, lureMs: 0 } : {}),
        })!;
  world.page.bossSpawned = true;
  // The Finale counts every boss's words from the start.
  const finale = world.page.finale;
  world.page.bossTotal = finale
    ? finale.next.reduce((sum, k) => sum + bossWordsFor(k), world.page.bossWords ?? 0) + bossWordsFor(kind)
    : bossWordCount(main);
  world.events.push({ type: 'boss', target: main });
  return main;
}

/** Every word a boss takes to beat, once it has arrived (its main target). */
export function bossWordCount(main: Target): number {
  switch (main.bossKind) {
    case 'squid':
      return (main.guards ?? 0) + main.lives;
    case 'doubler':
      return doublerWords(main.lives);
    case undefined:
      return main.lives;
    default:
      return bossWordsFor(main.bossKind);
  }
}

/** A Doubler part of `lives` takes one word and brings two copies: words(1) = 1, words(n) = 1 + 3 × words(n − 1). */
function doublerWords(lives: number): number {
  let words = 1;
  for (let n = 2; n <= lives; n++) words = 1 + 3 * words;
  return words;
}

/** Every word a boss takes to beat, before it arrives. */
export function bossWordsFor(kind: BossKind): number {
  const b = GAME_CONFIG.boss;
  switch (kind) {
    case 'squid':
      return b.squid.tentacles + b.squid.lives;
    case 'carbon':
      return b.carbon.words * b.carbon.copies;
    case 'doubler':
      return doublerWords(b.lives);
    default:
      return b.lives;
  }
}

/**
 * A body word in the middle, held in an ink bubble by tentacle words above
 * and below it. The tentacles are attached: they keep their place beside the
 * body as it moves (`partDx`), and each one beaten breaks a piece of the
 * bubble. The body can only be typed once they're all gone.
 */
function spawnSquid(world: World, middle: number): Target {
  const s = GAME_CONFIG.boss.squid;
  const speed = world.page.params.speed * s.speedFactor;
  const body = spawnTarget(world, {
    kind: 'blotling',
    lane: middle,
    text: bossWord(world),
    lives: s.lives,
    maxLives: s.lives,
    ghost: false,
    boss: true,
    bossKind: 'squid',
    speed,
  })!;
  const lanes = laneCount(world.laneStep);
  const used = new Set([middle]);
  let made = 0;
  for (let i = 0; i < s.laneOffsets.length && made < s.tentacles; i++) {
    const lane = middle + s.laneOffsets[i]!;
    if (lane < 0 || lane >= lanes || used.has(lane)) continue;
    used.add(lane);
    const partDx = Math.round(estimateWidth(body, world.targetScale) * s.tentacleDx + s.tentacleDxStep * made);
    const x = body.x + partDx;
    spawnTarget(world, {
      kind: 'blotling',
      lane,
      x,
      prevX: x,
      y: laneY(lane, world.laneStep),
      text: partWord(world, made),
      lives: 1,
      ghost: false,
      boss: true,
      bossKind: 'squid',
      partOf: body.id,
      partDx,
      speed,
      partIndex: made,
      // Staggered, so the squirts don't all come at once.
      bossTimerMs: s.squirtMs * (1 + made * 0.35),
    });
    made++;
  }
  body.guards = made;
  return body;
}

/** A Squid body's guard: which of its tentacles (by partIndex) are still on the page, and how many it started with. */
export function squidGuards(world: World, body: Target): { left: Set<number>; total: number } {
  const left = new Set<number>();
  for (const t of world.targets) if (t.partOf === body.id && t.partIndex !== undefined) left.add(t.partIndex);
  return { left, total: body.guards ?? left.size };
}

/** Can typing start on this target? Not a Squid's body while any of its tentacles are left. */
export function canStart(world: World, target: Target): boolean {
  if (target.bossKind === 'squid' && target.partOf === undefined) {
    return !world.targets.some((t) => t.partOf === target.id);
  }
  return true;
}

/** One step of every boss on the page. Runs before targets move. */
export function stepBosses(world: World, stepMs: number): void {
  const b = GAME_CONFIG.boss;
  world.smudges = world.smudges.map((s) => ({ ...s, ms: s.ms - stepMs })).filter((s) => s.ms > 0);
  stepCarbon(world, stepMs);
  stepFinale(world, stepMs);
  glideToLanes(world, stepMs);
  if (!world.targets.some((t) => t.boss)) return;

  // A copy: the Spill's drips join the list as it's walked.
  for (const t of [...world.targets]) {
    if (!t.boss || t.entering) continue;
    if (t.bossKind === 'spill') {
      stepSpill(world, t, stepMs);
    } else if (t.bossKind === 'vanish') {
      stepVanish(world, t, stepMs);
    } else if (t.bossKind === 'lamp') {
      stepLamp(world, t, stepMs);
    } else if (t.bossKind === 'squid' && t.partOf !== undefined) {
      // A tentacle you're typing doesn't squirt.
      if (world.lockedId === t.id) continue;
      t.bossTimerMs = (t.bossTimerMs ?? b.squid.squirtMs) - stepMs;
      if (t.bossTimerMs <= 0) {
        t.bossTimerMs = b.squid.squirtMs;
        const lane = squirtLane(world, t);
        // It lands in line with the tentacle, kept on the page.
        const x = Math.min(WORLD_WIDTH - 80, Math.max(MARGIN_X + 80, t.x + 30));
        const smudge = { lane, ms: b.squid.smudgeMs, x, fromX: t.x, fromY: t.y };
        world.smudges = [...world.smudges.filter((s) => s.lane !== lane), smudge];
        world.events.push({ type: 'squirt', target: t, lane });
      }
    }
  }
}

/**
 * The Spill drips as it goes, in its own ink: violet drips while it's
 * violet, crimson while it's crimson, plain once it's plain. Each drip
 * lands just behind it, in one of GAME_CONFIG.boss.spill.dripLanes with room.
 */
/** A creature that was moved to another lane slides over to it rather than jumping. */
function glideToLanes(world: World, stepMs: number): void {
  const step = (GAME_CONFIG.boss.spill.glidePxPerSec * stepMs) / 1000;
  for (const t of world.targets) {
    const to = laneY(t.lane, world.laneStep);
    if (t.y !== to) t.y = Math.abs(to - t.y) <= step ? to : t.y + Math.sign(to - t.y) * step;
  }
}

/** How fast a creature of this kind goes on this page, before any lane holds it back. */
function pageSpeed(world: World, t: Target): number {
  const { params } = world.page;
  return params.speed * (t.kind === params.kind ? 1 : GAME_CONFIG.base[t.kind].speed / GAME_CONFIG.base[params.kind].speed);
}

/**
 * The Spill is big: a creature under its body, or stuck in its lane behind
 * it (a creature never passes the one ahead in its lane), scoots to a free
 * lane a little way off and gets back up to speed.
 */
function scootFromSpill(world: World, spill: Target): void {
  const s = GAME_CONFIG.boss.spill;
  const lanes = laneCount(world.laneStep);
  const width = (t: Target) => estimateWidth(t, world.targetScale);
  const left = spill.x - 10;
  const right = spill.x + width(spill);
  for (const t of world.targets) {
    if (t.boss || Math.abs(t.lane - spill.lane) > 1) continue;
    const covered = t.x < right && t.x + width(t) > left;
    const stuck = t.lane === spill.lane && t.x >= right && t.speed < pageSpeed(world, t);
    if (!covered && !stuck) continue;
    const free = (lane: number) =>
      lane >= 0 &&
      lane < lanes &&
      !world.targets.some((o) => o !== t && o.lane === lane && o.x < t.x + width(t) + 20 && o.x + width(o) > t.x - 20);
    const lane = s.scootLanes.map((d) => spill.lane + d).find(free);
    if (lane === undefined) continue;
    t.lane = lane;
    const ahead = world.targets.filter((o) => o !== t && o.lane === lane && o.x < t.x).map((o) => o.speed);
    t.speed = Math.min(pageSpeed(world, t), ...ahead);
  }
}

function stepSpill(world: World, spill: Target, stepMs: number): void {
  const s = GAME_CONFIG.boss.spill;
  scootFromSpill(world, spill);
  spill.bossTimerMs = (spill.bossTimerMs ?? spillWaitMs(world)) - stepMs;
  if (spill.bossTimerMs > 0) return;
  spill.bossTimerMs = spillWaitMs(world);
  const count = (spill.dripped ?? 0) + 1;
  spill.dripped = count;
  const x = Math.min(WORLD_WIDTH - 40, spill.x + estimateWidth(spill, world.targetScale) + 12);
  const lanes = laneCount(world.laneStep);
  const hasRoom = (lane: number) =>
    lane >= 0 &&
    lane < lanes &&
    !world.targets.some(
      (t) => t !== spill && t.lane === lane && t.x < x + 70 && t.x + estimateWidth(t, world.targetScale) > x - 12,
    );
  const options = s.dripLanes.map((d) => spill.lane + d).filter(hasRoom);
  if (options.length === 0) return;
  const random = rngFor(world, 'spillDrip', world.page.chapter, world.page.index, count);
  const lane = options[Math.floor(random() * options.length)]!;
  const drip = spawnTarget(
    world,
    { kind: 'drip', lane, x, prevX: x, y: laneY(lane, world.laneStep), lives: spill.lives, ghost: false },
    `spill${count}`,
  );
  if (drip) world.events.push({ type: 'bossSpawn', target: spill, drip });
}

/**
 * Vanishing Ink: is letter `index` of its word out of sight? Before the
 * first letter is typed the whole word shows, so it can be read; after
 * that only what's typed and what has seeped back. The Highlighter shows it all.
 */
export function vanished(world: World, t: Target, index: number): boolean {
  if (t.bossKind !== 'vanish' || t.typed === 0 || world.highlightMs > 0) return false;
  return index >= Math.max(t.typed, t.seepTo ?? 0);
}

/** How many of Vanishing Ink's letters show (typed or seeped back), or undefined while the whole word shows. */
export function vanishShown(world: World, t: Target): number | undefined {
  return vanished(world, t, [...t.text].length - 1) ? Math.max(t.typed, t.seepTo ?? 0) : undefined;
}

/** Let `count` more of Vanishing Ink's hidden letters seep back. */
function seep(t: Target, count: number): void {
  t.seepTo = Math.min([...t.text].length, Math.max(t.seepTo ?? 0, t.typed) + count);
}

/** Vanishing Ink, between keys: a pause while its word is started seeps another letter back. */
function stepVanish(world: World, t: Target, stepMs: number): void {
  if (t.typed === 0) return;
  const pause = GAME_CONFIG.boss.vanish.pauseMs[world.difficulty];
  t.bossTimerMs = (t.bossTimerMs ?? pause) - stepMs;
  if (t.bossTimerMs > 0) return;
  t.bossTimerMs = pause;
  // Another letter, if any are still out of sight.
  if (vanishShown(world, t) !== undefined) seep(t, 1);
}

/**
 * Where the Night Writer's lure is, relative to its nose: it swings far
 * ahead and back, and up and down, so its light sweeps the page.
 */
export function lureOffset(lamp: Target): { dx: number; dy: number } {
  const l = GAME_CONFIG.boss.lamp.lure;
  const s = (lamp.lureMs ?? 0) / 1000;
  const ahead = l.reach[0] + (l.reach[1] - l.reach[0]) * (0.5 + 0.5 * Math.sin(s * l.reachRate));
  return { dx: -ahead, dy: l.sway * Math.sin(s * l.swayRate + 1) };
}

/** How often the Night Writer spits something out at `lives`: slow while violet, quicker as it weakens. */
export function lampEveryMs(lives: number): number {
  const every = GAME_CONFIG.boss.lamp.everyMs;
  return every[Math.min(3, Math.max(1, lives))]!;
}

/**
 * How long the Spill waits before its next drip, in eased page time:
 * `spill.dripMs`, spaced like the Night Writer's Scrawlers (`lampWaitMs`).
 */
export function spillWaitMs(world: World): number {
  return (GAME_CONFIG.boss.spill.dripMs * DIFFICULTY_PROFILES[world.difficulty].spawnInterval) / pageEase(world);
}

/**
 * How long the Night Writer waits before its next Scrawler, in eased page time:
 * `lampEveryMs`, spaced by the difficulty, and further apart while the page is
 * eased (`pageEase`). The wait is in eased time already, so easing slows it twice over: a
 * struggling player gets fewer Scrawlers, not just slower ones.
 */
export function lampWaitMs(world: World, lives: number): number {
  return (lampEveryMs(lives) * DIFFICULTY_PROFILES[world.difficulty].spawnInterval) / pageEase(world);
}

/** Where the Night Writer's lure is on the page, kept on it. */
export function lureAt(world: World, lamp: Target): { x: number; y: number } {
  const { dx, dy } = lureOffset(lamp);
  return {
    x: Math.max(MARGIN_X + 40, lamp.x + dx),
    y: Math.min(laneY(laneCount(world.laneStep) - 1, world.laneStep), Math.max(laneY(0, world.laneStep), lamp.y + dy)),
  };
}

/**
 * The Night Writer swims on, swinging its lure, and every
 * GAME_CONFIG.boss.lamp.everyMs (by stage) it spits out a Scrawler in its own ink:
 * violet while it's violet, crimson while it's crimson, plain while it's plain.
 */
function stepLamp(world: World, lamp: Target, stepMs: number): void {
  const l = GAME_CONFIG.boss.lamp;
  lamp.lureMs = (lamp.lureMs ?? 0) + stepMs;
  lamp.bossTimerMs = (lamp.bossTimerMs ?? lampWaitMs(world, lamp.lives)) - stepMs;
  if (lamp.bossTimerMs > 0) return;
  const lanes = laneCount(world.laneStep);
  // Out of its mouth, on a lane clear of its big body.
  const x = lamp.x - 30;
  const hasRoom = (lane: number) =>
    lane >= 0 &&
    lane < lanes &&
    !world.targets.some((t) => t.lane === lane && t.x < x + 140 && t.x + estimateWidth(t, world.targetScale) > x - 20);
  const options: number[] = [];
  for (let d = 2; d <= l.laneReach; d++) options.push(lamp.lane - d, lamp.lane + d);
  const free = options.filter(hasRoom);
  // No room: try again in a moment.
  if (free.length === 0) {
    lamp.bossTimerMs = 200;
    return;
  }
  const lane = free[Math.floor(rngFor(world, 'lamp', world.page.chapter, world.page.index, lamp.dripped ?? 0)() * free.length)]!;
  const count = (lamp.dripped ?? 0) + 1;
  const spawned = spawnTarget(
    world,
    { kind: 'blotling', lane, x, prevX: x, y: laneY(lane, world.laneStep), lives: lamp.lives, ghost: false },
    `lamp${count}`,
  );
  lamp.bossTimerMs = lampWaitMs(world, lamp.lives);
  if (!spawned) return;
  lamp.dripped = count;
  world.events.push({ type: 'bossSpawn', target: lamp, drip: spawned });
}

/** A right key on a boss: Vanishing Ink's pause starts again. */
export function onBossKey(world: World, t: Target): void {
  if (t.bossKind === 'vanish') t.bossTimerMs = GAME_CONFIG.boss.vanish.pauseMs[world.difficulty];
}

/** A slip on a boss: Vanishing Ink lets the next letter seep back, and enough slips show the whole word. */
export function onBossSlip(t: Target): void {
  if (t.bossKind !== 'vanish' || t.typed === 0) return;
  t.slips = (t.slips ?? 0) + 1;
  seep(t, t.slips >= GAME_CONFIG.boss.vanish.slipsToShowAll ? Infinity : 1);
}

/** Is this tentacle about to squirt (GAME_CONFIG.boss.squid.warnMs)? Not while it's being typed. */
export function aboutToSquirt(world: World, t: Target): boolean {
  return (
    t.bossKind === 'squid' &&
    t.partOf !== undefined &&
    world.lockedId !== t.id &&
    t.bossTimerMs !== undefined &&
    t.bossTimerMs <= GAME_CONFIG.boss.squid.warnMs
  );
}

/** The lane a tentacle squirts: one with a creature in it, preferring one near the tentacle. */
function squirtLane(world: World, tentacle: Target): number {
  const busy = [...new Set(world.targets.filter((t) => t.x < WORLD_WIDTH && t.partOf === undefined).map((t) => t.lane))];
  if (busy.length === 0) return tentacle.lane;
  busy.sort((a, b) => Math.abs(a - tentacle.lane) - Math.abs(b - tentacle.lane));
  return busy[Math.floor(world.random() * Math.min(2, busy.length))]!;
}

/** A boss part was beaten and removed: when nothing of its boss is left (or still to come), it's defeated. */
export function onBossPartDone(world: World, target: Target): void {
  const group = bossGroup(target);
  if (moreOfThisBoss(world)) return;
  if (world.targets.some((t) => t.boss && bossGroup(t) === group)) return;
  world.events.push({ type: 'bossDefeated', target });
  // The Finale: the next boss comes after a breath.
  if (world.page.finale) world.page.finale.gapMs = GAME_CONFIG.boss.finale.gapMs;
}

/** Is more of the boss on the page still to arrive? (Carbon Copy stamps its copies one at a time.) */
function moreOfThisBoss(world: World): boolean {
  const c = GAME_CONFIG.boss.carbon;
  const carbon = world.page.carbon;
  return carbon !== undefined && carbon.stamped < c.words * c.copies;
}

/** Is any boss still to arrive on this page: more of this one, or the Finale's next? */
export function bossToCome(world: World): boolean {
  return moreOfThisBoss(world) || (world.page.finale?.next.length ?? 0) > 0;
}

/** The Finale: once a boss is beaten (and a breath has passed), the next one comes. */
function stepFinale(world: World, stepMs: number): void {
  const finale = world.page.finale;
  if (!finale || finale.next.length === 0 || !world.page.bossSpawned) return;
  if (moreOfThisBoss(world) || world.targets.some((t) => t.boss)) return;
  finale.gapMs -= stepMs;
  if (finale.gapMs > 0) return;
  const kind = finale.next.shift()!;
  world.page.bossKind = kind;
  // Carbon Copy keeps its stamping on the page: a fresh boss starts afresh.
  delete world.page.carbon;
  spawnBoss(world, kind);
}

/**
 * Carbon Copy stamps its word again and again: `copies` times for each of
 * its `words` words. Each copy comes on a lane of its own (the spawner
 * picks a free one), a little faster than the one before, and the last
 * `blank` copies of each word are blank, typed from memory. Returns the copy
 * (the first one is the boss's main target).
 */
function stampCarbon(world: World): Target | null {
  const b = GAME_CONFIG.boss;
  const c = b.carbon;
  const page = world.page;
  const stamped = page.carbon?.stamped ?? 0;
  const nth = stamped % c.copies;
  const word = nth === 0 ? bossWord(world, page.carbon?.word ?? '') : page.carbon!.word;
  const root = page.carbon?.root ?? null;
  const copy = spawnTarget(
    world,
    {
      kind: 'blotling',
      text: word,
      lives: 1,
      maxLives: 1,
      ghost: false,
      boss: true,
      bossKind: 'carbon',
      speed: page.params.speed * c.speedFactor * (1 + c.speedStep * stamped),
      ...(root === null ? {} : { partOf: root }),
      ...(nth >= c.copies - c.blank ? { memory: true } : {}),
    },
    `carbon${stamped}`,
  );
  if (!copy) return null;
  page.carbon = { word, stamped: stamped + 1, timerMs: c.stampMs, root: root ?? copy.id };
  return copy;
}

/**
 * Carbon Copy: the next copy comes when its timer runs out, or at once when
 * none is on the page. A blank copy waits until no copy with its letters
 * showing is left (so it's typed from memory, not read off a neighbour), and
 * a new word waits until the last word's copies are all gone.
 */
function stepCarbon(world: World, stepMs: number): void {
  const c = GAME_CONFIG.boss.carbon;
  const carbon = world.page.carbon;
  if (!carbon || !bossToCome(world)) return;
  carbon.timerMs -= stepMs;
  const onPage = world.targets.filter((t) => t.bossKind === 'carbon');
  const nth = carbon.stamped % c.copies;
  if (nth === 0 && onPage.length > 0) return;
  if (nth >= c.copies - c.blank && onPage.some((t) => !t.memory)) return;
  if (carbon.timerMs > 0 && onPage.length > 0) return;
  // No free lane: try again next step.
  if (stampCarbon(world) === null) carbon.timerMs = 0;
}

/**
 * A Doubler part just stepped down a stage (violet to crimson, or crimson to
 * plain): two copies in its new ink appear either side of it, a little
 * quicker. Copies that are crimson step down and double up in turn, so the
 * whole boss is 1 violet word, then 3 crimson, then 9 plain. Returns the copies.
 */
export function doubleUp(world: World, parent: Target): Target[] {
  const d = GAME_CONFIG.boss.doubler;
  const lives = parent.lives;
  const spread = d.laneSpread[lives] ?? 1;
  const lanes = laneCount(world.laneStep);
  const root = bossGroup(parent);
  const { chapter, index } = world.page;
  // Lanes the boss already holds, so its parts spread out instead of piling up.
  const held = new Set(world.targets.filter((t) => t.boss && bossGroup(t) === root).map((t) => t.lane));
  const laneFor = (want: number, side: number): number => {
    const clamped = Math.min(lanes - 1, Math.max(0, want));
    // The nearest free lane, looking outward from the one wanted (towards its side first).
    for (let step = 0; step < lanes; step++) {
      for (const lane of [clamped + side * step, clamped - side * step]) {
        if (lane >= 0 && lane < lanes && !held.has(lane)) return lane;
      }
    }
    return clamped;
  };
  const copies: Target[] = [];
  for (const [i, side] of [-1, 1].entries()) {
    const lane = laneFor(parent.lane + side * spread, side);
    held.add(lane);
    const part = `${parent.id}-${lives}-${i}`;
    // Like any spawn, prefer a first letter nothing else on the page starts with.
    const taken = new Set(world.targets.map((t) => [...t.text][t.typed]));
    const make = (n: number) =>
      lives > 1
        ? world.content.nextWord(world.page.params.complexity, rngFor(world, 'doubler', chapter, index, part, n))
        : partWord(world, `${part}-${n}`);
    let text = make(0);
    for (let n = 1; n < 8 && taken.has([...text][0]); n++) text = make(n);
    // Above (side -1, a lower lane number) lands behind it, below lands ahead, kept on the page.
    const width = estimateWidth({ kind: 'blotling', text, boss: true, bossKind: 'doubler', partOf: root, maxLives: lives }, world.targetScale);
    const right = WORLD_WIDTH - GAME_CONFIG.entry.marginPx - width;
    const x = Math.max(MARGIN_X + 120, Math.min(right, parent.x - side * d.staggerPx));
    const copy = spawnTarget(
      world,
      {
        kind: 'blotling',
        lane,
        x,
        prevX: x,
        y: laneY(lane, world.laneStep),
        text,
        lives,
        maxLives: lives,
        ghost: false,
        boss: true,
        bossKind: 'doubler',
        partOf: root,
        speed: parent.speed * (1 + d.speedStep),
      },
      part,
    );
    if (copy) {
      copies.push(copy);
      world.events.push({ type: 'bossSpawn', target: parent, drip: copy });
    }
  }
  world.events.push({ type: 'split', target: parent });
  return copies;
}

/** Does this boss target cost extra ink at the margin? Only a boss's main body does (each Carbon Copy is an ordinary word). */
export function costsBossInk(target: Target): boolean {
  return target.boss === true && target.partOf === undefined && target.bossKind !== 'carbon';
}
