/**
 * Save version 27 (milestone 52): Learn to Type went from 27 chapters of one
 * key to 15 chapters of mirrored pairs, in an order for each layout and words
 * language. Progress is carried over by the keys a player already knows, not
 * by chapter number. Runs inside `MIGRATIONS[26]` (schema.ts), on raw JSON.
 * It only knows the letters: part two (milestone 53) came later, and save v28
 * opens it for players who finished them.
 */

/** The letter chapters of a layout's course: all there was in version 27. */
const letters = (layout: LayoutId, lang: Language) => layoutById(layout, lang).lessons.slice(0, LETTER_CHAPTERS);
import { apprenticeKeys, apprenticePlan, starKey } from '../core/campaign';
import { LETTER_CHAPTERS } from '../content/layouts/pairs';
import { isLanguage, type Language } from '../core/languages';
import { isLayoutId, layoutById } from '../content/layouts';
import type { LayoutId } from '../content/layouts/types';

type Json = Record<string, unknown>;

/** The old course on each layout (frozen: first chapter, the rest of the home row, then the other keys, one a chapter). */
const OLD_PLANS: Readonly<Record<LayoutId, readonly [string, string, string]>> = {
  'us-qwerty': ['fj', 'dksla;gh', 'eirutyownmcvbxpqz'],
  dvorak: ['uh', 'etonasid', 'rlcgpyfmwbvk.jxqz'],
  colemak: ['tn', 'seriaodh', 'ulfpywgmcvbk;jxqz'],
  'fr-azerty': ['fj', 'dkslqmgh', 'eirutyon,cvbxpazw'],
  'es-iso': ['fj', 'dkslañgh', 'eirutyownmcvbxpqz'],
};

/** The old 27 chapters' keys on a layout. */
export function oldLessons(layout: LayoutId): string[][] {
  const [first, home, rest] = OLD_PLANS[layout];
  return [[...first], ...[...home, ' ', ...rest].map((key) => [key])];
}

/** Keys that hold a chapter back: letters and space. Period, comma and the like mostly weren't taught before. */
const counts = (key: string) => key === ' ' || /^\p{L}$/u.test(key);

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

/** New chapters passed with these keys known: the longest run from the start whose letters and space are all known. */
export function chaptersKnown(lessons: readonly (readonly string[])[], known: ReadonlySet<string>): number {
  let n = 0;
  while (n < lessons.length && lessons[n]!.filter(counts).every((k) => known.has(k))) n++;
  return n;
}

/** The first new chapter (0-based) by whose end every key of old chapters 0..`oldChapter` is known. */
function newChapterFor(old: readonly (readonly string[])[], lessons: readonly (readonly string[])[], oldChapter: number): number {
  const needed = old.slice(0, oldChapter + 1).flat().filter(counts);
  const known = new Set<string>();
  for (let c = 0; c < lessons.length; c++) {
    lessons[c]!.forEach((k) => known.add(k));
    if (needed.every((k) => known.has(k))) return c;
  }
  return lessons.length - 1;
}

/** A save's Learn to Type progress moved onto the new course. */
export function migrateCourse(save: Json): Json {
  const layoutId: LayoutId = isLayoutId(save.layout) ? save.layout : 'us-qwerty';
  const lang: Language = isLanguage(save.wordsLanguage) ? save.wordsLanguage : 'en';
  const old = oldLessons(layoutId);
  const lessons = letters(layoutId, lang);
  const a = isObject(save.apprentice) ? save.apprentice : {};
  const oldUnlocked = Math.min(old.length, Math.max(1, count(a.unlocked) || 1));
  const completed = a.completed === true;

  // Keys known: every old chapter finished (all of them once the course was done).
  const finishedOld = completed ? old.length : oldUnlocked - 1;
  const known = new Set(old.slice(0, finishedOld).flat());
  const passed = completed ? LETTER_CHAPTERS : Math.min(LETTER_CHAPTERS - 1, chaptersKnown(lessons, known));
  const unlocked = Math.min(LETTER_CHAPTERS, passed + 1);

  // Stars: a passed chapter's pages get the average of the old chapters that taught its keys.
  const oldStars = isObject(a.stars) ? a.stars : {};
  const oldChapterMean = (c: number): number | null => {
    const got = Object.entries(oldStars)
      .filter(([key]) => key.startsWith(`${c}-`))
      .map(([, v]) => count(v))
      .filter((v) => v > 0);
    return got.length ? got.reduce((s, v) => s + v, 0) / got.length : null;
  };
  const stars: Record<string, number> = {};
  for (let c = 0; c < passed; c++) {
    const teaching = lessons[c]!.filter(counts).map((k) => old.findIndex((keys) => keys.includes(k)));
    const means = teaching.map(oldChapterMean).filter((m): m is number => m !== null);
    const value = means.length ? Math.min(3, Math.max(1, Math.round(means.reduce((s, m) => s + m, 0) / means.length))) : 1;
    for (let p = 0; p < apprenticePlan(c).length; p++) stars[starKey(c, p)] = value;
  }

  // A few lines visits, by `lang:layout:chapter`: each moves to the new chapter covering the same keys.
  const fewLines: Record<string, number> = {};
  for (const [key, value] of Object.entries(isObject(save.fewLines) ? save.fewLines : {})) {
    const m = /^(\w+):([\w-]+):(\d+)$/.exec(key);
    if (!m || !isLanguage(m[1]) || !isLayoutId(m[2]) || count(value) === 0) continue;
    const chapter = newChapterFor(oldLessons(m[2]), letters(m[2], m[1]), Number(m[3]));
    const next = `${m[1]}:${m[2]}:${chapter}`;
    fewLines[next] = Math.max(fewLines[next] ?? 0, count(value));
  }

  // A Learn to Type key selection follows to the new course's keys.
  const keys = Array.isArray(save.keys) ? save.keys : [];
  const oldPreset = old.slice(0, oldUnlocked).flat();
  const isPreset = keys.length === oldPreset.length && oldPreset.every((k) => keys.includes(k));

  const records = isObject(save.records) ? save.records : {};
  const pageBest = isObject(records.pageBest) ? records.pageBest : {};
  return {
    ...save,
    apprentice: { ...a, unlocked, stars, completed },
    fewLines,
    keys: isPreset ? apprenticeKeys(layoutById(layoutId, lang), unlocked - 1) : save.keys,
    // Learn to Type's pages no longer line up: its page bests, a notebook in progress and a boss's losses go.
    records: { ...records, pageBest: Object.fromEntries(Object.entries(pageBest).filter(([key]) => !key.startsWith('apprentice:'))) },
    notebook: isObject(save.notebook) && save.notebook.mode === 'apprentice' ? null : save.notebook,
    bossLosses: isObject(save.bossLosses) && save.bossLosses.mode === 'apprentice' ? null : save.bossLosses,
  };
}
