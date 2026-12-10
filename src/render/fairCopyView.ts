/**
 * Fair Copy (M31): the text is written on the notebook lines of the game's
 * own page (the player's paper, the season's decor). Untyped text is pale,
 * typed text is in ink, and mistakes are in margin red with what was actually
 * typed above them. The scribe sits in the margin by the line being copied,
 * cheers long runs and winces at slips.
 *
 * A passage fits on the page; a timed test's longer text scrolls, keeping the
 * caret on the second line. Between passages an Enter mark (↵) waits, with a
 * "Press Enter" note while the caret is on its line; on a few-lines page a
 * "Press Space" note waits at each line's end. Reads the test; never changes it.
 */
import { CanvasTextMetrics, Container, Graphics, Text, TextStyle } from 'pixi.js';
import { GAME_CONFIG } from '../core/config';
import { PASSAGE_BREAK, fairCopyResult, marks, remainingMs, type FairCopy, type FairCopyEvent, type FairCopyResult, type PassageSpan } from '../core/fairCopy';
import { beginnerStars } from '../core/campaign';
import { pageGrade } from '../core/grade';
import type { Cosmetics } from '../core/rewards';
import type { SeasonId } from '../core/seasons';
import { FIRST_LINE_Y, LINE_SPACING, MARGIN_X, WORLD_HEIGHT, WORLD_WIDTH, laneCount } from '../core/world';
import { formatNumber, t, tCount, type MessageKey } from '../i18n';
import { Effects } from './effects';
import { drawPage, splatterColor } from './renderer';
import { SeasonDecor } from './seasonDecor';
import { Scribe } from './scribe';
import { cornerButton, layoutButtons } from './cardButton';
import { COLORS, DISPLAY_FONT, DISPLAY_PADDING, TEXT_FONT, glyph, keyLabel } from './theme';
import { starRow } from './stars';
import { outCubic } from './tween';

/** Clicks on the result card. */
export interface FairCopyActions {
  onNext(): void;
  onAgain(): void;
  /** Pick a passage from the list (milestone 46). */
  onChoose(): void;
  /** The same text again, against the ghost of your best (left out when there's no ghost to race). */
  onGhost?(): void;
  onMenu(): void;
}

/** How a finished test compares with the player's best of its kind (net WPM), and with the ghost raced, if any. */
export interface FairCopyRecord {
  previous: number | null;
  isNew: boolean;
  /** The pacing ghost raced (M40): its speed. */
  ghostWpm?: number | null;
  /** Steady WPM (core/steadyWpm.ts) including this run, and how many runs it's the mean of, once there are enough. */
  steady?: { wpm: number; runs: number } | null;
}

/** The pacing ghost being raced (M40, core/ghost.ts), this frame. */
export interface GhostShown {
  /** Where its caret is, in characters (fractional: it glides). */
  position: number;
  wpm: number;
}

/** What the view needs to know about a test before it starts. */
export interface FairCopySetup {
  /** Where each passage starts in the test's text. */
  spans: readonly PassageSpan[];
  /** A timed test's length, or null for one passage. */
  seconds: number | null;
  /** Dressed like the game's page. */
  cosmetics: Cosmetics;
  season: SeasonId | null;
  /**
   * A Speed Test together (M45, render/raceView.ts): no typing hints, Menu
   * button or result card; the party screen draws its own countdown, Leave
   * button and card.
   */
  party?: boolean;
  /**
   * A few-lines page in Learn to Type (milestone 50, core/fewLines.ts): headed
   * "A few lines", and its card shows stars on the beginner scale and one
   * button to carry on, with no speed, records or other tests. `practice`:
   * opened from Contents (50d), so it goes back there instead.
   */
  /** `enter`: each line ends with Enter (shown ↵), not space (milestone 53c). */
  fewLines?: { lineStarts: readonly number[]; practice?: boolean; enter?: boolean };
}

/** A teammate's caret in a Speed Test together (M45, core/teamCarets.ts), this frame. */
export interface TeammateShown {
  id: string;
  /** Where their caret is, in characters (fractional: it glides). */
  position: number;
  /** Their ink colour. */
  color: number;
  /** Shown on the caret's drop, so colour is never the only sign of whose it is. */
  initial: string;
}

const FONT_SIZE = GAME_CONFIG.fairCopy.fontSize;
const LEFT = MARGIN_X + GAME_CONFIG.manuscript.insetLeft;
const RIGHT = WORLD_WIDTH - GAME_CONFIG.manuscript.insetRight;
/** Text on every ruled line. */
const TEXT_LINES = laneCount();
/** While scrolling, the caret stays on this row, so the line before it stays in view. */
const CARET_ROW = 1;
/** Where the letters of visible row `row` stand: just above its ruled line. */
const baselineOf = (row: number) => FIRST_LINE_Y + row * LINE_SPACING - GAME_CONFIG.fairCopy.baselineLift;
/** Move `from` towards `to`, frame-rate independent (time constant `tauMs`), landing once within `snap`. */
const ease = (from: number, to: number, frameMs: number, tauMs: number, snap: number) => {
  const next = from + (to - from) * (1 - Math.exp(-frameMs / tauMs));
  return Math.abs(to - next) < snap ? to : next;
};
const CARD_WIDTH = 620;
const PAD = 32;
/** The countdown turns red for the last few seconds. */
const COUNTDOWN_WARN_MS = 5000;

const textStyle = (fill: number) => new TextStyle({ fontFamily: TEXT_FONT, fontSize: FONT_SIZE, fill });
const MEASURE = textStyle(0);
/** How a character is drawn: the passage break as an Enter mark, a space after the last word. */
const shown = (c: string) => (c === PASSAGE_BREAK ? ' \u21b5' : c);
const measure = (s: string) => CanvasTextMetrics.measureText([...s].map(shown).join(''), MEASURE).width;
/** Room kept after a passage's Enter mark for its "Press Enter" note. */
const BREAK_NOTE_ROOM = 190;

interface Line {
  /** Index of the first character in the text. */
  start: number;
  chars: string[];
  x: number;
}

/**
 * Wrap each passage by words to the page's width, starting each on a new, indented line.
 * `lineStarts` (a few-lines page) start a new line wherever a phrase begins.
 */
function wrap(text: string, spans: readonly PassageSpan[], lineStarts: readonly number[] = []): Line[] {
  const breaks = new Set(lineStarts);
  const all = [...text];
  const lines: Line[] = [];
  spans.forEach((span, i) => {
    const end = spans[i + 1]?.start ?? all.length;
    const tokens = all.slice(span.start, end).join('').match(/\S+\s*/g) ?? [];
    let current = '';
    let start = span.start;
    let x = LEFT + GAME_CONFIG.manuscript.indent;
    for (const token of tokens) {
      if (current !== '' && (breaks.has(start + [...current].length) || x + measure(current + token.trimEnd()) > RIGHT)) {
        lines.push({ start, chars: [...current], x });
        start += [...current].length;
        current = '';
        // A new phrase is indented like a paragraph; a phrase carried on to the next line isn't.
        x = breaks.has(start) ? LEFT + GAME_CONFIG.manuscript.indent : LEFT;
      }
      current += token;
    }
    if (current !== '') lines.push({ start, chars: [...current], x });
    // Before a break, leave room on the line for the "Press Enter" note: carry the last word over if need be.
    const last = lines.at(-1);
    if (i < spans.length - 1 && last && last.x + measure(last.chars.join('')) + BREAK_NOTE_ROOM > RIGHT) {
      const words = last.chars.join('').match(/\S+\s*/g) ?? [];
      if (words.length > 1) {
        const carried = [...words.at(-1)!];
        last.chars = last.chars.slice(0, last.chars.length - carried.length);
        lines.push({ start: last.start + last.chars.length, chars: carried, x: LEFT });
      }
    }
  });
  return lines;
}

/** "0:41" */
export function formatClock(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** One line of text, drawn as runs of typed, wrong and untyped letters. */
class LineView {
  readonly root = new Container();
  private shown = '';

  constructor(
    readonly line: Line,
    private readonly ascent: number,
  ) {}

  /** Put the line on visible row `row` (or hide it). */
  /** Put the line on visible row `row` (fractional while scrolling: a line leaving or arriving fades), or hide it. */
  place(row: number | null, rows = TEXT_LINES): void {
    this.root.visible = row !== null;
    if (row === null) return;
    this.root.y = baselineOf(row);
    this.root.alpha = Math.max(0, Math.min(1, 1 + row, rows - row));
  }

  update(typed: readonly string[], ok: readonly boolean[]): void {
    const { start, chars, x } = this.line;
    // 'r' right, 'w' wrong, '.' not yet typed.
    const states = chars.map((_, i) => (start + i >= ok.length ? '.' : ok[start + i] ? 'r' : 'w'));
    const key = states.join('') + typed.slice(start, start + chars.length).join('');
    if (key === this.shown) return;
    this.shown = key;
    for (const child of this.root.removeChildren()) child.destroy();

    const squiggle = new Graphics();
    this.root.addChild(squiggle);
    let i = 0;
    while (i < chars.length) {
      const state = states[i]!;
      let j = i;
      while (j < chars.length && states[j] === state) j++;
      const run = chars.slice(i, j).map(shown).join('');
      const runX = x + measure(chars.slice(0, i).join(''));
      const fill = state === 'r' ? COLORS.ink : state === 'w' ? COLORS.marginText : COLORS.inkWaiting;
      const text = new Text({ text: run, style: textStyle(fill) });
      text.position.set(runX, -this.ascent);
      this.root.addChild(text);
      if (state === 'w') {
        // Not by colour alone: a wavy underline, and the letters actually typed above.
        const x1 = runX + Math.max(measure(chars.slice(i, j).join('')), 8);
        squiggle.moveTo(runX, 5);
        for (let px = runX; px <= x1; px += 4) squiggle.lineTo(px, 5 + (Math.round((px - runX) / 4) % 2 ? 3 : 0));
        const above = new Text({
          text: typed
            .slice(start + i, start + j)
            .map((c) => glyph(c))
            .join(''),
          style: { fontFamily: TEXT_FONT, fontSize: 15, fontWeight: '700', fill: COLORS.marginText },
        });
        above.anchor.set(0, 1);
        above.position.set(runX, -this.ascent - 1);
        this.root.addChild(above);
      }
      i = j;
    }
    squiggle.stroke({ width: 2, color: COLORS.margin });
  }

  /** Where the caret sits before text character `index` on this line. */
  caretX(index: number): number {
    return this.line.x + measure(this.line.chars.slice(0, index - this.line.start).join(''));
  }
}

export class FairCopyView {
  readonly root = new Container();
  private readonly lines: LineView[] = [];
  private readonly caret = new Graphics();
  /** The ghost's caret (M40): pale, with a small drop on top, so it never looks like yours. */
  private readonly ghostCaret = new Graphics();
  private readonly ghostLabel: Text;
  private ghost: GhostShown | null = null;
  private readonly scribe: Scribe;
  private readonly effects: Effects;
  private readonly source: Text;
  private readonly heading: Text;
  private readonly hudLeft: Text;
  private readonly hudRight: Text;
  private readonly footer: Text;
  /** "Press Enter", by the passage break the caret is heading for. */
  private readonly breakNote = new Container();
  private readonly decor: SeasonDecor;
  private timeMs = 0;
  private readonly result = new Container();
  private readonly corner: Container;
  private readonly ascent: number;
  private firstLine = 0;
  /** The row scrolled to as drawn: eases towards `firstLine` (a timed test's lines glide up). */
  private scrollRow = 0;
  /** Where the caret is drawn, easing towards its letter; null snaps it there (a new line, the first frame). */
  private caretX: number | null = null;
  private caretLine = -1;
  private caretBlinkMs = 0;
  private lastLength = -1;
  private scribeY = 0;
  private hudMs = 0;
  private resultMs = -1;
  private card: Container | null = null;
  private stamp: Container | null = null;
  private sourceSpan: PassageSpan | null = null;
  private record: FairCopyRecord | null = null;
  /** Teammates' carets (M45), by id, drawn above the text. */
  private readonly teamLayer = new Container();
  private readonly teamMarks = new Map<string, { root: Container; mark: Graphics; initial: Text }>();
  private teammates: readonly TeammateShown[] = [];

  constructor(
    text: string,
    private readonly setup: FairCopySetup,
    private readonly reducedMotion: boolean,
    private readonly actions: FairCopyActions,
  ) {
    this.ascent = CanvasTextMetrics.measureText('Hg', MEASURE).fontProperties.ascent;
    this.root.addChild(drawPage(setup.cosmetics.paper));
    this.decor = new SeasonDecor(setup.season, reducedMotion);
    this.root.addChild(this.decor.root);

    this.heading = new Text({
      text: setup.fewLines ? t('fewLines.heading') : setup.seconds === null ? t('fairCopy.heading') : t('fairCopy.headingTimed', { seconds: setup.seconds }),
      style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 34, fontWeight: '700', fill: COLORS.ink },
    });
    this.heading.anchor.set(0, 1);
    this.heading.position.set(LEFT, FIRST_LINE_Y - LINE_SPACING + 6);
    this.heading.alpha = 0.75;
    this.source = new Text({ text: '', style: { fontFamily: TEXT_FONT, fontSize: 16, fontStyle: 'italic', fill: COLORS.pencil } });
    this.source.anchor.set(0, 1);
    this.source.position.set(this.heading.x + this.heading.width + 8, this.heading.y - 6);
    this.root.addChild(this.heading, this.source);

    const textLayer = new Container();
    const wrapped = wrap(text, setup.spans, setup.fewLines?.lineStarts);
    if (setup.seconds === null && wrapped.length > TEXT_LINES) console.warn(`Fair Copy: the passage needs ${wrapped.length} lines; the page has ${TEXT_LINES}.`);
    for (const line of wrapped) {
      const view = new LineView(line, this.ascent);
      this.lines.push(view);
      textLayer.addChild(view.root);
    }

    // Sized like the game's HUD (render/hud.ts).
    this.hudLeft = new Text({ text: '', style: { fontFamily: TEXT_FONT, fontSize: 16, fontWeight: '600', fill: COLORS.ink } });
    this.hudLeft.position.set(24, 16);
    this.hudRight = new Text({ text: '', style: { fontFamily: TEXT_FONT, fontSize: 20, fontWeight: '700', fill: COLORS.ink } });
    this.hudRight.anchor.set(1, 0);
    this.hudRight.position.set(WORLD_WIDTH - 24, 14);
    this.ghostLabel = new Text({ text: '', style: { fontFamily: TEXT_FONT, fontSize: 15, fontWeight: '600', fill: COLORS.inkLight } });
    this.ghostLabel.anchor.set(1, 0);
    this.ghostLabel.position.set(WORLD_WIDTH - 24, 42);
    this.footer = new Text({ text: '', style: { fontFamily: TEXT_FONT, fontSize: 15, fill: COLORS.inkLight } });
    this.footer.anchor.set(0.5, 1);
    this.footer.position.set(WORLD_WIDTH / 2, WORLD_HEIGHT - 8);

    // The note by a passage break, in the red pen of the game's tutorial notes. On a few-lines
    // page it waits at the end of each line instead: a space starts the next one (Enter does too).
    const noteText = new Text({ text: setup.fewLines ? t(setup.fewLines.enter ? 'fewLines.pressEnter' : 'fewLines.pressSpace') : t('fairCopy.pressEnter'), style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 28, fontWeight: '700', fill: COLORS.margin } });
    noteText.anchor.set(0, 0.5);
    noteText.position.set(34, 0);
    const noteArrow = new Graphics()
      .moveTo(28, 2)
      .quadraticCurveTo(16, -6, 4, 0)
      .moveTo(12, -6)
      .lineTo(4, 0)
      .lineTo(12, 5)
      .stroke({ width: 3, color: COLORS.margin, cap: 'round', join: 'round' });
    this.breakNote.addChild(noteArrow, noteText);
    this.breakNote.visible = false;

    this.scribe = new Scribe(0, 0);
    this.scribe.start('', true);
    this.scribe.setSeason(setup.season);
    this.effects = new Effects(reducedMotion, splatterColor(setup.cosmetics.splatter));
    // Menu, in the corner while copying (M44), as Escape does. A test together has its own Leave.
    // On a few-lines page, leaving skips the lines and carries on (or, from Contents, goes back), so the button says so.
    const corner = setup.fewLines?.practice
      ? { label: t('fewLines.cornerBack'), icon: 'home' as const }
      : setup.fewLines
        ? { label: t('fewLines.corner'), icon: 'next' as const }
        : { label: t('fairCopy.corner'), icon: 'home' as const };
    this.corner = cornerButton({ ...corner, onTap: () => this.actions.onMenu() }, WORLD_WIDTH - 16, WORLD_HEIGHT - 8);
    this.corner.visible = !setup.party;
    this.root.addChild(textLayer, this.ghostCaret, this.teamLayer, this.caret, this.breakNote, this.scribe.root, this.effects.stainLayer, this.effects.particleLayer, this.hudLeft, this.hudRight, this.ghostLabel, this.footer, this.result, this.corner);
    this.scroll(0, 0);
    this.scribeY = this.scribeSpot(0)[1];
  }

  /** How the finished test compares with the player's best, for the card. Call before the card is built (on finishing). */
  setRecord(record: FairCopyRecord | null): void {
    this.record = record;
  }

  /** The ghost to draw this frame (M40), or null when there's none to race. */
  setGhost(ghost: GhostShown | null): void {
    this.ghost = ghost;
  }

  /** Teammates' carets to draw this frame (M45); empty when typing alone. */
  setTeammates(teammates: readonly TeammateShown[]): void {
    this.teammates = teammates;
  }

  /** React to what just happened: the scribe's moods (and later, sounds). */
  react(test: FairCopy, events: FairCopyEvent[]): void {
    const [cx, cy] = this.caretSpot(test);
    for (const event of events) {
      // A long run gets a quiet cheer from the scribe; nothing on the text itself, so it never looks like a mistake.
      if (event === 'correct' && test.streak > 0 && test.streak % GAME_CONFIG.fairCopy.streakCheer === 0) this.scribe.cheer();
      if (event === 'correct') this.scribe.write();
      if (event === 'error') {
        this.scribe.wince();
        this.effects.splatter(cx - 6, cy - 10, 4, COLORS.margin);
      }
      if (event === 'finished') this.scribe.cheer();
    }
    this.caretBlinkMs = 0;
  }

  sync(test: FairCopy, now: number, frameMs: number): void {
    const typed = [...test.buffer];
    const ok = marks(test);
    const index = Math.min(typed.length, [...test.text].length);
    this.scroll(index, frameMs);
    for (const line of this.lines) if (line.root.visible) line.update(typed, ok);

    // The caret: solid while typing, blinking when idle, hidden once done.
    this.caretBlinkMs += frameMs;
    const finished = test.finishedAt !== null;
    const [cx, cy] = this.caretSpot(test);
    // It slides to each new letter, and jumps where it changes line (a wrap, or Backspace across one).
    const caretLine = this.lineIndexOf(index);
    if (this.reducedMotion || this.caretX === null || caretLine !== this.caretLine) this.caretX = cx;
    else this.caretX = ease(this.caretX, cx, frameMs, GAME_CONFIG.fairCopy.caretGlideMs, 0.2);
    this.caretLine = caretLine;
    this.caret.clear();
    const blinkOn = this.reducedMotion || this.caretBlinkMs < 500 || Math.floor(this.caretBlinkMs / 530) % 2 === 0;
    if (!finished && blinkOn) this.caret.rect(this.caretX - 1, cy - this.ascent - 2, 2.5, this.ascent + 8).fill(COLORS.ink);
    this.drawGhost(test, finished);
    this.drawTeammates(test);

    // The scribe keeps pace down the margin, beside the line being copied.
    const [sx, sy] = this.scribeSpot(index);
    const k = this.reducedMotion ? 1 : Math.min(1, frameMs / 90);
    this.scribeY += (sy - this.scribeY) * k;
    this.scribe.root.position.set(sx, this.scribeY);
    this.scribe.update(frameMs, this.reducedMotion, ok.at(-1) === false);
    this.effects.update(frameMs);
    this.decor.update(frameMs);
    this.timeMs += frameMs;
    this.syncBreakNote(test, index);

    // Which passage the caret is in, by its author.
    const span = [...this.setup.spans].reverse().find((s) => s.start <= index) ?? null;
    if (span !== this.sourceSpan && span && !this.setup.fewLines) {
      this.sourceSpan = span;
      this.source.text = t('fairCopy.source', { title: span.passage.title, author: span.passage.author });
    }

    // HUD. Live numbers settle every half second so they don't flicker; the countdown ticks every frame.
    this.hudMs += frameMs;
    if (this.hudMs > 500 || typed.length !== this.lastLength || finished || this.setup.seconds !== null) {
      if (this.hudMs > 500 || typed.length !== this.lastLength) this.hudMs = 0;
      this.lastLength = typed.length;
      this.syncHud(test, now);
    }

    if (finished && !this.setup.party) this.showResult(fairCopyResult(test, now), frameMs);
  }

  /** The ghost's caret, where its line is on the page (a timed test scrolls, so it may be off it). */
  private drawGhost(test: FairCopy, finished: boolean): void {
    this.ghostCaret.clear();
    const ghost = this.ghost;
    if (!ghost || finished) return;
    const length = [...test.text].length;
    const position = Math.min(length, Math.max(0, ghost.position));
    const index = Math.floor(position);
    const i = this.lineIndexOf(index);
    const row = i - this.scrollRow;
    if (row <= -0.5 || row >= TEXT_LINES - 0.5) return;
    const x = this.glideX(i, position);
    const y = baselineOf(row);
    const top = y - this.ascent - 4;
    this.ghostCaret
      .rect(x - 1.5, top, 3, this.ascent + 10)
      .fill({ color: COLORS.inkFaded, alpha: 0.75 })
      .circle(x, top - 6, 5)
      .fill({ color: COLORS.inkFaded, alpha: 0.75 });
  }

  /** Where a gliding caret at `position` (fractional) stands on line `i`: between letters, jumping only where a line wraps. */
  private glideX(i: number, position: number): number {
    const view = this.lines[i];
    if (!view) return LEFT;
    const index = Math.floor(position);
    const end = view.line.start + view.line.chars.length;
    const from = view.caretX(index);
    return from + (view.caretX(Math.min(index + 1, end)) - from) * (position - index);
  }

  /**
   * Teammates' carets (M45): pale like the ghost's, in their ink colour, with
   * their initial on the drop. One on a line scrolled off the page waits at
   * the top or bottom edge with an arrow.
   */
  private drawTeammates(test: FairCopy): void {
    const length = [...test.text].length;
    const seen = new Set<string>();
    for (const mate of this.teammates) {
      seen.add(mate.id);
      let marks = this.teamMarks.get(mate.id);
      if (!marks) {
        const root = new Container();
        const mark = new Graphics();
        const initial = new Text({ text: '', style: { fontFamily: TEXT_FONT, fontSize: 12, fontWeight: '700', fill: COLORS.paper } });
        initial.anchor.set(0.5);
        root.addChild(mark, initial);
        this.teamLayer.addChild(root);
        this.teamMarks.set(mate.id, (marks = { root, mark, initial }));
      }
      const position = Math.min(length, Math.max(0, mate.position));
      const i = this.lineIndexOf(Math.floor(position));
      const row = i - this.firstLine;
      const x = this.glideX(i, position);
      const off = row < 0 ? -1 : row >= TEXT_LINES ? 1 : 0;
      const y = baselineOf(Math.max(0, Math.min(TEXT_LINES - 1, i - this.scrollRow)));
      const top = y - this.ascent - 4;
      const r = 8;
      const dropY = top - r - 2;
      marks.mark.clear();
      if (off === 0) marks.mark.rect(x - 1.5, top, 3, this.ascent + 10).fill({ color: mate.color, alpha: 0.6 });
      else {
        // An arrow from the drop to the edge the caret is past.
        const tip = off < 0 ? dropY - r - 9 : y + 12;
        const base = off < 0 ? dropY - r - 2 : y + 4;
        marks.mark.moveTo(x - 6, base).lineTo(x + 6, base).lineTo(x, tip).closePath().fill({ color: mate.color, alpha: 0.8 });
      }
      marks.mark.circle(x, dropY, r).fill({ color: mate.color, alpha: off === 0 ? 0.85 : 0.6 });
      if (marks.initial.text !== mate.initial) marks.initial.text = mate.initial;
      marks.initial.position.set(x, dropY);
    }
    for (const [id, marks] of this.teamMarks) {
      if (seen.has(id)) continue;
      marks.root.destroy({ children: true });
      this.teamMarks.delete(id);
    }
  }

  /** "Ghost 42 WPM · 6 ahead": how the race with the ghost is going. */
  private ghostText(test: FairCopy): string {
    const ghost = this.ghost;
    if (!ghost || test.finishedAt !== null) return '';
    const wpm = formatNumber(Math.round(ghost.wpm));
    const label = t('fairCopy.ghost.label', { wpm });
    if (test.startedAt === null) return label;
    const gap = Math.round(ghost.position) - [...test.buffer].length;
    if (gap === 0) return t('fairCopy.ghost.level', { label });
    return tCount(gap > 0 ? 'fairCopy.ghost.ahead' : 'fairCopy.ghost.behind', Math.abs(gap), { label, count: formatNumber(Math.abs(gap)) });
  }

  /** Keep the caret's line on the page: a passage never moves, a timed test scrolls (gliding, unless motion is reduced). */
  private scroll(index: number, frameMs: number): void {
    const caretLine = this.lineIndexOf(index);
    const rows = TEXT_LINES;
    const max = Math.max(0, this.lines.length - rows);
    this.firstLine = this.setup.seconds === null ? 0 : Math.min(max, Math.max(0, caretLine - CARET_ROW));
    this.scrollRow = this.reducedMotion ? this.firstLine : ease(this.scrollRow, this.firstLine, frameMs, GAME_CONFIG.fairCopy.scrollGlideMs, 0.005);
    this.lines.forEach((line, i) => {
      const row = i - this.scrollRow;
      line.place(row > -1 && row < rows ? row : null, rows);
    });
  }

  private syncHud(test: FairCopy, now: number): void {
    // A few-lines page is for beginners: no speed, clock or streak, just one line of help.
    if (this.setup.fewLines) {
      this.hudRight.text = '';
      this.hudLeft.text = '';
      this.corner.visible = test.finishedAt === null;
      this.footer.text = test.finishedAt !== null ? '' : t('fewLines.hint');
      return;
    }
    const live = fairCopyResult(test, now);
    const started = test.startedAt !== null;
    // Too few keys make a silly number, so the live speed waits a moment.
    const speed = started && live.ms > 2000 ? formatNumber(Math.round(live.netWpm)) : '–';
    const left = remainingMs(test, now);
    if (left === null) {
      this.hudRight.text = t('fairCopy.hud', { wpm: speed, time: formatClock(live.ms) });
      this.hudRight.style.fill = COLORS.ink;
    } else {
      // Round up, so it reads 0:30 at the start and 0:00 only at the bell.
      this.hudRight.text = t('fairCopy.hudTimed', { wpm: speed, time: formatClock(Math.ceil(left / 1000) * 1000) });
      this.hudRight.style.fill = started && left <= COUNTDOWN_WARN_MS ? COLORS.margin : COLORS.ink;
    }
    this.ghostLabel.text = this.ghostText(test);
    this.hudLeft.text = started
      ? t('fairCopy.hudLeft', { accuracy: formatNumber(Math.round(live.accuracy * 100)), streak: formatNumber(test.streak) })
      : '';
    const seconds = this.setup.seconds;
    this.corner.visible = test.finishedAt === null && !this.setup.party;
    this.footer.text = test.finishedAt !== null || this.setup.party ? '' : started ? t('fairCopy.footer') : seconds === null ? t('fairCopy.hint') : t('fairCopy.hintTimed', { seconds });
  }

  /** Baseline position of the caret. */
  private caretSpot(test: FairCopy): [number, number] {
    const index = Math.min([...test.buffer].length, [...test.text].length);
    const i = this.lineIndexOf(index);
    return [this.lines[i]?.caretX(index) ?? LEFT, baselineOf(i - this.scrollRow)];
  }

  private lineIndexOf(index: number): number {
    const i = this.lines.findIndex((l) => index < l.line.start + l.line.chars.length);
    return i === -1 ? this.lines.length - 1 : i;
  }

  /** Where the scribe stands for the caret before `index`: in the margin, on the caret's line, quill towards the text. */
  private scribeSpot(index: number): [number, number] {
    const i = this.lineIndexOf(index);
    return [MARGIN_X - 44, baselineOf(i - this.scrollRow) + 4];
  }

  /** "Press Enter" by the break at the end of the caret's line, if there is one there. */
  private syncBreakNote(test: FairCopy, index: number): void {
    const line = this.lines[this.lineIndexOf(index)];
    const end = line ? line.line.start + line.line.chars.length - 1 : -1;
    // A few-lines page: once the line's last word is typed, and its space (or Enter) is next.
    const few = this.setup.fewLines;
    const lineEnd = few !== undefined && line !== undefined && line.line.chars.at(-1) === (few.enter ? PASSAGE_BREAK : ' ') && few.lineStarts.includes(end + 1) && index === end;
    const show = test.finishedAt === null && line !== undefined && (lineEnd || (!few && line.line.chars.at(-1) === PASSAGE_BREAK && index <= end));
    this.breakNote.visible = show;
    if (!show) return;
    const bob = this.reducedMotion ? 0 : Math.sin(this.timeMs / 260) * 3;
    this.breakNote.position.set(line.caretX(end + 1) + 6 + bob, line.root.y - this.ascent / 2 + 2);
  }

  private showResult(result: FairCopyResult, frameMs: number): void {
    if (this.resultMs < 0) {
      this.resultMs = 0;
      this.buildCard(result);
    }
    this.resultMs += frameMs;
    if (this.card && this.stamp) {
      const pop = this.reducedMotion ? 1 : outCubic(Math.min(1, this.resultMs / 260));
      this.card.scale.set(0.9 + 0.1 * pop);
      this.card.alpha = pop;
      const stamp = this.reducedMotion ? 1 : Math.min(1, Math.max(0, (this.resultMs - 320) / 200));
      this.stamp.scale.set(1 + (1 - outCubic(stamp)) * 1.8);
      this.stamp.alpha = stamp > 0 ? 1 : 0;
    }
  }

  /** A graded card, like the page-cleared card. */
  private buildCard(r: FairCopyResult): void {
    if (this.setup.fewLines) return this.buildFewLinesCard(r);
    const backdrop = new Graphics().rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT).fill({ color: COLORS.desk, alpha: 0.35 });
    const card = new Container();
    const cx = WORLD_WIDTH / 2;
    const parts: Container[] = [];
    let y = PAD;
    const centred = (node: Text, gap: number) => {
      node.anchor.set(0.5, 0);
      node.position.set(cx, y);
      y += node.height + gap;
      parts.push(node);
    };

    const timed = this.setup.seconds;
    centred(
      new Text({
        text: timed === null ? t('fairCopy.card.title') : t('fairCopy.card.timeUp'),
        style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 50, fontWeight: '700', fill: COLORS.ink },
      }),
      2,
    );
    const passage = this.setup.spans[0]?.passage;
    centred(
      new Text({
        text:
          timed !== null
            ? t('fairCopy.card.timedSource', { seconds: timed, chars: formatNumber(r.typed) })
            : passage
              ? t('fairCopy.source', { title: passage.title, author: passage.author })
              : '',
        style: { fontFamily: TEXT_FONT, fontSize: 17, fontStyle: 'italic', fill: COLORS.inkLight },
      }),
      14,
    );

    // The headline number, big, and what mistakes left in cost.
    centred(
      new Text({
        text: t('fairCopy.card.speed', { wpm: formatNumber(Math.round(r.netWpm)) }),
        style: { fontFamily: TEXT_FONT, fontSize: 44, fontWeight: '700', fill: COLORS.ink },
      }),
      r.mistakesLeft > 0 ? 0 : 14,
    );
    if (r.mistakesLeft > 0) {
      centred(
        new Text({
          text: tCount('fairCopy.card.penalty', r.mistakesLeft, {
            lost: formatNumber(Math.round(r.penaltyWpm)),
            count: formatNumber(r.mistakesLeft),
          }),
          style: { fontFamily: TEXT_FONT, fontSize: 16, fontWeight: '700', fill: COLORS.marginText },
        }),
        14,
      );
    }

    // A new best gets a highlighter pill, like news on the game's cards; otherwise the best to beat, quietly.
    const record = this.record;
    if (record?.isNew) {
      const label = new Text({
        text:
          record.previous === null
            ? t('fairCopy.card.firstBest')
            : t('fairCopy.card.newBest', { previous: formatNumber(Math.round(record.previous)) }),
        style: { fontFamily: TEXT_FONT, fontSize: 15, fontWeight: '600', fill: COLORS.ink },
      });
      label.anchor.set(0.5);
      const pw = label.width + 24;
      const ph = 30;
      const pill = new Container();
      pill.addChild(new Graphics().roundRect(-pw / 2, 0, pw, ph, ph / 2).fill(COLORS.highlighter), label);
      label.position.set(0, ph / 2);
      pill.position.set(cx, y);
      parts.push(pill);
      y += ph + 14;
    } else if (record?.previous != null) {
      centred(
        new Text({
          text: t('fairCopy.card.best', { wpm: formatNumber(Math.round(record.previous)) }),
          style: { fontFamily: TEXT_FONT, fontSize: 16, fill: COLORS.inkLight },
        }),
        14,
      );
    }

    // Steady WPM: the last few runs of this kind, so one run doesn't swing it.
    if (record?.steady != null) {
      centred(
        new Text({
          text: t('fairCopy.card.steady', { wpm: formatNumber(Math.round(record.steady.wpm)), runs: formatNumber(record.steady.runs) }),
          style: { fontFamily: TEXT_FONT, fontSize: 16, fill: COLORS.inkLight },
        }),
        14,
      );
    }

    // The ghost raced (M40): beaten, or not this time.
    if (record?.ghostWpm != null) {
      const beat = r.netWpm > record.ghostWpm;
      centred(
        new Text({
          text: t(beat ? 'fairCopy.card.ghostBeaten' : 'fairCopy.card.ghostAhead', { wpm: formatNumber(Math.round(record.ghostWpm)) }),
          style: { fontFamily: TEXT_FONT, fontSize: 16, fontWeight: beat ? '700' : '400', fill: beat ? COLORS.ink : COLORS.inkLight },
        }),
        14,
      );
    }

    const tile = (key: string, value: string) => ({ label: t(`fairCopy.tile.${key}` as MessageKey), value });
    const tiles = [
      tile('raw', formatNumber(Math.round(r.rawWpm))),
      tile('accuracy', `${formatNumber(Math.round(r.accuracy * 100))}%`),
      tile('time', formatClock(r.ms)),
      tile('left', formatNumber(r.mistakesLeft)),
      tile('bestRun', formatNumber(r.bestStreak)),
    ];
    const gap = 10;
    const w = (CARD_WIDTH - PAD * 2 - gap * (tiles.length - 1)) / tiles.length;
    const h = 62;
    tiles.forEach((tl, i) => {
      const box = new Container();
      box.position.set(cx - (CARD_WIDTH - PAD * 2) / 2 + i * (w + gap), y);
      const label = new Text({ text: tl.label.toUpperCase(), style: { fontFamily: TEXT_FONT, fontSize: 11, fontWeight: '700', letterSpacing: 1, fill: COLORS.inkLight } });
      label.anchor.set(0.5, 0);
      label.position.set(w / 2, 9);
      if (label.width > w - 8) label.scale.set((w - 8) / label.width);
      const value = new Text({ text: tl.value, style: { fontFamily: TEXT_FONT, fontSize: 24, fontWeight: '700', fill: COLORS.ink } });
      value.anchor.set(0.5, 0);
      value.position.set(w / 2, 26);
      box.addChild(new Graphics().roundRect(0, 0, w, h, 10).stroke({ width: 2, color: COLORS.ink }), label, value);
      parts.push(box);
    });
    y += h + 18;

    if (r.slowestKeys.length > 0) {
      const row = new Container();
      const label = new Text({ text: t('fairCopy.slowestKeys'), style: { fontFamily: TEXT_FONT, fontSize: 17, fill: COLORS.inkLight } });
      label.anchor.set(0, 0.5);
      const items: Container[] = [label];
      for (const { key, averageMs } of r.slowestKeys) {
        const item = new Container();
        const glyphText = new Text({ text: keyLabel(key), style: { fontFamily: TEXT_FONT, fontSize: 22, fontWeight: '700', fill: COLORS.ink } });
        glyphText.anchor.set(0.5);
        const rx = Math.max(18, glyphText.width / 2 + 12);
        const ms = new Text({ text: t('fairCopy.keyMs', { ms: formatNumber(Math.round(averageMs)) }), style: { fontFamily: TEXT_FONT, fontSize: 12, fill: COLORS.pencil } });
        ms.anchor.set(0.5, 0);
        ms.y = 20;
        item.addChild(new Graphics().ellipse(0, 0, rx, 18).stroke({ width: 2.5, color: COLORS.margin }), glyphText, ms);
        items.push(item);
      }
      const spacing = 22;
      const widths = items.map((item) => item.width);
      let x = -(widths.reduce((s, v) => s + v, 0) + spacing * (items.length - 1)) / 2;
      items.forEach((item, i) => {
        item.position.set(i === 0 ? x : x + widths[i]! / 2, 20);
        x += widths[i]! + spacing;
        row.addChild(item);
      });
      row.position.set(cx, y);
      parts.push(row);
      y += 62;
    }

    // Accuracy alone grades it: mistakes left in already cost speed.
    const grade = pageGrade({ correct: r.correct, errors: r.errors, leaks: 0 }, 0);
    const [slowest] = r.slowestKeys;
    const note =
      grade === 'A+' && r.mistakesLeft === 0 ? t('fairCopy.note.neat') : r.mistakesLeft > 2 ? t('fairCopy.note.leftIn') : slowest ? t('fairCopy.note.slowKey', { key: keyLabel(slowest.key) }) : t('fairCopy.note.good');
    centred(new Text({ text: note, style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 28, fontWeight: '700', fill: COLORS.margin } }), 10);
    // Enter goes on; every action is a button, with its key, like the game's cards (M44).
    const buttons = new Container();
    const buttonsHeight = layoutButtons(
      buttons,
      [
        { label: t('fairCopy.button.next'), icon: 'next', primary: true, onTap: () => this.actions.onNext() },
        { label: t('fairCopy.link.again'), icon: 'retry', onTap: () => this.actions.onAgain() },
        ...(this.actions.onGhost ? [{ label: t('fairCopy.link.ghost'), icon: 'ghost' as const, onTap: () => this.actions.onGhost?.() }] : []),
        { label: t('fairCopy.link.choose'), icon: 'words', onTap: () => this.actions.onChoose() },
        { label: t('fairCopy.link.menu'), icon: 'home', onTap: () => this.actions.onMenu() },
      ],
      CARD_WIDTH - PAD * 2,
    );
    y += 6;
    buttons.position.set(cx, y);
    parts.push(buttons);
    y += buttonsHeight + PAD;

    const top = (WORLD_HEIGHT - y) / 2;
    const left = (WORLD_WIDTH - CARD_WIDTH) / 2;
    const bg = new Graphics()
      .roundRect(left + 6, 8, CARD_WIDTH, y, 14)
      .fill({ color: COLORS.desk, alpha: 0.25 })
      .roundRect(left, 0, CARD_WIDTH, y, 14)
      .fill(COLORS.paper)
      .stroke({ width: 2, color: COLORS.ink });
    card.addChild(bg, ...parts);
    const stamp = new Text({ text: grade, style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 80, fontWeight: '700', fill: COLORS.margin } });
    stamp.anchor.set(0.5);
    stamp.rotation = -0.18;
    stamp.position.set(left + CARD_WIDTH - 62, 52);
    card.addChild(stamp);
    // Scale about the card's centre for the pop-in.
    card.pivot.set(cx, y / 2);
    card.position.set(cx, top + y / 2);
    this.card = card;
    this.stamp = stamp;
    this.result.addChild(backdrop, card);
  }

  /**
   * A few-lines page's card (milestone 50): stars on Learn to Type's beginner
   * scale (accuracy alone, as nothing can reach the margin), how many letters
   * were typed, and one button on to the next chapter.
   */
  private buildFewLinesCard(r: FairCopyResult): void {
    const backdrop = new Graphics().rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT).fill({ color: COLORS.desk, alpha: 0.35 });
    const card = new Container();
    const cx = WORLD_WIDTH / 2;
    const width = 460;
    const parts: Container[] = [];
    let y = PAD;
    const centred = (node: Text, gap: number) => {
      node.anchor.set(0.5, 0);
      node.position.set(cx, y);
      y += node.height + gap;
      parts.push(node);
    };
    const earned = beginnerStars({
      correct: r.correct,
      errors: r.errors,
      leaks: 0,
    });
    centred(
      new Text({
        text: t(earned === 3 ? 'fewLines.card.great' : 'fewLines.card.title'),
        style: {
          fontFamily: DISPLAY_FONT,
          padding: DISPLAY_PADDING,
          fontSize: 46,
          fontWeight: '700',
          fill: COLORS.ink,
        },
      }),
      10,
    );
    const stars = starRow(earned);
    stars.position.set(cx, y + 20);
    parts.push(stars);
    y += 44 + 14;
    centred(
      new Text({
        text: tCount('fewLines.card.letters', r.correct, {
          count: formatNumber(r.correct),
        }),
        style: { fontFamily: TEXT_FONT, fontSize: 18, fill: COLORS.inkLight },
      }),
      18,
    );
    const buttons = new Container();
    // From Contents (50d) the page goes back there; between chapters it goes on to the next one.
    const next = this.setup.fewLines?.practice ? { label: t('fewLines.button.contents'), icon: 'home' as const } : { label: t('fewLines.button.next'), icon: 'next' as const };
    const buttonsHeight = layoutButtons(buttons, [{ ...next, primary: true, onTap: () => this.actions.onNext() }], width - PAD * 2);
    buttons.position.set(cx, y);
    parts.push(buttons);
    y += buttonsHeight + PAD;

    const top = (WORLD_HEIGHT - y) / 2;
    const left = (WORLD_WIDTH - width) / 2;
    const bg = new Graphics()
      .roundRect(left + 6, 8, width, y, 14)
      .fill({ color: COLORS.desk, alpha: 0.25 })
      .roundRect(left, 0, width, y, 14)
      .fill(COLORS.paper)
      .stroke({ width: 2, color: COLORS.ink });
    card.addChild(bg, ...parts);
    card.pivot.set(cx, y / 2);
    card.position.set(cx, top + y / 2);
    this.card = card;
    // The stars pop in like the grade stamp does.
    this.stamp = stars;
    this.result.addChild(backdrop, card);
  }
}
