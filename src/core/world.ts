/**
 * Pure game state and simulation. No rendering or DOM code lives here, so it
 * can be unit tested directly (REQUIREMENTS §7).
 */
import { createContentSource, type ContentSource } from '../content/contentSource';
import type { KeyboardLayout } from '../content/layouts/types';
import { US_QWERTY } from '../content/layouts/us-qwerty';
import { apprenticeKeys, apprenticePlan, easeDifficulty, easeForBeginners, bossFor, easeAfterLosses, effectiveChapter, finaleBosses, type GameMode, isFinale, newKeysFor } from './campaign';
import {
  DEFAULT_DIFFICULTY,
  DEFAULT_KEYS,
  DIFFICULTY_PROFILES,
  DIFFICULTY_RULES,
  GAME_CONFIG,
  OPEN_DIFFICULTIES,
  bossEaseScale,
  paceEaseScale,
  bottleParams,
  chapterPlan,
  pageParams,
  sprinkleChances,
  type BossKind,
  type Difficulty,
  type PageParams,
  type TargetKind,
} from './config';
import { bossToCome, costsBossInk, spawnBoss as spawnBossOf, stepBosses } from './bosses';
import { ABILITIES, abilityCost, type AbilityId, type ActiveAbility } from './abilities';
import { guidedSpawn, pendingBriefings, pendingNote, type MechanicId } from './mechanics';
import { heldBack } from './pushBack';
import { seeded } from './rng';
import { demandCpm, meanWordChars, nextComfort, nextTypingCpm, wordPaceScale } from './wordPace';
import { createStats, type Stats } from './stats';
import { charAt } from './text';
import { breakTeamCombos, byPlayers, coopPlayers, resetTeam, stepCoop, teamChance, type Coop, type PlayerState } from './coop';
import { endPals, stepPals, type Pal } from './penPals';

/** Logical play-field size. The renderer scales this to fit the window. */
export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

/** The red margin line the Nib defends (DESIGN §2). */
export const MARGIN_X = 140;

/** Squid ink over a lane (see World.smudges). */
export interface Smudge {
  lane: number;
  ms: number;
  x: number;
  fromX: number;
  fromY: number;
}

/** Ruled-line spacing on the page. Targets travel along these lines. */
export const LINE_SPACING = 48;
export const FIRST_LINE_Y = 120;

/** Targets spawn just off the right edge. */
export const SPAWN_X = WORLD_WIDTH + 80;

export interface Target {
  id: number;
  kind: TargetKind;
  text: string;
  /**
   * How many characters of `text` have been typed correctly. For Run-ons,
   * the length of the correct start of the buffer.
   */
  typed: number;
  /**
   * Buffer-mode targets (Run-ons) only: the text as currently
   * typed or edited. The target is done when it equals `text`.
   */
  buffer?: string;
  /** Buffer-mode targets only: cursor position in the buffer. */
  cursor?: number;
  /**
   * Completions still needed: 1 normally, 2 for crimson, 3 for violet. Each
   * completion but the last brings a fresh payload on the same creature.
   */
  lives: number;
  /** Invisible ink: the text stays hidden until the creature crosses `revealX`. */
  ghost: boolean;
  /** Ghosts only: the x at which the text appears (see GAME_CONFIG.variants.revealAt). */
  revealX?: number;
  /** Lives the creature started with (when more than 1), which keeps its words short. */
  maxLives?: number;
  /** Part of a chapter's boss (see bosses.ts). */
  boss?: boolean;
  /** Which boss this is part of. */
  bossKind?: BossKind;
  /** Squid tentacles and Doubler parts: the id of the boss's main target. */
  partOf?: number;
  /** Squid tentacles: their place in the boss (0 = first). */
  partIndex?: number;
  /** Squid tentacle: how far right of the body it holds, so it stays attached as the body moves. */
  partDx?: number;
  /** Held still this much longer by the last correct key (M39, core/pushBack.ts). */
  stallMs?: number;
  /** Still to slide back to the right after a word was finished on it (crimson, violet). */
  knockPx?: number;
  /** Squid body: how many tentacles it started with (one bubble segment each). */
  guards?: number;
  /** Squid tentacle: time to the next squirt. The Spill: to its next drip (ms). */
  bossTimerMs?: number;
  /** The Spill: how many drips it has dropped (numbers them, for seeded pages). */
  dripped?: number;
  /** A blank Carbon Copy: its letters are hidden until typed (typed from memory). A wrong key shows them. */
  memory?: boolean;
  /** Vanishing Ink: letters before this index have seeped back into view (beyond those typed). */
  seepTo?: number;
  /** Vanishing Ink: slips on its current word (enough of them shows the whole word). */
  slips?: number;
  /** The Night Writer: how long its lure has been swinging (sets where it is). */
  lureMs?: number;
  /** An ink bottle: typing it restores ink, and it costs nothing if it gets away. */
  bottle?: boolean;
  /** Current position (left edge of the target body). */
  x: number;
  y: number;
  lane: number;
  /** Position at the previous step, for render interpolation. */
  prevX: number;
  /** Horizontal speed in logical pixels per second. */
  speed: number;
  /** Still rushing in from the right edge (GAME_CONFIG.entry); cleared once fully on the page. */
  entering?: boolean;
  /** Co-op (M45b): a team creature's word, which only this player can type. */
  owner?: string;
  /** Co-op: the team creature this word belongs to (its first word's id). Its words move as one. */
  team?: number;
}

/**
 * - ready: on the menus. intro: an Apprentice chapter's "new keys" card.
 * - briefing: a card explaining mechanics that are new on the page about to start.
 * - notebookComplete: the last Apprentice chapter is done.
 */
export type GamePhase = 'ready' | 'intro' | 'briefing' | 'playing' | 'paused' | 'pageCleared' | 'gameOver' | 'notebookComplete';

/** Things that happened this frame, for the renderer to animate. */
export type GameEvent =
  | { type: 'locked'; targetId: number }
  /** The locked target changed. `shot`: a correct character landed on it. */
  | { type: 'progress'; targetId: number; shot: boolean }
  /** A target was finished. `blotted`: by the Blotter rather than by typing. */
  | { type: 'destroyed'; target: Target; points: number; blotted?: boolean }
  /** A crimson or violet creature lost a life and got a new payload. */
  | { type: 'hit'; target: Target; points: number }
  /** The first creature to come close to the margin got the margin note (M39). */
  | { type: 'marginNote'; target: Target }
  /** A crimson or violet creature started sliding back (M39), from `fromX`. */
  | { type: 'knockback'; target: Target; fromX: number }
  /** A boss appeared (its main target). */
  | { type: 'boss'; target: Target }
  /** A Doubler part was beaten and split in two. */
  | { type: 'split'; target: Target }
  /** The Spill dripped a drip behind it. */
  /** A boss brought a creature out of itself (`drip`): a Spill drip, a Night Writer's Scrawler, a Doubler copy. */
  | { type: 'bossSpawn'; target: Target; drip: Target }
  /** Co-op: a team creature came onto the page (its first word). */
  | { type: 'teamSpawned'; target: Target }
  /** Co-op: a first letter found nothing because a teammate had just taken that creature; it cost nothing. */
  | { type: 'clashForgiven'; key: string }
  /** Co-op: the last word of a team creature was typed, for a bonus. */
  | { type: 'teamDone'; target: Target; points: number }
  /** The last of a boss was beaten. */
  | { type: 'bossDefeated'; target: Target }
  /** This boss page runs slower than normal (`scale` of normal speed), after lost tries in a row. */
  | { type: 'bossEased'; scale: number }
  /** This Learn to Type page runs slower than normal (`scale`), after lost pages (`paceEase`). */
  | { type: 'paceEased'; scale: number }
  /** A Squid tentacle squirted ink over a lane. */
  | { type: 'squirt'; target: Target; lane: number }
  /** A clean run of keys earned an ability charge. */
  | { type: 'charged'; charges: number }
  /** An active ability was fired. */
  | { type: 'ability'; id: ActiveAbility }
  /** A timed ability (Paperweight, Highlighter) wore off. */
  | { type: 'abilityEnded'; id: ActiveAbility }
  /** A passive ability is ready: the Eraser re-armed, or Blotting paper was earned. */
  | { type: 'passiveReady'; id: 'eraser' | 'blottingPaper' }
  /** A newly taught creature arrived for its guided first try. */
  | { type: 'guide'; id: MechanicId; target: Target }
  /** A power's first try: the page slows and asks for its key (`World.powerTry`). */
  | { type: 'powerTry'; id: ActiveAbility }
  /** The Eraser forgave a wrong key. */
  | { type: 'eraserUsed'; key: string; targetId: number | null }
  /** Blotting paper soaked up a creature at the margin. */
  | { type: 'shieldUsed'; target: Target }
  | { type: 'marginHit'; target: Target; inkLost: number }
  /** A wrong key, and what it cost. */
  | { type: 'error'; key: string; targetId: number | null; pointsLost: number; inkLost: number }
  /** Ink came back: from a clean run of keys, or from an ink bottle. */
  | { type: 'inkRestored'; amount: number; source: 'streak' | 'bottle'; target?: Target }
  /** An ink bottle came onto the page. */
  | { type: 'bottleSpawned'; target: Target }
  /** An ink bottle got away. */
  | { type: 'bottleMissed'; target: Target }
  /** The score multiplier went up a step. */
  | { type: 'comboStep'; multiplier: number }
  /** A run long enough to have raised the multiplier was broken. `was`: its length. */
  | { type: 'comboBroken'; was: number }
  | { type: 'phase'; phase: GamePhase }
  /** The page was restarted or abandoned: clear effects and stains. */
  | { type: 'reset' };

/** Ink and notebook stats as they were when a page or chapter began. */
export interface StartSnapshot {
  /** Page (within the chapter) the snapshot was taken at. */
  pageIndex: number;
  ink: number;
  stats: Stats;
  /** Ability charges and held passives at that moment. */
  charges: number;
  eraser: boolean;
  shield: boolean;
}

export interface PageState {
  /** 0-based chapter (level) index. */
  chapter: number;
  /** 0-based page (wave) index within the chapter. */
  index: number;
  /** Pages in this chapter. */
  pageCount: number;
  /** This page has a boss to spawn: the last page of a chapter (bossFor in campaign.ts). */
  hasBoss: boolean;
  /** Which boss, when `hasBoss`. */
  bossKind: BossKind | null;
  bossSpawned: boolean;
  params: PageParams;
  spawned: number;
  /** Run-ons sprinkled into this page so far. */
  sprinkled: number;
  /** An ink bottle has crossed this page (at most one per page). */
  bottleSpawned: boolean;
  /** The boss on this page runs slower after lost tries (the `bossEased` event has been sent). */
  eased?: boolean;
  /** A Learn to Type word page: letters it sends per minute at normal speed (core/wordPace.ts). */
  demandCpm?: number;
  /** Real time with words on this page, for the player's typing speed (core/wordPace.ts). */
  busyMs?: number;
  /** Counts down to the next spawn. */
  spawnTimerMs: number;
  /**
   * A boss page brings only its boss (and whatever the boss brings), so its
   * progress is the boss's words: how many are typed, and how many it takes
   * (set when it arrives: the Spill 3, the Squid 5, the Doubler 13).
   */
  bossWords?: number;
  bossTotal?: number;
  /** The Finale: the bosses still to come after this one, and the time until the next arrives. */
  finale?: { next: BossKind[]; gapMs: number };
  /** Carbon Copy: the word being stamped, how many copies so far, and the time to the next one. */
  carbon?: { word: string; stamped: number; timerMs: number; root: number | null };
}

/**
 * How many things a page asks of the player, for its progress and grade:
 * its creatures, or on a boss page (which has none of its own) the boss's words.
 */
export function pageTotal(page: Pick<PageState, 'params' | 'hasBoss' | 'bossTotal'>): number {
  return page.hasBoss && page.params.size === 0 ? (page.bossTotal ?? 0) : page.params.size;
}

/** How far through its total (pageTotal) a page is. */
export function pageDone(page: Pick<PageState, 'params' | 'hasBoss' | 'bossWords'>, cleared: number): number {
  return page.hasBoss && page.params.size === 0 ? (page.bossWords ?? 0) : cleared;
}

export interface World {
  /**
   * 'ready' is the new-notebook screen, where difficulty is chosen.
   */
  phase: GamePhase;
  /** Campaign difficulty of the notebook being played. */
  difficulty: Difficulty;
  /** Highlighted option on the new-notebook screen. */
  selectedDifficulty: Difficulty;
  /** What the new-notebook screen offers, in order (keys 1–N): `OPEN_DIFFICULTIES`, plus The Snob once unlocked. */
  pickable: readonly Difficulty[];
  /** Phase to return to when unpausing. */
  resumePhase: GamePhase;
  page: PageState;
  targets: Target[];
  /** Target receiving keystrokes, if any. */
  lockedId: number | null;
  ink: number;
  maxInk: number;
  /** Ink refilled for the chapter just completed (shown on the overlay). */
  inkRefilled: number;
  /** Ink lost on this page, to creatures reaching the margin and to wrong keys (for why a page was lost, grade.ts lossReason). */
  inkLost: { leaks: number; mistakes: number };
  /** Stats for the whole notebook (campaign). */
  stats: Stats;
  /** Stats for the current page only. */
  pageStats: Stats;
  /** Taken when the current page began, for "Restart page". */
  pageStart: StartSnapshot;
  /** Taken when the current chapter began, for "Retry chapter". */
  chapterStart: StartSnapshot;
  /** Drained by the renderer each frame. */
  events: GameEvent[];
  /** Characters to build targets from (the player's Type Case). */
  keys: readonly string[];
  /** Supplies drip characters and Scrawler words for those keys. */
  content: ContentSource;
  /** Apprentice (the course) or Practice (free key choice, endless). */
  mode: GameMode;
  /** The player's keyboard layout: which keys the Apprentice teaches, and where they are. */
  layout: KeyboardLayout;
  /**
   * Builds content for a key set, with `focus` keys appearing more often.
   * The Apprentice campaign uses it to switch keys between chapters.
   */
  makeContent: (keys: readonly string[], focus: readonly string[], course?: boolean) => ContentSource;
  /** Show a briefing before a page that has something new (off unless the app turns it on). */
  tips: boolean;
  /** Mechanics this player has already been shown. */
  seenMechanics: readonly string[];
  /** While in the briefing phase: what the card explains. */
  briefing: MechanicId[];
  /**
   * Guided first try: the newly taught creature is sent alone and slowed, and
   * nothing else spawns until it has been dealt with.
   */
  guide: { id: MechanicId; targetId: number | null; spawned: boolean } | null;
  /**
   * A power's first try, set up by its card: `askedMs` is null until enough
   * creatures are on the page, then counts the real time spent asking for its
   * key while the page crawls (GAME_CONFIG.abilities.try). Cleared once used.
   */
  powerTry: { id: ActiveAbility; askedMs: number | null } | null;
  /** The creature carrying the margin note (M39), shown once ever, or null. */
  marginNote: number | null;
  /** Correct keys since the last mistake, leak or streak refill (GAME_CONFIG.recovery.streak). */
  cleanRun: number;
  /** Abilities this player has unlocked (see abilities.ts). Everything, unless the app says otherwise. */
  abilities: readonly AbilityId[];
  /** Ability charges ready to spend (GAME_CONFIG.abilities). */
  charges: number;
  /** Correct keys in a row toward the next charge. */
  chargeRun: number;
  /** The Eraser is armed: the next wrong key is forgiven. */
  eraser: boolean;
  /** Correct keys in a row toward re-arming the Eraser. */
  eraserRun: number;
  /** Time left after the Eraser was used in which wrong keys are quietly ignored (ms). */
  eraserGraceMs: number;
  /** A dead key's accent waiting for its letter (`^` before `e`), shown by the Nib; null when none. */
  pendingAccent: string | null;
  /** Forgiving accents (the player's setting): a plain letter counts for its accented one (e for é). */
  forgivingAccents: boolean;
  /** In an accent chapter, the letters it teaches (for the HUD). */
  accentLetters: readonly string[];
  /**
   * The last miss on an accented letter: that creature shows how to type it
   * while the letter is still next (render/renderer.ts). `key` is what was pressed.
   */
  accentHint: { targetId: number; char: string; key: string } | null;
  /**
   * Lanes a Squid has squirted ink over: their words are hidden for `ms`
   * more. The ink landed at `x`, squirted from (`fromX`, `fromY`).
   */
  smudges: Smudge[];
  /** Blotting paper is held: the next creature to reach the margin is soaked up. */
  shield: boolean;
  /** Blotting paper was earned on the page just cleared (shown on the graded page). */
  shieldEarned: boolean;
  /** Time left on the Paperweight (creatures crawl) and the Highlighter (ghosts shown, double points). */
  slowMs: number;
  highlightMs: number;
  /** How fast the game runs: 1, or slower while the ability wheel is open (set by the app). */
  timeScale: number;
  /** Lost tries in a row at the current boss; boss pages run slower as it grows (`bossEase`). */
  bossLosses: number;
  /**
   * Learn to Type's slowdown: one more for each ordinary page lost, fewer for
   * each chapter cleared (`paceEase`). src/main.ts keeps it in the save.
   */
  paceLosses: number;
  /** Learn to Type: lost tries in a row at this ordinary page; it eases after a few (`easeAfterLosses`). Reset when a page is cleared. */
  streakLosses: number;
  /**
   * Learn to Type: how fast the player types on word pages, in correct keys
   * per minute (0 = not measured yet). Word pages run slower to fit it
   * (`wordPace`). src/main.ts keeps it in the save.
   */
  typingCpm: number;
  /**
   * Learn to Type: steps of extra headroom on word pages, earned by clearing
   * them comfortably (core/wordPace.ts `nextComfort`, milestone 55). src/main.ts keeps it in the save.
   */
  wordComfort: number;
  /** Time left on Pen Pals (core/penPals.ts), and the helpers typing meanwhile. */
  palsMs: number;
  pals: Pal[];
  /** While a Pen Pal's key is applied (penPals.ts asPal): who, and the player's own fields put aside. */
  palTurn: { id: string; stash: PlayerState } | null;
  /** Use every `laneStep`-th ruled line (2 for large text). */
  laneStep: number;
  /** Size of targets on screen, for spacing them (matches the text-size setting). */
  targetScale: number;
  nextId: number;
  /** Injected so tests are deterministic. Returns [0, 1). */
  random: () => number;
  /**
   * Set on a seeded page (the Daily Page): what comes onto the page is drawn
   * from it (see rngFor), so every player meets the same words in the same
   * order. Null otherwise.
   */
  seed: number | null;
  /** The Daily Page being played (id = its number), or null. `counted` until its result is recorded. */
  daily: { id: number; counted: boolean } | null;
  /** A friend's score to beat, from a challenge link (core/challenge.ts), or null. */
  challenge: { score: number; name: string | null } | null;
  /** Co-op Free Play (M45b, core/coop.ts): the teammates, or null when playing alone. */
  coop: Coop | null;
}

/**
 * Randomness for one decision about what comes onto the page. On a seeded
 * page each decision gets its own stream from the seed and `salt`, so how
 * the player plays (which can add bottles or re-rolls) never shifts what
 * comes next. Otherwise it's just `world.random`.
 */
export function rngFor(world: Pick<World, 'seed' | 'random'>, ...salt: readonly (string | number)[]): () => number {
  return world.seed === null ? world.random : seeded(world.seed, ...salt);
}

/**
 * Ruled lines that targets can travel on. With `step` 2, only every other
 * line is used, leaving room for larger text (REQUIREMENTS §10).
 */
export function laneCount(step = 1): number {
  return Math.floor((WORLD_HEIGHT - FIRST_LINE_Y - LINE_SPACING) / (LINE_SPACING * step));
}

export function laneY(lane: number, step = 1): number {
  return FIRST_LINE_Y + lane * LINE_SPACING * step;
}

function pick<T>(items: readonly T[], random: () => number): T {
  const item = items[Math.floor(random() * items.length)];
  if (item === undefined) throw new Error('pick() from empty list');
  return item;
}

export function createPage(
  difficulty: Difficulty,
  chapter: number,
  index: number,
  content?: Pick<ContentSource, 'supports'> & Partial<Pick<ContentSource, 'keys' | 'poolSize'>>,
  mode: GameMode = 'practice',
  /** Shifts which boss comes (the Daily Page's number, so it changes day to day). */
  bossTurn = 0,
  /**
   * Co-op Free Play (M45b): how many play (0 or 1 alone). Together there are
   * no drip pages (a drip takes one key, so a lock can't keep two players off
   * the same one; Scrawler pages take their place), and pages hold more creatures (M45d).
   */
  players = 0,
): PageState {
  const apprentice = mode === 'apprentice';
  const accents = mode === 'accents';
  // Digits and symbols get their own Free Write pages when there are enough
  // of them (GAME_CONFIG.symbolPages); otherwise drips use every key.
  const separate =
    !apprentice &&
    !accents &&
    content?.poolSize !== undefined &&
    content.poolSize('letters') > 0 &&
    content.poolSize('symbols') >= GAME_CONFIG.symbolPages.minKeys;
  const fullPlan = apprentice
    ? apprenticePlan(chapter)
    : accents
      ? GAME_CONFIG.accents.plan
      : mode === 'daily'
        ? GAME_CONFIG.daily.plan
        : chapterPlan(chapter);
  const solo = separate ? fullPlan : fullPlan.filter((kind) => kind !== 'symbols');
  const together = players > 1 && !apprentice && !accents;
  const plan = together ? solo.filter((kind) => kind !== 'symbols').map((kind) => (kind === 'drip' ? 'blotling' : kind)) : solo;
  const canUse = content ? (kind: TargetKind) => content.supports(kind) : undefined;
  let params: PageParams;
  if (apprentice || accents) {
    // The Apprentice climbs a gentler curve, with extra easing for beginners,
    // and harder difficulties blend in over the first chapters. Accent
    // chapters are all paced like one gentle Apprentice chapter.
    const course = accents ? GAME_CONFIG.accents.paceChapter : chapter;
    const eff = effectiveChapter(course);
    let raw = pageParams(difficulty, eff, index, canUse, plan);
    if (DIFFICULTY_PROFILES[difficulty].speed > 1) raw = easeDifficulty(raw, pageParams('normal', eff, index, canUse, plan), course);
    params = { ...easeForBeginners(raw, course), sprinkles: sprinkleChances(raw.kind, course, true, canUse) };
  } else {
    params = pageParams(difficulty, chapter, index, canUse, plan);
  }
  if (!separate) params.pool = 'all';
  // Never more targets than keys to tell them apart by their first letter.
  const keyCount = params.pool === 'all' ? content?.keys?.length : content?.poolSize?.(params.pool);
  if (together) {
    const extra = players - 1;
    params.size = Math.round(params.size * (1 + GAME_CONFIG.coop.sizePerPlayer * extra));
    params.maxOnScreen += GAME_CONFIG.coop.onScreenPerPlayer * extra;
  }
  if ((params.kind === 'drip' || params.kind === 'blotling') && keyCount) {
    const { keysMinus, min } = GAME_CONFIG.targetsPerKeys;
    params.maxOnScreen = Math.min(params.maxOnScreen, Math.max(min, keyCount - keysMinus));
  }
  const boss = index === plan.length - 1 ? bossFor(mode, chapter, bossTurn) : null;
  // A boss page is the boss alone: no ordinary creatures (the Spill's drips and the Doubler's copies are its own).
  if (boss !== null) params.size = 0;
  return {
    chapter,
    index,
    pageCount: plan.length,
    hasBoss: boss !== null,
    bossKind: boss,
    ...(boss !== null && isFinale(mode, chapter) ? { finale: { next: finaleBosses(mode).slice(1), gapMs: 0 } } : {}),
    bossSpawned: false,
    params,
    spawned: 0,
    sprinkled: 0,
    bottleSpawned: false,
    bossWords: 0,
    bossTotal: 0,
    // Spawn the first target right away.
    spawnTimerMs: 0,
  };
}

/** True on the last page of a chapter. */
export function isLastPageOfChapter(page: PageState): boolean {
  return page.index >= page.pageCount - 1;
}

export interface WorldOptions {
  random?: () => number;
  /** Ignored when `content` is given (its keys are used). */
  keys?: readonly string[];
  content?: ContentSource;
  difficulty?: Difficulty;
  makeContent?: (keys: readonly string[], focus: readonly string[], course?: boolean) => ContentSource;
  /** Abilities unlocked (default: all of them). */
  abilities?: readonly AbilityId[];
  /** The player's keyboard layout (default US QWERTY). */
  layout?: KeyboardLayout;
}

export function createWorld(options: WorldOptions = {}): World {
  const content = options.content ?? createContentSource({ keys: options.keys ?? DEFAULT_KEYS });
  const difficulty = options.difficulty ?? DEFAULT_DIFFICULTY;
  return {
    phase: 'ready',
    difficulty,
    selectedDifficulty: difficulty,
    pickable: OPEN_DIFFICULTIES,
    resumePhase: 'ready',
    page: createPage(difficulty, 0, 0, content),
    targets: [],
    lockedId: null,
    coop: null,
    ink: GAME_CONFIG.maxInk,
    maxInk: GAME_CONFIG.maxInk,
    inkRefilled: 0,
    inkLost: { leaks: 0, mistakes: 0 },
    stats: createStats(),
    pageStats: createStats(),
    pageStart: { pageIndex: 0, ink: GAME_CONFIG.maxInk, stats: createStats(), charges: 0, eraser: false, shield: false },
    chapterStart: { pageIndex: 0, ink: GAME_CONFIG.maxInk, stats: createStats(), charges: 0, eraser: false, shield: false },
    events: [],
    keys: content.keys,
    content,
    mode: 'practice',
    layout: options.layout ?? US_QWERTY,
    makeContent: options.makeContent ?? ((keys) => createContentSource({ keys })),
    tips: false,
    seenMechanics: [],
    briefing: [],
    guide: null,
    powerTry: null,
    marginNote: null,
    cleanRun: 0,
    // The Snob has no powers at all (DIFFICULTY_RULES).
    abilities: DIFFICULTY_RULES[difficulty].powers ? (options.abilities ?? ABILITIES) : [],
    charges: 0,
    chargeRun: 0,
    eraser: false,
    eraserRun: 0,
    eraserGraceMs: 0,
    pendingAccent: null,
    forgivingAccents: false,
    accentLetters: [],
    accentHint: null,
    smudges: [],
    shield: false,
    shieldEarned: false,
    slowMs: 0,
    highlightMs: 0,
    timeScale: 1,
    bossLosses: 0,
    paceLosses: 0,
    streakLosses: 0,
    typingCpm: 0,
    wordComfort: 0,
    palsMs: 0,
    pals: [],
    palTurn: null,
    laneStep: 1,
    targetScale: 1,
    nextId: 1,
    random: options.random ?? Math.random,
    seed: null,
    daily: null,
    challenge: null,
  };
}

/** A page of the notebook being played, in its mode (and, on the Daily Page, with its boss). */
export function pageFor(world: World, chapter: number, index: number): PageState {
  const page = createPage(world.difficulty, chapter, index, world.content, world.mode, world.daily?.id ?? 0, coopPlayers(world).length);
  // A lost Learn to Type page comes back gentler with each try (GAME_CONFIG.apprentice.streakEase).
  if (keepsPace(world) && !page.hasBoss && world.streakLosses > 0) page.params = easeAfterLosses(page.params, world.streakLosses);
  // A Learn to Type word page keeps to the player's typing speed (core/wordPace.ts).
  if (pacesWords(world, page)) {
    const meanChars = meanWordChars(world.content, page.params.complexity, chapter, index);
    page.demandCpm = demandCpm(page.params, meanChars);
  }
  return page;
}

/** Load the keys for an Apprentice chapter, its new keys weighted up. */
export function useApprenticeKeys(world: World, chapter: number): void {
  // `course`: Learn to Type's own content, with part two's word-page extras (milestone 53b).
  world.content = world.makeContent(apprenticeKeys(world.layout, chapter), newKeysFor(world.layout, chapter), true);
  world.keys = world.content.keys;
}

/**
 * Switch to a new key set (from the Type Case). Only allowed on the
 * new-notebook screen; the next notebook uses it.
 */
export function setContent(world: World, content: ContentSource): void {
  if (world.phase !== 'ready') return;
  world.content = content;
  world.keys = content.keys;
}

/**
 * Switch keys between two pages of a notebook ("Ready for more?", M29): the
 * next page and everything after it use `content`. Only on the menu or a
 * page-cleared card, never mid-page.
 */
export function switchKeys(world: World, content: ContentSource): void {
  if (world.phase !== 'ready' && world.phase !== 'pageCleared') return;
  world.content = content;
  world.keys = content.keys;
}

/** Does every page start with a full ink well? Learn to Type's do (`apprentice.fullInkEachPage`). */
export function fillsInkEachPage(world: Pick<World, 'mode'>): boolean {
  return world.mode === 'apprentice' && GAME_CONFIG.apprentice.fullInkEachPage;
}

/**
 * Remember how things stood as a page begins, so it can be restarted (and,
 * on a chapter's first page, so the chapter can be retried).
 */
export function markPageStart(world: World): void {
  const snapshot: StartSnapshot = {
    pageIndex: world.page.index,
    ink: world.ink,
    stats: structuredClone(world.stats),
    charges: world.charges,
    eraser: world.eraser,
    shield: world.shield,
  };
  world.pageStart = snapshot;
  if (world.page.index === 0) world.chapterStart = structuredClone(snapshot);
}

export function setPhase(world: World, phase: GamePhase): void {
  if (world.phase === phase) return;
  world.phase = phase;
  world.events.push({ type: 'phase', phase });
}

/**
 * Begin the page that's set up: first a briefing if it holds anything the
 * player hasn't been shown, otherwise straight into play.
 */
export function beginPage(world: World): void {
  world.guide = null;
  world.powerTry = null;
  world.marginNote = null;
  world.eraserGraceMs = 0;
  world.smudges = [];
  // No briefing cards or guided tries in co-op (M45c): one player's card would stop everyone's page.
  const tips = world.tips && !world.coop;
  world.briefing = tips ? pendingBriefings(world, world.seenMechanics) : [];
  // A tougher creature with no card: its guided try's note teaches it, unless the card brings its own creature.
  const note = tips && !world.briefing.some((id) => guidedSpawn(id)) ? pendingNote(world, world.seenMechanics) : null;
  if (note) {
    world.guide = { id: note, targetId: null, spawned: false };
    world.seenMechanics = [...world.seenMechanics, note];
  }
  setPhase(world, world.briefing.length > 0 ? 'briefing' : 'playing');
}

/** Start a fresh notebook, keeping the same object (and its key set). */
export function resetWorld(world: World, difficulty: Difficulty = world.difficulty): void {
  const fresh = createWorld({
    random: world.random,
    content: world.content,
    difficulty,
    makeContent: world.makeContent,
    abilities: world.abilities,
    layout: world.layout,
  });
  fresh.nextId = world.nextId;
  fresh.mode = world.mode;
  fresh.laneStep = world.laneStep;
  fresh.targetScale = world.targetScale;
  fresh.tips = world.tips;
  fresh.seenMechanics = world.seenMechanics;
  fresh.coop = world.coop;
  fresh.pickable = world.pickable;
  Object.assign(world, fresh);
  resetTeam(world);
}

/**
 * How much bigger than usual a target is drawn: a boss's main body is big,
 * a crimson Doubler part a little bigger, Squid tentacles and plain Doubler parts normal size.
 */
export function sizeScale(target: Partial<Pick<Target, 'boss' | 'bossKind' | 'partOf' | 'maxLives'>>): number {
  const s = GAME_CONFIG.boss.scale;
  if (!target.boss) return 1;
  // Carbon Copy's copies are all the same size, the first included.
  if (target.bossKind === 'carbon') return s.part;
  if (target.partOf === undefined) return s.main;
  // A Doubler copy keeps the size it came in at: crimson ones a little bigger than plain ones.
  return target.bossKind === 'doubler' && (target.maxLives ?? 1) > 1 ? s.half : s.part;
}

/**
 * Rough on-page width of a target, for spacing. Matches the renderer's
 * shapes closely enough without depending on font measurement.
 */
export function estimateWidth(
  target: Pick<Target, 'kind' | 'text' | 'buffer'> & Partial<Pick<Target, 'boss' | 'bossKind' | 'partOf' | 'maxLives'>>,
  baseScale = 1,
): number {
  const scale = baseScale * sizeScale(target);
  if (target.kind === 'drip') return 58 * scale;
  const length = Math.max([...target.text].length, [...(target.buffer ?? '')].length);
  return (36 + 17 * length) * scale;
}

/**
 * The first time any creature comes close to the margin, it carries a note
 * saying not to let it cross (M39). Once ever, like the other tips.
 */
function noteTheMargin(world: World): void {
  if (!world.tips || world.marginNote !== null || world.seenMechanics.includes('margin')) return;
  const near = world.targets.find((t) => !t.bottle && !t.entering && t.x < MARGIN_X + GAME_CONFIG.marginNotePx);
  if (!near) return;
  world.marginNote = near.id;
  world.seenMechanics = [...world.seenMechanics, 'margin'];
  world.events.push({ type: 'marginNote', target: near });
}

/** The whole creature has crossed the red margin: its right edge is past the line. */
export function pastMargin(target: Pick<Target, 'x' | 'kind' | 'text' | 'buffer'> & Partial<Pick<Target, 'boss' | 'bossKind' | 'partOf' | 'maxLives'>>, baseScale = 1): boolean {
  return target.x + estimateWidth(target, baseScale) <= MARGIN_X;
}

/**
 * One step of a target rushing in (GAME_CONFIG.entry): fast while far from
 * where its whole text shows, braking smoothly as it gets there, and never
 * closer than `gapPx` behind the target ahead in its lane (it follows that
 * one in if there isn't room yet). The Paperweight doesn't slow this part.
 */
function enter(world: World, target: Target, dt: number): void {
  const { speed, brakePerSec, marginPx, gapPx } = GAME_CONFIG.entry;
  const visibleX = WORLD_WIDTH - marginPx - estimateWidth(target, world.targetScale);
  if (target.x <= visibleX + 0.5) {
    target.entering = false;
    target.x -= target.speed * dt;
    return;
  }
  let leaderX = -Infinity;
  for (const other of world.targets) {
    if (other === target || other.lane !== target.lane || other.x >= target.x) continue;
    leaderX = Math.max(leaderX, other.x + estimateWidth(other, world.targetScale) + gapPx);
  }
  const goal = Math.max(visibleX, leaderX);
  const v = Math.min(speed, Math.max(target.speed, (target.x - goal) * brakePerSec));
  target.x = Math.min(target.x, Math.max(goal, target.x - v * dt));
}

/** Lanes whose most recent target has moved far enough in to make room. */
function freeLanes(world: World): number[] {
  const busy = new Set(
    world.targets
      .filter((t) => t.x + estimateWidth(t, world.targetScale) > SPAWN_X - GAME_CONFIG.laneGapPx)
      .map((t) => t.lane),
  );
  const lanes: number[] = [];
  for (let lane = 0; lane < laneCount(world.laneStep); lane++) if (!busy.has(lane)) lanes.push(lane);
  return lanes;
}

/** Ghost text shows once the creature crosses an x somewhere in this range. */
export const GHOST_REVEAL_MIN_X = WORLD_WIDTH * GAME_CONFIG.variants.revealAt.min;
export const GHOST_REVEAL_MAX_X = WORLD_WIDTH * GAME_CONFIG.variants.revealAt.max;

/** A reveal point off the right edge: the ghost's text shows from the start. */
export const REVEALED_X = SPAWN_X + 10_000;

/** Where a ghost's text appears: `roll` in [0, 1) picks a point in the reveal range. */
export function ghostRevealX(roll: number): number {
  return GHOST_REVEAL_MIN_X + (GHOST_REVEAL_MAX_X - GHOST_REVEAL_MIN_X) * roll;
}

/** Where this target's text appears (ghosts without a rolled point use the far end of the range). */
export function revealXOf(target: Pick<Target, 'revealX'>): number {
  return target.revealX ?? GHOST_REVEAL_MAX_X;
}

/** Whether the player can read (and so type) a target's text yet. */
export function isRevealed(target: Pick<Target, 'ghost' | 'x' | 'revealX'>): boolean {
  return !target.ghost || target.x < revealXOf(target);
}

/** Up to this many re-rolls to avoid two targets starting with the same character. */
const DISTINCT_FIRST_CHAR_TRIES = 6;

/** Whether a target type is edited as a buffer (rather than typed letter by letter). */
export function isBufferKind(kind: TargetKind): boolean {
  return kind === 'runon';
}

/**
 * Pick a payload, preferring one whose first character doesn't match any
 * target already on the page. That keeps targeting unambiguous: the first
 * keystroke picks exactly the target you meant.
 */
function payloadFor(
  world: World,
  kind: TargetKind,
  maxLives = 1,
  random: () => number = world.random,
): Pick<Target, 'text' | 'buffer' | 'cursor'> {
  // Creatures with several lives carry shorter words.
  const complexity = world.page.params.complexity * (GAME_CONFIG.variants.complexityScale[maxLives] ?? 1);
  const { content } = world;
  const taken = new Set(world.targets.map((t) => charAt(t.text, t.typed)));
  const next = () =>
    kind === 'drip'
      ? content.nextChar(random, world.page.params.pool)
      : kind === 'runon'
        ? content.nextPhrase(complexity, random)
        : content.nextWord(complexity, random);

  let text = next();
  for (let i = 1; i < DISTINCT_FIRST_CHAR_TRIES && taken.has(text[0]); i++) text = next();
  return kind === 'runon' ? { text, buffer: '', cursor: 0 } : { text };
}

/**
 * Slow a creature so each extra key press its text needs (an accent: ^ then e)
 * adds `GAME_CONFIG.accents.slowdownSecPerPress` to its trip across the page.
 */
export function accentPaced(speed: number, extraPresses: number): number {
  if (extraPresses <= 0 || speed <= 0) return speed;
  const distance = SPAWN_X - MARGIN_X;
  return distance / (distance / speed + extraPresses * GAME_CONFIG.accents.slowdownSecPerPress);
}

/**
 * Add a target on a free lane. Returns null if every lane is still busy.
 * `overrides` is mainly for tests.
 */
export function spawnTarget(world: World, overrides: Partial<Target> = {}, salt: string | number = ''): Target | null {
  const lanes = freeLanes(world);
  if (lanes.length === 0 && overrides.lane === undefined) return null;

  const params = world.page.params;
  // Ordinary spawns are numbered, so a seeded page brings the same creatures in the same order.
  // Extra spawns (a bottle, a boss's drips) add a `salt` of their own, so they don't all roll alike.
  const random = rngFor(world, 'spawn', world.page.chapter, world.page.index, world.page.spawned, overrides.bottle ? 'bottle' : salt);
  const sprinkle = overrides.kind === undefined ? sprinkleKind(world, random) : null;
  const kind = overrides.kind ?? sprinkle ?? params.kind;
  const sprinkled = sprinkle !== null;
  // A sprinkled Run-on moves at its own kind's pace.
  const speed = params.speed * (kind === params.kind ? 1 : GAME_CONFIG.base[kind].speed / GAME_CONFIG.base[params.kind].speed);
  const jitter = GAME_CONFIG.speedJitter;
  const lane = overrides.lane ?? pick(lanes, random);
  // Tougher variants (config.variants): roll lives, then ghost.
  const { crimson, violet, ghost } = sprinkled ? { crimson: 0, violet: 0, ghost: 0 } : params.variants;
  const roll = random();
  const lives = roll < violet ? 3 : roll < violet + crimson ? 2 : 1;
  const startLives = overrides.lives ?? lives;
  const isGhost = random() < ghost;
  // While the Highlighter is on, ghosts arrive already showing.
  const revealX = isGhost ? (world.highlightMs > 0 ? REVEALED_X : ghostRevealX(random())) : undefined;
  // Never faster than the target ahead in the same lane, so they can't overlap.
  const leaderSpeed = Math.min(...world.targets.filter((t) => t.lane === lane).map((t) => t.speed));
  const payload = payloadFor(world, kind, startLives, random);
  const jittered = speed * (1 + (random() * 2 - 1) * jitter);
  const target: Target = {
    id: world.nextId++,
    kind,
    ...payload,
    typed: 0,
    x: SPAWN_X,
    prevX: SPAWN_X,
    y: laneY(lane, world.laneStep),
    lane,
    speed: Math.min(leaderSpeed, accentPaced(jittered, world.content.extraPresses?.(payload.text) ?? 0)),
    lives,
    ghost: isGhost,
    ...(revealX === undefined ? {} : { revealX }),
    ...(startLives > 1 ? { maxLives: startLives } : {}),
    // Targets placed somewhere specific (tests, set pieces) start already in place.
    ...(overrides.x === undefined ? { entering: true } : {}),
    ...overrides,
  };
  if (sprinkled) world.page.sprinkled++;
  world.targets.push(target);
  return target;
}

/**
 * Maybe sprinkle a Run-on into this page instead of its usual
 * type (GAME_CONFIG.sprinkles). Returns null for an ordinary spawn.
 */
function sprinkleKind(world: World, random: () => number): TargetKind | null {
  const { sprinkles } = world.page.params;
  if (sprinkles.runon <= 0) return null;
  const s = GAME_CONFIG.sprinkles;
  if (world.page.sprinkled >= s.maxPerPage) return null;
  if (world.targets.filter((t) => isBufferKind(t.kind)).length >= s.maxOnScreen) return null;
  return random() < sprinkles.runon ? 'runon' : null;
}

function updateSpawner(world: World, stepMs: number): void {
  const page = world.page;
  // The boss arrives first on a boss page.
  if (page.hasBoss && !page.bossSpawned) {
    spawnBoss(world);
    page.spawnTimerMs = page.params.spawnIntervalMs * 2;
    return;
  }
  const { size, spawnIntervalMs, maxOnScreen } = page.params;
  // A guided first try: the new creature comes alone, and the page waits for it.
  const guide = world.guide;
  if (guide) {
    if (!guide.spawned) {
      // A tougher first try names no kind, so it takes the page's own: a sprinkled Run-on has no
      // crimson, violet or ghost look, and would need three phrases without ever changing colour.
      const target = spawnTarget(world, { kind: page.params.kind, ...guidedSpawn(guide.id) });
      if (!target) return;
      target.speed *= GAME_CONFIG.guideSpeedFactor;
      guide.spawned = true;
      guide.targetId = target.id;
      page.spawned++;
      page.spawnTimerMs = spawnIntervalMs;
      world.events.push({ type: 'guide', id: guide.id, target });
      return;
    }
    if (world.targets.some((t) => t.id === guide.targetId)) return;
    world.guide = null;
  }
  // An empty page doesn't keep the player waiting (M39): the next creature comes soon after the last one goes.
  if (!world.targets.some((t) => !t.bottle)) page.spawnTimerMs = Math.min(page.spawnTimerMs, GAME_CONFIG.emptyPageSpawnMs);
  page.spawnTimerMs -= stepMs;

  if (page.spawnTimerMs > 0 || page.spawned >= size || world.targets.length >= maxOnScreen) return;

  // Co-op: now and then a team creature, one word for each player.
  const chance = teamChance(world);
  if (chance > 0 && rngFor(world, 'team', page.chapter, page.index, page.spawned)() < chance && spawnTeam(world)) {
    page.spawned++;
    page.spawnTimerMs = spawnIntervalMs;
    return;
  }
  // If no lane is free, try again next step.
  if (spawnTarget(world)) {
    page.spawned++;
    page.spawnTimerMs = spawnIntervalMs;
    maybeSpawnBottle(world);
  }
}

/**
 * Co-op (M45b): a team creature, one short word for each player on every
 * other lane (`GAME_CONFIG.coop.laneGap`), so the words don't crowd each
 * other. Each word can only be typed by its owner, and they move as one.
 * Returns false if those lanes aren't all free.
 */
export function spawnTeam(world: World): boolean {
  const players = coopPlayers(world);
  const n = players.length;
  if (n < 2) return false;
  const free = new Set(freeLanes(world));
  const starts: number[] = [];
  const gap = GAME_CONFIG.coop.laneGap;
  for (let lane = 0; lane + (n - 1) * gap < laneCount(world.laneStep); lane++) {
    if (Array.from({ length: n }, (_, i) => lane + i * gap).every((l) => free.has(l))) starts.push(lane);
  }
  if (starts.length === 0) return false;
  const page = world.page;
  const random = rngFor(world, 'teamSpawn', page.chapter, page.index, page.spawned);
  const start = pick(starts, random);
  const complexity = page.params.complexity * GAME_CONFIG.coop.wordComplexity;
  const lanes = players.map((_, i) => start + i * gap);
  const leader = Math.min(...world.targets.filter((t) => lanes.includes(t.lane)).map((t) => t.speed));
  const speed = Math.min(leader, page.params.speed * byPlayers(GAME_CONFIG.coop.speedFactor, n));
  let team: number | undefined;
  players.forEach((player, i) => {
    const target = spawnTarget(world, {
      kind: 'blotling',
      lane: lanes[i]!,
      text: world.content.nextWord(complexity, random),
      lives: 1,
      ghost: false,
      owner: player.id,
      speed,
    });
    if (!target) return;
    if (team === undefined) world.events.push({ type: 'teamSpawned', target });
    team ??= target.id;
    target.team = team;
  });
  return true;
}

/**
 * When the ink well is low, an ordinary spawn may bring an ink bottle along
 * (GAME_CONFIG.recovery.bottle): at most one per page, and not on top of the Spill.
 */
function maybeSpawnBottle(world: World): void {
  const page = world.page;
  const b = GAME_CONFIG.recovery.bottle;
  if (page.bottleSpawned || world.ink >= world.maxInk * b.belowInk) return;
  if (page.spawned < page.params.size * b.afterSpawned || world.targets.some((t) => t.boss)) return;
  const { chance, speedFactor } = bottleParams(page.chapter);
  if (world.random() >= chance) return;
  const bottle = spawnBottle(world, speedFactor);
  if (bottle) {
    page.bottleSpawned = true;
    world.events.push({ type: 'bottleSpawned', target: bottle });
  }
}

/** Send an ink bottle across the page: a single plain target carrying a key or a word. */
export function spawnBottle(world: World, speedFactor = 1): Target | null {
  const kind: TargetKind = world.page.params.kind === 'drip' || !world.content.supports('blotling') ? 'drip' : 'blotling';
  const base = world.page.params.speed * (kind === world.page.params.kind ? 1 : GAME_CONFIG.base[kind].speed / GAME_CONFIG.base[world.page.params.kind].speed);
  if (freeLanes(world).length === 0) return null;
  return spawnTarget(world, { kind, lives: 1, ghost: false, bottle: true, speed: base * speedFactor });
}

/** Put ink back in the well. Returns how much actually went in. */
export function restoreInk(world: World, amount: number, source: 'streak' | 'bottle', target?: Target): number {
  const before = world.ink;
  world.ink = Math.min(world.maxInk, world.ink + amount);
  const restored = world.ink - before;
  if (restored > 0) world.events.push({ type: 'inkRestored', amount: restored, source, ...(target ? { target } : {}) });
  return restored;
}

/**
 * A crimson or violet creature was completed but has lives left: give it a
 * fresh payload of the same kind, keeping its place on the page.
 */
export function nextLife(world: World, target: Target): void {
  target.lives = Math.max(1, target.lives - 1);
  const previous = target.text;
  // Seeded by the word just finished, so the same creature goes on the same way for everyone.
  const random = rngFor(world, 'life', world.page.chapter, world.page.index, previous, target.lives);
  // Never the same word (or character) twice in a row on one creature.
  const fresh = (make: () => string) => {
    let text = make();
    for (let i = 0; i < NEXT_LIFE_TRIES && text === previous; i++) text = make();
    return text;
  };
  // A boss's main body keeps throwing longer words; a Doubler's copies carry ordinary ones.
  if (target.boss && target.partOf === undefined) {
    const complexity = Math.min(1, world.page.params.complexity + GAME_CONFIG.boss.complexityBonus);
    Object.assign(target, { text: fresh(() => world.content.nextWord(complexity, random)), typed: 0 });
    // Vanishing Ink starts its new word out of sight again.
    if (target.bossKind === 'vanish') Object.assign(target, { seepTo: 0, slips: 0, bossTimerMs: undefined });
    return;
  }
  const make = () => payloadFor(world, target.kind, target.maxLives ?? 1, random);
  let payload = make();
  for (let i = 0; i < NEXT_LIFE_TRIES && payload.text === previous; i++) payload = make();
  Object.assign(target, payload, { typed: 0 });
}

/** Re-rolls allowed to avoid repeating a creature's previous word. */
const NEXT_LIFE_TRIES = 12;

/** Bring on this page's boss (the Spill if none is set). See bosses.ts. */
export function spawnBoss(world: World): Target {
  return spawnBossOf(world, world.page.bossKind ?? 'spill');
}

/** Advance the simulation by one fixed step. Does nothing unless playing. */
/**
 * Nothing more is coming and only hidden ghosts are left: waiting for them to
 * show would just be waiting, so they show now. Bottles don't count, since
 * they needn't be typed.
 */
export function revealLoneGhosts(world: World): void {
  const page = world.page;
  if (page.spawned < page.params.size || (page.hasBoss && !page.bossSpawned)) return;
  const left = world.targets.filter((t) => !t.bottle);
  if (left.length === 0 || !left.every((t) => !isRevealed(t))) return;
  for (const t of left) t.revealX = REVEALED_X;
}

export function stepWorld(world: World, realStepMs: number): void {
  if (world.phase !== 'playing') return;
  // The ability wheel slows everything: creatures, spawning, timers and the clock.
  // So does a power's first try while it asks for the key.
  const clockMs = realStepMs * world.timeScale * stepPowerTry(world, realStepMs);
  world.stats.playMs += clockMs;
  world.pageStats.playMs += clockMs;
  if (world.page.demandCpm !== undefined && typingBusy(world)) world.page.busyMs = (world.page.busyMs ?? 0) + clockMs;

  // A boss lost to again and again runs slower, and so do Learn to Type pages
  // after lost pages; the clock above (and so wpm) doesn't. Both are said in a toast.
  const lossEase = pageEase(world);
  if (lossEase < 1 && !world.page.eased) {
    world.page.eased = true;
    world.events.push({ type: bossEase(world) === lossEase ? 'bossEased' : 'paceEased', scale: lossEase });
  }
  // A word page fitted to the player's speed slows quietly.
  const stepMs = clockMs * Math.min(lossEase, wordPace(world));
  updateSpawner(world, stepMs);
  revealLoneGhosts(world);

  // Timed abilities run down; the Paperweight makes everything crawl meanwhile.
  const slow = world.slowMs > 0 ? GAME_CONFIG.abilities.paperweight.speedFactor : 1;
  world.eraserGraceMs = Math.max(0, world.eraserGraceMs - stepMs);
  stepCoop(world, stepMs);
  stepPals(world, stepMs);
  stepBosses(world, stepMs);
  for (const [timer, id] of [
    ['slowMs', 'paperweight'],
    ['highlightMs', 'highlighter'],
  ] as const) {
    if (world[timer] <= 0) continue;
    world[timer] = Math.max(0, world[timer] - stepMs);
    if (world[timer] === 0) world.events.push({ type: 'abilityEnded', id });
  }

  const dt = stepMs / 1000;
  const survivors: Target[] = [];

  const byId = new Map(world.targets.map((t) => [t.id, t]));
  // Co-op: a team creature's words move as one, led by the first still on the page.
  const teamLeads = new Map<number, Target>();
  for (const t of world.targets) if (t.team !== undefined && !teamLeads.has(t.team)) teamLeads.set(t.team, t);
  for (const target of world.targets) {
    target.prevX = target.x;
    // A Squid's tentacles keep their place beside its body (moved earlier in this loop).
    const anchor =
      target.partDx !== undefined && target.partOf !== undefined
        ? byId.get(target.partOf)
        : target.team !== undefined && teamLeads.get(target.team) !== target
          ? teamLeads.get(target.team)
          : undefined;
    if (anchor && target.team !== undefined) {
      target.x = anchor.x;
      target.entering = anchor.entering;
    } else if (anchor) {
      target.x = anchor.x + target.partDx!;
      target.entering = false;
    } else if (target.entering) enter(world, target, dt);
    else if (!heldBack(world, target, stepMs)) target.x -= target.speed * slow * dt;

    // It only counts once all of it is past the red margin (M39).
    if (!pastMargin(target, world.targetScale)) {
      survivors.push(target);
      continue;
    }

    if (target.bottle) {
      // A missed bottle just rolls off the page: no leak, no ink lost.
      if (world.lockedId === target.id) world.lockedId = null;
      world.events.push({ type: 'bottleMissed', target });
      continue;
    }
    if (world.shield) {
      // Blotting paper soaks it up: no ink lost, and the run of keys carries on.
      world.shield = false;
      if (world.lockedId === target.id) world.lockedId = null;
      world.events.push({ type: 'shieldUsed', target });
      continue;
    }
    const inkLost = inkLossFor(world, target);
    world.inkLost.leaks += Math.min(world.ink, inkLost);
    world.ink = Math.max(0, world.ink - inkLost);
    world.cleanRun = 0;
    world.chargeRun = 0;
    world.eraserRun = 0;
    if (world.stats.combo >= GAME_CONFIG.combo.step) world.events.push({ type: 'comboBroken', was: world.stats.combo });
    world.stats.combo = 0;
    world.pageStats.combo = 0;
    world.stats.leaks++;
    world.pageStats.leaks++;
    breakTeamCombos(world);
    if (world.lockedId === target.id) world.lockedId = null;
    world.events.push({ type: 'marginHit', target, inkLost });
  }

  world.targets = survivors;
  noteTheMargin(world);

  if (world.ink <= 0) {
    world.lockedId = null;
    noteTypingSpeed(world, false);
    if (world.page.hasBoss) world.bossLosses++;
    else if (keepsPace(world)) {
      world.paceLosses++;
      world.streakLosses++;
    }
    setPhase(world, 'gameOver');
  } else if (
    world.page.spawned >= world.page.params.size &&
    world.targets.length === 0 &&
    (!world.page.hasBoss || (world.page.bossSpawned && !bossToCome(world)))
  ) {
    if (isLastPageOfChapter(world.page) && !fillsInkEachPage(world)) {
      // A reward for finishing a chapter (Learn to Type fills the well every page instead).
      const before = world.ink;
      world.ink = Math.min(world.maxInk, world.ink + Math.round(world.maxInk * GAME_CONFIG.chapterInkRefill));
      world.inkRefilled = world.ink - before;
    }
    // A page with nothing reaching the margin earns a sheet of Blotting paper.
    world.shieldEarned = false;
    if (world.abilities.includes('blottingPaper') && !world.shield && world.pageStats.leaks === 0) {
      world.shield = true;
      world.shieldEarned = true;
      world.events.push({ type: 'passiveReady', id: 'blottingPaper' });
    }
    world.slowMs = 0;
    world.highlightMs = 0;
    endPals(world);
    if (world.page.hasBoss) world.bossLosses = 0;
    world.streakLosses = 0;
    noteTypingSpeed(world, true);
    if (keepsPace(world) && isLastPageOfChapter(world.page)) {
      world.paceLosses = Math.max(0, world.paceLosses - GAME_CONFIG.apprentice.paceEase.recoverPerChapter);
    }
    setPhase(world, 'pageCleared');
  }
}

/**
 * How fast this page runs, from the lost tries in a row at its boss (`bossEaseScale`):
 * 1 on pages without a boss, on the Daily Page (everyone gets the same page) and in co-op.
 */
export function bossEase(world: World): number {
  if (!world.page.hasBoss || world.daily || world.coop || !DIFFICULTY_RULES[world.difficulty].bossEase) return 1;
  return bossEaseScale(world.bossLosses);
}

/** Learn to Type keeps pace with the player (`paceEase`); nothing else does. */
function keepsPace(world: World): boolean {
  return world.mode === 'apprentice' && !world.daily && !world.coop;
}

/**
 * How fast Learn to Type runs at `World.paceLosses` (`paceEaseScale`): 1 in
 * every other mode. Boss pages too, so a boss never comes faster than its chapter.
 */
export function paceEase(world: World): number {
  return keepsPace(world) ? paceEaseScale(world.paceLosses) : 1;
}

/** Learn to Type's ordinary word pages keep to the player's typing speed (core/wordPace.ts). */
function pacesWords(world: World, page: PageState): boolean {
  return keepsPace(world) && !page.hasBoss && page.params.kind === 'blotling';
}

/** How fast this page runs for the player's typing speed (`wordPaceScale`): 1 except on Learn to Type word pages. */
export function wordPace(world: World): number {
  const demand = world.page.demandCpm;
  return demand === undefined ? 1 : wordPaceScale(world.typingCpm, demand, world.wordComfort);
}

/**
 * Is the player busy typing, for their measured speed? While typing a word, or
 * with words waiting. Not while one word sits there unstarted: a fast player
 * on a slowed page waits for each word, and counting that would keep their
 * measured speed down at the page's own.
 */
function typingBusy(world: World): boolean {
  if (world.lockedId !== null) return true;
  return world.targets.filter((t) => !t.bottle).length >= 2;
}

/**
 * A word page has ended, won or lost: blend what it showed of the player's
 * speed into `typingCpm`, and step their comfort up or down.
 */
function noteTypingSpeed(world: World, cleared: boolean): void {
  if (world.page.demandCpm === undefined) return;
  world.typingCpm = nextTypingCpm(world.typingCpm, world.pageStats.correct, world.page.busyMs ?? 0);
  world.wordComfort = nextComfort(world.wordComfort, cleared, world.pageStats);
}

/**
 * A power's first try (`World.powerTry`): once enough creatures are on the
 * page to show it working, ask for its key and slow the page right down, for
 * up to `maxMs` of real time. Returns the time scale for this step.
 */
export function stepPowerTry(world: World, realStepMs: number): number {
  const tryOf = world.powerTry;
  if (!tryOf) return 1;
  const { askTargets, timeScale, maxMs } = GAME_CONFIG.abilities.try;
  if (world.charges < abilityCost(tryOf.id, world.difficulty) || !world.abilities.includes(tryOf.id)) {
    world.powerTry = null;
    return 1;
  }
  if (tryOf.askedMs === null) {
    const onPage = world.targets.filter((t) => !t.bottle && !t.boss && !t.entering).length;
    if (onPage < askTargets) return 1;
    tryOf.askedMs = 0;
    world.events.push({ type: 'powerTry', id: tryOf.id });
  }
  tryOf.askedMs += realStepMs;
  if (tryOf.askedMs > maxMs) {
    world.powerTry = null;
    return 1;
  }
  return timeScale;
}

/** How fast this page runs: the slower of `bossEase` and `paceEase`. */
export function pageEase(world: World): number {
  return Math.min(bossEase(world), paceEase(world));
}

/** Ink lost when `target` reaches the margin. Sprinkled kinds cost what their own kind costs. */
export function inkLossFor(world: World, target: Target): number {
  const params = world.page.params;
  const kindFactor = target.kind === params.kind ? 1 : GAME_CONFIG.base[target.kind].inkLoss / GAME_CONFIG.base[params.kind].inkLoss;
  return Math.round(params.inkLoss * kindFactor * (costsBossInk(target) ? GAME_CONFIG.boss.inkLossFactor : 1));
}

/** Interpolated x position for rendering between two steps. */
export function renderX(target: Target, alpha: number): number {
  return target.prevX + (target.x - target.prevX) * alpha;
}
