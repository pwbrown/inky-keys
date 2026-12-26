/**
 * Fair Copy, the typing-speed test (M31), running on the game's own canvas.
 * While a session is open it owns the keyboard: the game's handler is
 * suspended (main.ts) and this one takes over until the player leaves.
 *
 * Rules are in core/fairCopy.ts, drawing in render/fairCopyView.ts. Results
 * are saved by main.ts (onFinished).
 */
import type { Application } from 'pixi.js';
import { Container } from 'pixi.js';
import { GAME_CONFIG } from './core/config';
import { PASSAGE_BREAK, timedChars, backspace, chainPassages, createFairCopy, drawPassages, elapsedMs, fairCopyResult, isFinished, tick, typeKey, type FairCopy, type FairCopyEvent, type FairCopyResult, type Passage } from './core/fairCopy';
import type { Cosmetics } from './core/rewards';
import type { LookId } from './core/seasons';
import { WORLD_HEIGHT, WORLD_WIDTH } from './core/world';
import { pacePosition, type Pace } from './core/ghost';
import { formatNumber, tCount } from './i18n';
import { bindKeyboard } from './input/keyboard';
import { FairCopyView, type FairCopyRecord } from './render/fairCopyView';
import type { Language } from './core/languages';

/** A timed test's length in seconds, or null for one passage. */
export type FairCopyMode = number | null;

/** Reads a `?fairCopy=` value (dev links): `passage`, or a timed length. Undefined if it isn't one. */
export function fairCopyMode(value: string | null): FairCopyMode | undefined {
  if (value === 'passage' || value === 'lively' || value === 'plain') return null;
  const seconds = Number(value);
  return (GAME_CONFIG.fairCopy.timedSeconds as readonly number[]).includes(seconds) ? seconds : undefined;
}

export interface FairCopyOptions {
  mode: FairCopyMode;
  /** Deals the passages, shuffled (kept by main.ts, so each visit carries on through it). */
  deck: { next(): Passage };
  /** Start on this passage instead of the deck's next (a chosen passage, or a dev link). */
  first?: Passage;
  /** The saved best to race as a ghost (milestone 46): on this passage, or in this timed test (null). */
  ghost?(passage: Passage | null): Pace | null;
  /** Whether `first` races the ghost (the ghost button on a passage says so). Later tests don't, unless asked for with G. Default false. */
  firstWithGhost?: boolean;
  /** The player wants to pick a passage (C on the result card). */
  onChoose?(): void;
  reducedMotion: boolean;
  /** The page dresses like the game's: the player's paper, ink splatter and the scribe's holiday hat. */
  cosmetics: Cosmetics;
  season: LookId | null;
  /** The player left (Esc, or M on the result card). */
  onExit(): void;
  /** A result, for screen readers. */
  announce(text: string): void;
  /** The test ended: save its result (and give stickers). Returns how it compares with the best, for the card. */
  onFinished?(result: FairCopyResult, seconds: number | null, passageId: string | null): FairCopyRecord | null;
  /** Sound hooks: a key went down right or wrong, or the test ended. */
  onEvents?(events: readonly FairCopyEvent[]): void;
  /**
   * A few-lines page in Learn to Type (milestone 50): these phrases alone, one per line (typed with a space between), with no
   * records, ghost or other tests. `onDone` is called when the player carries
   * on from its card (Enter or the button).
   */
  /** `practice`: opened from Contents (milestone 50d), so the page goes back there rather than on to the next chapter. */
  /** `enter`: each line ends with Enter, not space (part two, milestone 53c). */
  fewLines?: { phrases: readonly string[]; lang: Language; practice?: boolean; enter?: boolean; onDone(result: FairCopyResult): void };
}

/** Where each phrase starts in the phrases joined with spaces (or Enter): a few-lines page starts a line there. */
function lineStarts(phrases: readonly string[]): number[] {
  const starts: number[] = [];
  let at = 0;
  for (const phrase of phrases) {
    starts.push(at);
    at += [...phrase].length + 1;
  }
  return starts;
}

export class FairCopySession {
  private readonly root = new Container();
  private test!: FairCopy;
  private view!: FairCopyView;
  /** This test's passages, kept for "try again". */
  private passages: Passage[] = [];
  /** The saved best being raced in this test, if there is one. */
  private racing: Pace | null = null;
  /** Whether this test races the ghost: only when asked for (the ghost button, or G on the card); "try again" keeps it, a new passage turns it off. */
  private withGhost = false;
  private readonly unbind: () => void;
  private readonly fit = () => {
    const { width, height } = this.app.screen;
    const scale = Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT);
    this.root.scale.set(scale);
    this.root.position.set((width - WORLD_WIDTH * scale) / 2, (height - WORLD_HEIGHT * scale) / 2);
  };

  constructor(
    private readonly app: Application,
    private readonly options: FairCopyOptions,
  ) {
    // On top of the game's scene, which carries on drawing (idle) underneath.
    app.stage.addChild(this.root);
    this.fit();
    app.renderer.on('resize', this.fit);
    this.withGhost = options.firstWithGhost ?? false;
    this.begin(options.first);

    // Added on the next turn, so the key that opened Fair Copy from the menu isn't typed into it.
    let ready = false;
    setTimeout(() => (ready = true), 0);
    this.unbind = bindKeyboard(
      window,
      {
        onChar: (char) => {
          if (!isFinished(this.test)) return this.react(typeKey(this.test, char, performance.now()));
          // Result card shortcuts, after a moment so typing carried past the end doesn't trigger them.
          if (!this.cardReady() || this.options.fewLines) return;
          const lower = char.toLowerCase();
          if (lower === 'r') this.again();
          else if (lower === 'c') this.choose();
          else if (lower === 'g') this.raceGhost();
          else if (lower === 'm') this.options.onExit();
        },
        onConfirm: () => {
          // Mid-test, Enter is a key like any other: it moves on to the next passage (and is a mistake anywhere else).
          // On a few-lines page it also takes the space at a line's end, since that's where Enter feels right.
          if (!isFinished(this.test)) this.react(typeKey(this.test, this.atLineEnd() ? ' ' : PASSAGE_BREAK, performance.now()));
          else if (this.cardReady()) this.next();
        },
        onPause: () => this.options.onExit(),
        onSpecial: (key) => {
          if (key === 'Backspace') this.react(backspace(this.test, performance.now()));
          // Swallow the rest, so arrows and Tab don't scroll or move focus mid-test.
          return true;
        },
      },
      () => !ready,
    );
  }

  /** A few-lines page waiting for the space that ends a line (the next phrase starts after it). */
  private atLineEnd(): boolean {
    const fewLines = this.options.fewLines;
    if (!fewLines) return false;
    const at = [...this.test.buffer].length;
    return [...this.test.text][at] === ' ' && lineStarts(fewLines.phrases).includes(at + 1);
  }

  /** Call every frame. */
  update(frameMs: number): void {
    const now = performance.now();
    this.react(tick(this.test, now));
    const racing = this.racing;
    this.view.setGhost(racing ? { position: pacePosition(racing, elapsedMs(this.test, now)), wpm: racing.wpm } : null);
    this.view.sync(this.test, now, frameMs);
  }

  destroy(): void {
    this.unbind();
    this.app.renderer.off('resize', this.fit);
    this.root.destroy({ children: true });
  }

  /** Dev helpers for screenshots (main.ts exposes them in development). */
  devHelpers() {
    return {
      /** Type `keys` as if at `msPerKey` ("\b" is Backspace), carrying on from the last key. */
      play: (keys: string, msPerKey = 220) => {
        const chars = [...keys];
        let now = this.test.lastKeyAt ?? performance.now() - chars.length * msPerKey;
        for (const ch of chars) {
          now += msPerKey * (0.7 + Math.random() * 0.6);
          this.react(ch === '\b' ? backspace(this.test, now) : typeKey(this.test, ch, now));
        }
      },
      /** Run `ms` of animation now (a hidden preview pane barely ticks). */
      settle: (ms = 2000) => {
        for (let t = 0; t < ms; t += 50) this.view.sync(this.test, performance.now(), 50);
      },
      /** Move the clock on as if `ms` more had passed. */
      age: (ms: number) => {
        if (this.test.startedAt !== null) this.test.startedAt -= ms;
        if (this.test.lastKeyAt !== null) this.test.lastKeyAt -= ms;
      },
      test: () => this.test,
    };
  }

  private cardReady(): boolean {
    const end = this.test.finishedAt;
    return end !== null && performance.now() - end >= GAME_CONFIG.menu.shortcutDelayMs;
  }

  /** The next test from the deck, without a ghost (a few-lines page: carry on). */
  private next(): void {
    const fewLines = this.options.fewLines;
    if (fewLines) return fewLines.onDone(fairCopyResult(this.test, this.test.finishedAt ?? performance.now()));
    this.withGhost = false;
    this.begin();
  }

  /** A new test from the deck (starting on `first`, if given). */
  private begin(first?: Passage): void {
    const fewLines = this.options.fewLines;
    if (fewLines) return this.start([{ id: 'fewLines', lang: fewLines.lang, title: '', author: '', text: fewLines.phrases.join(fewLines.enter ? PASSAGE_BREAK : ' ') }]);
    const seconds = this.options.mode;
    this.start(seconds === null ? [first ?? this.options.deck.next()] : drawPassages(this.options.deck, timedChars(seconds), first));
  }

  /** The same passages again (against the best so far, which may be the run just finished). */
  private again(): void {
    this.start(this.passages);
  }

  /** The same passages again, against the ghost of the best so far on them. */
  private raceGhost(): void {
    if (!this.options.ghost) return;
    this.withGhost = true;
    this.start(this.passages);
  }

  private choose(): void {
    this.options.onChoose?.();
  }

  private start(passages: Passage[]): void {
    this.passages = passages;
    const seconds = this.options.mode;
    this.racing = this.withGhost ? (this.options.ghost?.(seconds === null ? (passages[0] ?? null) : null) ?? null) : null;
    const { text, spans } = chainPassages(passages);
    this.test = createFairCopy(text, seconds === null ? null : seconds * 1000, { eraseAny: this.options.fewLines !== undefined });
    this.view?.root.destroy({ children: true });
    this.view = new FairCopyView(
      text,
      { spans, seconds, cosmetics: this.options.cosmetics, season: this.options.season, ...(this.options.fewLines ? { fewLines: { lineStarts: lineStarts(this.options.fewLines.phrases), practice: this.options.fewLines.practice ?? false, enter: this.options.fewLines.enter ?? false } } : {}) },
      this.options.reducedMotion,
      {
        onNext: () => this.next(),
        onAgain: () => this.again(),
        onChoose: () => this.choose(),
        ...(this.options.ghost ? { onGhost: () => this.raceGhost() } : {}),
        onMenu: () => this.options.onExit(),
      },
    );
    this.root.addChild(this.view.root);
  }

  /** The test is over and its card is showing (a L-Ink guest can be asked to join a race then). */
  get finished(): boolean {
    return this.test.finishedAt !== null;
  }

  private react(events: FairCopyEvent[]): void {
    if (events.length === 0) return;
    this.view.react(this.test, events);
    this.options.onEvents?.(events);
    if (events.includes('finished')) {
      const r = fairCopyResult(this.test, performance.now());
      // A whole passage counts as copied out, mistakes and all; a timed test doesn't.
      const copiedId = this.options.mode === null ? (this.passages[0]?.id ?? null) : null;
      // A few-lines page keeps no records (main.ts gives its stars and ink when the player carries on).
      const record = this.options.fewLines ? null : (this.options.onFinished?.(r, this.options.mode, copiedId) ?? null);
      this.view.setRecord({ previous: null, isNew: false, ...record, ghostWpm: this.racing?.wpm ?? null });
      this.options.announce(
        tCount('fairCopy.announce', r.mistakesLeft, {
          wpm: formatNumber(Math.round(r.netWpm)),
          accuracy: formatNumber(Math.round(r.accuracy * 100)),
          left: formatNumber(r.mistakesLeft),
        }),
      );
    }
  }
}
