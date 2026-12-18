/**
 * The save file: everything Inky Keys keeps on the device (REQUIREMENTS §8).
 * It never leaves the device unless the player exports it themselves.
 *
 * Bump SAVE_VERSION and add a step to `MIGRATIONS` whenever the shape
 * changes, so older saves (and exported backups) keep loading.
 */
import { APPRENTICE_CHAPTERS, type GameMode } from '../core/campaign';
import { LETTER_CHAPTERS } from '../content/layouts/pairs';
import { migrateCourse } from './courseMigration';
import { BOSS_KINDS, DEFAULT_DIFFICULTY, DEFAULT_KEYS, DIFFICULTIES, GAME_CONFIG, type BossKind, type Difficulty } from '../core/config';
import { isStickerId } from '../core/stickers';
import type { PowerSwitches } from '../core/abilities';
import { type RecentRun } from '../core/steadyWpm';
import { isPassageId } from '../core/fairCopy';
import { isMechanic } from '../core/mechanics';
import { readRunLog, type RunEnd } from '../core/runLog';
import type { Grade } from '../core/grade';
import { DEFAULT_NUDGES, type NudgeState } from '../core/nudges';
import { DEFAULT_DISCOVERIES, isDiscoveryId, type DiscoveryState } from '../core/discoveries';
import { DEFAULT_FEEDBACK_ASK, isFeedbackAskId, type FeedbackAskState } from '../core/feedbackAsk';
import { DEFAULT_COSMETICS, UNLOCKS, type Cosmetics } from '../core/rewards';
import { DEFAULT_LAYOUT_ID, isLayoutId } from '../content/layouts';
import type { LayoutId } from '../content/layouts/types';
import { DEFAULT_LANGUAGE, LANGUAGES, isLanguage, type Language } from '../core/languages';

export const SAVE_VERSION = 32;

export interface KeyStat {
  /** Times typed correctly. */
  hits: number;
  /** Times missed (see input.ts for how misses are attributed). */
  misses: number;
}

export interface SavedPreset {
  id: string;
  name: string;
  chars: string[];
}

/** A notebook in progress, saved at the start of each page so it can be continued. */
export interface SavedNotebook {
  /** Added in version 3; older saves were all Practice. */
  mode: GameMode;
  difficulty: Difficulty;
  /** Chapter and page to resume at (0-based). */
  chapter: number;
  page: number;
  ink: number;
  score: number;
  correct: number;
  errors: number;
  destroyed: number;
  bestCombo: number;
  playMs: number;
  /** Ability charges and held passives when the page began (added in version 7). */
  charges: number;
  eraser: boolean;
  shield: boolean;
  /** ISO timestamp. */
  savedAt: string;
}

/** A downloaded topic word list (REQUIREMENTS §6, optional vocabulary fetch). */
export interface VocabList {
  id: string;
  /** The words language it was downloaded for (added in version 16; older lists are English). */
  lang: Language;
  topic: string;
  words: string[];
  /** Whether its words are used in the game. */
  enabled: boolean;
  /** ISO timestamp. */
  fetchedAt: string;
}

/** Apprentice campaign progress (added in version 3). */
export interface ApprenticeProgress {
  /** How many chapters are open to play (at least 1). */
  unlocked: number;
  /** Best stars (1–3) per page, keyed "chapter-page" (see starKey). */
  stars: Record<string, number>;
  /** The letters' last chapter (15, its Finale) has been finished at least once. */
  completed: boolean;
  /** The whole course, part two included (chapter 25), has been finished at least once (added in version 28). */
  finished: boolean;
  /** Best stars per accent chapter (up to 3 a page), by words language (added in version 16). Index = chapter (0-based); 0 = not yet played. */
  accentStars: Partial<Record<Language, number[]>>;
  /** Learn to Type's own level, set by the game and never picked by the player: relaxed or normal (added in version 23). */
  difficulty: Difficulty;
}

/** Accent options and what's been taught (added in version 16). */
export interface AccentProgress {
  /** Let a plain letter count for its accented one (e for é). Off by default. */
  forgiving: boolean;
  /** Accented letters this player has been shown how to type. */
  seen: string[];
}

/** Ink earned (XP) and equipped cosmetics (added in version 4). */
export interface Progression {
  /** Total ink earned; level and rank follow from it. */
  ink: number;
  cosmetics: Cosmetics;
  /** "Wear the calendar" (milestone 60, v32): the Nib wears each earned holiday set while its holiday lasts. */
  wearCalendar: boolean;
}

export interface Records {
  bestScore: Partial<Record<Difficulty, number>>;
  /** Highest chapter reached (1-based). */
  furthestChapter: Partial<Record<Difficulty, number>>;
  /** Best score on each page, keyed "mode:difficulty:chapter-page" (see pageBestKey; added in version 9). */
  pageBest: Record<string, number>;
}

/** How one Daily Page went (core/daily.ts). */
export interface DailyResult {
  score: number;
  /** Grade of each page cleared, in order. */
  grades: Grade[];
  wpm: number;
  /** Percent, 0–100. */
  accuracy: number;
  /** Every page was cleared (not out of ink or left early). */
  finished: boolean;
  /** Forgiving accents was on (added in version 16; absent means off). */
  forgiving?: true;
}

/** The sticker book (core/stickers.ts; added in version 10). */
export interface StickerBook {
  /** When each sticker was earned (ISO timestamp), by id. */
  earned: Record<string, string>;
  /** Earned but not yet looked at in the book, shown as new. */
  unseen: string[];
  /** Boss kinds beaten at least once. */
  bossesBeaten: BossKind[];
}

/** A best Fair Copy result. */
export interface FairCopyBest {
  /** Net words per minute. */
  wpm: number;
  /** 0..1. */
  accuracy: number;
  /** ISO timestamp. */
  at: string;
  /** How long the run took and how many characters it typed, so it can be raced as a ghost (added in version 18). */
  pace?: { chars: number; ms: number };
}

/** Fair Copy results (core/fairCopy.ts; added in version 14). */
export interface FairCopyProgress {
  /** Tests finished. */
  tests: number;
  /** Best net speed for each kind of test: `passage`, or a timed test's seconds ("30", "60"). */
  best: Record<string, FairCopyBest>;
  /** Passages (ids) copied out to the end at least once (added in version 15). */
  copied: string[];
  /** The best run on each passage (by id), with its pace for the ghost (added in version 18). */
  passages: Record<string, FairCopyBest>;
  /** The last few runs of each kind of test (keyed like `best`), for Steady WPM (added in version 20). */
  recent: Record<string, RecentRun[]>;
}

/**
 * Which kinds of Fair Copy test have a best: a whole passage, or a timed
 * length, kept per words language. English keys are as they always were
 * ("passage", "60"); others are prefixed ("fr:passage").
 */
export function fairCopyKey(seconds: number | null, lang: Language = DEFAULT_LANGUAGE): string {
  const kind = seconds === null ? 'passage' : String(seconds);
  return lang === DEFAULT_LANGUAGE ? kind : `${lang}:${kind}`;
}

const FAIR_COPY_KEYS: readonly string[] = LANGUAGES.flatMap((lang) => [
  fairCopyKey(null, lang),
  ...GAME_CONFIG.fairCopy.timedSeconds.map((s) => fairCopyKey(s, lang)),
]);

/** Daily Page history (added in version 9). */
export interface DailyProgress {
  /** The last Daily Page played (its number), or null. */
  lastId: number | null;
  /** Days in a row played, up to lastId. */
  streak: number;
  bestStreak: number;
  best: number;
  /** Recent results, keyed by Daily Page number (the oldest are dropped). */
  results: Record<string, DailyResult>;
}

export interface SaveData {
  version: typeof SAVE_VERSION;
  keys: string[];
  difficulty: Difficulty;
  customPresets: SavedPreset[];
  keyStats: Record<string, KeyStat>;
  records: Records;
  notebook: SavedNotebook | null;
  /** Added in version 2. */
  vocab: VocabList[];
  /** Added in version 3. */
  apprentice: ApprenticeProgress;
  /** Added in version 4. */
  profile: Progression;
  /** Which mechanics this player has been shown, and whether to show more (added in version 7). */
  tutorials: Tutorials;
  /** Whether this player uses passive powers and powers fired from the wheel (added in version 20). */
  powers: PowerSwitches;
  /** The keyboard layout this player types on (added in version 8). */
  layout: LayoutId;
  /** Added in version 9. */
  daily: DailyProgress;
  /** Added in version 10. */
  stickers: StickerBook;
  /** "Ready for more?" suggestions (added in version 13). */
  nudges: NudgeState;
  /** Added in version 14. */
  fairCopy: FairCopyProgress;
  /** The language words come in for this player (added in version 16). */
  wordsLanguage: Language;
  /** Added in version 16. */
  accents: AccentProgress;
  /** Where recent runs ended, for the difficulty pass (added in version 17; core/runLog.ts). */
  runLog: RunEnd[];
  /** Co-op Free Play's best game with a L-Ink party (added in version 19), or null before the first. */
  coopBest: CoopBest | null;
  /** Lost tries in a row at one chapter's boss (added in version 21), or null. */
  bossLosses: BossLosses | null;
  /** Learn to Type's slowdown after lost pages (added in version 22; core/world.ts `World.paceLosses`). */
  paceLosses: number;
  /** Learn to Type's measure of how fast the player types on word pages, in keys per minute; 0 before the first (added in version 25; core/wordPace.ts). */
  typingCpm: number;
  /** Learn to Type's steps of extra word-page headroom, earned by clearing word pages comfortably (added in version 29; core/wordPace.ts `nextComfort`). */
  wordComfort: number;
  /** The Snob, the hidden difficulty above Expert (added in version 24; core/snob.ts). */
  snob: SnobProgress;
  /**
   * A few lines pages written, by `fewLinesKey` (words language, layout and chapter), so each
   * visit shows the next phrases (added in version 26; core/fewLines.ts).
   */
  fewLines: Record<string, number>;
  /** Hidden features named to this player or used by them (added in version 30; core/discoveries.ts). */
  discoveries: DiscoveryState;
  /** Days played and which "What do you think?" asks were shown (added in version 31; core/feedbackAsk.ts). */
  feedbackAsk: FeedbackAskState;
}

/** The Snob's unlock: whether it's offered, and good Expert chapters in a row towards it. */
export interface SnobProgress {
  unlocked: boolean;
  run: number;
}

/**
 * Lost tries in a row at the boss of one chapter, so a boss that has slowed down
 * after losses (core/config.ts `boss.ease`) stays slower after a reload or a trip to the menu.
 */
export interface BossLosses {
  mode: GameMode;
  /** 0-based. */
  chapter: number;
  losses: number;
}

/** The team's best co-op Free Play game (M45c): kept on every player's device. */
export interface CoopBest {
  /** Everyone's points together. */
  score: number;
  /** The chapter reached (from 1). */
  chapter: number;
  /** How many played. */
  players: number;
}

export interface Tutorials {
  /** Show a briefing before a page that has something new. */
  enabled: boolean;
  /** Mechanic ids (core/mechanics.ts) already explained. */
  seen: string[];
}

/** File format for export/import. */
export interface SaveExport {
  /** The game's first name (Inkling), kept so every export, old or new, imports. */
  app: 'inkling';
  exportedAt: string;
  save: SaveData;
}

export class SaveFormatError extends Error {
  constructor(
    message: string,
    /** 'invalid' = not an Inky Keys save; 'newer' = made by a newer version of the game. */
    readonly reason: 'invalid' | 'newer' = 'invalid',
  ) {
    super(message);
    this.name = 'SaveFormatError';
  }
}

export function defaultSave(): SaveData {
  return {
    version: SAVE_VERSION,
    keys: [...DEFAULT_KEYS],
    difficulty: DEFAULT_DIFFICULTY,
    customPresets: [],
    keyStats: {},
    records: { bestScore: {}, furthestChapter: {}, pageBest: {} },
    notebook: null,
    vocab: [],
    apprentice: { unlocked: 1, stars: {}, completed: false, finished: false, accentStars: {}, difficulty: 'relaxed' },
    profile: { ink: 0, cosmetics: { ...DEFAULT_COSMETICS }, wearCalendar: true },
    tutorials: { enabled: true, seen: [] },
    powers: { passive: true, triggered: true },
    layout: DEFAULT_LAYOUT_ID,
    daily: defaultDaily(),
    stickers: { earned: {}, unseen: [], bossesBeaten: [] },
    nudges: { ...DEFAULT_NUDGES },
    fairCopy: { tests: 0, best: {}, copied: [], passages: {}, recent: {} },
    wordsLanguage: DEFAULT_LANGUAGE,
    accents: { forgiving: false, seen: [] },
    runLog: [],
    coopBest: null,
    bossLosses: null,
    paceLosses: 0,
    typingCpm: 0,
    wordComfort: 0,
    snob: { unlocked: false, run: 0 },
    fewLines: {},
    discoveries: structuredClone(DEFAULT_DISCOVERIES),
    feedbackAsk: structuredClone(DEFAULT_FEEDBACK_ASK),
  };
}

export function defaultDaily(): DailyProgress {
  return { lastId: null, streak: 0, bestStreak: 0, best: 0, results: {} };
}

// --- Validation -------------------------------------------------------------
// Saves come from IndexedDB or from files the player imports, so every field
// is checked rather than trusted.

type Json = Record<string, unknown>;

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const isDifficulty = (v: unknown): v is Difficulty => DIFFICULTIES.includes(v as Difficulty);
const count = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
/** A single character (one code point), as the game uses for keys. */
const isChar = (v: unknown): v is string => typeof v === 'string' && [...v].length === 1;

function chars(v: unknown): string[] {
  return Array.isArray(v) ? [...new Set(v.filter(isChar))] : [];
}

function difficultyRecord(v: unknown): Partial<Record<Difficulty, number>> {
  const out: Partial<Record<Difficulty, number>> = {};
  if (isObject(v)) for (const d of DIFFICULTIES) if (d in v) out[d] = count(v[d]);
  return out;
}

function sanitizeNotebook(v: unknown): SavedNotebook | null {
  if (!isObject(v) || !isDifficulty(v.difficulty)) return null;
  return {
    mode: v.mode === 'apprentice' ? 'apprentice' : 'practice',
    difficulty: v.difficulty,
    chapter: count(v.chapter),
    page: count(v.page),
    ink: count(v.ink),
    score: count(v.score),
    correct: count(v.correct),
    errors: count(v.errors),
    destroyed: count(v.destroyed),
    bestCombo: count(v.bestCombo),
    playMs: count(v.playMs),
    charges: count(v.charges),
    eraser: v.eraser === true,
    shield: v.shield === true,
    savedAt: typeof v.savedAt === 'string' ? v.savedAt : new Date(0).toISOString(),
  };
}

function sanitizeBossLosses(v: unknown): BossLosses | null {
  if (!isObject(v) || (v.mode !== 'apprentice' && v.mode !== 'practice')) return null;
  const losses = count(v.losses);
  return losses > 0 ? { mode: v.mode, chapter: count(v.chapter), losses: Math.min(losses, 1000) } : null;
}

function sanitizeVocab(v: unknown): VocabList[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((list): VocabList[] => {
    if (!isObject(list) || typeof list.id !== 'string' || typeof list.topic !== 'string') return [];
    const words = Array.isArray(list.words)
      ? [...new Set(list.words.filter((w): w is string => typeof w === 'string' && /^\p{Ll}{2,14}$/u.test(w.normalize('NFC'))))]
      : [];
    if (words.length === 0) return [];
    return [
      {
        id: list.id,
        lang: isLanguage(list.lang) ? list.lang : DEFAULT_LANGUAGE,
        topic: list.topic.slice(0, 40),
        words,
        enabled: list.enabled !== false,
        fetchedAt: typeof list.fetchedAt === 'string' ? list.fetchedAt : new Date(0).toISOString(),
      },
    ];
  });
}

function sanitizeApprentice(v: unknown): ApprenticeProgress {
  const a = isObject(v) ? v : {};
  const stars: Record<string, number> = {};
  if (isObject(a.stars)) {
    for (const [key, value] of Object.entries(a.stars)) {
      if (/^\d+-\d+$/.test(key) && typeof value === 'number' && value >= 1 && value <= 3) stars[key] = Math.floor(value);
    }
  }
  const accentStars: Partial<Record<Language, number[]>> = {};
  if (isObject(a.accentStars)) {
    for (const lang of LANGUAGES) {
      const list = a.accentStars[lang];
      // A chapter's best stars: up to 3 a page.
      if (Array.isArray(list)) accentStars[lang] = list.slice(0, 20).map((n) => Math.min(3 * GAME_CONFIG.accents.plan.length, count(n)));
    }
  }
  return {
    unlocked: Math.min(APPRENTICE_CHAPTERS, Math.max(1, count(a.unlocked) || 1)),
    stars,
    completed: a.completed === true,
    finished: a.finished === true,
    accentStars,
    difficulty: a.difficulty === GAME_CONFIG.nudges.steady.upTo ? GAME_CONFIG.nudges.steady.upTo : 'relaxed',
  };
}

function sanitizeProfile(v: unknown): Progression {
  const p = isObject(v) ? v : {};
  const c = isObject(p.cosmetics) ? p.cosmetics : {};
  const pick = <S extends keyof Cosmetics>(slot: S): Cosmetics[S] =>
    typeof c[slot] === 'string' && c[slot] in UNLOCKS[slot] ? (c[slot] as Cosmetics[S]) : DEFAULT_COSMETICS[slot];
  return {
    ink: count(p.ink),
    cosmetics: { nib: pick('nib'), splatter: pick('splatter'), paper: pick('paper'), hat: pick('hat') },
    wearCalendar: p.wearCalendar !== false,
  };
}

/** Check every field of a current-version save. */
function sanitize(v: Json): SaveData {
  const base = defaultSave();
  const keys = chars(v.keys);

  const keyStats: Record<string, KeyStat> = {};
  if (isObject(v.keyStats)) {
    for (const [ch, stat] of Object.entries(v.keyStats)) {
      if (isChar(ch) && isObject(stat)) keyStats[ch] = { hits: count(stat.hits), misses: count(stat.misses) };
    }
  }

  const customPresets: SavedPreset[] = Array.isArray(v.customPresets)
    ? v.customPresets.flatMap((p): SavedPreset[] => {
        if (!isObject(p) || typeof p.id !== 'string' || typeof p.name !== 'string') return [];
        const presetChars = chars(p.chars);
        return presetChars.length > 0 ? [{ id: p.id, name: p.name.slice(0, 40), chars: presetChars }] : [];
      })
    : [];

  const records = isObject(v.records) ? v.records : {};

  return {
    version: SAVE_VERSION,
    keys: keys.length > 0 ? keys : base.keys,
    difficulty: isDifficulty(v.difficulty) ? v.difficulty : base.difficulty,
    customPresets,
    keyStats,
    records: {
      bestScore: difficultyRecord(records.bestScore),
      furthestChapter: difficultyRecord(records.furthestChapter),
      pageBest: sanitizePageBest(records.pageBest),
    },
    notebook: sanitizeNotebook(v.notebook),
    vocab: sanitizeVocab(v.vocab),
    apprentice: sanitizeApprentice(v.apprentice),
    profile: sanitizeProfile(v.profile),
    tutorials: sanitizeTutorials(v.tutorials),
    powers: { passive: !isObject(v.powers) || v.powers.passive !== false, triggered: !isObject(v.powers) || v.powers.triggered !== false },
    layout: isLayoutId(v.layout) ? v.layout : DEFAULT_LAYOUT_ID,
    daily: sanitizeDaily(v.daily),
    stickers: sanitizeStickers(v.stickers),
    nudges: sanitizeNudges(v.nudges),
    fairCopy: sanitizeFairCopy(v.fairCopy),
    wordsLanguage: isLanguage(v.wordsLanguage) ? v.wordsLanguage : DEFAULT_LANGUAGE,
    accents: sanitizeAccents(v.accents),
    runLog: readRunLog(v.runLog),
    coopBest: sanitizeCoopBest(v.coopBest),
    bossLosses: sanitizeBossLosses(v.bossLosses),
    paceLosses: Math.min(count(v.paceLosses), 1000),
    typingCpm: typeof v.typingCpm === 'number' && Number.isFinite(v.typingCpm) ? Math.min(Math.max(0, v.typingCpm), 2000) : 0,
    wordComfort: Number.isInteger(v.wordComfort) ? Math.min(Math.max(0, v.wordComfort as number), GAME_CONFIG.apprentice.wordPace.comfortSteps) : 0,
    snob: {
      unlocked: isObject(v.snob) && v.snob.unlocked === true,
      run: isObject(v.snob) ? Math.min(count(v.snob.run), 1000) : 0,
    },
    fewLines: sanitizeFewLines(v.fewLines),
    discoveries: sanitizeDiscoveries(v.discoveries),
    feedbackAsk: sanitizeFeedbackAsk(v.feedbackAsk),
  };
}

/** Known feature ids, each once; anything else is dropped. */
function sanitizeDiscoveries(v: unknown): DiscoveryState {
  if (!isObject(v)) return structuredClone(DEFAULT_DISCOVERIES);
  const ids = (list: unknown) => (Array.isArray(list) ? [...new Set(list.filter(isDiscoveryId))] : []);
  return { named: ids(v.named), used: ids(v.used), changedLayout: v.changedLayout === true };
}

function sanitizeFeedbackAsk(v: unknown): FeedbackAskState {
  if (!isObject(v)) return structuredClone(DEFAULT_FEEDBACK_ASK);
  const lastDay = typeof v.lastDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.lastDay) ? v.lastDay : null;
  const asked = Array.isArray(v.asked) ? [...new Set(v.asked.filter(isFeedbackAskId))] : [];
  return { days: Math.min(count(v.days), 100000), lastDay, asked };
}

/** `fewLinesKey` strings to visit counts; anything else is dropped. */
function sanitizeFewLines(v: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isObject(v)) return out;
  for (const [key, visits] of Object.entries(v).slice(0, 1000)) {
    if (/^[a-z]{2}:[a-z-]{1,20}:\d{1,3}$/.test(key) && count(visits) > 0) out[key] = Math.min(count(visits), 100000);
  }
  return out;
}

function sanitizeCoopBest(v: unknown): CoopBest | null {
  if (!isObject(v)) return null;
  const whole = (n: unknown, min: number, max: number) => (typeof n === 'number' && Number.isInteger(n) && n >= min && n <= max ? n : null);
  const score = whole(v.score, 0, 100_000_000);
  const chapter = whole(v.chapter, 1, 1000);
  const players = whole(v.players, 2, 8);
  return score === null || chapter === null || players === null ? null : { score, chapter, players };
}

function sanitizeAccents(v: unknown): AccentProgress {
  if (!isObject(v)) return { forgiving: false, seen: [] };
  return { forgiving: v.forgiving === true, seen: chars(v.seen) };
}

function sanitizeFairCopy(v: unknown): FairCopyProgress {
  const out: FairCopyProgress = { tests: 0, best: {}, copied: [], passages: {}, recent: {} };
  if (!isObject(v)) return out;
  out.tests = count(v.tests);
  if (isObject(v.best)) {
    for (const [key, b] of Object.entries(v.best)) {
      const best = FAIR_COPY_KEYS.includes(key) ? sanitizeFairCopyBest(b) : null;
      if (best) out.best[key] = best;
    }
  }
  if (Array.isArray(v.copied)) out.copied = [...new Set(v.copied.filter(isPassageId))];
  if (isObject(v.passages)) {
    for (const [id, b] of Object.entries(v.passages)) {
      const best = isPassageId(id) ? sanitizeFairCopyBest(b) : null;
      if (best) out.passages[id] = best;
    }
  }
  if (isObject(v.recent)) {
    for (const [key, runs] of Object.entries(v.recent)) {
      if (!FAIR_COPY_KEYS.includes(key) || !Array.isArray(runs)) continue;
      const kept = runs
        .filter((run): run is RecentRun => isObject(run) && typeof run.at === 'string' && typeof run.wpm === 'number' && Number.isFinite(run.wpm) && run.wpm >= 0 && run.wpm <= 1000)
        .map((run) => ({ wpm: run.wpm, at: run.at }))
        .slice(-GAME_CONFIG.fairCopy.steady.runs);
      if (kept.length > 0) out.recent[key] = kept;
    }
  }
  return out;
}

function sanitizeFairCopyBest(b: unknown): FairCopyBest | null {
  if (!isObject(b) || typeof b.at !== 'string') return null;
  const { wpm, accuracy, pace } = b;
  if (typeof wpm !== 'number' || !Number.isFinite(wpm) || wpm < 0 || wpm > 1000) return null;
  if (typeof accuracy !== 'number' || !(accuracy >= 0 && accuracy <= 1)) return null;
  const best: FairCopyBest = { wpm, accuracy, at: b.at };
  if (isObject(pace)) {
    const { chars, ms } = pace;
    const ok = (n: unknown, max: number): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0 && n <= max;
    if (ok(chars, 100_000) && ok(ms, 86_400_000)) best.pace = { chars: Math.round(chars), ms };
  }
  return best;
}

function sanitizeNudges(v: unknown): NudgeState {
  if (!isObject(v)) return { ...DEFAULT_NUDGES };
  return { off: v.off === true, wait: Math.min(99, count(v.wait)) };
}

function sanitizeStickers(v: unknown): StickerBook {
  const book: StickerBook = { earned: {}, unseen: [], bossesBeaten: [] };
  if (!isObject(v)) return book;
  if (isObject(v.earned)) {
    for (const [id, at] of Object.entries(v.earned)) if (isStickerId(id) && typeof at === 'string') book.earned[id] = at;
  }
  if (Array.isArray(v.unseen)) book.unseen = [...new Set(v.unseen.filter((id): id is string => isStickerId(id) && id in book.earned))];
  if (Array.isArray(v.bossesBeaten)) {
    book.bossesBeaten = [...new Set(v.bossesBeaten.filter((k): k is BossKind => BOSS_KINDS.includes(k as BossKind)))];
  }
  return book;
}

function sanitizePageBest(v: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isObject(v)) return out;
  for (const [key, value] of Object.entries(v)) {
    if (/^(apprentice|practice):[a-z]+:\d+-\d+$/.test(key) && count(value) > 0) out[key] = count(value);
  }
  return out;
}

const GRADES: readonly Grade[] = ['A+', 'A', 'B', 'C', 'D', 'F'];

function sanitizeDaily(v: unknown): DailyProgress {
  if (!isObject(v)) return defaultDaily();
  const results: Record<string, DailyResult> = {};
  if (isObject(v.results)) {
    for (const [id, r] of Object.entries(v.results)) {
      if (!/^\d+$/.test(id) || !isObject(r)) continue;
      results[id] = {
        score: count(r.score),
        grades: Array.isArray(r.grades) ? r.grades.filter((g): g is Grade => GRADES.includes(g as Grade)) : [],
        wpm: count(r.wpm),
        accuracy: Math.min(100, count(r.accuracy)),
        finished: r.finished === true,
        ...(r.forgiving === true ? { forgiving: true as const } : {}),
      };
    }
  }
  const lastId = typeof v.lastId === 'number' && Number.isInteger(v.lastId) && v.lastId > 0 ? v.lastId : null;
  return { lastId, streak: count(v.streak), bestStreak: count(v.bestStreak), best: count(v.best), results };
}

function sanitizeTutorials(v: unknown): Tutorials {
  if (!isObject(v)) return { enabled: true, seen: [] };
  const seen = Array.isArray(v.seen) ? [...new Set(v.seen.filter(isMechanic))] : [];
  return { enabled: v.enabled !== false, seen };
}

/**
 * Mechanics that existed before version 7, with the first Apprentice chapter
 * (0-based) each appeared in. A player who had already finished that chapter
 * has met it, so the new briefings skip it.
 */
const MECHANICS_BEFORE_V7: Record<string, number> = {
  basics: 0,
  blotling: 0,
  combo: 0,
  blotter: 0,
  crimson: 4,
  spill: 6,
  ghost: 8,
  runon: 10,
  misprint: 15, // Misprints were removed in milestone 17; sanitizing drops the id.
  violet: 16,
};

function seenBeforeV7(save: Json): string[] {
  const unlocked = isObject(save.apprentice) ? count(save.apprentice.unlocked) : 1;
  // Chapters finished: one fewer than the chapters opened.
  const finished = Math.max(0, unlocked - 1);
  return Object.entries(MECHANICS_BEFORE_V7)
    .filter(([, chapter]) => finished > chapter)
    .map(([id]) => id);
}

/** Upgrade steps: MIGRATIONS[n] turns a version-n save into version n+1. */
const MIGRATIONS: Record<number, (save: Json) => Json> = {
  // v2 added downloaded topic word lists.
  1: (save) => ({ ...save, version: 2, vocab: [] }),
  // v3 added the Apprentice campaign; existing saved notebooks were Practice.
  2: (save) => ({
    ...save,
    version: 3,
    apprentice: { unlocked: 1, stars: {}, completed: false },
    notebook: isObject(save.notebook) ? { ...save.notebook, mode: 'practice' } : null,
  }),
  // v4 added ink (XP) and cosmetics.
  3: (save) => ({ ...save, version: 4, profile: { ink: 0, cosmetics: { ...DEFAULT_COSMETICS } } }),
  // v5 rebuilt the Apprentice course (one key per chapter), so its old
  // chapter progress and stars no longer line up: start it fresh.
  4: (save) => ({
    ...save,
    version: 5,
    apprentice: { unlocked: 1, stars: {}, completed: false },
    notebook: isObject(save.notebook) && save.notebook.mode === 'apprentice' ? null : save.notebook,
  }),
  // v6 added a per-player word filter level (dropped again in v11).
  5: (save) => ({ ...save, version: 6 }),
  // v7 added tutorials (players keep credit for what they'd already met) and
  // ability charges on a saved notebook.
  6: (save) => ({
    ...save,
    version: 7,
    tutorials: { enabled: true, seen: seenBeforeV7(save) },
    notebook: isObject(save.notebook) ? { ...save.notebook, charges: 0, eraser: false, shield: false } : null,
  }),
  // v8 added a keyboard layout per player; everyone so far typed on US QWERTY.
  7: (save) => ({ ...save, version: 8, layout: DEFAULT_LAYOUT_ID }),
  // v9 added best scores per page and the Daily Page.
  8: (save) => ({
    ...save,
    version: 9,
    records: { ...(isObject(save.records) ? save.records : {}), pageBest: {} },
    daily: defaultDaily(),
  }),
  // v10 added the sticker book; stickers for progress already made are given on the next check.
  9: (save) => ({ ...save, version: 10, stickers: { earned: {}, unseen: [], bossesBeaten: [] } }),
  // v11 dropped the per-player word filter level: everyone gets the family-friendly filter.
  10: (save) => {
    const next: Json = { ...save, version: 11 };
    delete next.contentLevel;
    return next;
  },
  // v12 added a hat for the Nib (holiday keepsakes); everyone starts without one.
  11: (save) => ({
    ...save,
    version: 12,
    profile: isObject(save.profile)
      ? { ...save.profile, cosmetics: { ...(isObject(save.profile.cosmetics) ? save.profile.cosmetics : {}), hat: 'none' } }
      : save.profile,
  }),
  // v13 added "Ready for more?" suggestions; nobody has answered one yet.
  12: (save) => ({ ...save, version: 13, nudges: { ...DEFAULT_NUDGES } }),
  // v14 added Fair Copy results; nobody has a best yet.
  13: (save) => ({ ...save, version: 14, fairCopy: { tests: 0, best: {} } }),
  // v15 remembers which Fair Copy passages were copied out; none so far, as nothing kept track before.
  14: (save) => ({ ...save, version: 15, fairCopy: { ...(isObject(save.fairCopy) ? save.fairCopy : {}), copied: [] } }),
  // v16 added a words language (everyone so far typed English), accent options and accent-chapter stars.
  15: (save) => ({
    ...save,
    version: 16,
    wordsLanguage: DEFAULT_LANGUAGE,
    accents: { forgiving: false, seen: [] },
    apprentice: { ...(isObject(save.apprentice) ? save.apprentice : {}), accentStars: {} },
  }),
  // v17 keeps where recent runs ended (milestone 43); nothing was kept before.
  16: (save) => ({ ...save, version: 17, runLog: [] }),
  // v18 keeps the best run on each Speed Test passage (milestone 46); none were kept before.
  17: (save) => ({ ...save, version: 18, fairCopy: { ...(isObject(save.fairCopy) ? save.fairCopy : {}), passages: {} } }),
  // v19 keeps the team's best co-op Free Play game (milestone 45c); there were none before.
  18: (save) => ({ ...save, version: 19, coopBest: null }),
  // v20 keeps the last few Speed Test runs of each kind, for Steady WPM (none were kept before),
  // and adds the switches for passive and triggered powers (both on, as they always were).
  19: (save) => ({ ...save, version: 20, fairCopy: { ...(isObject(save.fairCopy) ? save.fairCopy : {}), recent: {} }, powers: { passive: true, triggered: true } }),
  // v21 keeps lost tries in a row at a boss, so its slowdown survives a reload; none were kept before.
  20: (save) => ({ ...save, version: 21, bossLosses: null }),
  // v22 keeps Learn to Type's slowdown after lost pages; nobody had one before.
  21: (save) => ({ ...save, version: 22, paceLosses: 0 }),
  // v23 gives Learn to Type its own hidden level. Everyone starts it again at
  // Relaxed, including a Learn to Type notebook waiting to be continued.
  22: (save) => ({
    ...save,
    version: 23,
    apprentice: { ...(isObject(save.apprentice) ? save.apprentice : {}), difficulty: 'relaxed' },
    notebook: isObject(save.notebook) && save.notebook.mode === 'apprentice' ? { ...save.notebook, difficulty: 'relaxed' } : save.notebook,
  }),
  // v24 adds The Snob, a hidden difficulty above Expert; nobody has unlocked it yet.
  23: (save) => ({ ...save, version: 24, snob: { unlocked: false, run: 0 } }),
  // v25 keeps Learn to Type's measure of the player's typing speed on word pages; nobody had one before.
  24: (save) => ({ ...save, version: 25, typingCpm: 0 }),
  // v26 counts the A few lines pages written per chapter, so each visit brings new phrases.
  25: (save) => ({ ...save, version: 26, fewLines: {} }),
  // v27 rebuilt Learn to Type as 15 chapters of mirrored pairs (milestone 52): progress,
  // stars and A few lines visits carry over by the keys a player knows (courseMigration.ts).
  26: (save) => ({ ...migrateCourse(save), version: 27 }),
  // v28 adds Learn to Type's part two, chapters 16 to 25 (milestone 53): a player who
  // finished the letters finds chapter 16 open. Nobody has finished the whole course yet.
  27: (save) => {
    const a = isObject(save.apprentice) ? save.apprentice : {};
    const unlocked = typeof a.unlocked === 'number' ? a.unlocked : 1;
    const opened = a.completed === true ? Math.max(unlocked, LETTER_CHAPTERS + 1) : unlocked;
    return { ...save, version: 28, apprentice: { ...a, unlocked: opened, finished: false } };
  },
  // v29 adds Learn to Type's word-page comfort (milestone 55): everyone starts at the old headroom.
  28: (save) => ({ ...save, version: 29, wordComfort: 0 }),
  // v30 adds the hidden features named or used (milestone 57): none yet for anyone.
  29: (save) => ({ ...save, version: 30, discoveries: structuredClone(DEFAULT_DISCOVERIES) }),
  // v31 adds the days played and the feedback asks (milestone 58): counting starts now, nothing asked yet.
  30: (save) => ({ ...save, version: 31, feedbackAsk: structuredClone(DEFAULT_FEEDBACK_ASK) }),
  // v32 added "Wear the calendar" (milestone 60), on for everyone.
  31: (save) => ({ ...save, version: 32, profile: { ...(isObject(save.profile) ? save.profile : {}), wearCalendar: true } }),
};

/** Load any supported save shape as the current version, or throw SaveFormatError. */
export function migrate(raw: unknown): SaveData {
  if (!isObject(raw)) throw new SaveFormatError('Not a save file');
  let data = raw;
  let version = typeof data.version === 'number' ? data.version : NaN;
  if (!Number.isInteger(version) || version < 1) throw new SaveFormatError('Missing save version');
  if (version > SAVE_VERSION) throw new SaveFormatError(`Save version ${version} is newer than this game`, 'newer');

  while (version < SAVE_VERSION) {
    const step = MIGRATIONS[version];
    if (!step) throw new SaveFormatError(`No migration from version ${version}`);
    data = step(data);
    version++;
  }
  return sanitize(data);
}

export function toExport(save: SaveData, now = new Date()): SaveExport {
  return { app: 'inkling', exportedAt: now.toISOString(), save };
}

/** Parse an exported file's text. Throws SaveFormatError if it isn't one. */
export function fromExport(text: string): SaveData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new SaveFormatError('Not valid JSON');
  }
  if (!isObject(parsed) || parsed.app !== 'inkling') throw new SaveFormatError('Not an Inky Keys save file');
  return migrate(parsed.save);
}
