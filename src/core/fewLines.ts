/**
 * A few lines (milestone 50): every few chapters of Learn to Type, a short
 * page of real sentences made of handmade phrases, typed like the Speed Test.
 * The idea came from first reading books between lessons.
 * A phrase is used only once every letter in it has been learned, so which
 * phrases fit depends on the course's order for the layout and words language
 * (milestone 52). Its commas, and a period at the end of each line, come once
 * those keys are learned (`phraseFor`). Tuning: GAME_CONFIG.apprentice.fewLines.
 */
import type { KeyboardLayout } from '../content/layouts/types';
import { APPRENTICE_CHAPTERS, SPACE_CHAPTER, apprenticeKeys, newKeysFor } from './campaign';
import { GAME_CONFIG } from './config';
import { seeded } from './rng';
import { charCount } from './text';

/** Little words a page may repeat: a sentence can't do without them. */
export const COMMON_WORDS: ReadonlySet<string> = new Set(['the', 'and', 'his', 'her', 'has', 'was', 'are', 'les', 'des', 'est', 'une', 'elle', 'mes', 'ses', 'las', 'los', 'del', 'una', 'ella', 'hay']);

/** Is `chapter` (0-based) one a few-lines page may follow? Every few from the space chapter, never the last. */
export function fewLinesAfter(chapter: number): boolean {
  const { every } = GAME_CONFIG.apprentice.fewLines;
  return chapter >= SPACE_CHAPTER && chapter < APPRENTICE_CHAPTERS - 1 && (chapter - SPACE_CHAPTER) % every === 0;
}

/** Marks a phrase may carry that a player may not know yet: they're left out until learned (milestone 52). */
const MARKS = new Set([',', '.']);

/** The phrases whose letters can all be typed with `keys` (and space); commas and periods don't count. */
export function fittingPhrases(phrases: readonly string[], keys: readonly string[]): string[] {
  const known = new Set([...keys, ' ']);
  return phrases.filter((phrase) => [...phrase].every((ch) => known.has(ch) || MARKS.has(ch)));
}

/**
 * A phrase as the player types it with `keys`: its commas only once the comma
 * is learned, and a period at the end once the period is (AZERTY's waits for
 * Shift, so its lines have none).
 */
export function phraseFor(phrase: string, keys: readonly string[]): string {
  const known = new Set(keys);
  let out = known.has(',') ? phrase : phrase.replaceAll(',', '');
  out = out.replace(/\.$/, '');
  return known.has('.') ? `${out}.` : out;
}

/** Do enough phrases fit `chapter`'s keys for its few-lines pages (from the space chapter on)? */
function enoughFit(phrases: readonly string[], layout: KeyboardLayout, chapter: number): boolean {
  const { lines, pages } = GAME_CONFIG.apprentice.fewLines;
  return chapter >= SPACE_CHAPTER && fittingPhrases(phrases, apprenticeKeys(layout, chapter)).length >= lines * pages;
}

/** Does a few-lines page follow `chapter` in the course, on this layout, with these phrases (all its pages)? */
export function hasFewLines(phrases: readonly string[], layout: KeyboardLayout, chapter: number): boolean {
  return fewLinesAfter(chapter) && canPractiseFewLines(phrases, layout, chapter);
}

/**
 * Can A few lines be practised from Contents with `chapter`'s keys (milestone
 * 50d)? Any chapter from the space chapter, the last included, that has its
 * `pages` different pages. Contents shows it once the chapter is finished.
 */
export function canPractiseFewLines(phrases: readonly string[], layout: KeyboardLayout, chapter: number): boolean {
  return fewLinesPages(phrases, layout, chapter).length >= GAME_CONFIG.apprentice.fewLines.pages;
}

/** The chapters (0-based) a few-lines page follows on this layout. */
export function fewLinesChapters(phrases: readonly string[], layout: KeyboardLayout): number[] {
  return Array.from({ length: APPRENTICE_CHAPTERS }, (_, c) => c).filter((c) => hasFewLines(phrases, layout, c));
}

/**
 * Every page of A few lines with `chapter`'s keys, in the order visits show
 * them (empty if too few phrases fit). Phrases using the keys of the last few chapters
 * come first, so the first pages practise what was just learned; the rest of
 * the order comes from a seed (`salt`), so it's the same each time. Each page
 * takes the next phrases not used yet, so no phrase comes back until every
 * page has been shown; a last page that can't be filled is left out.
 */
export function fewLinesPages(phrases: readonly string[], layout: KeyboardLayout, chapter: number, ...salt: readonly (string | number)[]): string[][] {
  if (!enoughFit(phrases, layout, chapter)) return [];
  const { lines, maxChars } = GAME_CONFIG.apprentice.fewLines;
  const recent = new Set([chapter, chapter - 1, chapter - 2].flatMap((c) => (c >= 0 ? newKeysFor(layout, c) : [])));
  const random = seeded(0, 'fewLines', chapter, ...salt);
  const keys = apprenticeKeys(layout, chapter);
  const scored = fittingPhrases(phrases, keys).map((raw) => phraseFor(raw, keys)).map((phrase) => ({
    phrase,
    score: new Set([...phrase].filter((ch) => recent.has(ch))).size,
    tie: random(),
  }));
  scored.sort((a, b) => b.score - a.score || a.tie - b.tie);
  let left = scored.map(({ phrase }) => phrase);
  const pages: string[][] = [];
  for (;;) {
    const page: string[] = [];
    const used = new Set<string>();
    let length = 0;
    for (const phrase of left) {
      const add = charCount(phrase) + (page.length > 0 ? 1 : 0);
      if (length + add > maxChars) continue;
      // A page doesn't say "red" three times: skip a phrase repeating a word of three letters or more (the, and, les… may repeat).
      const longWords = phrase
        .replace(/[,.]/g, '')
        .split(' ')
        .filter((w) => charCount(w) >= 3 && !COMMON_WORDS.has(w));
      if (longWords.some((w) => used.has(w))) continue;
      for (const w of longWords) used.add(w);
      page.push(phrase);
      length += add;
      if (page.length >= lines) break;
    }
    if (page.length < lines) break;
    pages.push(page);
    const taken = new Set(page);
    left = left.filter((phrase) => !taken.has(phrase));
  }
  return pages;
}

/**
 * The phrases of the few-lines page after `chapter` on its `visit`-th visit
 * (0 the first), or null if it has none. The page shows one per line and
 * they're typed with a space between. Visits go round the pages in order.
 */
export function fewLinesPhrases(
  phrases: readonly string[],
  layout: KeyboardLayout,
  chapter: number,
  visit: number,
  ...salt: readonly (string | number)[]
): string[] | null {
  const pages = fewLinesPages(phrases, layout, chapter, ...salt);
  return pages[Math.max(0, Math.floor(visit)) % pages.length] ?? null;
}

/** The page's text as typed: its phrases with a space between (null if there's no page). */
export function fewLinesText(
  phrases: readonly string[],
  layout: KeyboardLayout,
  chapter: number,
  visit: number,
  ...salt: readonly (string | number)[]
): string | null {
  return fewLinesPhrases(phrases, layout, chapter, visit, ...salt)?.join(' ') ?? null;
}

/** Where the save counts visits to one chapter's A few lines (`SaveData.fewLines`). */
export function fewLinesKey(lang: string, layoutId: string, chapter: number): string {
  return `${lang}:${layoutId}:${chapter}`;
}
