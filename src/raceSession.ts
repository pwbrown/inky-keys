/**
 * A Speed Test together (Ink Race in M36; a passage or a timed test from
 * M45), on the game's own canvas, like the Speed Test: while it's open it
 * owns the keyboard (main.ts suspends the game's handler).
 *
 * The player types with Fair Copy's rules plus `mustFix`, so their caret is
 * always at their last correct character. Keys before "Go" are ignored, and
 * the clock runs from "Go" on this device's clock. Progress goes out with its
 * time every `GAME_CONFIG.race.progressIntervalMs` (and now and then while
 * nothing changes, so a pause shows as a pause); the finish goes out once.
 * Standings come back from the host (or, for the host, from its own
 * HostGame) through `setStandings`, and each teammate's caret glides between
 * their samples (core/teamCarets.ts).
 */
import type { Application } from 'pixi.js';
import { Container } from 'pixi.js';
import { GAME_CONFIG } from './core/config';
import { backspace, chainPassages, correctPrefix, createFairCopy, fairCopyResult, isFinished, tick, typeKey, PASSAGE_BREAK, type FairCopy, type FairCopyEvent, type Passage } from './core/fairCopy';
import type { RaceTest, Racer, RacerResult } from './core/race';
import { standings } from './core/race';
import type { Cosmetics } from './core/rewards';
import type { SeasonId } from './core/seasons';
import { addSample, caretFrame, createTrack, type CaretTrack } from './core/teamCarets';
import { WORLD_HEIGHT, WORLD_WIDTH } from './core/world';
import { formatNumber, t } from './i18n';
import { bindKeyboard } from './input/keyboard';
import { clockNow } from './net/host';
import { RaceView, badgeColor, initialOf, type RaceLane } from './render/raceView';
import { formatClock } from './render/fairCopyView';

export interface RaceSessionOptions {
  test: RaceTest;
  /** What's typed: the passage, or a timed test's passages (core/race.ts racePassages). */
  passages: Passage[];
  lanes: RaceLane[];
  /** This player's id in the race. */
  you: string;
  /** "Go", on this device's clock (clockNow). */
  startAt: number;
  /** Accents not on this player's keyboard can be typed plainly (core/race.ts needsForgiving). */
  forgiving: boolean;
  isHost: boolean;
  reducedMotion: boolean;
  cosmetics: Cosmetics;
  season: SeasonId | null;
  /** Characters typed right, `ms` after "Go". */
  sendProgress(at: number, ms: number): void;
  /** `at`: where a timed test's time ran out. */
  sendFinish(result: RacerResult, at?: number): void;
  /** Host: another test of the same kind. */
  onAgain?(): void;
  /** Esc, or the card's button: the host takes everyone back to the menu; a guest leaves for it. */
  onLobby(): void;
  announce(text: string): void;
  onEvents?(events: readonly FairCopyEvent[]): void;
}

/** While nothing changes, progress still goes out this often, so teammates' carets wait rather than creep. */
const PROGRESS_HEARTBEAT_MS = 500;

export class RaceSession {
  private readonly root = new Container();
  private readonly test: FairCopy;
  private readonly view: RaceView;
  private readonly unbind: () => void;
  private racers: Racer[];
  private readonly tracks = new Map<string, CaretTrack>();
  private over = false;
  private sentAt = 0;
  private lastSent = -1;
  private wentGo = false;
  private overAt = 0;
  private readonly length: number;
  private readonly fit = () => {
    const { width, height } = this.app.screen;
    const scale = Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT);
    this.root.scale.set(scale);
    this.root.position.set((width - WORLD_WIDTH * scale) / 2, (height - WORLD_HEIGHT * scale) / 2);
  };

  constructor(
    private readonly app: Application,
    private readonly options: RaceSessionOptions,
  ) {
    const { text, spans } = chainPassages(options.passages);
    this.length = [...text].length;
    const limitMs = options.test.kind === 'timed' ? options.test.seconds * 1000 : null;
    this.test = createFairCopy(text, limitMs, { mustFix: true, forgiving: options.forgiving });
    this.racers = options.lanes.map((l) => ({ id: l.id, at: 0, ms: 0, result: null, left: false }));
    for (const lane of options.lanes) if (!lane.you) this.tracks.set(lane.id, createTrack());
    this.view = new RaceView(
      text,
      spans,
      options.lanes,
      options.test,
      { cosmetics: options.cosmetics, season: options.season },
      options.reducedMotion,
      options.isHost,
      { onAgain: options.onAgain, onLobby: options.onLobby },
    );
    this.root.addChild(this.view.root);
    app.stage.addChild(this.root);
    this.fit();
    app.renderer.on('resize', this.fit);

    let ready = false;
    setTimeout(() => (ready = true), 0);
    this.unbind = bindKeyboard(
      window,
      {
        onChar: (char) => {
          if (!this.started() || isFinished(this.test)) return;
          this.react(typeKey(this.test, char, performance.now()));
        },
        onConfirm: () => {
          // Mid-test, Enter moves on to a timed test's next passage; on the card, the host goes again.
          if (this.started() && !isFinished(this.test)) {
            if (this.options.test.kind === 'timed') this.react(typeKey(this.test, PASSAGE_BREAK, performance.now()));
          } else if (this.over && this.cardReady()) options.onAgain?.();
        },
        onPause: () => options.onLobby(),
        onSpecial: (key) => {
          if (key === 'Backspace' && this.started() && !isFinished(this.test)) this.react(backspace(this.test, performance.now()));
          return true;
        },
      },
      () => !ready,
    );
  }

  /** The latest standings, from the host. */
  setStandings(racers: readonly Racer[], over: boolean): void {
    // Our own progress is shown from our own typing, which is newer.
    this.racers = racers.map((r) => (r.id === this.options.you && !r.result ? { ...r, at: correctPrefix(this.test) } : r));
    for (const r of racers) {
      const track = this.tracks.get(r.id);
      if (track) addSample(track, { ms: r.ms, at: r.at });
    }
    if (over && !this.over) {
      this.over = true;
      this.overAt = performance.now();
      const winner = standings({ test: this.options.test, racers: [...this.racers] }).find((r) => r.result);
      const name = this.options.lanes.find((l) => l.id === winner?.id)?.name;
      if (name) this.options.announce(t('race.announceOver', { winner: name }));
    }
  }

  update(frameMs: number): void {
    const now = performance.now();
    const sinceGo = clockNow() - this.options.startAt;
    if (sinceGo >= 0 && !this.wentGo) {
      this.wentGo = true;
      // Everyone's clock runs from "Go", not from their first key.
      this.test.startedAt = now - sinceGo;
      this.options.announce(t('race.announceGo'));
    }
    if (this.wentGo) this.react(tick(this.test, now));
    // Progress out, at most every interval: when it changed, or now and then if it hasn't.
    const at = correctPrefix(this.test);
    const sinceSent = now - this.sentAt;
    if (this.started() && !isFinished(this.test) && sinceSent >= GAME_CONFIG.race.progressIntervalMs && (at !== this.lastSent || sinceSent >= PROGRESS_HEARTBEAT_MS)) {
      this.sentAt = now;
      this.lastSent = at;
      this.options.sendProgress(at, Math.max(0, sinceGo));
    }
    const mine = this.racers.map((r) => (r.id === this.options.you && !r.result ? { ...r, at } : r));
    const teammates = this.options.lanes.flatMap((lane) => {
      const track = this.tracks.get(lane.id);
      const racer = this.racers.find((r) => r.id === lane.id);
      if (!track || !racer || racer.left || sinceGo < 0) return [];
      return [{ id: lane.id, position: caretFrame(track, sinceGo, frameMs, { reducedMotion: this.options.reducedMotion }), color: badgeColor(lane.badge), initial: initialOf(lane.name) }];
    });
    const note = this.options.forgiving ? t('race.getReadyForgiving') : null;
    this.view.sync(this.test, now, -sinceGo, frameMs, mine, teammates, this.over, note);
  }

  destroy(): void {
    this.unbind();
    this.app.renderer.off('resize', this.fit);
    this.root.destroy({ children: true });
  }

  /** Dev helpers (main.ts exposes them in development): type as if at `msPerKey`. */
  devHelpers() {
    return {
      play: (keys: string, msPerKey = 200) => {
        let now = performance.now() - keys.length * msPerKey;
        for (const ch of keys) this.react(ch === '\b' ? backspace(this.test, (now += msPerKey)) : typeKey(this.test, ch, (now += msPerKey)));
      },
      test: () => this.test,
    };
  }

  private started(): boolean {
    return clockNow() >= this.options.startAt;
  }

  private cardReady(): boolean {
    return performance.now() - this.overAt >= GAME_CONFIG.menu.shortcutDelayMs;
  }

  private react(events: FairCopyEvent[]): void {
    if (events.length === 0) return;
    this.view.react(this.test, events);
    this.options.onEvents?.(events);
    if (!events.includes('finished')) return;
    const now = performance.now();
    const r = fairCopyResult(this.test, now);
    if (this.options.test.kind === 'timed') {
      // Time's up: ranked by net speed over the test's length.
      const ms = this.options.test.seconds * 1000;
      const result: RacerResult = { ms, netWpm: r.netWpm, accuracy: r.accuracy, errors: r.errors };
      this.options.sendFinish(result, correctPrefix(this.test));
      this.options.announce(t('race.announceTimeUp', { wpm: formatNumber(Math.round(r.netWpm)) }));
      return;
    }
    // Timed from "Go", on this device's clock, so a clock offset can't change who won.
    const ms = Math.max(1, clockNow() - this.options.startAt);
    const netWpm = this.length / 5 / (ms / 60000);
    this.options.sendFinish({ ms, netWpm, accuracy: r.accuracy, errors: r.errors });
    this.options.announce(t('race.announceFinish', { time: formatClock(ms), wpm: formatNumber(Math.round(netWpm)) }));
  }
}
