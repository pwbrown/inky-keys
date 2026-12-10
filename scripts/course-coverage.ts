/**
 * How soon Learn to Type's lessons let a player type real words
 * (`npm run course:coverage`, milestone 51's course review).
 *
 * For each layout, prints the share of the words pack's two most common
 * tiers that can be typed with the keys learned by the end of each chapter.
 * Then, as a comparison, the same after the home row and space but with the
 * remaining keys in "coverage-first" order: each next key is the one that
 * makes the most common words typeable. See docs/course-review/README.md.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import type { KeyboardLayout } from '../src/content/layouts/types.ts';
import type * as Layouts from '../src/content/layouts/index.ts';

// The layout files use extensionless imports, so load them through Vite.
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
const { LAYOUTS, HOME_LAYOUTS } = (await vite.ssrLoadModule('/src/content/layouts/index.ts')) as typeof Layouts;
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
