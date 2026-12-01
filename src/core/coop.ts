/**
 * Co-op Free Play (milestone 45b, REQUIREMENTS §13e "Playing together"):
 * everyone defends the same page with shared ink. Each player has their own
 * lock, combo, runs, dead-key accent and stats; the ink, the page, the
 * creatures and the power charges are shared.
 *
 * The world's own per-player fields (`lockedId`, `stats`, `cleanRun`…) stay
 * the local player's, so every solo mode, and every rule in input.ts, works
 * as before. A teammate's key is applied by swapping their fields into the
 * world for the moment it takes (`asPlayer`), then back; whatever the key
 * caused is tagged with who typed it (`by`), so the renderer flicks the ink
 * from their Nib and the local player's sounds and tips stay their own.
 *
 * A first letter only locks a creature nobody else has locked, and a team
 * creature's word (`owner`) can only be typed by its owner.
 */
import { GAME_CONFIG } from './config';
import { createStats, type Stats } from './stats';
import type { GameEvent, Target, World } from './world';

/** Everything that's one player's own in co-op. */
export const PLAYER_FIELDS = ['lockedId', 'pendingAccent', 'accentHint', 'cleanRun', 'chargeRun', 'eraserRun', 'eraser', 'eraserGraceMs', 'stats', 'pageStats'] as const;

type PlayerField = (typeof PLAYER_FIELDS)[number];
export type PlayerState = Pick<World, PlayerField>;

export interface CoopPlayer {
  id: string;
  name: string;
  /** Ink-drop colour (storage/profiles.ts Badge). */
  badge: string;
}

/** A teammate: who they are, and their own state while it isn't in the world. */
export interface Teammate extends CoopPlayer {
  state: PlayerState;
}

export interface Coop {
  /** This device's player (whose state lives in the world's own fields). */
  local: CoopPlayer;
  teammates: Teammate[];
  /** Who the world's player fields belong to right now (the local player, except inside asPlayer). */
  actor: string;
  /** The local player's state, while a teammate's is swapped in. */
  stash: PlayerState | null;
  /** Playing time so far (ms), for the clash grace. */
  clockMs: number;
  /** First letters that just locked a creature, and who typed them (see clashForgiven). */
  takes: { char: string; at: number; by: string }[];
  /** A guest's copy of the host's game (M45c, core/coopSync.ts): drawn, never stepped by the rules. */
  follower?: boolean;
}

/** A game event, with who caused it when a teammate did (co-op). */
export type TaggedEvent = GameEvent & { by?: string };

export const freshState = (): PlayerState => ({
  lockedId: null,
  pendingAccent: null,
  accentHint: null,
  cleanRun: 0,
  chargeRun: 0,
  eraserRun: 0,
  eraser: false,
  eraserGraceMs: 0,
  stats: createStats(),
  pageStats: createStats(),
});

/** Turns a world into a co-op one (or back to solo with no teammates). */
export function setCoop(world: World, local: CoopPlayer, teammates: readonly CoopPlayer[]): void {
  world.coop =
    teammates.length === 0 ? null : { local, teammates: teammates.map((p) => ({ ...p, state: freshState() })), actor: local.id, stash: null, clockMs: 0, takes: [] };
}

/** Every player, the local one first. */
export function coopPlayers(world: World): CoopPlayer[] {
  const coop = world.coop;
  return coop ? [coop.local, ...coop.teammates] : [];
}

/** The world's player fields, as one player's state (and back): how a teammate or a Pen Pal takes a turn. */
export const take = (world: World): PlayerState => Object.fromEntries(PLAYER_FIELDS.map((k) => [k, world[k]])) as unknown as PlayerState;
export const put = (world: World, state: PlayerState) => Object.assign(world, state);

/**
 * Runs `fn` as player `id`: their lock, runs and stats are the world's for
 * the moment, and the events it adds are tagged with them.
 */
export function asPlayer<T>(world: World, id: string, fn: () => T): T {
  const coop = world.coop;
  if (!coop || id === coop.actor) return fn();
  const mate = coop.teammates.find((m) => m.id === id);
  if (!mate || coop.stash) return fn();
  const from = world.events.length;
  coop.stash = take(world);
  put(world, mate.state);
  coop.actor = id;
  try {
    return fn();
  } finally {
    mate.state = take(world);
    put(world, coop.stash);
    coop.stash = null;
    coop.actor = coop.local.id;
    for (let i = from; i < world.events.length; i++) (world.events[i] as TaggedEvent).by = id;
  }
}

/** Who's typing right now: the local player, or a teammate inside asPlayer. Null when solo. */
export const actorOf = (world: World): string | null => world.coop?.actor ?? null;

/** Targets locked by someone other than whoever is typing now (teammates, Pen Pals, or the player during a Pal's turn). */
export function lockedByOthers(world: World): Set<number> {
  const coop = world.coop;
  const ids = new Set<number>();
  const states: PlayerState[] = [];
  if (coop) {
    states.push(...coop.teammates.filter((m) => m.id !== coop.actor).map((m) => m.state));
    if (coop.stash) states.push(coop.stash);
  }
  const palTurn = world.palTurn;
  states.push(...world.pals.filter((p) => p.id !== palTurn?.id).map((p) => p.state));
  if (palTurn) states.push(palTurn.stash);
  for (const s of states) if (s.lockedId !== null) ids.add(s.lockedId);
  return ids;
}

/** Whether the player typing now may start on `target`: nobody else has it, and a team word is theirs. */
export function mayStart(world: World, target: Target): boolean {
  if (!world.coop && world.pals.length === 0) return true;
  if (world.coop && target.owner !== undefined && target.owner !== world.coop.actor) return false;
  return !lockedByOthers(world).has(target.id);
}

/** Every teammate's and Pen Pal's lock, by id (the local player's too in co-op, from the world). */
export function locks(world: World): Map<string, number | null> {
  const coop = world.coop;
  const out = new Map<string, number | null>();
  if (coop) {
    out.set(coop.local.id, coop.stash ? coop.stash.lockedId : world.lockedId);
    for (const m of coop.teammates) out.set(m.id, m.id === coop.actor ? world.lockedId : m.state.lockedId);
  }
  for (const p of world.pals) out.set(p.id, p.id === world.palTurn?.id ? world.lockedId : p.state.lockedId);
  return out;
}

/** The team's score: everyone's together (just the player's own, solo). */
export function teamScore(world: World, of: (s: Stats) => number = (s) => s.score, page = false): number {
  const own = of(page ? world.pageStats : world.stats);
  return (world.coop?.teammates ?? []).reduce((sum, m) => sum + of(page ? m.state.pageStats : m.state.stats), own);
}

/** Once a step (world.ts stepWorld): teammates' clocks run, and locks on creatures that are gone let go. */
export function stepCoop(world: World, stepMs: number): void {
  const coop = world.coop;
  if (!coop) return;
  coop.clockMs += stepMs;
  const graceMs = GAME_CONFIG.coop.clashGraceMs;
  coop.takes = coop.takes.filter((t) => coop.clockMs - t.at <= graceMs);
  const live = new Set(world.targets.map((t) => t.id));
  for (const m of coop.teammates) {
    const s = m.state;
    s.stats.playMs += stepMs;
    s.pageStats.playMs += stepMs;
    s.eraserGraceMs = Math.max(0, s.eraserGraceMs - stepMs);
    if (s.lockedId !== null && !live.has(s.lockedId)) s.lockedId = null;
    if (s.accentHint && !live.has(s.accentHint.targetId)) s.accentHint = null;
  }
}

/** A first letter just locked a creature (input.ts typeChar): noted for the clash grace. */
export function noteTake(world: World, char: string): void {
  const coop = world.coop;
  if (coop) coop.takes.push({ char, at: coop.clockMs, by: coop.actor });
}

/**
 * The clash grace (`GAME_CONFIG.coop.clashGraceMs`): two players went for
 * the same creature and one got there first. The other's first letter, which
 * now finds nothing to start, isn't a mistake: it costs no points or ink and
 * isn't counted. Only for a letter a teammate used a moment ago.
 */
export function clashForgiven(world: World, char: string): boolean {
  const coop = world.coop;
  if (!coop) return false;
  const graceMs = GAME_CONFIG.coop.clashGraceMs;
  return coop.takes.some((t) => t.by !== coop.actor && t.char === char && coop.clockMs - t.at <= graceMs);
}

/** A creature reached the margin: everyone's combo breaks, as the local player's does. */
export function breakTeamCombos(world: World): void {
  for (const m of world.coop?.teammates ?? []) {
    const s = m.state;
    s.cleanRun = s.chargeRun = s.eraserRun = 0;
    s.stats.combo = s.pageStats.combo = 0;
  }
}

/** A new page: everyone's page stats start again, and locks let go. */
export function newTeamPage(world: World): void {
  for (const m of world.coop?.teammates ?? []) {
    m.state.pageStats = createStats();
    m.state.lockedId = null;
    m.state.pendingAccent = null;
    m.state.accentHint = null;
  }
}

/**
 * A teammate left the game (M45c): their lock lets go, and their team words
 * pass to the local player (the host), so no creature is left that nobody can type.
 */
export function removeTeammate(world: World, id: string): void {
  const coop = world.coop;
  if (!coop) return;
  coop.teammates = coop.teammates.filter((m) => m.id !== id);
  for (const t of world.targets) if (t.owner === id) t.owner = coop.local.id;
  if (coop.teammates.length === 0 && !coop.follower) world.coop = null;
}

/** A new notebook: everyone starts from nothing. */
export function resetTeam(world: World): void {
  for (const m of world.coop?.teammates ?? []) m.state = freshState();
}

/** The chance of a team creature on this spawn: only on Scrawler pages, with two or more players. */
export function teamChance(world: World): number {
  if (!world.coop || world.page.params.kind !== 'blotling' || world.page.hasBoss) return 0;
  return byPlayers(GAME_CONFIG.coop.teamChance, coopPlayers(world).length);
}

/** A co-op setting for `players` players (the nearest one set, for more than it lists). */
export function byPlayers(table: Record<number, number>, players: number): number {
  const counts = Object.keys(table).map(Number).sort((a, b) => a - b);
  const n = counts.filter((c) => c <= players).at(-1) ?? counts[0]!;
  return table[n]!;
}

/**
 * The key a teammate would press next, for bot teammates in the demo
 * (`?coop=demo`) and tests: the next letter of what they've locked, or the
 * first letter of the most urgent creature they may start. Null if there's
 * nothing for them.
 */
export function nextKeyFor(world: World, id: string, canSee: (t: Target) => boolean): string | null {
  return asPlayer(world, id, () => {
    const locked = world.targets.find((t) => t.id === world.lockedId);
    if (locked) {
      const at = locked.kind === 'runon' ? [...(locked.buffer ?? '')].length : locked.typed;
      return [...locked.text][at] ?? null;
    }
    let best: Target | null = null;
    for (const t of world.targets) {
      if (!canSee(t) || !mayStart(world, t)) continue;
      if (t.kind === 'runon' && t.buffer !== '') continue;
      if (!best || t.x < best.x) best = t;
    }
    return best ? ([...best.text][best.kind === 'runon' ? 0 : best.typed] ?? null) : null;
  });
}
