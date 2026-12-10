/**
 * How soon Learn to Type's lessons let a player type real words
 * (`npm run course:coverage`, milestone 51's course review).
 *
 * For each layout, prints the share of the words pack's two most common
 * tiers that can be typed with the keys learned by the end of each chapter.
 * Then, as a comparison, the same after the home row and space but with the
 * remaining keys in "coverage-first" order: each next key is the one that
 * makes the most common words typeable. See docs/course-review/README.md.
 *
 * With `--pairs` (milestone 52): the mirrored-pair course instead, for every
 * layout and words language. After f j, space and the home pairs, each next
 * pair is the one that makes the most common words typeable (looking one
 * pair ahead), but the pairs with period and comma come by
 * PUNCTUATION_BY_CHAPTER (pairs.ts). `--write` saves those orders to src/content/layouts/courseOrders.ts (handmade data after
 * that: tune it by hand, and rerun only to start over).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import type { KeyboardLayout } from '../src/content/layouts/types.ts';
import type * as Layouts from '../src/content/layouts/index.ts';
import type * as Pairs from '../src/content/layouts/pairs.ts';

// The layout files use extensionless imports, so load them through Vite.
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const { LAYOUTS, HOME_LAYOUTS } = (await vite.ssrLoadModule('/src/content/layouts/index.ts')) as typeof Layouts;
const { homePairs, otherPairs, pairedLessons, PUNCTUATION_BY_CHAPTER } = (await vite.ssrLoadModule(
  '/src/content/layouts/pairs.ts',
)) as typeof Pairs;
type Lang = keyof typeof HOME_LAYOUTS;

function commonWords(lang: string): string[] {
  const file = fileURLToPath(new URL(`../src/content/${lang}/words.json`, import.meta.url));
  const tiers = (JSON.parse(readFileSync(file, 'utf8')) as { tiers: string[] }).tiers;
  return tiers.slice(0, 2).join(' ').split(' ').filter(Boolean);
}

function share(words: readonly string[], known: ReadonlySet<string>): number {
  const n = words.filter((w) => [...w].every((c) => known.has(c))).length;
  return Math.round((100 * n) / words.length);
}

const label = (keys: readonly string[]) => keys.join('').replace(' ', '␣');

/** The layout's own lessons, chapter by chapter. */
function lessonCoverage(layout: KeyboardLayout, words: readonly string[]): string {
  const known = new Set<string>();
  return layout.lessons
    .map((keys, i) => {
      keys.forEach((k) => known.add(k));
      return `${i + 1}:${label(keys)}=${share(words, known)}%`;
    })
    .join(' ');
}

/** The same keys up to space, then the rest greedily by words gained. */
function coverageFirst(layout: KeyboardLayout, words: readonly string[]): string {
  const space = layout.lessons.findIndex((keys) => keys.includes(' '));
  const known = new Set(layout.lessons.slice(0, space + 1).flat());
  const left = new Set(layout.lessons.slice(space + 1).flat());
  const out = [`up to ${space + 1}:␣=${share(words, known)}%`];
  let chapter = space + 1;
  while (left.size > 0) {
    let best = '';
    let bestShare = -1;
    for (const key of left) {
      known.add(key);
      const s = share(words, known);
      known.delete(key);
      if (s > bestShare) [best, bestShare] = [key, s];
    }
    known.add(best);
    left.delete(best);
    out.push(`${++chapter}:${best}=${bestShare}%`);
  }
  return out.join(' ');
}

/** The other pairs, greedily by common words gained two pairs ahead (ties keep the table's order). */
function pairOrder(layout: KeyboardLayout, words: readonly string[]): string[][] {
  const known = new Set(pairedLessons(layout, []).flat());
  const left = otherPairs(layout);
  const out: string[][] = [];
  while (left.length > 0) {
    let best = 0;
    let bestShare = -1;
    // Look one pair ahead (early on, a single pair unlocks almost nothing);
    // ties go to the pair that unlocks more on its own.
    left.forEach((keys, i) => {
      const after = new Set([...known, ...keys]);
      let s = share(words, after);
      left.forEach((next, j) => {
        if (j !== i) s = Math.max(s, share(words, new Set([...after, ...next])) - 0.01);
      });
      s += share(words, after) / 1000;
      if (s > bestShare) [best, bestShare] = [i, s];
    });
    // Period and comma come by PUNCTUATION_BY_CHAPTER, whatever words they unlock.
    const punct = left.findIndex((keys) => keys.some((k) => k === '.' || k === ','));
    const chapter = pairedLessons(layout, out).length + 1;
    const due = left.filter((keys) => keys.some((k) => k === '.' || k === ',')).length;
    if (punct >= 0 && chapter + due > PUNCTUATION_BY_CHAPTER) best = punct;
    const [keys] = left.splice(best, 1);
    keys!.forEach((k) => known.add(k));
    out.push(keys!);
  }
  return out;
}

function coverage(lessons: readonly (readonly string[])[], words: readonly string[]): string {
  const known = new Set<string>();
  return lessons
    .map((keys, i) => {
      keys.forEach((k) => known.add(k));
      return `${i + 1}:${label(keys)}=${share(words, known)}%`;
    })
    .join(' ');
}

if (process.argv.includes('--pairs')) {
  const orders: Record<string, Record<string, string[][]>> = {};
  for (const layout of LAYOUTS) {
    for (const lang of Object.keys(HOME_LAYOUTS) as Lang[]) {
      const words = commonWords(lang);
      const order = pairOrder(layout, words);
      (orders[layout.id] ??= {})[lang] = order;
      const lessons = pairedLessons(layout, order);
      console.log(`${layout.id}, ${lang} words: ${lessons.length} chapters (home pairs ${homePairs(layout).length})`);
      console.log(`  ${coverage(lessons, words)}`);
    }
  }
  if (process.argv.includes('--write')) {
    const file = fileURLToPath(new URL('../src/content/layouts/courseOrders.ts', import.meta.url));
    const body = Object.entries(orders)
      .map(([id, byLang]) => {
        const langs = Object.entries(byLang)
          .map(([lang, order]) => `    ${lang}: ${JSON.stringify(order.map((keys) => keys.join(''))).replaceAll('"', "'")},`)
          .join('\n');
        return `  '${id}': {\n${langs}\n  },`;
      })
      .join('\n');
    writeFileSync(
      file,
      `/**
 * Learn to Type's letter order after the home row, for each layout and words
 * language (milestone 52): the mirrored pairs from \`pairs.ts\`, each as a
 * string of its keys. First written by \`npm run course:coverage -- --pairs
 * --write\` (pairs ranked by the common words they unlock), then tuned by hand.
 */
import type { Language } from '../../core/languages';
import type { LayoutId } from './types';

export const COURSE_ORDERS: Readonly<Record<LayoutId, Readonly<Record<Language, readonly string[]>>>> = {
${body}
};
`,
    );
    console.log(`Wrote ${file}`);
  }
  await vite.close();
  process.exit(0);
}

// Each language on its home layout, and English on the other ANSI layouts too.
const homes = new Set<string>(Object.values(HOME_LAYOUTS));
for (const lang of Object.keys(HOME_LAYOUTS) as Lang[]) {
  const words = commonWords(lang);
  for (const layout of LAYOUTS) {
    const fits = layout.id === HOME_LAYOUTS[lang] || (lang === 'en' && !homes.has(layout.id));
    if (!fits) continue;
    console.log(`${layout.id}, ${lang} words (${words.length} common words)`);
    console.log(`  lessons:        ${lessonCoverage(layout, words)}`);
    console.log(`  coverage-first: ${coverageFirst(layout, words)}`);
  }
}
await vite.close();
