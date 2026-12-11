/**
 * Bridges the running game and the save: per-key stats, records, and
 * saving/resuming a notebook. Pure functions, so they're easy to test.
 */
import { APPRENTICE_CHAPTERS, LAST_LETTER_CHAPTER, starKey, type GameMode } from '../core/campaign';
import { DIFFICULTIES, GAME_CONFIG, type BossKind, type Difficulty } from '../core/config';
import type { Stats } from '../core/stats';
import {
  beginPage,
  fillsInkEachPage,
  pageFor,
  isLastPageOfChapter,
  markPageStart,
  resetWorld,
  useApprenticeKeys,
  type PageState,
  type World,
} from '../core/world';
import { newStickers, type StickerFacts } from '../core/stickers';
import { levelForInk } from '../core/rewards';
import { pushRecent, steadyOf } from '../core/steadyWpm';
import type { Language } from '../core/languages';
import { fairCopyKey, type DailyProgress, type DailyResult, type FairCopyBest, type KeyStat, type SaveData, type SavedNotebook } from './schema';

/** Add a page's (or notebook's) per-key hits and misses to the saved totals. */
export function mergeKeyStats(save: SaveData, stats: Pick<Stats, 'hitKeys' | 'missedKeys'>): void {
  const stat = (ch: string): KeyStat => (save.keyStats[ch] ??= { hits: 0, misses: 0 });
  for (const [ch, n] of Object.entries(stats.hitKeys)) stat(ch).hits += n;
  for (const [ch, n] of Object.entries(stats.missedKeys)) stat(ch).misses += n;
}

/** Update best score and furthest chapter. Returns true for a new best score. */
export function recordResult(save: SaveData, difficulty: Difficulty, score: number, chapter: number): boolean {
  const { bestScore, furthestChapter } = save.records;
  furthestChapter[difficulty] = Math.max(furthestChapter[difficulty] ?? 0, chapter);
  if (score > (bestScore[difficulty] ?? 0)) {
    bestScore[difficulty] = score;
    return true;
  }
  return false;
}

/** Co-op Free Play (M45c): keep the team's best game. Returns true for a new best. */
export function recordCoopBest(save: SaveData, score: number, chapter: number, players: number): boolean {
  if (save.coopBest && score <= save.coopBest.score) return false;
  save.coopBest = { score, chapter, players };
  return true;
}

/** The page after this one: the next page, or the first page of the next chapter. */
export function nextPagePosition(page: PageState): { chapter: number; page: number } {
  return isLastPageOfChapter(page) ? { chapter: page.chapter + 1, page: 0 } : { chapter: page.chapter, page: page.index + 1 };
}

/**
 * Snapshot a notebook so it can be continued from the start of a page.
 * `at` defaults to the current page; pass the next page once one is cleared.
 */
export function snapshotNotebook(
  world: World,
  at: { chapter: number; page: number } = { chapter: world.page.chapter, page: world.page.index },
  now = new Date(),
  /** Ink and stats to record; defaults to the current ones. */
  from: { ink: number; stats: World['stats'] } = { ink: world.ink, stats: world.stats },
): SavedNotebook {
  const s = from.stats;
  return {
    mode: world.mode,
    difficulty: world.difficulty,
    chapter: at.chapter,
    page: at.page,
    ink: from.ink,
    score: s.score,
    correct: s.correct,
    errors: s.errors,
    destroyed: s.destroyed,
    bestCombo: s.bestCombo,
    playMs: s.playMs,
    charges: world.charges,
    eraser: world.eraser,
    shield: world.shield,
    savedAt: now.toISOString(),
  };
}

/**
 * After a boss page ends: keep the lost tries in a row at this chapter's boss
 * (so its slowdown, core/config.ts `boss.ease`, survives a reload), or forget
 * them once it's beaten. Only Learn to Type and Free Play; never the Daily or co-op.
 */
export function recordBossTry(save: SaveData, world: World): void {
  if (!world.page.hasBoss || world.daily || world.coop) return;
  if (world.mode !== 'apprentice' && world.mode !== 'practice') return;
  if (world.phase === 'pageCleared') save.bossLosses = null;
  else if (world.phase === 'gameOver') save.bossLosses = { mode: world.mode, chapter: world.page.chapter, losses: world.bossLosses };
}

/** The saved lost tries at the boss of the page that's starting (0 if they were for another boss). */
export function savedBossLosses(save: SaveData, world: World): number {
  const saved = save.bossLosses;
  return saved && world.page.hasBoss && saved.mode === world.mode && saved.chapter === world.page.chapter ? saved.losses : 0;
}

/**
 * Whether opening Learn to Type's `chapter` (0-based) from Contents should carry
 * on the saved notebook instead of starting it again (milestone 55).
 */
export function resumesChapter(saved: SavedNotebook | null, chapter: number): boolean {
  return saved?.mode === 'apprentice' && saved.chapter === chapter;
}

/** Resume a saved notebook at the start of its page. */
export function continueNotebook(world: World, saved: SavedNotebook): void {
  resetWorld(world, saved.difficulty);
  world.mode = saved.mode;
  if (saved.mode === 'apprentice') useApprenticeKeys(world, saved.chapter);
  world.page = pageFor(world, saved.chapter, saved.page);
  // Learn to Type starts every page with a full ink well, a resumed one too: a notebook saved
  // as a page was cleared holds the ink left on that page (milestone 55 found boss pages
  // resumed nearly empty and lost again and again).
  world.ink = fillsInkEachPage(world) ? world.maxInk : Math.min(world.maxInk, Math.max(1, saved.ink));
  Object.assign(world.stats, {
    score: saved.score,
    correct: saved.correct,
    errors: saved.errors,
    destroyed: saved.destroyed,
    bestCombo: saved.bestCombo,
    playMs: saved.playMs,
  });
  world.charges = Math.min(GAME_CONFIG.abilities.maxCharges, saved.charges);
  world.eraser = saved.eraser && world.abilities.includes('eraser');
  world.shield = saved.shield && world.abilities.includes('blottingPaper');
  markPageStart(world);
  // Mid-chapter, "Retry chapter" goes back to this resume point.
  if (saved.page > 0) world.chapterStart = structuredClone(world.pageStart);
  beginPage(world);
}

/**
 * How much more often to show each key as a drip: keys you miss more come up
 * more (REQUIREMENTS §6, "weight toward most-missed keys"). A key you've
 * never missed has weight 1; a key you miss half the time gets about 3.
 */
export function keyWeights(keyStats: Readonly<Record<string, KeyStat>>, keys: readonly string[]): Record<string, number> {
  const weights: Record<string, number> = {};
  for (const key of keys) {
    const stat = keyStats[key];
    // The +5 keeps a couple of early misses from swinging things wildly.
    const missRate = stat ? stat.misses / (stat.hits + stat.misses + 5) : 0;
    weights[key] = 1 + 4 * missRate;
  }
  return weights;
}

/**
 * Record a cleared Apprentice page: keep the best stars for it, and open the
 * next chapter once a chapter's last page is cleared.
 */
export function recordApprenticePage(save: SaveData, chapter: number, page: number, stars: 1 | 2 | 3, lastPage: boolean): void {
  const key = starKey(chapter, page);
  save.apprentice.stars[key] = Math.max(save.apprentice.stars[key] ?? 0, stars);
  if (lastPage) {
    save.apprentice.unlocked = Math.min(APPRENTICE_CHAPTERS, Math.max(save.apprentice.unlocked, chapter + 2));
    if (chapter >= LAST_LETTER_CHAPTER) save.apprentice.completed = true;
    if (chapter >= APPRENTICE_CHAPTERS - 1) save.apprentice.finished = true;
  }
}

/** The key a page's best score is kept under (Records.pageBest). */
export function pageBestKey(mode: GameMode, difficulty: Difficulty, chapter: number, page: number): string {
  return `${mode}:${difficulty}:${starKey(chapter, page)}`;
}

/** Keep a page's best score. Returns the best before this one (0 if none) and whether this beat it. */
export function recordPageBest(save: SaveData, key: string, score: number): { previous: number; isNew: boolean } {
  const previous = save.records.pageBest[key] ?? 0;
  const isNew = score > previous;
  if (isNew) save.records.pageBest[key] = score;
  return { previous, isNew };
}

/** An Apprentice chapter's best score: its pages' best scores added up, or null before any page is cleared. With 'any', each page's best on any difficulty (Learn to Type's level is hidden). */
export function chapterBest(save: Readonly<SaveData>, difficulty: Difficulty | 'any', chapter: number, pages: number): number | null {
  let total = 0;
  let any = false;
  for (let page = 0; page < pages; page++) {
    const levels = difficulty === 'any' ? DIFFICULTIES : [difficulty];
    const scores = levels.flatMap((d) => save.records.pageBest[pageBestKey('apprentice', d, chapter, page)] ?? []);
    const best = scores.length > 0 ? Math.max(...scores) : undefined;
    if (best !== undefined) {
      total += best;
      any = true;
    }
  }
  return any ? total : null;
}

/** The streak as it stands on Daily Page `today`: kept if the last one played was today or yesterday. */
export function currentStreak(daily: Readonly<DailyProgress>, today: number): number {
  return daily.lastId !== null && today - daily.lastId <= 1 ? daily.streak : 0;
}

/**
 * Record the day's Daily Page result. Only the first result for a day
 * counts: returns false (and changes nothing) if `id` already has one.
 */
export function recordDaily(save: SaveData, id: number, result: DailyResult): boolean {
  const daily = save.daily;
  if (daily.results[id] !== undefined) return false;
  daily.streak = daily.lastId === id - 1 ? daily.streak + 1 : daily.lastId === id ? daily.streak : 1;
  daily.lastId = Math.max(daily.lastId ?? 0, id);
  daily.bestStreak = Math.max(daily.bestStreak, daily.streak);
  daily.best = Math.max(daily.best, result.score);
  daily.results[id] = result;
  const ids = Object.keys(daily.results).map(Number).sort((a, b) => b - a);
  for (const old of ids.slice(GAME_CONFIG.daily.keepResults)) delete daily.results[old];
  return true;
}

/**
 * Count a finished Fair Copy test and keep it if it's the best of its kind
 * (net speed), and for a whole passage, if it's the best on that passage
 * (milestone 46). A best keeps its pace, so it can be raced as a ghost.
 * Returns the best of its kind before it, if any, and whether this beat it.
 */
export function recordFairCopy(
  save: SaveData,
  seconds: number | null,
  /** `typed` characters in `ms`: the run's pace. */
  result: { netWpm: number; accuracy: number; typed?: number; ms?: number },
  now = new Date(),
  /** The passage copied out to the end, for a whole-passage test. */
  passageId: string | null = null,
  /** The words language of the test: bests are kept per language. */
  lang: Language = 'en',
): { previous: FairCopyBest | null; isNew: boolean; steady: { wpm: number; runs: number } | null } {
  if (passageId !== null && !save.fairCopy.copied.includes(passageId)) save.fairCopy.copied.push(passageId);
  const best: FairCopyBest = { wpm: result.netWpm, accuracy: result.accuracy, at: now.toISOString() };
  if (result.typed && result.ms && result.typed > 0 && result.ms > 0) best.pace = { chars: result.typed, ms: result.ms };
  const beats = (old: FairCopyBest | undefined) => result.netWpm > 0 && (old === undefined || result.netWpm > old.wpm);
  const key = fairCopyKey(seconds, lang);
  const previous = save.fairCopy.best[key] ?? null;
  save.fairCopy.tests++;
  const isNew = beats(previous ?? undefined);
  if (isNew) save.fairCopy.best[key] = best;
  if (passageId !== null && beats(save.fairCopy.passages[passageId])) save.fairCopy.passages[passageId] = { ...best };
  save.fairCopy.recent[key] = pushRecent(save.fairCopy.recent[key] ?? [], { wpm: result.netWpm, at: best.at });
  return { previous, isNew, steady: steadyOf(save.fairCopy.recent[key]) };
}

/** What the sticker rules need from the save, plus what just happened. */
export function stickerFacts(save: Readonly<SaveData>, extra: Pick<StickerFacts, 'page' | 'daily' | 'fairCopy'> = {}): StickerFacts {
  return {
    level: levelForInk(save.profile.ink),
    apprentice: save.apprentice,
    bossesBeaten: save.stickers.bossesBeaten,
    passagesCopied: save.fairCopy.copied,
    ...extra,
  };
}

/** Give any stickers the facts earn. Returns their ids, newest marked unseen. */
export function awardStickers(save: SaveData, facts: StickerFacts, now = new Date()): string[] {
  const fresh = newStickers(facts, save.stickers.earned).map((s) => s.id);
  for (const id of fresh) save.stickers.earned[id] = now.toISOString();
  save.stickers.unseen = [...new Set([...save.stickers.unseen, ...fresh])];
  return fresh;
}

/** Remember a boss kind as beaten. */
export function recordBossBeaten(save: SaveData, boss: BossKind): void {
  if (!save.stickers.bossesBeaten.includes(boss)) save.stickers.bossesBeaten.push(boss);
}
