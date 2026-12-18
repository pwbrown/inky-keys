/**
 * Tunable gameplay numbers. All in one place so balancing never means hunting
 * through logic (REQUIREMENTS §4).
 *
 * Difficulty model:
 *
 *   value = base[kind] × difficulty multiplier
 *             × (1 + chapterStep × chapter) × (1 + pageStep × page)
 *   then clamped to that kind's limits.
 *
 * - Campaign difficulty is chosen when starting a notebook.
 * - Chapters (levels) and pages (waves) each nudge things up a little.
 */

/**
 * Keys a brand-new player starts with in Free Write: all letters, capitals
 * and space (the "All letters" preset, `lettersCapitals` in keySelection.ts),
 * since M29. A player who does really well is offered numbers and symbols
 * too (core/nudges.ts). Beginners who want the home row start the Apprentice
 * course instead.
 */
import type { Grade } from './grade';
import type { CalendarLook, LookId } from './seasons';

export const DEFAULT_KEYS: readonly string[] = [...'abcdefghijklmnopqrstuvwxyz', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', ' '];

/**
 * Target types (REQUIREMENTS §3): drips (one character), Scrawlers (a word)
 * and Run-ons (a phrase, fixed with Backspace). Misprints were removed in
 * milestone 17.
 */
export type TargetKind = 'drip' | 'blotling' | 'runon';

export const TARGET_KINDS: readonly TargetKind[] = ['drip', 'blotling', 'runon'];

/**
 * A page in a chapter plan: a target type, or `symbols`, a drip page of only
 * digits and symbols (kept apart from letters; see GAME_CONFIG.symbolPages).
 */
export type PageKind = TargetKind | 'symbols';

/**
 * Bosses, one on the last page of a chapter (GAME_CONFIG.boss):
 * - spill: a big slow word with three lives that drips as it goes.
 * - squid: a body word guarded by tentacle words that squirt ink.
 * - doubler: each word steps it down a stage and brings two copies (13 words in all).
 * - carbon: two words, each stamped five times, faster each time, the last copies blank.
 * - vanish: its word vanishes once you start it, so you read it whole first.
 * - lamp: the Night Writer, an angler fish that darkens the page; its lure lights it up round it, and it brings Scrawlers in its own ink.
 * (The Bookworm, Shuffler and Rival Quill retired in 2.48.0.)
 */
export type BossKind = 'spill' | 'squid' | 'doubler' | 'carbon' | 'vanish' | 'lamp';

/**
 * Bosses still on trial: playable with `?boss=` in a development build, but
 * never in the rotation, How to play or the stickers until they're kept.
 */
export const BOSS_TRIALS: readonly BossKind[] = [];

/**
 * How hard each boss is for a beginner, 1 being the easiest. Bosses take
 * turns in this order, so a notebook meets them easiest first.
 * - squid (1): five words, which must be typed in order, and squirts that hide lanes.
 * - carbon (2): ten words, but only two different ones, typed faster and faster, the last from memory.
 * - vanish (3): three long words, each read whole and typed blind (letters seep back if you're stuck).
 * - spill (4): three words in one place, plus a drip every `spill.dripMs` to clear as it goes: a test of
 *   speed. It came first until the beginner study (docs/beginner-study/2026-12-05) found it took an
 *   average beginner 30-40 tries at chapter 3, and a slow one 120+.
 * - doubler (5): thirteen words, which spread across the page and speed up.
 * - lamp (6): three words in the dark, with Scrawlers to clear that walk out of the light.
 */
export const BOSS_RANK: Readonly<Record<BossKind, number>> = { squid: 1, carbon: 2, vanish: 3, spill: 4, doubler: 5, lamp: 6 };
/** Every boss, trials included, easiest first. */
export const ALL_BOSS_KINDS: readonly BossKind[] = (Object.keys(BOSS_RANK) as BossKind[]).sort((a, b) => BOSS_RANK[a] - BOSS_RANK[b]);
/** The bosses that take turns in the game, easiest first. */
export const BOSS_KINDS: readonly BossKind[] = ALL_BOSS_KINDS.filter((k) => !BOSS_TRIALS.includes(k));

/** Which keys a drip page draws from (see CharPool in contentSource.ts). */
export type PagePool = 'all' | 'letters' | 'symbols';

export type Difficulty = 'relaxed' | 'normal' | 'hard' | 'expert' | 'snob';

/** Every difficulty, easiest first (records, saves, run logs). */
export const DIFFICULTIES: readonly Difficulty[] = ['relaxed', 'normal', 'hard', 'expert', 'snob'];

/**
 * The ones anyone can pick, in menu order (keys 1–4). The Snob (milestone 48)
 * is hidden above Expert; it's offered only once unlocked, in solo Free Play,
 * and nothing ever suggests it.
 */
export const OPEN_DIFFICULTIES: readonly Difficulty[] = ['relaxed', 'normal', 'hard', 'expert'];

/** The difficulty a party plays: The Snob is solo only, so a party gets Expert. */
export function partyDifficulty(difficulty: Difficulty): Difficulty {
  return OPEN_DIFFICULTIES.includes(difficulty) ? difficulty : 'expert';
}

/**
 * What a difficulty allows beyond its numbers. The Snob has no powers (passive
 * ones too), no second tries (no Restart page; a lost page ends the notebook)
 * and no boss slowdown after losses.
 */
export interface DifficultyRules {
  powers: boolean;
  retries: boolean;
  bossEase: boolean;
}

export const DIFFICULTY_RULES: Record<Difficulty, DifficultyRules> = {
  relaxed: { powers: true, retries: true, bossEase: true },
  normal: { powers: true, retries: true, bossEase: true },
  hard: { powers: true, retries: true, bossEase: true },
  expert: { powers: true, retries: true, bossEase: true },
  snob: { powers: false, retries: false, bossEase: false },
};

export const DEFAULT_DIFFICULTY: Difficulty = 'normal';

export interface DifficultyProfile {
  /** Multiplies target speed. */
  speed: number;
  /** Multiplies time between spawns (above 1 means slower spawning). */
  spawnInterval: number;
  /** Added to the most targets allowed on screen. */
  maxOnScreen: number;
  /** Added to word complexity (0..1 scale). */
  complexity: number;
  /** Multiplies ink lost per margin hit. */
  inkLoss: number;
  /** Multiplies the chance of tougher variants (crimson, violet, ghost). */
  variants: number;
}

export const DIFFICULTY_PROFILES: Record<Difficulty, DifficultyProfile> = {
  relaxed: { speed: 0.75, spawnInterval: 1.3, maxOnScreen: -1, complexity: -0.1, inkLoss: 0.5, variants: 0.5 },
  normal: { speed: 1, spawnInterval: 1, maxOnScreen: 0, complexity: 0, inkLoss: 1, variants: 1 },
  hard: { speed: 1.2, spawnInterval: 0.85, maxOnScreen: 1, complexity: 0.1, inkLoss: 1.2, variants: 1.25 },
  expert: { speed: 1.35, spawnInterval: 0.75, maxOnScreen: 1, complexity: 0.2, inkLoss: 1.4, variants: 1.5 },
  // The Snob: a step past Expert, and boss timers (spaced by spawnInterval) come sooner too.
  snob: { speed: 1.5, spawnInterval: 0.68, maxOnScreen: 2, complexity: 0.25, inkLoss: 1.6, variants: 1.75 },
};

interface KindSettings {
  /** Targets per page. */
  size: number;
  /** Time between spawns, in ms. */
  spawnIntervalMs: number;
  /** Most targets on screen at once. */
  maxOnScreen: number;
  /** Speed in logical px per second. */
  speed: number;
  /** Ink lost when one reaches the margin. */
  inkLoss: number;
}

interface KindLimits {
  maxSize: number;
  minSpawnIntervalMs: number;
  maxOnScreen: number;
  maxSpeed: number;
}

export const GAME_CONFIG = {
  /** Size of the ink reservoir (the player's health). */
  maxInk: 100,
  /** A newly taught creature's guided first try moves at this share of its usual speed. */
  guideSpeedFactor: 0.6,
  /** Below this share of the ink well, the game warns that ink is running low. */
  lowInk: 0.3,
  /** Ink refilled when a chapter is completed, as a fraction of maxInk. */
  chapterInkRefill: 0.3,

  points: {
    /** Per correct character, before the combo multiplier. */
    perChar: 10,
    /** Bonus for finishing a target, before the combo multiplier. */
    perTarget: 25,
  },
  combo: {
    /** Correct keys in a row needed to raise the multiplier by 1. */
    step: 10,
    maxMultiplier: 4,
  },

  /** Page 1 of chapter 1 on Normal, per target type. */
  base: {
    drip: { size: 20, spawnIntervalMs: 1300, maxOnScreen: 6, speed: 85, inkLoss: 10 },
    blotling: { size: 12, spawnIntervalMs: 2600, maxOnScreen: 4, speed: 55, inkLoss: 20 },
    runon: { size: 4, spawnIntervalMs: 7500, maxOnScreen: 2, speed: 28, inkLoss: 25 },
  } satisfies Record<TargetKind, KindSettings>,

  /** Hard limits so late chapters stay humanly possible. */
  limits: {
    drip: { maxSize: 36, minSpawnIntervalMs: 420, maxOnScreen: 10, maxSpeed: 240 },
    blotling: { maxSize: 22, minSpawnIntervalMs: 1000, maxOnScreen: 7, maxSpeed: 150 },
    runon: { maxSize: 7, minSpawnIntervalMs: 4500, maxOnScreen: 3, maxSpeed: 55 },
  } satisfies Record<TargetKind, KindLimits>,

  progression: {
    /** Growth per chapter (level) for speed and spawn rate. */
    chapterStep: 0.12,
    /** Growth per page (wave) within a chapter. */
    pageStep: 0.04,
    /** Extra targets per page, per chapter (as a fraction of the base size). */
    sizeStep: 0.1,
    /** One more target allowed on screen every this many chapters. */
    chaptersPerExtraOnScreen: 2,
    /** Word complexity (0..1): start, per chapter, per page. */
    complexityStart: 0.15,
    complexityPerChapter: 0.12,
    complexityPerPage: 0.03,
  },

  /**
   * Free Write pages in each chapter. Scrawlers (words) are the main wave,
   * with one page of letter drips; `symbols` pages only appear when the
   * keys include enough digits or symbols (`symbolPages`). Later on, Run-ons
   * are sprinkled into Scrawler pages (`sprinkles`). Chapters past the end
   * of this list reuse the last entry.
   */
  chapters: [
    ['drip', 'blotling', 'symbols', 'blotling'],
    ['blotling', 'drip', 'blotling', 'symbols', 'blotling'],
    ['blotling', 'blotling', 'drip', 'blotling', 'symbols', 'blotling'],
    ['blotling', 'drip', 'blotling', 'blotling', 'symbols', 'blotling', 'blotling'],
  ] as PageKind[][],

  /**
   * Digits and symbols get drip pages of their own in Free Write, so they
   * never mix with letters. With fewer than `minKeys` of them selected (say,
   * just the home row's ;), they stay mixed in instead.
   */
  symbolPages: { minKeys: 3 },

  /**
   * Occasional Run-ons on Scrawler pages, for variety without
   * whole pages of them. Chance per spawn: `start` from chapter `fromChapter`
   * (Practice) or `fromApprenticeChapter` (Apprentice, both 0-based), plus
   * `perChapter` after that (Apprentice chapters count `apprentice.pace` each),
   * capped at `max`.
   */
  sprinkles: {
    pageKinds: ['blotling'] as TargetKind[],
    runon: { fromChapter: 3, fromApprenticeChapter: 5, start: 0.1, perChapter: 0.03, max: 0.2 },
    /** Most sprinkled targets on one page, and on screen at once. */
    maxPerPage: 3,
    maxOnScreen: 1,
  },

  /**
   * Drip and Scrawler pages never have more targets on screen than the player
   * has keys (minus `keysMinus`), so the first keystroke always says which
   * one you mean. Matters most with a beginner's two or three keys.
   */
  targetsPerKeys: { keysMinus: 1, min: 2 },

  /** Run-on phrases: how many words, growing with complexity. */
  phraseWords: {
    min: 2,
    max: 3,
    /** Word complexity at which phrases get their third word. */
    longAt: 0.7,
    /** Longest word allowed in a phrase. */
    maxWordLength: 6,
  },

  /** When a key counts as practiced or mastered (DESIGN §4). */
  mastery: {
    /** Correct presses before a key is "practicing" rather than "unfamiliar". */
    practicingHits: 10,
    /** Correct presses needed for "mastered"… */
    masteredHits: 50,
    /** …at this accuracy or better. */
    masteredAccuracy: 0.94,
    /** Suggest new keys once this share of the selected keys is mastered. */
    suggestWhenMastered: 0.75,
    /** How many new keys to suggest at a time. */
    suggestCount: 2,
  },

  /** Page grades by accuracy, best first. Each leak lowers it (see grade.ts). */
  grades: [
    { grade: 'A', minAccuracy: 0.95 },
    { grade: 'B', minAccuracy: 0.9 },
    { grade: 'C', minAccuracy: 0.8 },
    { grade: 'D', minAccuracy: 0.7 },
    { grade: 'F', minAccuracy: 0 },
  ],

  /**
   * Tougher variants (Typer Shark style, in ink colors): crimson creatures
   * need 2 completions in a row, violet ones 3, and ghosts (invisible ink)
   * hide their text until `revealAt` of the way across the page.
   * Chances are per spawn: `start` from chapter `fromChapter` (0-based),
   * plus `perChapter` after that, capped at `max`, then scaled by difficulty.
   */
  variants: {
    kinds: ['drip', 'blotling'] as TargetKind[],
    crimson: { fromChapter: 1, start: 0.1, perChapter: 0.04, max: 0.3 },
    violet: { fromChapter: 4, start: 0.05, perChapter: 0.03, max: 0.18 },
    /**
     * Word complexity is multiplied by this for creatures that start with
     * 2 or 3 lives: they need several words, so each one is shorter.
     */
    complexityScale: { 2: 0.6, 3: 0.4 } as Record<number, number>,
    ghost: { fromChapter: 2, start: 0.08, perChapter: 0.03, max: 0.25 },
    /**
     * Ghost text appears once the creature crosses a point this far from the
     * left edge (fraction of page width), picked at random per ghost: from a
     * quarter to half of the way in from the right edge, where they enter.
     */
    revealAt: { min: 0.5, max: 0.75 },
  },

  /**
   * What a wrong key costs. Points always; ink only once the player has found
   * their feet (never on Relaxed, and not in the first Apprentice chapters,
   * after which it ramps in). A mistake never takes the last of the ink: only
   * a creature reaching the margin can end a run.
   */
  mistakes: {
    points: 15,
    ink: { relaxed: 0, normal: 1, hard: 2, expert: 3, snob: 4 } as Record<Difficulty, number>,
    /** First Apprentice chapter (0-based) where mistakes cost ink. */
    fromApprenticeChapter: 3,
    /** Apprentice chapters over which the ink cost grows to its full amount. */
    rampChapters: 3,
    minInk: 1,
  },

  /**
   * Winning ink back mid-page. A clean run of keys trickles ink in, and when
   * the well is low an ink bottle may cross the page: type its word to drink
   * it. Both get stingier as chapters go by.
   */
  recovery: {
    streak: { keys: 30, keysPerChapter: 1, maxKeys: 60, ink: 3 },
    bottle: {
      /** Only appears while the ink well is below this share. */
      belowInk: 0.6,
      /** Not before this share of the page has spawned. */
      afterSpawned: 0.25,
      /** Chance per ordinary spawn, falling each chapter down to `minChance`. */
      chance: 0.45,
      chancePerChapter: 0.015,
      minChance: 0.12,
      ink: 20,
      /** How much faster than the page's creatures it moves, growing each chapter. */
      speedFactor: 1.1,
      speedPerChapter: 0.02,
      maxSpeedFactor: 1.6,
    },
  },

  /**
   * Abilities. A clean run of keys earns a charge (an ink drop in the HUD);
   * the run needed grows with the chapter, so charges get harder to earn.
   * Active abilities spend charges; passive ones are held and used up
   * automatically. Each unlocks at an Apprentice chapter (0-based, further
   * apart each time) or at a player level, whichever comes first.
   */
  abilities: {
    maxCharges: 3,
    chargeKeys: { base: 25, perChapter: 1, max: 50 },
    /** Harder difficulties need longer runs per charge (the run above times this). */
    chargeKeysFactor: { relaxed: 1, normal: 1.15, hard: 1.35, expert: 1.6, snob: 1.6 } satisfies Record<Difficulty, number>,
    /**
     * Enter: blot every creature on the page (except a boss) for a share of
     * their points. Costs more charges on Hard and Expert, so it stays rare.
     */
    blotter: {
      cost: { relaxed: 2, normal: 2, hard: 3, expert: 3, snob: 3 } satisfies Record<Difficulty, number>,
      pointsShare: 0.5,
      /**
       * Chapter 7, the second power to press. The persona walkthrough met three
       * powers in its first 90 minutes and used none, so the powers come one at a
       * time, 2, 3 and 4 chapters apart (milestone 52's 15 chapters; 5, 6 and 7 in
       * the old 27), with the Paperweight (it only slows things) first.
       */
      fromChapter: 6,
      fromLevel: 9,
    },
    /**
     * Passive: forgives the next wrong key. Re-arms after a clean run that
     * grows with the chapter. For `graceMs` after it's used, more wrong keys
     * are quietly ignored: fast typists often hit a few before they notice.
     */
    eraser: { keys: 40, keysPerChapter: 1, maxKeys: 70, fromChapter: 2, fromLevel: 3, graceMs: 1000 },
    /** Pins the page down: every creature crawls for a few seconds. */
    paperweight: { cost: 1, durationMs: 5000, speedFactor: 0.35, fromChapter: 4, fromLevel: 5 },
    /** Shows ghost text and doubles points for a few seconds. */
    highlighter: { cost: 1, durationMs: 6000, pointsFactor: 2, fromChapter: 9, fromLevel: 14 },
    /** Passive: soaks up the next creature to reach the margin. Earned by a page with no leaks. */
    blottingPaper: { fromChapter: 7, fromLevel: 11 },
    /**
     * Pen Pals (core/penPals.ts): for a few seconds, helpers type creatures
     * with you, each at `wpm`. They only go for creatures that have come at
     * least `reachShare` of the way across the page from the right edge, so
     * they never snatch new arrivals, and never one you've started. Their
     * blots earn you no points; they never miss or earn charges.
     */
    penPals: { cost: 2, durationMs: 8000, pals: 2, wpm: 32, jitter: 0.4, reachShare: 1 / 3, fromChapter: 13, fromLevel: 19 },
    /**
     * Hold Enter for the ability wheel (render/abilityWheel.ts): the game
     * runs at `timeScale` while it's open (not in co-op), and nothing can be
     * typed, so it's a breather, not a way to dodge.
     */
    wheel: { timeScale: 0.1 },
    /**
     * A power's first try, on the page after its card (`World.powerTry`): once
     * `askTargets` creatures are on the page, the game slows to `timeScale` and
     * a note asks for the power's key, so the player sees it work once. After
     * `maxMs` of real time unanswered, the page goes on as usual.
     */
    try: { askTargets: 2, timeScale: 0.15, maxMs: 12000 },
  },

  /**
   * Bosses: one on the last page of a chapter, taking turns (bosses.ts).
   */
  boss: {
    /**
     * Losing to the same boss again and again: from the `afterLosses`-th loss in a row,
     * its page runs `step` slower per loss (the boss, its drips and lures, and the
     * creatures alike), down to `minScale` of normal speed. Beating it resets the count.
     * Not on the Daily Page or in co-op. The beginner study found the Spill took an
     * average beginner 30-40 tries and a slow one 120+ without it.
     */
    ease: { afterLosses: 3, step: 0.1, minScale: 0.5 },
    /** Lives, speed and word complexity shared by the one-word bosses (the Spill and the Doubler). */
    lives: 3,
    speedFactor: 0.6,
    complexityBonus: 0.3,
    inkLossFactor: 2,
    /**
     * The Spill drips as it goes: every `dripMs` while it's violet or crimson, a
     * drip one stage weaker than it (crimson, then plain) lands just behind it,
     * in one of `dripLanes` (lanes from its own) that has room. Once it's plain it stops.
     * Not the lanes near it: its big body covers them, and a drip there (even
     * two lanes away) would slide across it. One in its own lane trails behind it at its pace.
     */
    spill: {
      /** On Normal, spaced like the Night Writer's `everyMs` (bosses.ts spillWaitMs). */
      dripMs: 1200,
      dripLanes: [0, -3, 3] as readonly number[],
      /** Where a creature under the Spill, or stuck behind it, scoots to (lanes from the Spill's), first free wins. */
      scootLanes: [2, -2, 3, -3] as readonly number[],
      /** How fast a creature slides to its new lane. */
      glidePxPerSec: 260,
    },
    /**
     * The Doubler: a violet boss Scrawler. Each word typed on a violet or
     * crimson part steps it down a stage and slides it back, like any crimson
     * or violet creature, and two copies in its new ink appear
     * `laneSpread[new lives]` lanes either side of it, each `speedStep` faster.
     * So 1 violet word, then 3 crimson, then 9 plain: 13 words in all.
     * The copy above a part lands `staggerPx` behind it and the one below
     * `staggerPx` ahead, so they read as a swarm, not a wall, and each one's
     * hat and eyes clear the word in the lane above.
     */
    doubler: { laneSpread: { 2: 3, 1: 1 } as Record<number, number>, speedStep: 0.15, staggerPx: 70 },
    /**
     * Carbon Copy: `words` words, each stamped `copies` times. A
     * copy comes every `stampMs`, or at once when none is left on the page,
     * each on a lane of its own and `speedStep` faster than the one before.
     * The last `blank` copies of each word are blank: typed from memory, and
     * a wrong key shows the word again.
     */
    carbon: { words: 2, copies: 5, blank: 2, speedFactor: 0.75, speedStep: 0.12, stampMs: 2200 },
    /**
     * Vanishing Ink: a boss word that vanishes as soon as you type
     * its first letter. If you're stuck its letters seep back: one after a
     * pause of `pauseMs` (each pause brings another), one on a slip, and the
     * rest on a `slipsToShowAll`th slip. Shorter pauses on easier settings,
     * and much longer ones on Hard and Expert, where you're meant to remember.
     */
    vanish: {
      pauseMs: { relaxed: 1000, normal: 1500, hard: 2800, expert: 3800, snob: 4500 } as Record<Difficulty, number>,
      slipsToShowAll: 2,
    },
    /**
     * The Night Writer: an angler fish of a boss. It darkens the
     * page and swims slowly across it, swinging the lure on its stalk far
     * ahead and up and down (`lure`), so its light sweeps the page. Every
     * `everyMs[lives]` (slow while it's violet, quicker as it weakens) it
     * spits something out of its mouth, on a lane 2 to
     * `laneReach` away (clear of its big body), a Scrawler in its own ink:
     * violet while it's violet, crimson while it's crimson, plain while it's
     * plain. It swims at `speedFactor` of the page's speed. Words can be read within `lightRadius` of the lure,
     * or in the Nib's glow (`nibGlow`, an ellipse round the Nib). `darkness`
     * is how dark the rest of the page is.
     */
    lamp: {
      /** On Normal. Spaced by the difficulty's `spawnInterval` and further apart while it's eased (`boss.ease`). */
      everyMs: { 3: 2600, 2: 1700, 1: 1100 } as Record<number, number>,
      laneReach: 3,
      speedFactor: 0.45,
      lure: {
        /** How far ahead of its nose the lure reaches, between these (px; less than 0 is back over its own body, lighting its word). */
        reach: [-120, 200] as const,
        /** How far up and down the lure swings from its line (px). */
        sway: 150,
        /** How fast it swings ahead and back, and up and down (radians a second). */
        reachRate: 0.7,
        swayRate: 0.53,
      },
      lightRadius: 120,
      nibGlow: { rx: 170, ry: 230 },
      darkness: 0.97,
      /** While the Highlighter is on. */
      highlightDarkness: 0.45,
    },
    /**
     * The Finale: `bosses` back to back on one page, each `gapMs` after the
     * last is beaten. It takes the boss page of the last Learn to Type chapter
     * and of every `everyFreePlayChapters`th Free Play chapter. While
     * `onTrial` it only comes with `?boss=finale` in a development build.
     */
    finale: {
      bosses: ['spill', 'squid', 'doubler'] as readonly BossKind[],
      /** Learn to Type's Finale, without the Spill (see `apprenticeLeavesOut`). */
      apprenticeBosses: ['vanish', 'squid', 'doubler'] as readonly BossKind[],
      gapMs: 1500,
      everyFreePlayChapters: 10,
      onTrial: false,
    },
    /** First chapter (0-based) whose last page has a boss: Apprentice, and Free Write. */
    fromApprenticeChapter: 2,
    fromChapter: 1,
    /** Longest word (letters) a Squid tentacle or plain Doubler part should carry, when one can be found. */
    partWordMax: 5,
    /** Drawing size: the main body, and a Squid tentacle or Doubler part. A crimson Doubler part is `half`. */
    scale: { main: 1.5, half: 1.2, part: 1 },
    /** Bosses take turns in this order (easiest first, BOSS_RANK), one per chapter, starting with the first. */
    order: BOSS_KINDS,
    /**
     * Bosses Learn to Type leaves out (they stay in Free Play). In every beginner
     * study these were the only walls: the Night Writer took a median of 8 tries
     * (up to 17) and the Spill 5 (up to 8), against 1 for the others. Both test
     * speed in the dark or under drips, not the keys a chapter teaches.
     */
    apprenticeLeavesOut: ['spill', 'lamp'] as readonly BossKind[],
    /**
     * Tentacles guard the body. One left alone for `squirtMs` squirts ink
     * that hides a lane's words for `smudgeMs`, after `warnMs` of warning. They sit in lanes
     * `laneOffsets` from the body (first that fit), and hold
     * `tentacleDx` × the body's width + `tentacleDxStep` × n px right of its
     * left edge, so their arms reach back and out from the body.
     */
    squid: {
      tentacles: 3,
      lives: 2,
      speedFactor: 0.5,
      squirtMs: 6500,
      smudgeMs: 2800,
      /** A tentacle swells and flashes red pen this long before it squirts. */
      warnMs: 1200,
      laneOffsets: [-3, 3, -4, 4, -2, 2, -5, 5],
      tentacleDx: 0.6,
      tentacleDxStep: 40,
    },
  },

  /**
   * Apprentice pacing. `pace` scales chapters after the space chapter into the
   * difficulty curve (campaign.ts effectiveChapter; 0.47: no tougher variants in
   * the first four chapters, and the Finale, chapter 15, sits where the old
   * 27-chapter course's did).
   * Milestone 52 halved the course (two keys a chapter), so chapter numbers
   * here and in other `fromApprenticeChapter`-style settings were roughly
   * halved, to be checked by a beginner study. The first `easeChapters`
   * chapters are gentler still, easing off gradually.
   */
  apprentice: {
    /**
     * Learn to Type's first chapters aren't graded: their pages say "Page done!"
     * and earn full stars for finishing (campaign.ts isGraded). The beginner study
     * found nearly every new typist got an F on page 1.
     */
    ungradedChapters: 1,
    /**
     * Learn to Type's page cards show stars, not a red letter grade, on a
     * beginner scale (campaign.ts beginnerStars): finishing earns one, this
     * accuracy two, and `threeAt` with nothing reaching the red line three.
     * On the school scale (`grades`) nine in ten beginner pages were a D or F,
     * and a child asked "Did I fail?". Set from the 2026-12-07-ease-sooner page
     * results: about three in four of the kid persona's pages earn two stars,
     * and stars rise as a player gets more accurate.
     */
    stars: { twoAt: 0.6, threeAt: 0.8 },
    /**
     * Each Learn to Type page starts with a full ink well (world.ts fillsInkEachPage),
     * in place of carrying ink across the chapter and the chapter-end refill. The
     * 2026-12-07-beginner-stars study found first tries at word pages were lost
     * mostly to ink the letter page before had spent: lost ones started with
     * about 45% ink, won ones with about 85%.
     */
    fullInkEachPage: true,
    /**
     * Before this chapter (0-based), Learn to Type's page cards show only how
     * many letters were typed (no score, speed or accuracy), and play shows
     * no score, combo or points popups (campaign.ts showsStats). The persona walkthrough found a beginner couldn't tell
     * from those numbers whether they'd done well.
     */
    statsFromChapter: 3,
    pace: 0.47,
    /**
     * Part two (milestone 53b, chapters 16 to 25): Shift, numbers and punctuation
     * are new reaches, so its pages don't keep climbing. They play at
     * `effectiveChapter` (campaign.ts), a step below the letters' Finale (6), with
     * two drip pages a chapter (`apprenticePlan`). On word pages, once their keys
     * are learned, this share of creatures carry a number (47, 380), a word with
     * an apostrophe (don't, c'est: content/contractions.ts), a quoted "word" or a
     * hyphenated pair (red-hot) (contentSource.ts `extras`).
     */
    partTwo: { effectiveChapter: 5, numberChance: 0.2, contractionChance: 0.1, quoteChance: 0.08, hyphenChance: 0.08 },
    easeChapters: 4,
    /** At chapter 1: 35% slower, 50% longer between spawns, 3 fewer on screen, 30% shorter pages. */
    easeSpeed: 0.35,
    easeInterval: 0.5,
    easeOnScreen: 3,
    easeSize: 0.3,
    /**
     * Hard and Expert ease in too: over the first `profileEaseChapters`
     * chapters, page settings blend from Normal toward the chosen difficulty,
     * starting `profileEaseFloor` of the way there.
     */
    profileEaseChapters: 5,
    profileEaseFloor: 0.35,
    /**
     * Learn to Type keeps pace with the player (core/world.ts `paceEase`): each
     * ordinary page lost adds one to `World.paceLosses`, and each chapter
     * cleared takes `recoverPerChapter` off. From `afterLosses` on, ordinary
     * pages run `step` slower per loss, down to `minScale` of normal speed, so
     * the course settles at a pace the player can keep up with. The beginner
     * study found pages past chapter 8 outran every persona, even on Relaxed.
     */
    paceEase: { afterLosses: 3, step: 0.1, minScale: 0.5, recoverPerChapter: 1 },
    /**
     * A Learn to Type page lost `afterLosses` times in a row gets gentler with
     * each further try (campaign.ts `easeAfterLosses`, `World.streakLosses`):
     * `step` fewer creatures and that much longer between them, down to
     * `minShare` of the page, and one fewer on screen down to `minOnScreen`.
     * Clearing the page resets it. The study `2026-12-07-retry-page` found the
     * slow learner losing one Scrawler page 29 times in a row at the slowest pace;
     * `2026-12-07-streak-ease` found its patience ran out at three losses in a
     * row, so the easing starts with the second try.
     */
    streakEase: { afterLosses: 1, step: 0.15, minShare: 0.4, minOnScreen: 2 },
    /**
     * Word pages keep to the player's own typing speed (core/wordPace.ts, milestone 49).
     * Learn to Type measures how fast the player types on its word pages: correct
     * keys per minute while they're typing a word or words are waiting (not while one
     * word sits there unstarted, world.ts typingBusy), from pages with at least `minKeys`
     * of them, each new page weighing `weight` against the pages before. A word page
     * that would send letters faster than `headroom` × that speed runs slower to
     * fit, down to `minScale` of normal speed. It never runs faster. The
     * 2026-12-07-full-ink study found the slow learner (7–9 wpm) losing four in five
     * first tries at word pages that sent about 25 words a minute. `sampleWords`
     * words are drawn (with their own seed) to estimate a page's word length.
     * Comfort (milestone 55): each word page cleared with three stars and no
     * leaks adds `comfortStep` to the headroom, up to `comfortSteps` steps; a
     * leak or a lost word page takes a step off, never below `headroom`. A
     * player who clears word pages easily gets more to type; one who struggles
     * is back at 1.1 (1.3 for everyone cost slow learners in milestone 49).
     */
    wordPace: { headroom: 1.1, minScale: 0.3, weight: 0.4, minKeys: 30, sampleWords: 24, comfortStep: 0.05, comfortSteps: 5 },
    /**
     * A few lines (core/fewLines.ts, milestone 50): a short page of real
     * sentences between chapters, typed like the Speed Test, made of handmade phrases that use
     * only the keys learned so far (content/<lang>/phrases.ts). Offered after
     * every `every`-th chapter from the one that teaches space, never after
     * the last (every 2 since milestone 52 halved the course; every 3 before). A page shows `lines` phrases, one per line, the newest keys'
     * first, and never more than `maxChars` letters. A chapter gets one only
     * if enough phrases fit its keys for `pages` different pages; each visit
     * shows the next page (SaveData.fewLines counts them).
     */
    fewLines: { every: 2, lines: 4, pages: 5, maxChars: 140 },
  },

  /**
   * Ink (XP) and levels (rewards.ts). Level n needs levelStep × (n−1) × n ink
   * in total: about 2 pages for level 2, 10 for level 4, 50 for level 8 and
   * 200 for level 15, so unlocks take a while to earn.
   */
  rewards: {
    levelStep: 100,
    /** Ink per point of page score. */
    inkPerScore: 0.1,
    inkPerStar: 15,
    notebookBonus: 500,
  },

  /**
   * Sticker thresholds (core/stickers.ts). Speed stickers need at least
   * `minKeys` correct keys on the page, so a tiny page can't win them.
   */
  stickers: {
    combo: [50, 100, 200],
    wpm: [30, 50, 70],
    minKeys: 60,
    /** Net speed for the Fair Copy stickers: higher than the pages', as a test is all typing. */
    fairCopyWpm: [40, 60, 80],
    /** Beat the Bell: a timed test this long with no mistakes left in. */
    bellSeconds: 60,
    bigScore: 10_000,
    streak: [3, 7, 30],
    /** Levels for the rank stickers: Scribe, Calligrapher, Master. */
    levels: [5, 12, 23],
    halfwayChapter: 7,
    /** A page finished from midnight up to this hour (local time) earns the secret Midnight Oil. */
    lateHour: 4,
    /** A page cleared in this chapter (0-based) or later on The Snob earns the secret Snob's Nod. */
    snobChapter: 4,
  },

  /**
   * The Snob (milestone 48, core/snob.ts): unlocked by `chapters` Expert
   * chapters in a row in solo Free Play, each played from its first page with
   * no game over, at most `leaksAllowed` creatures past the red line, at least
   * `minWords` words counted, and words finished early: a mean finish point
   * (core/finishDistance.ts) of at most `maxFinish`. A chapter resumed part
   * way through neither counts nor breaks the run. Provisional: set from real
   * Expert play (a fast script on Normal finished at 0.12–0.21).
   */
  snob: {
    unlock: { chapters: 3, leaksAllowed: 0, minWords: 20, maxFinish: 0.3 },
  },

  /**
   * The Daily Page (core/daily.ts): one short seeded notebook a day, the same
   * for every player on the same layout, always on Normal. Its pages are
   * tuned like Practice chapter `chapter` (0-based) and the last one brings
   * a boss, a different one each day. Daily #1 was `epoch` (local date).
   */
  daily: {
    epoch: { year: 2026, month: 11, day: 17 },
    chapter: 3,
    plan: ['drip', 'blotling', 'blotling'] as PageKind[],
    /** Results kept for the record (the best score and streaks are kept regardless). */
    keepResults: 60,
    /** A words language's Daily Page includes the accents of its first accent chapters (French: not ë ï ü). */
    accentChapters: 4,
  },

  /**
   * Accented letters (core/accents.ts, REQUIREMENTS §13d): they cost extra key
   * presses on most keyboards (ê is ^ then e), so they count for more.
   */
  accents: {
    /** Each extra key press counts like this many more letters when ranking a word's difficulty. */
    pressWeight: 1,
    /** Each extra key press in a creature's text gives it this much longer to cross the page, in seconds. */
    slowdownSecPerPress: 0.6,
    /** With the "Letters + accents" preset, how much more often words with an accent are picked. */
    practiceWeight: 3,
    /** In the ¿ ¡ chapter, the chance a word comes as a question or exclamation (otherwise 0.2). */
    markChapterPunctuation: 0.6,
    /** An accent chapter's pages (the Contents page's "Accents" part). */
    plan: ['drip', 'blotling', 'blotling'] as TargetKind[],
    /** Accent chapters are paced like this Apprentice chapter (a gentle one: the letters are new). */
    paceChapter: 4,
    /** In an accent chapter, how much more often its new letters come up as drips. */
    newLetterWeight: 8,
    /** In an accent chapter, how strongly words lean towards ones with an accent. */
    chapterWordBias: 6,
  },
  /**
   * Holiday looks (core/seasons.ts, docs/HOLIDAYS.md), by the player's local
   * date. `calendar` is every look in three layers: a season always applies, a
   * holiday covers it, a day covers both (except on a holiday's own date, and
   * a first day of a season gives way to any holiday). Where holidays could
   * overlap, the earlier one in the list wins. `planned` looks aren't built
   * yet: the game skips them, the tests check their dates.
   */
  seasons: {
    calendar: [
      // Seasons: fixed dates near the equinoxes and solstices (northern hemisphere).
      { id: 'spring', layer: 'season', from: { month: 3, day: 20 }, to: { month: 6, day: 20 } },
      { id: 'summer', layer: 'season', from: { month: 6, day: 21 }, to: { month: 9, day: 21 } },
      { id: 'autumn', layer: 'season', from: { month: 9, day: 22 }, to: { month: 12, day: 20 } },
      { id: 'winter', layer: 'season', from: { month: 12, day: 21 }, to: { month: 3, day: 19 } },
      // Holidays, in priority order.
      { id: 'newYear', layer: 'holiday', date: { month: 1, day: 1 }, from: { month: 12, day: 31 }, to: { month: 1, day: 4 } },
      { id: 'valentines', layer: 'holiday', planned: true, date: { month: 2, day: 14 }, from: { month: 2, day: 1 }, to: { month: 2, day: 14 } },
      { id: 'stPatricks', layer: 'holiday', planned: true, englishOnly: true, date: { month: 3, day: 17 }, from: { month: 3, day: 10 }, to: { month: 3, day: 17 } },
      { id: 'easter', layer: 'holiday', planned: true, date: 'easter', daysBefore: 14, daysAfter: 1, notBefore: { month: 3, day: 18 } },
      { id: 'fourthOfJuly', layer: 'holiday', planned: true, englishOnly: true, date: { month: 7, day: 4 }, from: { month: 6, day: 27 }, to: { month: 7, day: 5 } },
      { id: 'halloween', layer: 'holiday', planned: true, date: { month: 10, day: 31 }, from: { month: 10, day: 1 }, to: { month: 11, day: 1 } },
      // The fourth Thursday of November, from two weeks before through the Sunday after.
      { id: 'thanksgiving', layer: 'holiday', englishOnly: true, date: { month: 11, weekday: 4, nth: 4 }, daysBefore: 14, daysAfter: 3 },
      { id: 'christmas', layer: 'holiday', date: { month: 12, day: 25 }, from: { month: 12, day: 1 }, to: { month: 12, day: 30 } },
      // Days: one date each.
      { id: 'handwriting', layer: 'day', planned: true, date: { month: 1, day: 23 } },
      { id: 'groundhog', layer: 'day', planned: true, date: { month: 2, day: 2 } },
      { id: 'leapDay', layer: 'day', planned: true, date: { month: 2, day: 29 } },
      { id: 'grammar', layer: 'day', planned: true, date: { month: 3, day: 4 } },
      { id: 'firstSpring', layer: 'day', yieldsToHolidays: true, date: { month: 3, day: 20 } },
      { id: 'aprilFools', layer: 'day', planned: true, date: { month: 4, day: 1 } },
      { id: 'worldBook', layer: 'day', planned: true, date: { month: 4, day: 23 } },
      { id: 'spaceDay', layer: 'day', planned: true, date: { month: 5, day: 4 } },
      { id: 'firstSummer', layer: 'day', yieldsToHolidays: true, date: { month: 6, day: 21 } },
      { id: 'typewriter', layer: 'day', planned: true, date: { month: 6, day: 23 } },
      { id: 'emoji', layer: 'day', planned: true, date: { month: 7, day: 17 } },
      { id: 'literacy', layer: 'day', planned: true, date: { month: 9, day: 8 } },
      { id: 'firstAutumn', layer: 'day', yieldsToHolidays: true, date: { month: 9, day: 22 } },
      { id: 'punctuation', layer: 'day', planned: true, date: { month: 9, day: 24 } },
      { id: 'dictionary', layer: 'day', planned: true, date: { month: 10, day: 16 } },
      { id: 'firstWinter', layer: 'day', yieldsToHolidays: true, date: { month: 12, day: 21 } },
    ] as readonly CalendarLook[],
    /** Share of Scrawler words taken from the season's words, when enough fit the player's keys. */
    wordShare: 0.2,
    /** In a season (not a holiday or day), one creature in this many wears a trimming. */
    trimmingEvery: 3,
    /** Summer sunglasses' lenses: see-through, so the eyes behind them still show. */
    shadesAlpha: 0.85,
    /** Page decor (render/seasonDecor.ts): kept to the edges and faint, so it never competes with text. */
    decor: {
      alpha: 0.55,
      /**
       * Bits drifting over the page at once, by look (none with reduced motion):
       * leaves, snowflakes, petals or fireflies. Seasons stay lighter than holidays.
       */
      falling: {
        newYear: 22,
        thanksgiving: 5,
        christmas: 26,
        spring: 6,
        summer: 7,
        autumn: 3,
        winter: 10,
        firstSpring: 12,
        firstSummer: 0,
        firstAutumn: 1,
        firstWinter: 18,
      } as Partial<Record<LookId, number>>,
      /** First day of summer: the sun takes this long to come up over the corner, in seconds. */
      sunriseSec: 6,
      /** Falling speed, px/s, and sideways sway, px. */
      fallSpeed: [18, 42],
      sway: 14,
      /** Falling bits stay this faint, below the decor. */
      fallingAlpha: 0.35,
    },
  },

  /**
   * "Ready for more?" (core/nudges.ts): after a Free Write chapter where every
   * page got one of `grades`, offer the Everything keys and/or the next
   * difficulty. Never before chapter `fromChapter` (1-based), and after an
   * answer, not again for `waitChapters` chapters.
   */
  /**
   * Why a page was lost, for one line on the game-over card (grade.ts lossReason):
   * wrong keys, when they took at least this share of the ink lost; otherwise
   * too much got past the margin (too slow, or the wrong creatures first).
   */
  lossReason: { mistakeShare: 0.4 },
  nudges: {
    fromChapter: 5,
    grades: ['A+', 'A'] as Grade[],
    waitChapters: 3,
    /**
     * Learn to Type's hidden level steps down after this many game overs in a
     * row on a chapter's ordinary pages (core/nudges.ts courseStep). Boss pages
     * don't count: bosses slow down after losses already (`boss.ease`).
     */
    stuck: { afterLosses: 3 },
    /**
     * The other way: below `upTo`, after `chapters` smooth chapters in a row,
     * the level steps up (core/nudges.ts courseStep, smoothRun). Smooth: no
     * game over, and at most `leaksAllowed` creatures past the red line.
     * Chapters before `fromChapter` (0-based) don't count either way: with two
     * or three keys they prove little, and the 2.51.0 study saw every persona
     * step up after them only to step down a few chapters later.
     * Hard and Expert stay a Free Play choice.
     */
    steady: { chapters: 2, upTo: 'normal' as Difficulty, fromChapter: 3, leaksAllowed: 1 },
  },

  /**
   * Holding creatures back (M39, core/pushBack.ts). Each correct key stops the
   * creature it lands on for `stallMs` (restarted by every key, never added
   * up), so typing faster than that holds it still; a boss stops for a
   * `bossStallFactor` share of it, all of its parts together. Each word
   * finished on a crimson or violet creature, before its last, slides it back
   * `knockbackPx` towards the right, easing out at `knockbackEase` per second.
   * Near the right edge there may be no room to slide: the distance left over
   * becomes a hold instead (the time it would take to walk it back), up to
   * `knockbackMaxHoldMs`.
   */
  /**
   * With no creature on the page (an ink bottle doesn't count), the next one
   * comes within this long, however long the page's spawn interval is (M39).
   */
  emptyPageSpawnMs: 400,

  /** The margin note (M39) goes on the first creature to come this close to the red margin. */
  marginNotePx: 260,

  pushBack: {
    stallMs: { relaxed: 220, normal: 150, hard: 120, expert: 90, snob: 75 } as Record<Difficulty, number>,
    bossStallFactor: 0.5,
    knockbackPx: 90,
    knockbackEase: 8,
    knockbackMaxHoldMs: 1500,
  },

  /**
   * Where a brand-new player starts, by their answer to "New to typing?"
   * (M38, core/onboarding.ts). `keys`: the default letters, or the
   * Everything preset. `skipTips`: tips someone who types quickly doesn't need.
   */
  onboarding: {
    new: { mode: 'apprentice', difficulty: 'normal', keys: 'default', skipTips: [] },
    some: { mode: 'practice', difficulty: 'relaxed', keys: 'default', skipTips: [] },
    fast: { mode: 'practice', difficulty: 'normal', keys: 'everything', skipTips: ['basics', 'space'] },
  } as const,

  /** Each target's speed varies randomly by up to ±this fraction. */
  speedJitter: 0.15,
  /** Empty space to keep behind the last target in a lane before spawning another. */
  laneGapPx: 100,
  /**
   * New targets rush in from the right until their whole word is on the page,
   * then settle to their own speed, so a long word never makes you wait.
   */
  entry: {
    /** Top speed while entering, px/s. */
    speed: 900,
    /** Slows down near the stopping point: speed is at most this × the distance left, per second. */
    brakePerSec: 6,
    /** Entering ends when the right edge is this far inside the page. */
    marginPx: 24,
    /** Never closer than this behind the target ahead in the same lane. */
    gapPx: 40,
  },
  menu: {
    /**
     * Shortcut letters are ignored this long after a menu screen opens, so
     * typing carried over from play (e.g. after an accidental pause) can't
     * restart or quit by mistake.
     */
    shortcutDelayMs: 400,
    /**
     * "Use it now" on the unlock card: how long the card shows the change
     * ("Using it ✓" and a pop of the picture) before it moves on or closes
     * (ui/unlockDialog.ts). The persona walkthrough found a card that closed
     * at once felt like nothing had happened.
     */
    equipShowMs: 600,
  },
  /**
   * The bar under capital letters on creatures (src/render/creatures/common.ts),
   * so c/C, s/S, o/O and friends can't be mixed up. Sizes are shares of the font size
   * or of the letter's width.
   */
  capitalTick: {
    /** How far below the text's middle the bar sits, in font sizes. */
    offset: 0.5,
    /** Bar thickness, in font sizes. */
    thickness: 0.09,
    /** Bar length as a share of the letter's width. */
    widthShare: 0.55,
    minWidthPx: 6,
  },
  /** Fair Copy, the typing-speed test (src/core/fairCopy.ts). */
  fairCopy: {
    /** Each mistake left in costs this many characters of net speed (5 = one word, the usual net-WPM rule). */
    errorPenaltyChars: 5,
    /** Lengths of the timed tests, in seconds. */
    timedSeconds: [30, 60],
    /** A key needs this many timed presses to count among the slowest keys. */
    slowKeyMinPresses: 2,
    slowKeysShown: 3,
    /** The scribe cheers every this many correct keys in a row. */
    streakCheer: 30,
    /** The passage's text size, in page pixels. */
    fontSize: 26,
    /** Letters sit this far above their ruled line, so the rule runs under them; only descenders (g, y) dip through it. */
    baselineLift: 4,
    /** Steady WPM (core/steadyWpm.ts): the mean of the last `runs` of a kind of test, shown once there are `minRuns`. */
    steady: { runs: 5, minRuns: 3 },
    /**
     * Easing (time constants, ms; about 2.5 of them to settle): the caret
     * slides to each new letter, and a timed test's lines scroll rather than
     * jump. Both are instant with reduced motion.
     */
    caretGlideMs: 22,
    scrollGlideMs: 55,
  },
  /** Playing together over the local network (src/core/net/, src/net/; REQUIREMENTS §13e). */
  net: {
    /** Players in one L-Ink party, the host included (so up to 3 guests). */
    maxPlayers: 4,
    /** Local addresses kept in a handshake code. Each costs about 25 characters; two covers IPv4 and IPv6. */
    maxCandidates: 2,
    /** Give up gathering local addresses after this long (some browsers wait for interfaces that never answer). */
    gatherTimeoutMs: 3000,
    /** A connection that hasn't opened this long after both codes are in is reported as unreachable. */
    connectTimeoutMs: 15000,
    /** A joiner waits this long for the host to enter their code. */
    answerWaitMs: 10 * 60 * 1000,
    /** The host checks each player this often (and lines up clocks for countdowns). */
    pingIntervalMs: 2000,
    /** A player not heard from for this long has left. */
    silentTimeoutMs: 8000,
    /** Each player's status (menu, playing, racing) is checked this often while in a party; only changes are sent (M42). */
    statusIntervalMs: 500,
    /** QR pairing (src/net/scan.ts): the camera is checked for a code this often. */
    scanIntervalMs: 150,
  },
  /** Where runs end (src/core/runLog.ts, M43): each player's most recent run endings kept for the difficulty pass. */
  runLog: { max: 50 },
  /** Co-op Free Play (src/core/coop.ts, M45b). */
  coop: {
    /**
     * Chance that a spawn on a Scrawler page is a team creature (one word per
     * player), by how many play: bigger teams make bigger creatures, so they come a little less often.
     */
    teamChance: { 2: 0.3, 3: 0.25, 4: 0.2 } as Record<number, number>,
    /** A team creature's words go on every `laneGap`-th lane, so they don't crowd each other (2: every other lane). */
    laneGap: 2,
    /** Team words are shorter than the page's own: its word complexity times this. */
    wordComplexity: 0.6,
    /** And a little slower, since everyone has to get to theirs (more so with more players). */
    speedFactor: { 2: 0.85, 3: 0.8, 4: 0.75 } as Record<number, number>,
    /** More typists clear a page sooner: each player after the first adds this share of the page's creatures… */
    sizePerPlayer: 0.25,
    /** …and room for this many more on the page at once (still never more than the keys can tell apart). */
    onScreenPerPlayer: 1,
    /** Points for the player who types a team creature's last word. */
    teamBonus: 60,
    /**
     * Clash grace: a first letter that finds nothing because a teammate
     * locked that creature this recently isn't a mistake (no cost, not counted).
     */
    clashGraceMs: 400,
    /** Over L-Ink (M45c): the host sends everyone a snapshot of the page this often. */
    snapshotMs: 50,
  },
  /** Ink Race (src/core/race.ts, src/raceSession.ts; REQUIREMENTS §13e). */
  race: {
    /** Keys that still land after a mistake (shown in red) before the rest are blocked until Backspace. */
    maxWrong: 5,
    /** The 3-2-1 countdown. */
    countdownMs: 3000,
    /** Start is sent this long before the countdown begins, so every device has it in time. */
    leadMs: 1200,
    /** Each racer reports progress (and the host sends standings) this often. */
    progressIntervalMs: 100,
    /** A race ends after this long even if someone hasn't finished. */
    maxMs: 3 * 60 * 1000,
    /** A timed test together ends this long after its time is up, if a result still hasn't come in. */
    timedGraceMs: 2500,
    /**
     * Teammates' carets (M45, core/teamCarets.ts) are drawn this far behind
     * real time, between two progress samples, so they glide. A little more
     * than two progress intervals, so a late sample doesn't stall them.
     */
    caretDelayMs: 220,
    /** How quickly a drawn caret catches up with where it should be: a smoothing time, in ms. */
    caretSmoothMs: 60,
    /** Samples older than this are dropped. */
    caretKeepMs: 2000,
  },
  /** The faint manuscript the scribe writes as a page goes on (src/render/manuscript.ts). */
  manuscript: {
    /** How strong the scribbles are, 0..1. Faint, so they never compete with targets. */
    alpha: 0.13,
    strokeWidth: 1.6,
    /** Left and right edges of the writing, in page pixels from the margin and the right edge. */
    insetLeft: 28,
    insetRight: 48,
    /** The first line starts this much further in, like a paragraph. */
    indent: 44,
    /** Letter widths and heights (x-height, ascenders, descenders). */
    letterWidth: [5, 9],
    xHeight: 8,
    ascender: 19,
    descender: 9,
    /** Chance a letter is tall or hangs below the line. */
    ascenderChance: 0.16,
    descenderChance: 0.1,
    /** Chance a short letter is a small loop (like "e") rather than a hump (like "n"). */
    loopChance: 0.35,
    /** How far a hump leans back at its peak, as a share of its width (under 1 stays open). */
    humpCurl: [0.2, 0.6],
    /** How wide a loop is, as a share of its height (tall letters and descenders always loop). */
    loopWidth: [0.2, 0.3],
    /** Forward lean of the handwriting: sideways shift per pixel of height. */
    slant: 0.28,
    /** Points per letter: more is smoother. */
    letterSteps: 18,
    /** Letters per word, and the gap between words. */
    wordLetters: [2, 9],
    wordGap: [11, 17],
    /** The last line ends somewhere in this share of the width. */
    lastLine: [0.35, 0.7],
    /** Revealed share eases toward progress at this rate per second. */
    revealRate: 1.6,
    /** The heading writes itself in over this long at the start of a page. */
    headingMs: 1200,
    headingAlpha: 0.55,
    /** Blots where a creature got through: darker than the writing, so the damage shows. */
    blotAlpha: 0.38,
    blotRadius: [7, 11],
    /** With nothing written on that line yet, a blot lands this far in from the start. */
    blotNoWriting: 120,
    /** On a boss page, this share of the writing waits for the boss. */
    bossShare: 0.12,
    /** The scribe winces this long when a creature gets through, and cheers this long at the end of a page. */
    winceMs: 900,
    cheerMs: 1400,
    /** The scribe looks up when a creature is this close to the margin (creatures look worried here too). */
    glanceDistance: 240,
  },
  /** Word lists downloaded from a topic's Wikipedia article (src/content/vocabApi.ts). */
  vocab: {
    /** Most words kept from one article. */
    maxWords: 300,
    /** Fewer usable words than this and the download counts as empty. */
    minWords: 20,
    /**
     * How much an appearance counts, by word-pack tier (0 = most common).
     * Tier 0 ("the", "and", "water") is too everyday to say anything about a topic.
     */
    tierWeights: [0, 1, 2.5, 4, 4],
    /** Words of the commoner tiers must appear at least this often to count as related. */
    minCount: 2,
    /** From this tier on, a single appearance is enough (rare words are telling). */
    rareTier: 3,
    /** A word capitalised at least this share of the time is taken for a name. */
    nameShare: 0.6,
    /** How much an appearance of a name counts: above every tier, so "skywalker" and "tatooine" come first. */
    nameWeight: 6,
    /** How much an appearance of another word the pack doesn't have counts ("lightsaber"): like the rarest tier. */
    newWeight: 4,
    /** Names and new words must appear at least this often (one mention is often a passing reference). */
    newMinCount: 2,
  },
  /** The computer types another layout than the one picked (core/layoutMismatch.ts, milestone 57a). */
  layoutMismatch: {
    /**
     * Keys in a row that another layout explains and the picked one doesn't,
     * before the note. A key only the picked layout explains starts the count again.
     */
    keys: 6,
  },
  /** The gentle "What do you think of Inky Keys?" (milestone 58, core/feedbackAsk.ts). */
  feedbackAsk: {
    /** Different days a player has played before the main menu asks once. */
    days: 7,
  },
};

/** Page types for chapter `chapter` (0-based). */
export function chapterPlan(chapter: number): readonly PageKind[] {
  const chapters = GAME_CONFIG.chapters;
  return chapters[Math.min(chapter, chapters.length - 1)] ?? ['drip'];
}

export interface PageParams {
  kind: TargetKind;
  /** Drip pages: which keys the drips carry. */
  pool: PagePool;
  size: number;
  spawnIntervalMs: number;
  maxOnScreen: number;
  speed: number;
  /** Word difficulty, 0 (easiest) to 1 (hardest). */
  complexity: number;
  inkLoss: number;
  /** Chance per spawn of each tougher variant. */
  variants: VariantChances;
  /** Chance per spawn of a sprinkled Run-on (see GAME_CONFIG.sprinkles). */
  sprinkles: SprinkleChances;
}

export interface SprinkleChances {
  runon: number;
}

type SprinkleSettings = { fromChapter: number; fromApprenticeChapter: number; start: number; perChapter: number; max: number };

/**
 * Chance of a sprinkled Run-on on a page of type `kind`.
 * `apprentice`: count from the Apprentice start chapters, at Apprentice pace.
 */
export function sprinkleChances(
  kind: TargetKind,
  chapter: number,
  apprentice = false,
  canUse: (kind: TargetKind) => boolean = () => true,
): SprinkleChances {
  const s = GAME_CONFIG.sprinkles;
  if (!s.pageKinds.includes(kind)) return { runon: 0 };
  const chance = (c: SprinkleSettings, sprinkled: TargetKind) => {
    const from = apprentice ? c.fromApprenticeChapter : c.fromChapter;
    if (chapter < from || !canUse(sprinkled)) return 0;
    const steps = (chapter - from) * (apprentice ? GAME_CONFIG.apprentice.pace : 1);
    return Math.min(c.max, c.start + c.perChapter * steps);
  };
  return { runon: chance(s.runon, 'runon') };
}

export interface VariantChances {
  /** Needs 2 completions in a row. */
  crimson: number;
  /** Needs 3 completions in a row. */
  violet: number;
  /** Text hidden until partway across (independent of the other two). */
  ghost: number;
}

/** Variant chances for a target type, chapter and difficulty. */
export function variantChances(kind: TargetKind, chapter: number, difficulty: Difficulty): VariantChances {
  const v = GAME_CONFIG.variants;
  if (!v.kinds.includes(kind)) return { crimson: 0, violet: 0, ghost: 0 };
  const scale = DIFFICULTY_PROFILES[difficulty].variants;
  const chance = (c: { fromChapter: number; start: number; perChapter: number; max: number }) =>
    chapter < c.fromChapter ? 0 : Math.min(c.max, c.start + c.perChapter * (chapter - c.fromChapter)) * scale;
  return { crimson: chance(v.crimson), violet: chance(v.violet), ghost: chance(v.ghost) };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Settings for page `page` of chapter `chapter` (both 0-based). `canUse`
 * says whether the player's keys can produce a target type (e.g. Run-ons
 * need the space key); unusable pages become Scrawler pages.
 */
export function pageParams(
  difficulty: Difficulty,
  chapter: number,
  page: number,
  canUse: (kind: TargetKind) => boolean = () => true,
  /** Page types for this chapter (the Apprentice campaign has its own). */
  plan: readonly PageKind[] = chapterPlan(chapter),
): PageParams {
  const entry = plan[page % plan.length] ?? 'drip';
  const planned: TargetKind = entry === 'symbols' ? 'drip' : entry;
  const kind = canUse(planned) ? planned : 'blotling';
  const pool: PagePool = kind !== 'drip' ? 'all' : entry === 'symbols' ? 'symbols' : 'letters';
  const base = GAME_CONFIG.base[kind];
  const limits = GAME_CONFIG.limits[kind];
  const profile = DIFFICULTY_PROFILES[difficulty];
  const p = GAME_CONFIG.progression;

  const growth = (1 + p.chapterStep * chapter) * (1 + p.pageStep * page);

  return {
    kind,
    pool,
    size: Math.round(clamp(base.size * (1 + p.sizeStep * chapter), 1, limits.maxSize)),
    spawnIntervalMs: clamp((base.spawnIntervalMs * profile.spawnInterval) / growth, limits.minSpawnIntervalMs, Infinity),
    maxOnScreen: clamp(
      base.maxOnScreen + profile.maxOnScreen + Math.floor(chapter / p.chaptersPerExtraOnScreen),
      1,
      limits.maxOnScreen,
    ),
    speed: clamp(base.speed * profile.speed * growth, 1, limits.maxSpeed),
    complexity: clamp(
      p.complexityStart + profile.complexity + p.complexityPerChapter * chapter + p.complexityPerPage * page,
      0,
      1,
    ),
    inkLoss: Math.round(base.inkLoss * profile.inkLoss),
    variants: variantChances(kind, chapter, difficulty),
    sprinkles: sprinkleChances(kind, chapter, false, canUse),
  };
}

/** Ink a wrong key costs on this page (GAME_CONFIG.mistakes). `chapter` is 0-based. */
export function mistakeInk(difficulty: Difficulty, chapter: number, apprentice: boolean): number {
  const m = GAME_CONFIG.mistakes;
  const full = m.ink[difficulty];
  if (!apprentice || full === 0) return full;
  if (chapter < m.fromApprenticeChapter) return 0;
  const ramp = Math.min(1, (chapter - m.fromApprenticeChapter + 1) / m.rampChapters);
  return Math.ceil(full * ramp);
}

/** Correct keys in a row needed to win a little ink back, growing with the chapter. */
export function streakKeys(chapter: number): number {
  const s = GAME_CONFIG.recovery.streak;
  return Math.min(s.maxKeys, s.keys + s.keysPerChapter * chapter);
}

/** How fast a page runs after `losses` (1 is normal speed), by an ease curve like `boss.ease`. */
function easeScale(e: { afterLosses: number; step: number; minScale: number }, losses: number): number {
  if (losses < e.afterLosses) return 1;
  return Math.max(e.minScale, Math.round((1 - e.step * (losses - e.afterLosses + 1)) * 100) / 100);
}

/** How fast a boss page runs after `losses` lost tries in a row at it: 1 is normal speed. */
export function bossEaseScale(losses: number): number {
  return easeScale(GAME_CONFIG.boss.ease, losses);
}

/** How fast Learn to Type's pages run at `paceLosses` (GAME_CONFIG.apprentice.paceEase): 1 is normal speed. */
export function paceEaseScale(paceLosses: number): number {
  return easeScale(GAME_CONFIG.apprentice.paceEase, paceLosses);
}

/** Chance that an ordinary spawn also sends an ink bottle, and how fast it moves. */
export function bottleParams(chapter: number): { chance: number; speedFactor: number } {
  const b = GAME_CONFIG.recovery.bottle;
  return {
    chance: Math.max(b.minChance, b.chance - b.chancePerChapter * chapter),
    speedFactor: Math.min(b.maxSpeedFactor, b.speedFactor + b.speedPerChapter * chapter),
  };
}
