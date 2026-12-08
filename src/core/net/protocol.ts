/**
 * Messages between devices in a L-Ink party (REQUIREMENTS §13e), sent as
 * JSON over one WebRTC data channel. The host runs the game: guests talk only
 * to the host, and the host tells everyone what changed.
 *
 * Everything that arrives is checked here before the game sees it, the way
 * challenge and transfer links are: another device could be running a
 * different version, or not be the game at all.
 */
import { ACTIVITIES, GAMES, IN_MENU, LOOK_VERSION, type Activity, type Game, type Lobby, type LobbyPlayer, type Look, type PlayerStatus } from './lobby';
import type { RaceTest, Racer, RacerResult } from '../race';
import { LANGUAGES, type Language } from '../languages';
import { isPassageId } from '../fairCopy';
import { GAME_CONFIG, OPEN_DIFFICULTIES, type Difficulty } from '../config';
import { readPlayKey, readSnapshot, type PlayKey, type Snapshot } from '../coopSync';
import type { CoopPlayer } from '../coop';

/** Bump when a message changes shape. Devices on different protocols can't play together. */
export const PROTOCOL_VERSION = 8;

/** Why a host turned a player away. */
export type RefuseReason = 'version' | 'full';

export type GuestMessage =
  | { t: 'hello'; protocol: number; app: string; name: string; badge: string }
  | { t: 'pong'; n: number; sentAt: number; guestAt: number }
  /** `ms` after "Go" on the guest's own clock, `at` characters typed right (M45: carets glide between samples). */
  | { t: 'progress'; at: number; ms: number }
  /** `at`: where a timed test's time ran out (a passage finishes at its end). */
  | { t: 'finish'; result: RacerResult; at?: number }
  | { t: 'leaveRace' }
  /** What this guest is doing now (milestone 42). */
  | { t: 'status'; status: PlayerStatus }
  /** Co-op Free Play (M45c): a key this guest pressed. */
  | { t: 'playKey'; key: PlayKey }
  /** This guest left the co-op game (they stay in the party). */
  | { t: 'leavePlay' }
  | { t: 'leave' };

export type HostMessage =
  | { t: 'welcome'; you: string; lobby: Lobby }
  | { t: 'lobby'; lobby: Lobby }
  | { t: 'ping'; n: number; sentAt: number }
  | { t: 'refuse'; reason: RefuseReason; app: string }
  /** A Speed Test together starts (a passage or a timed test, M45): `startAt` is on the receiving guest's clock. */
  | { t: 'race'; test: RaceTest; lang: Language; startAt: number; ids: string[] }
  | { t: 'standings'; racers: Racer[]; over: boolean }
  | { t: 'toLobby' }
  /** Co-op Free Play starts (M45c): who's playing, at the host's difficulty. */
  | { t: 'play'; difficulty: Difficulty; players: CoopPlayer[] }
  /** The co-op page as the host has it (core/coopSync.ts). */
  | { t: 'playState'; s: Snapshot }
  /** The host left the co-op game: back to the menu. */
  | { t: 'playEnd' }
  /** The host is waiting for busy players before starting a race (or stopped waiting). */
  | { t: 'waiting'; on: boolean }
  /** The host took this guest out of the party. */
  | { t: 'removed' }
  | { t: 'leave' };

/** The longest message accepted: a lobby of four is well under 1 KB; a busy co-op page's snapshot is a few. */
const MAX_MESSAGE_LENGTH = 96_000;

type Fields = Record<string, unknown>;

const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max;
const isBadge = (v: unknown): v is string => typeof v === 'string' && /^[a-z]{1,12}$/.test(v);
const isId = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9]{1,12}$/.test(v);

function parse(data: unknown): Fields | null {
  if (typeof data !== 'string' || data.length > MAX_MESSAGE_LENGTH) return null;
  try {
    const value: unknown = JSON.parse(data);
    return value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Fields) : null;
  } catch {
    return null;
  }
}

function readResult(v: unknown): RacerResult | null {
  if (v === null || typeof v !== 'object') return null;
  const { ms, netWpm, accuracy, errors } = v as Fields;
  if (!isNumber(ms) || !isNumber(netWpm) || !isNumber(accuracy) || !isNumber(errors)) return null;
  if (ms < 0 || netWpm < 0 || accuracy < 0 || accuracy > 1 || errors < 0) return null;
  return { ms, netWpm, accuracy, errors };
}

function readRacers(v: unknown): Racer[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > 8) return null;
  const out: Racer[] = [];
  for (const r of v as unknown[]) {
    if (r === null || typeof r !== 'object') return null;
    const { id, at, ms, result, left } = r as Fields;
    if (!isId(id) || !isNumber(at) || !isNumber(ms) || ms < 0 || typeof left !== 'boolean') return null;
    const read = result === null ? null : readResult(result);
    if (result !== null && !read) return null;
    out.push({ id, at, ms, result: read, left });
  }
  return out;
}

function readStatus(v: unknown): PlayerStatus | null {
  if (v === null || typeof v !== 'object') return null;
  const { s, free, mode, page } = v as Fields;
  if (s === 'menu') return typeof free === 'boolean' ? { s, free } : null;
  if (s === 'inGame') return GAMES.includes((v as Fields).game as Game) ? { s, game: (v as Fields).game as Game } : null;
  if (s !== 'playing' || !ACTIVITIES.includes(mode as Activity)) return null;
  if (page !== null && !(isNumber(page) && Number.isInteger(page) && page >= 1 && page < 1000)) return null;
  return { s, mode: mode as Activity, page };
}

function readTest(v: unknown): RaceTest | null {
  if (v === null || typeof v !== 'object') return null;
  const { kind, passageId, seconds, seed } = v as Fields;
  if (kind === 'passage') return isPassageId(passageId) ? { kind, passageId } : null;
  if (kind !== 'timed' || !isNumber(seed) || !Number.isInteger(seed)) return null;
  return (GAME_CONFIG.fairCopy.timedSeconds as readonly unknown[]).includes(seconds) ? { kind, seconds: seconds as number, seed } : null;
}

/** Only the version is read for now; anything newer still shows, with the player's badge. */
function readLook(v: unknown): Look {
  const version = v !== null && typeof v === 'object' ? (v as Fields).v : undefined;
  return { v: isNumber(version) && Number.isInteger(version) && version >= 1 ? version : LOOK_VERSION };
}

function readLobby(v: unknown): Lobby | null {
  if (v === null || typeof v !== 'object') return null;
  const players = (v as Fields).players;
  if (!Array.isArray(players) || players.length === 0 || players.length > 8) return null;
  const out: LobbyPlayer[] = [];
  for (const p of players as unknown[]) {
    if (p === null || typeof p !== 'object') return null;
    const { id, name, badge, look, host, status, rttMs } = p as Fields;
    if (!isId(id) || !isText(name, 40) || !isBadge(badge) || typeof host !== 'boolean') return null;
    if (rttMs !== null && !isNumber(rttMs)) return null;
    out.push({ id, name, badge, look: readLook(look), host, status: readStatus(status) ?? IN_MENU, rttMs });
  }
  return { players: out };
}

/** A guest's message as the host reads it, or null if it isn't one. */
export function readGuestMessage(data: unknown): GuestMessage | null {
  const m = parse(data);
  if (!m) return null;
  switch (m.t) {
    case 'hello':
      // Read the protocol first, so a newer guest is told why rather than ignored.
      if (!isNumber(m.protocol)) return null;
      return {
        t: 'hello',
        protocol: m.protocol,
        app: isText(m.app, 20) ? m.app : '?',
        name: isText(m.name, 40) ? m.name : '',
        badge: isBadge(m.badge) ? m.badge : 'ink',
      };
    case 'pong':
      return isNumber(m.n) && isNumber(m.sentAt) && isNumber(m.guestAt) ? { t: 'pong', n: m.n, sentAt: m.sentAt, guestAt: m.guestAt } : null;
    case 'progress':
      return isNumber(m.at) && m.at >= 0 && isNumber(m.ms) && m.ms >= 0 ? { t: 'progress', at: m.at, ms: m.ms } : null;
    case 'finish': {
      const result = readResult(m.result);
      if (!result) return null;
      if (m.at === undefined) return { t: 'finish', result };
      return isNumber(m.at) && m.at >= 0 ? { t: 'finish', result, at: m.at } : null;
    }
    case 'leaveRace':
      return { t: 'leaveRace' };
    case 'status': {
      const status = readStatus(m.status);
      return status ? { t: 'status', status } : null;
    }
    case 'playKey': {
      const key = readPlayKey(m.key);
      return key ? { t: 'playKey', key } : null;
    }
    case 'leavePlay':
      return { t: 'leavePlay' };
    case 'leave':
      return { t: 'leave' };
    default:
      return null;
  }
}

function readCoopPlayers(v: unknown): CoopPlayer[] | null {
  if (!Array.isArray(v) || v.length < 2 || v.length > 8) return null;
  const out: CoopPlayer[] = [];
  for (const p of v as unknown[]) {
    if (p === null || typeof p !== 'object') return null;
    const { id, name, badge } = p as Fields;
    if (!isId(id) || !isText(name, 40) || !isBadge(badge)) return null;
    out.push({ id, name, badge });
  }
  return out;
}

/** The host's message as a guest reads it, or null if it isn't one. */
export function readHostMessage(data: unknown): HostMessage | null {
  const m = parse(data);
  if (!m) return null;
  switch (m.t) {
    case 'welcome': {
      const lobby = readLobby(m.lobby);
      return lobby && isId(m.you) ? { t: 'welcome', you: m.you, lobby } : null;
    }
    case 'lobby': {
      const lobby = readLobby(m.lobby);
      return lobby ? { t: 'lobby', lobby } : null;
    }
    case 'ping':
      return isNumber(m.n) && isNumber(m.sentAt) ? { t: 'ping', n: m.n, sentAt: m.sentAt } : null;
    case 'refuse':
      return m.reason === 'version' || m.reason === 'full' ? { t: 'refuse', reason: m.reason, app: isText(m.app, 20) ? m.app : '?' } : null;
    case 'race': {
      const ids = Array.isArray(m.ids) && m.ids.length > 0 && m.ids.length <= 8 && m.ids.every(isId) ? (m.ids as string[]) : null;
      const lang = LANGUAGES.find((l) => l === m.lang);
      const test = readTest(m.test);
      return ids && lang && test && isNumber(m.startAt) ? { t: 'race', test, lang, startAt: m.startAt, ids } : null;
    }
    case 'standings': {
      const racers = readRacers(m.racers);
      return racers && typeof m.over === 'boolean' ? { t: 'standings', racers, over: m.over } : null;
    }
    case 'toLobby':
      return { t: 'toLobby' };
    case 'play': {
      const players = readCoopPlayers(m.players);
      const difficulty = OPEN_DIFFICULTIES.find((d) => d === m.difficulty);
      return players && difficulty ? { t: 'play', difficulty, players } : null;
    }
    case 'playState': {
      const snap = readSnapshot(m.s);
      return snap ? { t: 'playState', s: snap } : null;
    }
    case 'playEnd':
      return { t: 'playEnd' };
    case 'waiting':
      return typeof m.on === 'boolean' ? { t: 'waiting', on: m.on } : null;
    case 'removed':
      return { t: 'removed' };
    case 'leave':
      return { t: 'leave' };
    default:
      return null;
  }
}

export const writeMessage = (message: GuestMessage | HostMessage): string => JSON.stringify(message);

/**
 * A round trip timed on the host's clock, and how far the guest's clock is
 * ahead of it (assuming the trip took as long each way). Countdowns use the
 * offset so everyone starts together (milestone 36).
 */
export function clockSample(sentAt: number, receivedAt: number, guestAt: number): { rttMs: number; offsetMs: number } {
  const rttMs = Math.max(0, receivedAt - sentAt);
  return { rttMs, offsetMs: guestAt - (sentAt + rttMs / 2) };
}
