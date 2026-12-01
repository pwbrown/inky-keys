/**
 * A guest's side of an L-Ink party (REQUIREMENTS §13e, §13f): says hello,
 * keeps the host's party list, answers pings, and notices when the host goes
 * quiet. The party lives in this tab: closing the L-Ink dialog keeps it going.
 */
import { GAME_CONFIG } from '../core/config';
import { IN_MENU, sameStatus, type Lobby, type PlayerStatus } from '../core/net/lobby';
import { PROTOCOL_VERSION, readHostMessage, writeMessage, type HostMessage } from '../core/net/protocol';
import type { Racer, RacerResult } from '../core/race';
import type { PlayKey, Snapshot } from '../core/coopSync';
import { clockNow, type Me } from './host';

/** A Speed Test together the host started; `startAt` is on this device's clock (clockNow). */
export type RaceStart = Extract<HostMessage, { t: 'race' }>;
/** Co-op Free Play the host started (M45c). */
export type PlayStart = Extract<HostMessage, { t: 'play' }>;
import type { Peer } from './peer';

/** Why a guest's game ended. */
export type GuestEnd = 'hostLeft' | 'lost' | 'version' | 'full' | 'removed';

export class GuestGame {
  lobby: Lobby | null = null;
  you: string | null = null;
  private changeListeners: ((lobby: Lobby) => void)[] = [];
  private endListeners: ((why: GuestEnd) => void)[] = [];
  private raceListeners: ((race: RaceStart) => void)[] = [];
  private standingsListeners: ((racers: Racer[], over: boolean) => void)[] = [];
  private lobbyListeners: (() => void)[] = [];
  /** Co-op Free Play (M45c). */
  private playListeners: ((start: PlayStart) => void)[] = [];
  private stateListeners: ((snap: Snapshot) => void)[] = [];
  private playEndListeners: (() => void)[] = [];
  private lastHeard = performance.now();
  private watchdog: ReturnType<typeof setInterval>;
  private ended = false;
  /** The host is waiting for busy players before a race. */
  waiting = false;
  private waitingListeners: ((on: boolean) => void)[] = [];
  private status: PlayerStatus = IN_MENU;
  /** Set when the host refused us, so the close that follows reports why. */
  private refused: GuestEnd | null = null;

  constructor(
    private readonly peer: Peer,
    me: Me,
    app: string,
  ) {
    peer.onMessage((data) => this.hear(data));
    peer.onClose(() => this.end(this.refused ?? 'lost'));
    peer.send(writeMessage({ t: 'hello', protocol: PROTOCOL_VERSION, app, name: me.name, badge: me.badge }));
    this.watchdog = setInterval(() => {
      if (performance.now() - this.lastHeard > GAME_CONFIG.net.silentTimeoutMs) this.end('lost');
    }, 1000);
  }

  /** Called with the party whenever it changes (pings too). Returns a function that stops listening. */
  onChange(listener: (lobby: Lobby) => void): () => void {
    this.changeListeners.push(listener);
    return () => {
      this.changeListeners = this.changeListeners.filter((l) => l !== listener);
    };
  }

  /** Called once if the party ends for this guest (not when they leave). Returns a function that stops listening. */
  onEnd(listener: (why: GuestEnd) => void): () => void {
    this.endListeners.push(listener);
    return () => {
      this.endListeners = this.endListeners.filter((l) => l !== listener);
    };
  }

  get closed(): boolean {
    return this.ended;
  }

  private hear(data: string): void {
    const message = readHostMessage(data);
    if (!message) return;
    this.lastHeard = performance.now();
    switch (message.t) {
      case 'welcome':
        this.you = message.you;
        this.setLobby(message.lobby);
        break;
      case 'lobby':
        if (this.you) this.setLobby(message.lobby);
        break;
      case 'ping':
        this.peer.send(writeMessage({ t: 'pong', n: message.n, sentAt: message.sentAt, guestAt: clockNow() }));
        break;
      case 'race':
        for (const l of this.raceListeners) l(message);
        break;
      case 'standings':
        for (const l of this.standingsListeners) l(message.racers, message.over);
        break;
      case 'toLobby':
        for (const l of this.lobbyListeners) l();
        break;
      case 'refuse':
        this.refused = message.reason;
        break;
      case 'play':
        for (const l of this.playListeners) l(message);
        break;
      case 'playState':
        for (const l of this.stateListeners) l(message.s);
        break;
      case 'playEnd':
        for (const l of this.playEndListeners) l();
        break;
      case 'waiting':
        this.waiting = message.on;
        for (const l of this.waitingListeners) l(message.on);
        break;
      case 'removed':
        this.end('removed');
        break;
      case 'leave':
        this.end('hostLeft');
        break;
    }
  }

  /** The host started a race. */
  onRace(listener: (race: RaceStart) => void): void {
    this.raceListeners.push(listener);
  }

  onStandings(listener: (racers: Racer[], over: boolean) => void): void {
    this.standingsListeners.push(listener);
  }

  /** The host went back to the lobby. */
  onToLobby(listener: () => void): void {
    this.lobbyListeners.push(listener);
  }

  /** Drops race listeners (when a race session closes), keeping the lobby's. */
  clearRaceListeners(): void {
    this.standingsListeners = [];
  }

  /** The host started or stopped waiting for busy players. */
  onWaiting(listener: (on: boolean) => void): void {
    this.waitingListeners.push(listener);
  }

  /** Tells the host what this guest is doing, when it changes. */
  sendStatus(status: PlayerStatus): void {
    if (sameStatus(status, this.status)) return;
    this.status = status;
    this.peer.send(writeMessage({ t: 'status', status }));
  }

  sendProgress(at: number, ms: number): void {
    this.peer.send(writeMessage({ t: 'progress', at, ms }));
  }

  sendFinish(result: RacerResult, at?: number): void {
    this.peer.send(writeMessage(at === undefined ? { t: 'finish', result } : { t: 'finish', result, at }));
  }

  leaveRace(): void {
    this.peer.send(writeMessage({ t: 'leaveRace' }));
  }

  // ---- Co-op Free Play (M45c) ----

  /** The host started co-op Free Play. Wired once per connection. */
  onPlay(listener: (start: PlayStart) => void): void {
    this.playListeners.push(listener);
  }

  /** The page, as the host has it. */
  onPlayState(listener: (snap: Snapshot) => void): void {
    this.stateListeners.push(listener);
  }

  /** The host left the game. */
  onPlayEnd(listener: () => void): void {
    this.playEndListeners.push(listener);
  }

  sendKey(key: PlayKey): void {
    this.peer.send(writeMessage({ t: 'playKey', key }));
  }

  leavePlay(): void {
    this.peer.send(writeMessage({ t: 'leavePlay' }));
  }

  private setLobby(lobby: Lobby): void {
    this.lobby = lobby;
    for (const l of this.changeListeners) l(lobby);
  }

  private end(why: GuestEnd): void {
    if (this.ended) return;
    this.ended = true;
    clearInterval(this.watchdog);
    this.peer.close();
    for (const l of [...this.endListeners]) l(why);
  }

  leave(): void {
    if (this.ended) return;
    this.peer.send(writeMessage({ t: 'leave' }));
    this.ended = true;
    clearInterval(this.watchdog);
    // Give the goodbye a moment to go out before the channel closes.
    setTimeout(() => this.peer.close(), 200);
    this.endListeners = [];
  }
}
