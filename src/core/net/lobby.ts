/**
 * Who's in an L-Ink party (REQUIREMENTS §13e, §13f). The host keeps the list
 * and sends all of it to every guest whenever it changes; guests only show it.
 */
import { GAME_CONFIG } from '../config';

/**
 * How a player's ink looks to the others. Versioned so later ink
 * customization can add fields: a device that doesn't know a version still
 * shows the player with their badge.
 */
export interface Look {
  v: number;
}

export const LOOK_VERSION = 1;

export interface LobbyPlayer {
  /** Short and local to this party: `host`, `p1`, `p2`… */
  id: string;
  name: string;
  /** Ink-drop color (storage/profiles.ts `Badge`). */
  badge: string;
  look: Look;
  host: boolean;
  /** The last round trip to the host, or null before the first. Always null for the host. */
  rttMs: number | null;
}

export interface Lobby {
  players: LobbyPlayer[];
}

export const HOST_ID = 'host';

/** Guests a host can add, on top of themselves. */
export const MAX_GUESTS = GAME_CONFIG.net.maxPlayers - 1;

export function createLobby(host: { name: string; badge: string }): Lobby {
  return { players: [{ id: HOST_ID, name: host.name, badge: host.badge, look: { v: LOOK_VERSION }, host: true, rttMs: null }] };
}

export const isFull = (lobby: Lobby): boolean => lobby.players.length >= GAME_CONFIG.net.maxPlayers;

export const guestsIn = (lobby: Lobby): number => lobby.players.filter((p) => !p.host).length;

/** A name nobody else in the party has: "Sam", then "Sam 2". */
function freeName(name: string, taken: readonly string[]): string {
  const lower = new Set(taken.map((n) => n.toLowerCase()));
  if (!lower.has(name.toLowerCase())) return name;
  for (let n = 2; ; n++) if (!lower.has(`${name} ${n}`.toLowerCase())) return `${name} ${n}`;
}

/** Adds a guest under a new id. `name` must already be cleaned and checked by the word filter. */
export function addPlayer(lobby: Lobby, guest: { name: string; badge: string }): { lobby: Lobby; id: string } {
  let n = 1;
  while (lobby.players.some((p) => p.id === `p${n}`)) n++;
  const id = `p${n}`;
  const name = freeName(guest.name, lobby.players.map((p) => p.name));
  const player: LobbyPlayer = { id, name, badge: guest.badge, look: { v: LOOK_VERSION }, host: false, rttMs: null };
  return { lobby: { players: [...lobby.players, player] }, id };
}

/** Takes a guest out (the host stays whatever the id). */
export function removePlayer(lobby: Lobby, id: string): Lobby {
  return { players: lobby.players.filter((p) => p.id !== id || p.host) };
}

export function setRtt(lobby: Lobby, id: string, rttMs: number): Lobby {
  return { players: lobby.players.map((p) => (p.id === id ? { ...p, rttMs: Math.round(rttMs) } : p)) };
}
