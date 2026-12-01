/**
 * The host's side of an L-Ink party (REQUIREMENTS §13e, §13f): keeps the
 * party list, adds one player at a time, checks every player with pings
 * (round trip and clock offset), and tells everyone when something changes.
 * The party lives in this tab: closing the L-Ink dialog keeps it going.
 */
import { GAME_CONFIG } from '../core/config';
import { HOST_ID, addPlayer, createLobby, isFull, removePlayer, sameStatus, setRtt, setStatus, type Lobby, type PlayerStatus } from '../core/net/lobby';
import { PROTOCOL_VERSION, clockSample, readGuestMessage, writeMessage, type HostMessage } from '../core/net/protocol';
import { applyFinish, applyProgress, createRace, isOver, markLeft, type Race, type RaceTest, type RacerResult } from '../core/race';
import type { Language } from '../core/languages';
import type { Difficulty } from '../core/config';
import type { CoopPlayer } from '../core/coop';
import type { PlayKey, Snapshot } from '../core/coopSync';
import { PeerError, createInvite, type Invite, type Peer } from './peer';

export interface Me {
  name: string;
  badge: string;
}

export interface HostOptions {
  me: Me;
  app: string;
  /** A name fit to show for what a guest sent (cleaned and through the word filter), or a stand-in like "Player 2". */
  nameFor(sent: string, seat: number): string;
}

/** A clock shared in meaning across devices: ms since the epoch, at performance.now()'s precision. */
export const clockNow = (): number => performance.timeOrigin + performance.now();

/** A guest whose hello hasn't come before this, after connecting, is dropped. */
const HELLO_WAIT_MS = 5000;

interface Seat {
  peer: Peer;
  lastHeard: number;
  offsetMs: number;
}

export class HostGame {
  lobby: Lobby;
  private seats = new Map<string, Seat>();
  private listeners: ((lobby: Lobby) => void)[] = [];
  private pinger: ReturnType<typeof setInterval>;
  private pingN = 0;
  private openInvite: Invite | null = null;
  /** The race being run, or null in the lobby. */
  race: Race | null = null;
  private raceListeners: ((race: Race, over: boolean) => void)[] = [];
  private standingsTimer: ReturnType<typeof setInterval> | null = null;
  private ended = false;
  private waiting = false;
  /** Co-op Free Play (M45c): guests in the game, and listeners for their keys and leaving. */
  private playing = new Set<string>();
  private keyListeners: ((id: string, key: PlayKey) => void)[] = [];
  private leftPlayListeners: ((id: string) => void)[] = [];

  constructor(private readonly options: HostOptions) {
    this.lobby = createLobby(options.me);
    this.pinger = setInterval(() => this.ping(), GAME_CONFIG.net.pingIntervalMs);
  }

  /** Called with the party whenever it changes (pings too). Returns a function that stops listening. */
  onChange(listener: (lobby: Lobby) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  get closed(): boolean {
    return this.ended;
  }

  get full(): boolean {
    return isFull(this.lobby);
  }

  /** How far a player's clock is ahead of the host's (for countdowns). */
  offsetFor(id: string): number {
    return this.seats.get(id)?.offsetMs ?? 0;
  }

  /** What the host is doing, shown in everyone's party list. */
  setHostStatus(status: PlayerStatus): void {
    const me = this.lobby.players.find((p) => p.host);
    if (!me || sameStatus(me.status, status)) return;
    this.lobby = setStatus(this.lobby, HOST_ID, status);
    this.changed();
  }

  /** Tells guests the host is waiting for busy players before a race, so they're asked to join when their page ends. */
  setWaiting(on: boolean): void {
    if (on === this.waiting) return;
    this.waiting = on;
    this.broadcast({ t: 'waiting', on });
  }

  /** Drops the open invite, if any (the host stopped adding a player). */
  cancelInvite(): void {
    this.openInvite?.cancel();
    this.openInvite = null;
  }

  /** Takes a guest out of the party. They're told why before the connection closes. */
  remove(id: string): void {
    const seat = this.seats.get(id);
    if (!seat) return;
    seat.peer.send(writeMessage({ t: 'removed' }));
    this.drop(id);
    // Give the message a moment to go out.
    setTimeout(() => seat.peer.close(), 200);
  }

  /** A fresh invite code (cancelling any unused one). */
  async invite(): Promise<string> {
    this.openInvite?.cancel();
    this.openInvite = await createInvite();
    return this.openInvite.code;
  }

  /**
   * Finishes the open invite with the code a joiner sent back, and seats them
   * once they say hello. Throws HandshakeError or PeerError.
   */
  async admit(answer: string): Promise<void> {
    const invite = this.openInvite;
    if (!invite) throw new PeerError('closed');
    const peer = await invite.accept(answer);
    this.openInvite = null;
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        peer.close();
        reject(new PeerError('unreachable'));
      }, HELLO_WAIT_MS);
      let seated = false;
      peer.onMessage((data) => {
        const message = readGuestMessage(data);
        if (!message) return;
        if (!seated && message.t === 'hello') {
          seated = true;
          clearTimeout(timer);
          if (message.protocol !== PROTOCOL_VERSION || this.full) {
            peer.send(writeMessage({ t: 'refuse', reason: this.full ? 'full' : 'version', app: this.options.app }));
            setTimeout(() => peer.close(), 500);
            resolve();
            return;
          }
          const { lobby, id } = addPlayer(this.lobby, {
            name: this.options.nameFor(message.name, this.lobby.players.length + 1),
            badge: message.badge,
          });
          this.seats.set(id, { peer, lastHeard: performance.now(), offsetMs: 0 });
          peer.onClose(() => this.drop(id));
          this.lobby = lobby;
          peer.send(writeMessage({ t: 'welcome', you: id, lobby }));
          this.changed();
          resolve();
          return;
        }
        this.hear(peer, message);
      });
    });
  }

  private hear(peer: Peer, message: ReturnType<typeof readGuestMessage>): void {
    const id = [...this.seats].find(([, s]) => s.peer === peer)?.[0];
    if (!id || !message) return;
    const seat = this.seats.get(id)!;
    seat.lastHeard = performance.now();
    if (message.t === 'pong') {
      const { rttMs, offsetMs } = clockSample(message.sentAt, clockNow(), message.guestAt);
      seat.offsetMs = offsetMs;
      this.lobby = setRtt(this.lobby, id, rttMs);
      this.changed();
    } else if (message.t === 'status') {
      const player = this.lobby.players.find((p) => p.id === id);
      if (player && !sameStatus(player.status, message.status)) {
        this.lobby = setStatus(this.lobby, id, message.status);
        this.changed();
      }
    } else if (message.t === 'leave') {
      seat.peer.close();
    } else if (message.t === 'progress' && this.race) {
      this.race = applyProgress(this.race, id, message.at, message.ms);
    } else if (message.t === 'finish' && this.race) {
      this.race = applyFinish(this.race, id, message.result, message.at);
      this.raceChanged();
    } else if (message.t === 'playKey' && this.playing.has(id)) {
      for (const l of this.keyListeners) l(id, message.key);
    } else if (message.t === 'leavePlay' && this.playing.has(id)) {
      this.leftPlay(id);
    } else if (message.t === 'leaveRace' && this.race) {
      this.race = markLeft(this.race, id);
      this.raceChanged();
    }
  }

  // ---- Speed Test together (Ink Race until M45) ----------------------------

  /** Called with the race whenever a racer finishes or leaves, and as standings go out. */
  onRace(listener: (race: Race, over: boolean) => void): void {
    this.raceListeners.push(listener);
  }

  /** Drops race listeners (before a new race session registers its own). */
  clearRaceListeners(): void {
    this.raceListeners = [];
  }

  /**
   * Starts a Speed Test together for everyone in the lobby. Each guest is
   * told the start on their own clock (the host's start plus their measured offset).
   */
  startRace(test: RaceTest, lang: Language, length: number): Race {
    const { leadMs, countdownMs, progressIntervalMs } = GAME_CONFIG.race;
    this.setWaiting(false);
    const startAt = clockNow() + leadMs + countdownMs;
    this.race = createRace(test, lang, length, startAt, this.lobby.players.map((p) => p.id));
    const ids = this.race.racers.map((r) => r.id);
    for (const seat of this.seats.values()) seat.peer.send(writeMessage({ t: 'race', test, lang, startAt: startAt + seat.offsetMs, ids }));
    this.stopStandings();
    this.standingsTimer = setInterval(() => this.raceChanged(), progressIntervalMs);
    return this.race;
  }

  /** The host's own typing. */
  hostProgress(at: number, ms: number): void {
    if (this.race) this.race = applyProgress(this.race, HOST_ID, at, ms);
  }

  hostFinish(result: RacerResult, at?: number): void {
    if (!this.race) return;
    this.race = applyFinish(this.race, HOST_ID, result, at);
    this.raceChanged();
  }

  /** Everyone back to the lobby (the race is dropped). */
  toLobby(): void {
    this.stopStandings();
    this.race = null;
    this.broadcast({ t: 'toLobby' });
  }

  private raceChanged(): void {
    const race = this.race;
    if (!race) return;
    const over = isOver(race, clockNow());
    this.broadcast({ t: 'standings', racers: race.racers, over });
    if (over) this.stopStandings();
    for (const l of this.raceListeners) l(race, over);
  }

  private stopStandings(): void {
    if (this.standingsTimer !== null) clearInterval(this.standingsTimer);
    this.standingsTimer = null;
  }

  // ---- Co-op Free Play (M45c) ----------------------------------------------

  /** Starts co-op Free Play for these guests (the host is playing too). */
  startPlay(difficulty: Difficulty, players: CoopPlayer[]): void {
    this.setWaiting(false);
    this.playing = new Set(players.filter((p) => p.id !== HOST_ID && this.seats.has(p.id)).map((p) => p.id));
    const message = writeMessage({ t: 'play', difficulty, players });
    for (const id of this.playing) this.seats.get(id)?.peer.send(message);
  }

  /** The page as it is now, to everyone in the game. */
  sendPlayState(snap: Snapshot): void {
    if (this.playing.size === 0) return;
    const message = writeMessage({ t: 'playState', s: snap });
    for (const id of this.playing) this.seats.get(id)?.peer.send(message);
  }

  /** The host left the game: everyone in it goes back to the menu. */
  endPlay(): void {
    const message = writeMessage({ t: 'playEnd' });
    for (const id of this.playing) this.seats.get(id)?.peer.send(message);
    this.playing.clear();
  }

  /** Guests still in the co-op game. */
  get playingIds(): string[] {
    return [...this.playing];
  }

  /** A guest pressed a key in the game. */
  onPlayKey(listener: (id: string, key: PlayKey) => void): void {
    this.keyListeners.push(listener);
  }

  /** A guest left the game (or the party). */
  onLeftPlay(listener: (id: string) => void): void {
    this.leftPlayListeners.push(listener);
  }

  /** Drops co-op listeners (before a new game registers its own). */
  clearPlayListeners(): void {
    this.keyListeners = [];
    this.leftPlayListeners = [];
  }

  private leftPlay(id: string): void {
    if (!this.playing.delete(id)) return;
    for (const l of this.leftPlayListeners) l(id);
  }

  private ping(): void {
    const now = performance.now();
    const ping = writeMessage({ t: 'ping', n: ++this.pingN, sentAt: clockNow() });
    for (const seat of [...this.seats.values()]) {
      if (now - seat.lastHeard > GAME_CONFIG.net.silentTimeoutMs) seat.peer.close();
      else seat.peer.send(ping);
    }
  }

  private drop(id: string): void {
    if (!this.seats.delete(id)) return;
    this.lobby = removePlayer(this.lobby, id);
    this.leftPlay(id);
    if (this.race) {
      this.race = markLeft(this.race, id);
      this.raceChanged();
    }
    this.changed();
  }

  private changed(): void {
    this.broadcast({ t: 'lobby', lobby: this.lobby });
    for (const l of this.listeners) l(this.lobby);
  }

  broadcast(message: HostMessage): void {
    const data = writeMessage(message);
    for (const seat of this.seats.values()) seat.peer.send(data);
  }

  /** Ends the party for everyone. */
  close(): void {
    if (this.ended) return;
    this.ended = true;
    clearInterval(this.pinger);
    this.stopStandings();
    this.raceListeners = [];
    this.clearPlayListeners();
    this.openInvite?.cancel();
    this.broadcast({ t: 'leave' });
    for (const seat of [...this.seats.values()]) seat.peer.close();
    this.seats.clear();
    this.listeners = [];
  }
}

