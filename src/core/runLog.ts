/**
 * Where runs end (milestone 43): each player's recent run endings, kept in
 * their save so the difficulty pass can be based on how people really play.
 * Nothing is sent anywhere. A tester copies the log from Saves and sends it
 * themselves, as plain text in a fixed, language-neutral format.
 */
import { DIFFICULTIES, GAME_CONFIG, type Difficulty } from './config';
import type { GameMode } from './campaign';

/** Out of ink, left for the menu part way, or the notebook (or day's pages) finished. */
export type RunEnding = 'ink' | 'quit' | 'done';

export interface RunEnd {
  /** The day it ended, YYYY-MM-DD (no time of day). */
  day: string;
  /** The game version, e.g. "2.41.0", so logs from before and after a retune can be told apart. */
  app: string;
  mode: GameMode;
  difficulty: Difficulty;
  /** 1-based. */
  chapter: number;
  /** 1-based, the page the run was on when it ended. */
  page: number;
  end: RunEnding;
  /** The whole run's words per minute and accuracy (percent). */
  wpm: number;
  accuracy: number;
  /** How many keys were in play. */
  keys: number;
}

const MODES: readonly GameMode[] = ['practice', 'apprentice', 'daily', 'accents'];
const ENDINGS: readonly RunEnding[] = ['ink', 'quit', 'done'];

/** The local calendar day, YYYY-MM-DD. */
export function localDay(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Adds a run, keeping only the most recent ones (oldest first). */
export function addRun(log: readonly RunEnd[], run: RunEnd, max = GAME_CONFIG.runLog.max): RunEnd[] {
  return [...log, run].slice(-max);
}

const count = (v: unknown, max: number): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? Math.round(v) : null;

/** A stored log, keeping only well-formed entries. */
export function readRunLog(v: unknown): RunEnd[] {
  if (!Array.isArray(v)) return [];
  const out: RunEnd[] = [];
  for (const r of v.slice(-GAME_CONFIG.runLog.max) as unknown[]) {
    if (r === null || typeof r !== 'object') continue;
    const e = r as Record<string, unknown>;
    const chapter = count(e.chapter, 999);
    const page = count(e.page, 99);
    const wpm = count(e.wpm, 500);
    const accuracy = count(e.accuracy, 100);
    const keys = count(e.keys, 500);
    if (
      typeof e.day !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(e.day) ||
      typeof e.app !== 'string' ||
      !/^[0-9.]{1,12}$/.test(e.app) ||
      !MODES.includes(e.mode as GameMode) ||
      !DIFFICULTIES.includes(e.difficulty as Difficulty) ||
      !ENDINGS.includes(e.end as RunEnding) ||
      chapter === null ||
      chapter < 1 ||
      page === null ||
      page < 1 ||
      wpm === null ||
      accuracy === null ||
      keys === null
    )
      continue;
    out.push({ day: e.day, app: e.app, mode: e.mode as GameMode, difficulty: e.difficulty as Difficulty, chapter, page, end: e.end as RunEnding, wpm, accuracy, keys });
  }
  return out;
}

const median = (values: number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
};

/**
 * The log as text to paste into a message: a short summary of where runs ran
 * out of ink for each mode and difficulty, then every run, newest first.
 */
export function runLogText(log: readonly RunEnd[], app: string): string {
  const lines = [`Inky Keys ${app} run log: ${log.length} ${log.length === 1 ? 'run' : 'runs'}`];
  const groups = new Map<string, RunEnd[]>();
  for (const r of log) {
    const key = `${r.mode} ${r.difficulty}`;
    groups.set(key, [...(groups.get(key) ?? []), r]);
  }
  if (groups.size > 0) lines.push('', 'out of ink (chapter): runs, median, range · quit · done');
  for (const [key, runs] of groups) {
    const out = runs.filter((r) => r.end === 'ink').map((r) => r.chapter);
    const where = out.length > 0 ? `${out.length}, median ${median(out)}, ${Math.min(...out)}–${Math.max(...out)}` : '0';
    const quit = runs.filter((r) => r.end === 'quit').length;
    const done = runs.filter((r) => r.end === 'done').length;
    lines.push(`${key}: ${where} · ${quit} · ${done}`);
  }
  if (log.length > 0) lines.push('', 'day mode difficulty chapter-page end wpm accuracy keys version');
  for (const r of [...log].reverse()) {
    lines.push(`${r.day} ${r.mode} ${r.difficulty} ${r.chapter}-${r.page} ${r.end} ${r.wpm} ${r.accuracy}% ${r.keys} ${r.app}`);
  }
  return lines.join('\n');
}
