/**
 * Centered in-game card: the graded page / chapter complete, and game over.
 * The main menu and pause menu are DOM screens (src/ui/menu.ts).
 */
import { Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import { DIFFICULTY_RULES, GAME_CONFIG, type Difficulty } from '../core/config';
import { APPRENTICE_CHAPTERS, ENTER_CHAPTER, apprenticeKeys, chapterTopic, isGraded, newKeysFor, pageStars, showsGrade, showsStats } from '../core/campaign';
import { oneKeyPowers, isActive } from '../core/abilities';
import { lossReason, pageGrade, teacherNote, type Grade } from '../core/grade';
import { retriesPage } from '../core/input';
import { startsUnit, unitIndexOf, unitOf } from '../core/units';
import { findKey, layoutById } from '../content/layouts';
import { shiftHandFor } from '../content/layouts/partTwo';
import type { KeyboardLayout, LayoutId } from '../content/layouts/types';
import { accuracy, topMissedKeys, wpm, type Stats } from '../core/stats';
import { WORLD_HEIGHT, WORLD_WIDTH, isLastPageOfChapter, pageTotal, type World } from '../core/world';
import { teamScore } from '../core/coop';
import { star } from './stars';
import { badgeColor } from './raceView';
import { formatNumber, t, type MessageKey } from '../i18n';
import { handsArt, type HandsArt, type HandsOptions } from './handsArt';
import { COLORS, DISPLAY_FONT, DISPLAY_PADDING, TEXT_FONT, keyLabel } from './theme';
import { outBack, outCubic } from './tween';
import { layoutButtons } from './cardButton';
import type { IconId } from '../ui/icons';

const CARD_WIDTH = 620;
/** Marks named on a chapter's card, where the bare character is hard to read. */
const MARK_NAMES: Readonly<Record<string, MessageKey>> = {
  ',': 'overlay.intro.comma',
  '.': 'overlay.intro.period',
  '?': 'overlay.intro.question',
  '!': 'overlay.intro.exclamation',
  "'": 'overlay.intro.apostrophe',
  '"': 'overlay.intro.quote',
  ':': 'overlay.intro.colon',
  '-': 'overlay.intro.hyphen',
};

/** Drawn width of the hands-on-keyboard picture on a chapter's first card. */
const HANDS_WIDTH = 500;
/** How much ink is in the wash the hands are painted with. */
const HAND_WASH = 0.13;

/** The hands-on-keyboard picture for `keys`, in the current theme's colors. */
export function themedHandsArt(layout: KeyboardLayout, keys: readonly string[], options?: HandsOptions): HandsArt {
  const hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;
  /** `a` with `amount` of `b` mixed in, channel by channel. */
  const mix = (a: number, b: number, amount: number) =>
    [16, 8, 0].reduce((out, shift) => {
      const ca = (a >> shift) & 0xff;
      const cb = (b >> shift) & 0xff;
      return out | (Math.round(ca + (cb - ca) * amount) << shift);
    }, 0);
  return handsArt(layout, keys, {
    ink: hex(COLORS.ink),
    paper: hex(COLORS.paper),
    hand: hex(mix(COLORS.paper, COLORS.ink, HAND_WASH)),
    highlight: hex(COLORS.highlighter),
    margin: hex(COLORS.margin),
    rim: hex(COLORS.inkFaded),
  }, options);
}
const PAD = 32;
/**
 * `discovery`: the chapter card's note on a hidden feature opens its setting (milestone 57b).
 * `feedback`: the course's last card asks a grown-up what they think (milestone 58).
 */
export type OverlayLinkId = 'retry' | 'mainMenu' | 'discovery' | 'feedback';

/** A button on the card (M44). `confirm` is the Enter action. */
export interface OverlayButton {
  id: OverlayLinkId | 'confirm';
  label: string;
  icon: IconId;
}

export interface OverlayContent {
  title: string;
  /** Red-pen grade for a finished page (DESIGN §6). */
  grade?: Grade;
  /** Stars earned on an Apprentice page, out of three. */
  stars?: number;
  /** A sentence or two of prose under the title (often empty). */
  lines: string[];
  /** The numbers, each in its own labelled box (Score, WPM, …). */
  tiles?: StatTile[];
  /** Co-op (M45b): a row per player under the boxes, the local player first. */
  team?: TeamRow[];
  /** Short news under the boxes: new best, level up, a sticker. */
  chips?: string[];
  /** Keys drawn circled in red, the teacher's way of flagging them. */
  circled?: string[];
  /** Label before the circled keys (default "Keys to watch:"). */
  circledLabel?: string;
  /** Teacher's note in the margin. */
  note?: string;
  /** Keys to show on the hands-on-keyboard picture (an Apprentice chapter's new keys), and the layout they're on; `redPen` off for many keys (a capitals chapter). */
  hands?: { layout: LayoutId; keys: string[]; redPen?: boolean };
  /** The card's buttons, the Enter action first (drawn solid). */
  buttons: OverlayButton[];
}

/** One player's page in co-op, on the page card. */
export interface TeamRow {
  name: string;
  /** Ink-drop colour (storage/profiles.ts Badge). */
  badge: string;
  you: boolean;
  score: number;
  wpm: number;
  /** 0..1. */
  accuracy: number;
  /** Creatures they finished. */
  creatures: number;
}

/** Co-op: everyone's page (or whole notebook), the local player first. Null when playing alone. */
function teamRows(world: World, page: boolean): TeamRow[] | null {
  const coop = world.coop;
  if (!coop) return null;
  const row = (p: { name: string; badge: string }, s: Stats, you: boolean): TeamRow => ({
    name: p.name,
    badge: p.badge,
    you,
    score: s.score,
    wpm: wpm(s),
    accuracy: accuracy(s),
    creatures: s.destroyed,
  });
  const of = (state: { stats: Stats; pageStats: Stats }) => (page ? state.pageStats : state.stats);
  return [row(coop.local, of(world), true), ...coop.teammates.map((m) => row(m, of(m.state), false))];
}

/** One labelled number on the card. */
export interface StatTile {
  label: string;
  value: string;
}

/** App state the overlay shows that isn't part of the game world (it comes from the save). */
export interface OverlayContext {
  /** Extra lines for a screen, e.g. best score or "New best score!". */
  extraLines(world: World): string[];
  /**
   * A hidden feature to name on a chapter's end card (core/discoveries.ts):
   * its one line, as a chip, and the label of the button that opens it.
   */
  discovery?(world: World): { line: string; button: string } | null;
  /** The course's last card asks once what a grown-up thinks (core/feedbackAsk.ts): its line and button. */
  feedbackAsk?(world: World): { line: string; button: string } | null;
}

/** Click handlers and lookups the overlay needs from the app. */
export interface OverlayActions extends OverlayContext {
  onConfirm(): void;
  onLink(id: OverlayLinkId): void;
  /** The HUD's Pause button (M44). */
  onPause(): void;
}

/** Main menu (M), on most cards. */
const mainMenu = (): OverlayButton => ({ id: 'mainMenu', label: t('overlay.gameOver.mainMenu'), icon: 'home' });

const NO_CONTEXT: OverlayContext = {
  extraLines: () => [],
};

/**
 * The numbers for a run of play, as boxes: always score, speed and accuracy;
 * then combo and highlighter points, the best run, wrong keys and creatures
 * that reached the margin, when there are any. `plain`: only the letters typed.
 * `lost`: what explains a lost page (letters typed, got past, wrong keys).
 * `penalty: false` shows how many wrong keys without the points they cost.
 */
function statTiles(stats: Stats, opts: { leaks?: boolean; plain?: boolean; lost?: boolean; penalty?: boolean } = {}): StatTile[] {
  const tile = (key: string, value: string): StatTile => ({ label: t(`overlay.tile.${key}` as MessageKey), value });
  // Learn to Type's first chapters: one number a beginner can read (campaign.ts showsStats).
  if (opts.plain) return [tile('letters', formatNumber(stats.correct))];
  // Learn to Type's lost pages: the persona walkthrough found score, WPM and a negative "wrong keys" meant nothing to a beginner.
  if (opts.lost) {
    const tiles = [tile('letters', formatNumber(stats.correct))];
    if (stats.leaks > 0) tiles.push(tile('leaks', formatNumber(stats.leaks)));
    if (stats.errors > 0) tiles.push(tile('mistakes', formatNumber(stats.errors)));
    return tiles;
  }
  const tiles = [
    tile('score', formatNumber(stats.score)),
    tile('wpm', formatNumber(Math.round(wpm(stats)))),
    tile('accuracy', `${formatNumber(Math.round(accuracy(stats) * 100))}%`),
  ];
  if (stats.comboPoints > 0) tiles.push(tile('combo', `+${formatNumber(Math.round(stats.comboPoints))}`));
  if (stats.bonusPoints > 0) tiles.push(tile('bonus', `+${formatNumber(Math.round(stats.bonusPoints))}`));
  if (stats.bestCombo >= 10) tiles.push(tile('bestRun', formatNumber(stats.bestCombo)));
  if (stats.errors > 0) {
    tiles.push(tile('mistakes', opts.penalty === false ? formatNumber(stats.errors) : `${formatNumber(stats.errors)} · −${formatNumber(Math.round(stats.penalty))}`));
  }
  if (opts.leaks && stats.leaks > 0) tiles.push(tile('leaks', formatNumber(stats.leaks)));
  return tiles;
}

export function difficultyLabel(difficulty: Difficulty): string {
  return t(`difficulty.${difficulty}` as MessageKey);
}

/** What the card shows for the current phase, or null while playing. */
/** The home keys under the index fingers, which carry the bumps on a real keyboard. */
function bumpKeys(layout: KeyboardLayout): { left: string; right: string } {
  const bump = (hand: 'left' | 'right') =>
    keyLabel(layout.rows.flat().find((k) => k.home && k.hand === hand && k.finger === 'index')?.base ?? '');
  return { left: bump('left'), right: bump('right') };
}

export function overlayContent(world: World, context: OverlayContext = NO_CONTEXT): OverlayContent | null {
  const content = phaseContent(world, context);
  // Co-op over L-Ink (M45c): only the host moves the game on. A guest's card says so and offers Leave.
  if (!world.coop?.follower) return content;
  if (world.phase === 'paused') {
    return { title: t('coop.paused.title'), lines: [t('coop.paused.line')], buttons: [{ id: 'mainMenu', label: t('coop.leave'), icon: 'leave' }] };
  }
  if (!content) return null;
  return { ...content, lines: [...content.lines, t('coop.waitingForHost')], buttons: [{ id: 'mainMenu', label: t('coop.leave'), icon: 'leave' }] };
}

function phaseContent(world: World, context: OverlayContext): OverlayContent | null {
  const chapter = world.page.chapter + 1;
  const page = world.page.index + 1;
  const extra = context.extraLines(world);

  switch (world.phase) {
    case 'pageCleared': {
      const stats = world.pageStats;
      const grade = pageGrade(stats, pageTotal(world.page));
      const note = teacherNote(stats, grade);
      // A beginner's first chapter isn't graded (campaign.ts isGraded): no letter, no stars, just "Page done!".
      // Later Learn to Type pages show stars on a beginner scale, never a red letter (showsGrade).
      const graded = isGraded(world.mode, world.page.chapter);
      const lastPage = isLastPageOfChapter(world.page);
      const chips: string[] = [];
      if (lastPage && world.inkRefilled > 0) chips.push(t('overlay.chapterCleared.refill', { ink: world.inkRefilled }));
      if (world.shieldEarned) chips.push(t('overlay.shieldEarned'));
      chips.push(...extra);
      const found = lastPage ? (context.discovery?.(world) ?? null) : null;
      if (found) chips.push(found.line);
      const daily = world.mode === 'daily' && world.daily;
      // Co-op: the first box is the team's score; the rest are this player's, and everyone gets a row.
      const team = teamRows(world, true);
      const tiles = statTiles(stats, { leaks: true, plain: !showsStats(world.mode, world.page.chapter), penalty: world.mode !== 'apprentice' });
      if (team) tiles[0] = { label: t('overlay.tile.teamScore'), value: formatNumber(teamScore(world, (s) => s.score, true)) };
      return {
        title: daily
          ? t('overlay.daily.pageTitle', { id: daily.id, page, pages: world.page.pageCount })
          : lastPage
            ? t('overlay.chapterCleared.title', { chapter })
            : t('overlay.pageCleared.title', { page }),
        ...(graded && showsGrade(world.mode) ? { grade } : {}),
        ...(world.mode === 'apprentice' && graded ? { stars: pageStars(world.mode, world.page.chapter, stats, pageTotal(world.page)) } : {}),
        lines: [],
        tiles,
        ...(team ? { team } : {}),
        chips,
        circled: topMissedKeys(stats),
        note: graded
          ? t(`note.${note.kind}` as MessageKey, { key: note.key ? keyLabel(note.key) : '' })
          : t('note.ungraded', { chapter: GAME_CONFIG.apprentice.ungradedChapters + 1 }),
        buttons: [
          daily && lastPage
            ? { id: 'confirm', label: t('overlay.button.finish'), icon: 'pageDone' }
            : lastPage
              ? { id: 'confirm', label: t('overlay.button.nextChapter', { next: chapter + 1 }), icon: 'next' }
              : { id: 'confirm', label: t('overlay.button.nextPage'), icon: 'next' },
          ...(found ? [{ id: 'discovery', label: found.button, icon: 'settings' } as const] : []),
          mainMenu(),
        ],
      };
    }
    case 'gameOver': {
      if (world.mode === 'daily' && world.daily) {
        return {
          title: t('overlay.gameOver.title'),
          lines: [t('overlay.daily.reached', { id: world.daily.id, page, pages: world.page.pageCount })],
          tiles: statTiles(world.stats),
          chips: extra,
          circled: topMissedKeys(world.stats),
          buttons: [{ id: 'confirm', label: t('overlay.button.practice'), icon: 'retry' }, mainMenu()],
        };
      }
      // Co-op: the team's score for the whole notebook first, then a row per player.
      const team = teamRows(world, false);
      // Learn to Type: the lost page's own numbers, the ones that say what went wrong.
      const course = world.mode === 'apprentice';
      // The Snob gives no second tries: Enter starts a new notebook (input.ts retryAfterLoss).
      const noRetries = !DIFFICULTY_RULES[world.difficulty].retries;
      const tiles = course ? statTiles(world.pageStats, { lost: true }) : statTiles(world.stats, { plain: !showsStats(world.mode, world.page.chapter) });
      if (team) tiles[0] = { label: t('overlay.tile.teamScore'), value: formatNumber(teamScore(world)) };
      return {
        title: t('overlay.gameOver.title'),
        // What went wrong, in one line, so the next try can go differently.
        lines: [
          // Learn to Type never names its level (it's picked for the player).
          world.mode === 'apprentice' || world.mode === 'accents'
            ? t('overlay.gameOver.reachedCourse', { chapter, page })
            : t('overlay.gameOver.reached', { difficulty: difficultyLabel(world.difficulty), chapter, page }),
          t(`overlay.lost.${lossReason(world.inkLost)}`),
          ...(noRetries ? [t('overlay.gameOver.snob')] : []),
        ],
        tiles,
        ...(team ? { team } : {}),
        chips: extra,
        circled: topMissedKeys(world.stats),
        // A lost boss page, or any Learn to Type page, is tried again on its own (input.ts retriesPage).
        buttons: [
          {
            id: 'confirm',
            label: t(
              noRetries
                ? 'overlay.button.newNotebook'
                : world.page.hasBoss
                  ? 'overlay.button.retryBoss'
                  : retriesPage(world)
                    ? 'overlay.button.retryPage'
                    : 'overlay.button.retry',
            ),
            icon: 'retry',
          },
          mainMenu(),
        ],
      };
    }
    case 'intro': {
      const keys = newKeysFor(world.layout, world.page.chapter);
      const topic = chapterTopic(world.page.chapter);
      // A unit's first chapter opens the unit (milestone 54): its card is titled with the unit.
      const unit = startsUnit(world.page.chapter) ? unitOf(world.page.chapter) : null;
      const title = unit
        ? t('contents.unit', { unit: unitIndexOf(world.page.chapter) + 1, name: t(`unit.${unit.id}` as MessageKey) })
        : t('overlay.intro.title', { chapter, total: APPRENTICE_CHAPTERS });
      const unitLines = unit ? [t('overlay.intro.unitStart', { chapter, total: APPRENTICE_CHAPTERS, about: t(`unit.${unit.id}.about` as MessageKey) })] : [];
      // The review at the end of part two (milestone 53) has no new keys.
      if (topic === 'review') {
        return {
          title,
          lines: [...unitLines, t('overlay.intro.review')],
          buttons: [
            { id: 'confirm', label: t('overlay.button.begin'), icon: 'play' },
            { id: 'mainMenu', label: t('overlay.button.menuEsc'), icon: 'home' },
          ],
        };
      }
      // A capitals chapter says how once, and names only its other keys (AZERTY's period).
      const capitals = topic === 'capitalsLeft' || topic === 'capitalsRight';
      const named = capitals ? keys.filter((key) => !/^\p{L}$/u.test(key)) : keys;
      const fingers = named.map((key) => {
        const k = findKey(world.layout, key);
        if (!k) return keyLabel(key);
        if (k.finger === 'thumb') return t('overlay.intro.thumb', { key: keyLabel(key) });
        const vars = {
          // Marks are named: ",: right middle finger" is hard to read.
          key: MARK_NAMES[key] ? t(MARK_NAMES[key]) : keyLabel(key),
          hand: t(`hand.${k.hand}` as MessageKey),
          finger: t(`finger.${k.finger}` as MessageKey),
        };
        const shift = shiftHandFor(world.layout, key);
        return shift
          ? t('overlay.intro.shifted', { ...vars, shift: t(shift === 'left' ? 'overlay.intro.shiftLeft' : 'overlay.intro.shiftRight') })
          : t('overlay.intro.finger', vars);
      });
      // The first number chapter: powers stop firing on a number alone (abilities.ts oneKeyPowers), so say how they work now.
      const powersMove =
        world.page.chapter > 0 &&
        world.abilities.some(isActive) &&
        oneKeyPowers('apprentice', apprenticeKeys(world.layout, world.page.chapter - 1)) &&
        !oneKeyPowers('apprentice', apprenticeKeys(world.layout, world.page.chapter));
      return {
        title,
        lines: [
          ...unitLines,
          ...(capitals ? [t(topic === 'capitalsLeft' ? 'overlay.intro.capitalsLeft' : 'overlay.intro.capitalsRight')] : []),
          ...(fingers.length > 0 ? [fingers.join('   ·   ')] : []),
          // Enter is taught in A few lines (milestone 53c): its chapter's card names it.
          ...(world.page.chapter === ENTER_CHAPTER ? [t('overlay.intro.enter')] : []),
          ...(powersMove ? [t('overlay.intro.powersEnter')] : []),
          world.page.chapter === 0 ? t('overlay.intro.first', bumpKeys(world.layout)) : t('overlay.intro.body'),
        ],
        // A capitals chapter's letters are too many to circle in a row; the picture shows them on their keys.
        circled: capitals ? named : keys,
        circledLabel: t('overlay.intro.newKeys'),
        hands: { layout: world.layout.id, keys, redPen: keys.length <= 4 },
        buttons: [
          { id: 'confirm', label: t('overlay.button.begin'), icon: 'play' },
          { id: 'mainMenu', label: t('overlay.button.menuEsc'), icon: 'home' },
        ],
      };
    }
    case 'notebookComplete':
      if (world.mode === 'daily' && world.daily) {
        return {
          title: t('overlay.daily.doneTitle', { id: world.daily.id }),
          lines: [],
          tiles: statTiles(world.stats),
          chips: extra,
          buttons: [{ id: 'confirm', label: t('overlay.button.result'), icon: 'daily' }],
        };
      }
      if (world.mode === 'accents') {
        return {
          title: t('overlay.accents.title', { chapter: world.page.chapter + 1 }),
          lines: [t('overlay.accents.body')],
          tiles: statTiles(world.stats).slice(0, 3),
          chips: extra,
          buttons: [{ id: 'confirm', label: t('overlay.button.contents'), icon: 'apprentice' }],
        };
      }
      // Two Finales: the letters' (chapter 15) and the whole course's (25).
      {
        const ask = context.feedbackAsk?.(world) ?? null;
        return {
          title: t('overlay.complete.title'),
          lines: [t(world.page.chapter >= APPRENTICE_CHAPTERS - 1 ? 'overlay.complete.bodyAll' : 'overlay.complete.body')],
          tiles: statTiles(world.stats).slice(0, 3),
          chips: ask ? [...extra, ask.line] : extra,
          buttons: [
            { id: 'confirm', label: t('overlay.button.menuEnter'), icon: 'home' },
            ...(ask ? [{ id: 'feedback', label: ask.button, icon: 'words' } as const] : []),
          ],
        };
      }
    // (The briefing is a DOM dialog, ui/briefingDialog.ts, so screen readers can read it.)
    case 'ready':
    case 'paused':
    case 'playing':
    case 'briefing':
      return null;
  }
}

export class Overlay {
  readonly root = new Container();
  private readonly card = new Graphics();
  private readonly title: Text;
  private readonly body: Text;
  private readonly buttonsLayer = new Container();
  private readonly gradeText: Text;
  private readonly circledLayer = new Container();
  private readonly tilesLayer = new Container();
  private readonly chipsLayer = new Container();
  /** Co-op: a row per player (M45b). */
  private readonly teamLayer = new Container();
  /** Three stars under the title; the earned ones fill in one by one. */
  private readonly starsLayer = new Container();
  private starsEarned = 0;
  private readonly note: Text;
  /** The hands-on-keyboard picture, drawn from SVG once it has loaded. */
  private readonly hands = new Sprite();
  private handsTexture: Texture | null = null;
  /** Which picture is wanted, so a late-loading old one is dropped. */
  private handsKey = '';
  /** Rebuild only when what's shown changes. */
  private shownKey: string | null = null;
  /** The card and everything on it, so it can pop in as one. */
  private readonly panel = new Container();
  /** Time since the card appeared, for its entrance and the grade stamp. */
  private appearMs = 0;

  constructor(
    private readonly actions: OverlayActions,
    private readonly reducedMotion = true,
  ) {
    // The backdrop swallows clicks so they don't reach anything underneath.
    const backdrop = new Graphics().rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT).fill({ color: COLORS.desk, alpha: 0.35 });
    backdrop.eventMode = 'static';
    this.title = new Text({ text: '', style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 50, fontWeight: '700', fill: COLORS.ink } });
    this.body = new Text({
      text: '',
      style: {
        fontFamily: TEXT_FONT,
        fontSize: 19,
        fill: COLORS.inkLight,
        align: 'center',
        wordWrap: true,
        wordWrapWidth: CARD_WIDTH - PAD * 2,
        lineHeight: 28,
      },
    });
    for (const node of [this.title, this.body]) node.anchor.set(0.5, 0);
    // The red-pen grade, scrawled at an angle in the card's corner.
    this.gradeText = new Text({
      text: '',
      style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 80, fontWeight: '700', fill: COLORS.margin },
    });
    this.gradeText.anchor.set(0.5);
    this.gradeText.rotation = -0.18;
    this.note = new Text({
      text: '',
      style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 28, fontWeight: '700', fill: COLORS.margin },
    });
    this.note.anchor.set(0.5, 0);
    this.panel.pivot.set(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
    this.panel.position.set(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
    this.root.addChild(backdrop, this.panel);
    this.panel.addChild(
      this.card,
      this.title,
      this.gradeText,
      this.starsLayer,
      this.body,
      this.tilesLayer,
      this.teamLayer,
      this.chipsLayer,
      this.circledLayer,
      this.hands,
      this.note,
      this.buttonsLayer,
    );
    this.root.visible = false;
  }

  update(world: World, dtMs = 0): void {
    const was = this.root.visible;
    this.refresh(world);
    if (!this.root.visible) return;
    this.appearMs = was ? this.appearMs + dtMs : 0;
    if (this.reducedMotion) {
      this.panel.scale.set(1);
      this.panel.alpha = 1;
      this.gradeText.scale.set(1);
      this.gradeText.alpha = 1;
      this.animateStars(Infinity);
      return;
    }
    // The card pops onto the page, then the red-pen grade is stamped on it.
    this.panel.scale.set(0.9 + 0.1 * outBack(Math.min(1, this.appearMs / 260)));
    this.panel.alpha = Math.min(1, this.appearMs / 140);
    const stamp = Math.min(1, Math.max(0, (this.appearMs - 320) / 200));
    this.gradeText.scale.set(1 + (1 - outCubic(stamp)) * 1.8);
    this.gradeText.alpha = stamp > 0 ? 1 : 0;
    this.animateStars(this.appearMs);
  }

  /** Earned stars fill in after the grade is stamped, each with a little bounce. */
  private animateStars(sinceMs: number): void {
    this.starsLayer.children.forEach((child, i) => {
      const fill = child.children[1];
      if (!fill) return;
      const t = i < this.starsEarned ? Math.min(1, Math.max(0, (sinceMs - 560 - i * 200) / 260)) : 0;
      fill.visible = t > 0;
      fill.scale.set(outBack(t));
    });
  }

  /** Lay out the row of stars. Returns the height used. */
  private layoutStars(earned: number | undefined): number {
    for (const child of this.starsLayer.removeChildren()) child.destroy({ children: true });
    this.starsEarned = earned ?? 0;
    if (earned === undefined) return 0;
    for (let i = 0; i < 3; i++) {
      const node = star(17);
      node.position.set((i - 1) * 46, 20);
      this.starsLayer.addChild(node);
    }
    this.animateStars(this.reducedMotion ? Infinity : 0);
    return 44;
  }

  private refresh(world: World): void {
    const hostPaused = world.phase === 'paused' && world.coop?.follower === true;
    if (world.phase === 'playing' || world.phase === 'ready' || (world.phase === 'paused' && !hostPaused) || world.phase === 'briefing') {
      this.root.visible = false;
      this.shownKey = null;
      return;
    }
    // Menus are cheap to describe, so compare the content itself.
    const content = overlayContent(world, this.actions);
    const key = JSON.stringify(content);
    if (key === this.shownKey) return;
    this.shownKey = key;
    this.root.visible = content !== null;
    if (!content) return;

    this.title.text = content.title;
    this.body.text = content.lines.join('\n');
    this.body.visible = content.lines.length > 0;
    const bodyHeight = this.body.visible ? this.body.height + 12 : 0;
    const tilesHeight = this.layoutTiles(content.tiles ?? []);
    const teamHeight = this.layoutTeam(content.team ?? []);
    const chipsHeight = this.layoutChips(content.chips ?? []);
    const buttonsHeight = layoutButtons(
      this.buttonsLayer,
      content.buttons.map((b, i) => ({
        label: b.label,
        icon: b.icon,
        primary: i === 0 && b.id === 'confirm',
        onTap: () => (b.id === 'confirm' ? this.actions.onConfirm() : this.actions.onLink(b.id)),
      })),
      CARD_WIDTH - PAD * 2,
    );
    const circledHeight = this.layoutCircled(content.circled ?? [], content.circledLabel ?? t('overlay.circled'));
    this.note.text = content.note ?? '';
    this.note.visible = Boolean(content.note);
    const noteHeight = content.note ? this.note.height + 12 : 0;
    const handsHeight = this.layoutHands(layoutById(content.hands?.layout ?? world.layout.id), content.hands?.keys ?? [], content.hands?.redPen);
    this.gradeText.text = content.grade ?? '';
    this.gradeText.visible = Boolean(content.grade);
    const starsHeight = this.layoutStars(content.stars);
    const height =
      PAD +
      this.title.height +
      14 +
      starsHeight +
      bodyHeight +
      tilesHeight +
      teamHeight +
      chipsHeight +
      4 +
      circledHeight +
      handsHeight +
      noteHeight +
      8 +
      buttonsHeight +
      PAD;
    const left = (WORLD_WIDTH - CARD_WIDTH) / 2;
    const top = (WORLD_HEIGHT - height) / 2;
    const cx = WORLD_WIDTH / 2;

    this.card
      .clear()
      .roundRect(left + 6, top + 8, CARD_WIDTH, height, 14)
      .fill({ color: COLORS.desk, alpha: 0.25 })
      .roundRect(left, top, CARD_WIDTH, height, 14)
      .fill(COLORS.paper)
      .stroke({ width: 2, color: COLORS.ink });

    this.title.position.set(cx, top + PAD);
    this.starsLayer.position.set(cx, this.title.y + this.title.height + 6);
    this.body.position.set(cx, this.title.y + this.title.height + 14 + starsHeight);

    this.gradeText.position.set(left + CARD_WIDTH - 62, top + 52);
    this.tilesLayer.position.set(cx, this.body.y + bodyHeight);
    this.teamLayer.position.set(cx, this.tilesLayer.y + tilesHeight);
    this.chipsLayer.position.set(cx, this.teamLayer.y + teamHeight);
    this.circledLayer.position.set(cx, this.chipsLayer.y + chipsHeight);
    this.hands.position.set(cx, this.circledLayer.y + circledHeight);
    this.note.position.set(cx, this.hands.y + handsHeight);

    this.buttonsLayer.position.set(cx, this.circledLayer.y + 12 + circledHeight + handsHeight + noteHeight);
  }

  /**
   * The hands-on-keyboard picture for `keys`. Its size is known straight
   * away; the image itself appears once the SVG has decoded. Returns the
   * height used.
   */
  private layoutHands(layout: KeyboardLayout, keys: string[], redPen = true): number {
    if (keys.length === 0) {
      this.hands.visible = false;
      this.handsKey = '';
      return 0;
    }
    const art = themedHandsArt(layout, keys, { redPen });
    const width = HANDS_WIDTH;
    const height = Math.round((art.height / art.width) * width);
    this.hands.anchor.set(0.5, 0);
    this.hands.visible = true;
    if (this.handsKey === art.svg) {
      this.hands.setSize(width, height);
      return height + 10;
    }
    this.handsKey = art.svg;
    this.hands.texture = Texture.EMPTY;
    this.hands.setSize(width, height);
    // Decode at twice the drawn size so it stays sharp on high-density screens.
    const img = new Image(width * 2, height * 2);
    const scaled = art.svg.replace(`width="${art.width}" height="${art.height}"`, `width="${width * 2}" height="${height * 2}"`);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(scaled)}`;
    img
      .decode()
      .then(() => {
        if (this.handsKey !== art.svg) return;
        this.handsTexture?.destroy(true);
        this.handsTexture = Texture.from(img);
        this.hands.texture = this.handsTexture;
        this.hands.setSize(width, height);
      })
      .catch(() => {
        // The picture is a helper; the card still says which finger to use.
      });
    return height + 10;
  }

  /**
   * The numbers as a grid of boxes, three to a row (a short last row is
   * centred): a small label over a big value. Returns the height used.
   */
  private layoutTiles(tiles: StatTile[]): number {
    for (const child of this.tilesLayer.removeChildren()) child.destroy({ children: true });
    if (tiles.length === 0) return 0;
    const perRow = 3;
    const gap = 10;
    const w = (CARD_WIDTH - PAD * 2 - gap * (perRow - 1)) / perRow;
    const h = 66;
    tiles.forEach((tile, i) => {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, tiles.length - row * perRow);
      const col = i % perRow;
      const x = -(inRow * w + (inRow - 1) * gap) / 2 + col * (w + gap);
      const box = new Container();
      box.position.set(x, row * (h + gap));
      const label = new Text({
        text: tile.label.toUpperCase(),
        style: { fontFamily: TEXT_FONT, fontSize: 12, fontWeight: '700', letterSpacing: 1, fill: COLORS.inkLight },
      });
      label.anchor.set(0.5, 0);
      label.position.set(w / 2, 9);
      const value = new Text({ text: tile.value, style: { fontFamily: TEXT_FONT, fontSize: 26, fontWeight: '700', fill: COLORS.ink } });
      value.anchor.set(0.5, 0);
      value.position.set(w / 2, 26);
      if (value.width > w - 12) value.scale.set((w - 12) / value.width);
      box.addChild(new Graphics().roundRect(0, 0, w, h, 10).stroke({ width: 2, color: COLORS.ink }), label, value);
      this.tilesLayer.addChild(box);
    });
    const rows = Math.ceil(tiles.length / perRow);
    return rows * h + (rows - 1) * gap + 12;
  }

  /**
   * Co-op: a row per player, like the Speed Test together's card: their ink
   * drop and name, then their points, speed, accuracy and creatures caught.
   * Returns the height used.
   */
  private layoutTeam(rows: TeamRow[]): number {
    for (const child of this.teamLayer.removeChildren()) child.destroy({ children: true });
    if (rows.length === 0) return 0;
    const width = CARD_WIDTH - PAD * 2;
    const h = 34;
    rows.forEach((r, i) => {
      const row = new Container();
      row.y = i * h;
      const dot = new Graphics().circle(-width / 2 + 9, h / 2, 8).fill(badgeColor(r.badge));
      const name = new Text({
        text: r.you ? t('race.you', { name: r.name }) : r.name,
        style: { fontFamily: TEXT_FONT, fontSize: 17, fontWeight: r.you ? '700' : '600', fill: COLORS.ink },
      });
      name.anchor.set(0, 0.5);
      name.position.set(-width / 2 + 26, h / 2);
      const stats = new Text({
        text: t('overlay.team.stats', {
          score: formatNumber(r.score),
          wpm: formatNumber(Math.round(r.wpm)),
          accuracy: formatNumber(Math.round(r.accuracy * 100)),
          creatures: formatNumber(r.creatures),
        }),
        style: { fontFamily: TEXT_FONT, fontSize: 15, fill: COLORS.inkLight },
      });
      stats.anchor.set(1, 0.5);
      stats.position.set(width / 2, h / 2);
      // Long names and longer languages: the numbers keep their room, the name shrinks.
      const room = width - 26 - stats.width - 16;
      if (name.width > room) name.scale.set(Math.max(0.6, room / name.width));
      const rule = new Graphics().moveTo(-width / 2, h).lineTo(width / 2, h).stroke({ width: 1, color: COLORS.rule });
      row.addChild(rule, dot, name, stats);
      this.teamLayer.addChild(row);
    });
    return rows.length * h + 14;
  }

  /** Short news as highlighter pills, wrapped and centred. Returns the height used. */
  private layoutChips(chips: string[]): number {
    for (const child of this.chipsLayer.removeChildren()) child.destroy({ children: true });
    if (chips.length === 0) return 0;
    const gap = 8;
    const h = 30;
    const maxWidth = CARD_WIDTH - PAD * 2;
    const pills = chips.map((chip) => {
      const pill = new Container();
      const text = new Text({ text: chip, style: { fontFamily: TEXT_FONT, fontSize: 15, fontWeight: '600', fill: COLORS.ink } });
      if (text.width > maxWidth - 24) text.scale.set((maxWidth - 24) / text.width);
      text.anchor.set(0.5);
      const w = text.width + 24;
      text.position.set(w / 2, h / 2);
      pill.addChild(new Graphics().roundRect(0, 0, w, h, h / 2).fill(COLORS.highlighter), text);
      return { pill, w };
    });
    const rows: { pill: Container; w: number }[][] = [[]];
    let rowWidth = 0;
    for (const p of pills) {
      const row = rows[rows.length - 1]!;
      if (row.length > 0 && rowWidth + gap + p.w > maxWidth) {
        rows.push([p]);
        rowWidth = p.w;
      } else {
        row.push(p);
        rowWidth += (row.length > 1 ? gap : 0) + p.w;
      }
    }
    rows.forEach((row, r) => {
      const total = row.reduce((sum, p) => sum + p.w, 0) + gap * (row.length - 1);
      let x = -total / 2;
      for (const p of row) {
        p.pill.position.set(x, r * (h + gap));
        x += p.w + gap;
        this.chipsLayer.addChild(p.pill);
      }
    });
    return rows.length * (h + gap) + 4;
  }

  /** "Keys to watch:" with each key circled in red pen. Returns the height used. */
  private layoutCircled(keys: string[], labelText: string): number {
    for (const child of this.circledLayer.removeChildren()) child.destroy({ children: true });
    if (keys.length === 0) return 0;

    const label = new Text({ text: labelText, style: { fontFamily: TEXT_FONT, fontSize: 17, fill: COLORS.inkLight } });
    label.anchor.set(0, 0.5);
    const items: Container[] = [label];
    for (const key of keys) {
      const item = new Container();
      const glyphText = new Text({
        text: keyLabel(key),
        style: { fontFamily: TEXT_FONT, fontSize: 22, fontWeight: '700', fill: COLORS.ink },
      });
      glyphText.anchor.set(0.5);
      const rx = Math.max(18, glyphText.width / 2 + 12);
      // A clean red circle, like a teacher's pen mark.
      const ring = new Graphics().ellipse(0, 0, rx, 18).stroke({ width: 2.5, color: COLORS.margin });
      item.addChild(ring, glyphText);
      items.push(item);
    }

    const gap = 22;
    const widths = items.map((item, i) => (i === 0 ? item.width : item.width));
    const total = widths.reduce((sum, w) => sum + w, 0) + gap * (items.length - 1);
    let x = -total / 2;
    items.forEach((item, i) => {
      // Labels are anchored at their left edge, circles at their center.
      item.position.set(i === 0 ? x : x + widths[i]! / 2, 22);
      x += widths[i]! + gap;
      this.circledLayer.addChild(item);
    });
    return 52;
  }


}
