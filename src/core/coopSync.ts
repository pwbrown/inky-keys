/**
 * Co-op Free Play over L-Ink (milestone 45c, REQUIREMENTS §13e "Playing
 * together"). The host runs the only game: guests send their keys, and the
 * host sends everyone a snapshot of the page about twenty times a second
 * (`GAME_CONFIG.coop.snapshotMs`), with what happened since the last one.
 *
 * A guest's own copy of the world is only drawn, never stepped by the rules:
 * between snapshots its creatures carry on at their speed, and each snapshot
 * puts everything where the host has it. So the guest's own letters don't
 * wait for the round trip, a key is predicted at once (the next letter of a
 * creature inks in) and kept until the host has applied it (`ack`).
 *
 * Everything a snapshot carries is checked when it arrives (readSnapshot),
 * as every L-Ink message is: another device could be running anything.
 */
import { ALL_BOSS_KINDS, GAME_CONFIG, OPEN_DIFFICULTIES, type BossKind, type Difficulty, type PagePool, type TargetKind } from './config';
import { canStart } from './bosses';
import { coopPlayers, freshState, type CoopPlayer, type PlayerState, type TaggedEvent } from './coop';
import { createStats, type Stats } from './stats';
import { isRevealed, WORLD_WIDTH, type GameEvent, type GamePhase, type PageState, type Smudge, type Target, type World } from './world';

/** One player's part of a snapshot. */
export interface PlayerSnap extends CoopPlayer {
  lockedId: number | null;
  pendingAccent: string | null;
  eraser: boolean;
  /** Their stats for the notebook and the page. Key counts only come when the page isn't being played (`full`). */
  stats: Stats;
  pageStats: Stats;
  /** The last of their keys the host has applied. */
  ack: number;
}

export interface Snapshot {
  /** Counts up, so a late snapshot is never shown over a newer one. */
  n: number;
  phase: GamePhase;
  difficulty: Difficulty;
  ink: number;
  maxInk: number;
  inkRefilled: number;
  shieldEarned: boolean;
  shield: boolean;
  charges: number;
  slowMs: number;
  highlightMs: number;
  page: PageState;
  targets: Target[];
  smudges: Smudge[];
  players: PlayerSnap[];
  /** What happened since the last snapshot, each tagged with who caused it. */
  events: TaggedEvent[];
  /** Key counts are included (between pages and at the end), for each player's own save. */
  full: boolean;
}

/** A key from a guest, numbered so the host can say which it has applied. */
export type PlayKey = { seq: number; ch: string } | { seq: number; edit: 'backspace' } | { seq: number; tab: true };

const lite = (s: Stats): Stats => ({ ...s, missedKeys: {}, hitKeys: {} });

/**
 * The host's snapshot of its world for everyone. `acks`: each guest's last
 * applied key. `events`: what happened since the last snapshot (untagged ones
 * were the host's own).
 */
export function makeSnapshot(world: World, n: number, acks: ReadonlyMap<string, number>, events: readonly GameEvent[]): Snapshot {
  const coop = world.coop;
  const full = world.phase !== 'playing';
  const hostId = coop?.local.id ?? 'host';
  const player = (p: CoopPlayer, s: PlayerState): PlayerSnap => ({
    id: p.id,
    name: p.name,
    badge: p.badge,
    lockedId: s.lockedId,
    pendingAccent: s.pendingAccent,
    eraser: s.eraser,
    stats: full ? s.stats : lite(s.stats),
    pageStats: full ? s.pageStats : lite(s.pageStats),
    ack: acks.get(p.id) ?? 0,
  });
  const own: PlayerState = { ...freshState(), lockedId: world.lockedId, pendingAccent: world.pendingAccent, eraser: world.eraser, stats: world.stats, pageStats: world.pageStats };
  const players = coop ? [player(coop.local, own), ...coop.teammates.map((m) => player(m, m.state))] : [];
  return {
    n,
    phase: world.phase,
    difficulty: world.difficulty,
    ink: world.ink,
    maxInk: world.maxInk,
    inkRefilled: world.inkRefilled,
    shieldEarned: world.shieldEarned,
    shield: world.shield,
    charges: world.charges,
    slowMs: world.slowMs,
    highlightMs: world.highlightMs,
    page: world.page,
    targets: world.targets,
    smudges: world.smudges,
    players,
    events: events.filter((e) => SENT_EVENTS.has(e.type)).map((e) => ({ ...e, by: (e as TaggedEvent).by ?? hostId })),
    full,
  };
}

/** Events worth sending: the ones guests draw or hear. */
const SENT_EVENTS = new Set<GameEvent['type']>([
  'locked',
  'progress',
  'destroyed',
  'hit',
  'knockback',
  'error',
  'marginHit',
  'teamDone',
  'phase',
  'split',
  'bossSpawn',
  'boss',
  'bossDefeated',
  'squirt',
  'inkRestored',
  'comboStep',
  'shieldUsed',
  'bottleMissed',
  'bottleSpawned',
  'teamSpawned',
  'clashForgiven',
  'reset',
]);

/** A guest's world, set up to follow the host's game: `me` is this guest. */
export function followerCoop(world: World, me: CoopPlayer, players: readonly CoopPlayer[]): void {
  world.coop = {
    local: me,
    teammates: players.filter((p) => p.id !== me.id).map((p) => ({ ...p, state: freshState() })),
    actor: me.id,
    stash: null,
    clockMs: 0,
    takes: [],
    follower: true,
  };
}

/**
 * Put a snapshot into a guest's world (from followerCoop). Returns false if
 * it's older than one already shown. Predicted keys still waiting for the
 * host (`pending`, after their `ack`) are applied again on top, so the
 * guest's own letters don't flicker back.
 */
export function applySnapshot(world: World, snap: Snapshot, last: number, pending: PlayKey[]): boolean {
  const coop = world.coop;
  if (!coop || snap.n <= last) return false;
  const me = snap.players.find((p) => p.id === coop.local.id);
  // Where each creature was drawn, so it glides on from there.
  const before = new Map(world.targets.map((t) => [t.id, t.x]));
  Object.assign(world, {
    difficulty: snap.difficulty,
    ink: snap.ink,
    maxInk: snap.maxInk,
    inkRefilled: snap.inkRefilled,
    shieldEarned: snap.shieldEarned,
    shield: snap.shield,
    charges: snap.charges,
    slowMs: snap.slowMs,
    highlightMs: snap.highlightMs,
    page: snap.page,
    smudges: snap.smudges,
    targets: snap.targets.map((t) => ({ ...t, prevX: before.get(t.id) ?? t.x })),
  });
  const keep = (old: Stats, next: Stats): Stats => (snap.full ? next : { ...next, hitKeys: old.hitKeys, missedKeys: old.missedKeys });
  if (me) {
    world.lockedId = me.lockedId;
    world.pendingAccent = me.pendingAccent;
    world.eraser = me.eraser;
    world.stats = keep(world.stats, me.stats);
    world.pageStats = keep(world.pageStats, me.pageStats);
  }
  coop.teammates = snap.players
    .filter((p) => p.id !== coop.local.id)
    .map((p) => ({ id: p.id, name: p.name, badge: p.badge, state: { ...freshState(), lockedId: p.lockedId, pendingAccent: p.pendingAccent, eraser: p.eraser, stats: p.stats, pageStats: p.pageStats } }));

  // Keys the host has applied are confirmed; the rest are predicted again.
  const ack = me?.ack ?? 0;
  const still = pending.filter((k) => k.seq > ack);
  pending.length = 0;
  pending.push(...still);
  for (const key of still) if ('ch' in key) predictKey(world, key.ch, false);

  // What happened, as the renderer and sounds expect: this guest's own is untagged, and what it
  // already showed when predicting (locks and letters) isn't shown twice.
  for (const event of snap.events) {
    if (event.by === coop.local.id) {
      if (event.type === 'locked' || (event.type === 'progress' && event.shot)) continue;
      const own: TaggedEvent = { ...event };
      delete own.by;
      world.events.push(own);
    } else world.events.push(event);
  }
  // The phase last, after the stats it's about are in (a page's card and the save read them).
  if (world.phase !== snap.phase) {
    const already = snap.events.some((e) => e.type === 'phase' && e.phase === snap.phase);
    world.phase = snap.phase;
    if (!already) world.events.push({ type: 'phase', phase: snap.phase });
  }
  return true;
}

/**
 * A guest typed `ch`: ink the letter in at once, where the host will too.
 * Only the simple case is predicted (the next letter of a word or drip, or
 * the first letter of the most urgent creature this guest may start); the
 * host decides everything else (mistakes, finishing, Run-ons), and its next
 * snapshot shows it. `show`: add the lock and ink-shot events (not when
 * predicting again on top of a snapshot).
 */
export function predictKey(world: World, ch: string, show = true): void {
  const coop = world.coop;
  if (!coop?.follower || world.phase !== 'playing') return;
  let target = world.targets.find((t) => t.id === world.lockedId);
  if (!target) {
    const others = new Set(coop.teammates.map((m) => m.state.lockedId));
    let best: Target | undefined;
    for (const t of world.targets) {
      if (t.x >= WORLD_WIDTH || !isRevealed(t) || t.kind === 'runon' || others.has(t.id)) continue;
      if (t.owner !== undefined && t.owner !== coop.local.id) continue;
      if (!canStart(world, t)) continue;
      if ([...t.text][t.typed] !== ch) continue;
      if (!best || t.x < best.x) best = t;
    }
    if (!best) return;
    target = best;
    world.lockedId = target.id;
    if (show) world.events.push({ type: 'locked', targetId: target.id });
  }
  if (target.kind === 'runon') return;
  const chars = [...target.text];
  if (chars[target.typed] !== ch || target.typed >= chars.length) return;
  target.typed++;
  if (show) world.events.push({ type: 'progress', targetId: target.id, shot: true });
}

/** Between snapshots, a guest's creatures carry on at their speed (unless held still). */
export function stepFollower(world: World, stepMs: number): void {
  if (world.phase !== 'playing') return;
  const dt = stepMs / 1000;
  const slow = world.slowMs > 0 ? GAME_CONFIG.abilities.paperweight.speedFactor : 1;
  for (const t of world.targets) {
    t.prevX = t.x;
    if (t.entering) continue;
    if ((t.stallMs ?? 0) > 0) {
      t.stallMs = Math.max(0, (t.stallMs ?? 0) - stepMs);
      continue;
    }
    t.x -= t.speed * slow * dt;
  }
  world.stats.playMs += stepMs;
  world.pageStats.playMs += stepMs;
}

/** Everyone the guest plays with, from a snapshot, as `followerCoop` takes them. */
export const snapshotPlayers = (snap: Snapshot): CoopPlayer[] => snap.players.map(({ id, name, badge }) => ({ id, name, badge }));

export { coopPlayers };

// ---- Reading snapshots that arrive ---------------------------------------------------------

type Fields = Record<string, unknown>;
const obj = (v: unknown): Fields | null => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Fields) : null);
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const int = (v: unknown): v is number => num(v) && Number.isInteger(v);
const text = (v: unknown, max = 200): v is string => typeof v === 'string' && v.length <= max;
const bool = (v: unknown): v is boolean => typeof v === 'boolean';
const isId = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9]{1,12}$/.test(v);
const isBadge = (v: unknown): v is string => typeof v === 'string' && /^[a-z]{1,12}$/.test(v);

const PHASES: readonly GamePhase[] = ['ready', 'intro', 'briefing', 'playing', 'paused', 'pageCleared', 'gameOver', 'notebookComplete'];
const KINDS: readonly TargetKind[] = ['drip', 'blotling', 'runon'];
const BOSSES: readonly BossKind[] = ALL_BOSS_KINDS;
const POOLS: readonly PagePool[] = ['all', 'letters', 'symbols'];

/** Copies the fields of `from` that pass `check`, so nothing unexpected comes along. */
function pick<T>(from: Fields, spec: Record<string, (v: unknown) => boolean>, required: readonly string[]): T | null {
  const out: Fields = {};
  for (const [key, check] of Object.entries(spec)) {
    const v = from[key];
    if (v === undefined) {
      if (required.includes(key)) return null;
      continue;
    }
    if (!check(v)) return null;
    out[key] = v;
  }
  return out as T;
}

const keyCounts = (v: unknown): boolean => {
  const o = obj(v);
  if (!o) return false;
  const entries = Object.entries(o);
  return entries.length <= 200 && entries.every(([k, n]) => k.length <= 4 && int(n) && n >= 0);
};

function readStats(v: unknown): Stats | null {
  const o = obj(v);
  if (!o) return null;
  const n = (x: unknown) => num(x) && x >= 0;
  const read = pick<Stats>(
    o,
    {
      correct: n, errors: n, score: n, combo: n, bestCombo: n, penalty: n, basePoints: n, comboPoints: n, bonusPoints: n,
      destroyed: n, leaks: n, playMs: n, missedKeys: keyCounts, hitKeys: keyCounts,
    },
    ['correct', 'errors', 'score', 'combo', 'destroyed', 'playMs'],
  );
  return read ? { ...createStats(), ...read } : null;
}

const TARGET_SPEC: Record<string, (v: unknown) => boolean> = {
  id: int,
  kind: (v) => KINDS.includes(v as TargetKind),
  text: (v) => text(v, 300),
  typed: (v) => int(v) && v >= 0,
  buffer: (v) => text(v, 300),
  cursor: (v) => int(v) && v >= 0,
  lives: (v) => int(v) && v >= 1 && v <= 9,
  ghost: bool,
  revealX: num,
  maxLives: (v) => int(v) && v >= 1 && v <= 9,
  boss: bool,
  bossKind: (v) => BOSSES.includes(v as BossKind),
  partOf: int,
  partIndex: int,
  partDx: num,
  stallMs: num,
  knockPx: num,
  guards: int,
  bossTimerMs: num,
  dripped: int,
  memory: bool,
  seepTo: int,
  slips: int,
  lureMs: num,
  bottle: bool,
  x: num,
  y: num,
  lane: (v) => int(v) && v >= 0 && v < 100,
  prevX: num,
  speed: num,
  entering: bool,
  owner: isId,
  team: int,
};

function readTarget(v: unknown): Target | null {
  const o = obj(v);
  return o ? pick<Target>(o, TARGET_SPEC, ['id', 'kind', 'text', 'typed', 'lives', 'ghost', 'x', 'y', 'lane', 'speed']) : null;
}

function readPage(v: unknown): PageState | null {
  const o = obj(v);
  const params = obj(o?.params);
  if (!o || !params) return null;
  const n = (x: unknown) => num(x) && x >= 0;
  const chances = (x: unknown) => {
    const c = obj(x);
    return c !== null && Object.values(c).every((p) => num(p) && p >= 0 && p <= 1) && Object.keys(c).length <= 8;
  };
  const p = pick<PageState['params']>(
    params,
    { kind: (x) => KINDS.includes(x as TargetKind), pool: (x) => POOLS.includes(x as PagePool), size: n, spawnIntervalMs: n, maxOnScreen: n, speed: n, complexity: n, inkLoss: n, variants: chances, sprinkles: chances },
    ['kind', 'pool', 'size', 'spawnIntervalMs', 'maxOnScreen', 'speed', 'complexity', 'inkLoss', 'variants', 'sprinkles'],
  );
  const page = pick<PageState>(
    o,
    {
      chapter: (x) => int(x) && x >= 0 && x < 1000,
      index: (x) => int(x) && x >= 0 && x < 100,
      pageCount: (x) => int(x) && x >= 1 && x < 100,
      hasBoss: bool,
      bossKind: (x) => x === null || BOSSES.includes(x as BossKind),
      bossSpawned: bool,
      spawned: n,
      sprinkled: n,
      bottleSpawned: bool,
      spawnTimerMs: num,
      bossWords: n,
      bossTotal: n,
      // The Finale: the bosses still to come, so a guest's briefing and counter match the host's.
      finale: (x) => {
        const f = obj(x);
        return f !== null && num(f.gapMs) && Array.isArray(f.next) && f.next.length <= BOSSES.length && f.next.every((k) => BOSSES.includes(k as BossKind));
      },
    },
    ['chapter', 'index', 'pageCount', 'hasBoss', 'bossKind', 'bossSpawned', 'spawned', 'sprinkled', 'bottleSpawned', 'spawnTimerMs'],
  );
  return page && p ? { ...page, params: p } : null;
}

function readSmudge(v: unknown): Smudge | null {
  const o = obj(v);
  return o ? pick<Smudge>(o, { lane: int, ms: num, x: num, fromX: num, fromY: num }, ['lane', 'ms', 'x', 'fromX', 'fromY']) : null;
}

function readPlayer(v: unknown): PlayerSnap | null {
  const o = obj(v);
  if (!o || !isId(o.id) || !text(o.name, 40) || !isBadge(o.badge) || !int(o.ack)) return null;
  if (o.lockedId !== null && !int(o.lockedId)) return null;
  if (o.pendingAccent !== null && !text(o.pendingAccent, 4)) return null;
  if (!bool(o.eraser)) return null;
  const stats = readStats(o.stats);
  const pageStats = readStats(o.pageStats);
  if (!stats || !pageStats) return null;
  return { id: o.id, name: o.name, badge: o.badge, lockedId: o.lockedId as number | null, pendingAccent: o.pendingAccent as string | null, eraser: o.eraser, stats, pageStats, ack: o.ack };
}

/** An event as a guest may show it, or null for anything else. */
function readEvent(v: unknown): TaggedEvent | null {
  const o = obj(v);
  if (!o || typeof o.type !== 'string') return null;
  const by = o.by === undefined ? undefined : isId(o.by) ? o.by : null;
  if (by === null) return null;
  const tag = <E extends GameEvent>(e: E): TaggedEvent => (by ? { ...e, by } : e);
  const target = o.target === undefined ? undefined : readTarget(o.target);
  const n = (x: unknown) => num(x) && x >= 0;
  switch (o.type) {
    case 'locked':
      return int(o.targetId) ? tag({ type: 'locked', targetId: o.targetId }) : null;
    case 'progress':
      return int(o.targetId) && bool(o.shot) ? tag({ type: 'progress', targetId: o.targetId, shot: o.shot }) : null;
    case 'destroyed':
      return target && n(o.points) ? tag({ type: 'destroyed', target, points: o.points as number, ...(o.blotted === true ? { blotted: true } : {}) }) : null;
    case 'hit':
    case 'teamDone':
      return target && n(o.points) ? tag({ type: o.type, target, points: o.points as number }) : null;
    case 'knockback':
      return target && num(o.fromX) ? tag({ type: 'knockback', target, fromX: o.fromX }) : null;
    case 'error':
      return text(o.key, 12) && (o.targetId === null || int(o.targetId)) && n(o.pointsLost) && n(o.inkLost)
        ? tag({ type: 'error', key: o.key, targetId: o.targetId as number | null, pointsLost: o.pointsLost as number, inkLost: o.inkLost as number })
        : null;
    case 'marginHit':
      return target && n(o.inkLost) ? tag({ type: 'marginHit', target, inkLost: o.inkLost as number }) : null;
    case 'phase':
      return PHASES.includes(o.phase as GamePhase) ? tag({ type: 'phase', phase: o.phase as GamePhase }) : null;
    case 'split':
    case 'boss':
    case 'bossDefeated':
    case 'shieldUsed':
    case 'bottleMissed':
    case 'bottleSpawned':
    case 'teamSpawned':
      return target ? tag({ type: o.type, target }) : null;
    case 'clashForgiven':
      return text(o.key, 12) ? tag({ type: 'clashForgiven', key: o.key }) : null;
    case 'bossSpawn': {
      const drip = readTarget(o.drip);
      return target && drip ? tag({ type: 'bossSpawn', target, drip }) : null;
    }
    case 'squirt':
      return target && int(o.lane) ? tag({ type: 'squirt', target, lane: o.lane }) : null;
    case 'inkRestored':
      return n(o.amount) && (o.source === 'streak' || o.source === 'bottle') && (o.target === undefined || target)
        ? tag({ type: 'inkRestored', amount: o.amount as number, source: o.source, ...(target ? { target } : {}) })
        : null;
    case 'comboStep':
      return n(o.multiplier) ? tag({ type: 'comboStep', multiplier: o.multiplier as number }) : null;
    case 'reset':
      return tag({ type: 'reset' });
    default:
      return null;
  }
}

const list = <T>(v: unknown, max: number, read: (x: unknown) => T | null): T[] | null => {
  if (!Array.isArray(v) || v.length > max) return null;
  const out: T[] = [];
  for (const x of v) {
    const r = read(x);
    if (r === null) return null;
    out.push(r);
  }
  return out;
};

/** A snapshot as a guest reads it, or null if anything in it is off. Events that aren't understood are left out. */
export function readSnapshot(v: unknown): Snapshot | null {
  const o = obj(v);
  if (!o) return null;
  if (!int(o.n) || !PHASES.includes(o.phase as GamePhase) || !OPEN_DIFFICULTIES.includes(o.difficulty as Difficulty)) return null;
  for (const k of ['ink', 'maxInk', 'inkRefilled', 'charges', 'slowMs', 'highlightMs']) if (!num(o[k]) || (o[k] as number) < 0) return null;
  if (!bool(o.shieldEarned) || !bool(o.shield) || !bool(o.full)) return null;
  const page = readPage(o.page);
  const targets = list(o.targets, 80, readTarget);
  const smudges = list(o.smudges, 30, readSmudge);
  const players = list(o.players, 8, readPlayer);
  if (!page || !targets || !smudges || !players || players.length === 0) return null;
  const events = Array.isArray(o.events) && o.events.length <= 400 ? o.events.map(readEvent).filter((e): e is TaggedEvent => e !== null) : null;
  if (!events) return null;
  return {
    n: o.n,
    phase: o.phase as GamePhase,
    difficulty: o.difficulty as Difficulty,
    ink: o.ink as number,
    maxInk: o.maxInk as number,
    inkRefilled: o.inkRefilled as number,
    shieldEarned: o.shieldEarned,
    shield: o.shield,
    charges: o.charges as number,
    slowMs: o.slowMs as number,
    highlightMs: o.highlightMs as number,
    page,
    targets,
    smudges,
    players,
    events,
    full: o.full,
  };
}

/** A guest's key as the host reads it. */
export function readPlayKey(v: unknown): PlayKey | null {
  const o = obj(v);
  if (!o || !int(o.seq) || o.seq < 1) return null;
  if (o.ch !== undefined) return typeof o.ch === 'string' && [...o.ch].length === 1 ? { seq: o.seq, ch: o.ch } : null;
  if (o.edit === 'backspace') return { seq: o.seq, edit: 'backspace' };
  if (o.tab === true) return { seq: o.seq, tab: true };
  return null;
}
