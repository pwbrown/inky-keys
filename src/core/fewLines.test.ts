import { describe, expect, it } from 'vitest';
import { HOME_LAYOUTS, LAYOUTS, layoutById } from '../content/layouts';
import { US_QWERTY } from '../content/layouts/us-qwerty';
import { loadPack } from '../content/packs';
import { APPRENTICE_CHAPTERS, ENTER_CHAPTER, LAST_LETTER_CHAPTER, SPACE_CHAPTER, apprenticeKeys, newKeysFor } from './campaign';
import { GAME_CONFIG } from './config';
import { LANGUAGES } from './languages';
import { COMMON_WORDS, canPractiseFewLines, phraseFor, fittingPhrases, hasFewLines, fewLinesChapters, fewLinesKey, fewLinesPages, fewLinesPhrases, fewLinesText, fewLinesAfter, fewLinesEnter } from './fewLines';
import { charCount } from './text';

const R = GAME_CONFIG.apprentice.fewLines;
const packs = await Promise.all(LANGUAGES.map((lang) => loadPack(lang)));
// A word, maybe with a capital, an apostrophe or hyphen inside, quotes round it and a mark after; or a number;
// or French's ? ! : after a space. Part two's phrases bring all but plain words (milestone 53c).
const LETTERS: Record<string, RegExp> = {
  en: /^(\d+|"?[a-zA-Z]+(['-][a-zA-Z]+)*"?[,:?!]?)$/,
  fr: /^(\d+|"?[a-zA-Z]+(['-][a-zA-Z]+)*"?,?|[?!:])$/,
  es: /^(\d+|"?[a-zA-Zñ]+"?[,:]?)$/,
};
/** A phrase's words in lowercase, without marks, numbers or what joins them (it's → it, s). */
const wordsOf = (phrase: string) =>
  phrase
    .toLowerCase()
    .replace(/[,.?!:"]/g, '')
    .split(/[ '-]/)
    .filter((w) => w !== '' && !/^\d+$/.test(w));

describe('few-lines pages (milestone 50)', () => {
  it('may follow every few chapters from the space chapter, never the last', () => {
    expect(fewLinesAfter(SPACE_CHAPTER - 1)).toBe(false);
    expect(fewLinesAfter(SPACE_CHAPTER)).toBe(true);
    expect(fewLinesAfter(SPACE_CHAPTER + 1)).toBe(false);
    expect(fewLinesAfter(SPACE_CHAPTER + R.every)).toBe(true);
    expect(fewLinesAfter(APPRENTICE_CHAPTERS - 1)).toBe(false);
  });

  it('in part two, follow every few chapters from the Enter chapter, never the last (milestone 53c)', () => {
    expect(fewLinesAfter(LAST_LETTER_CHAPTER)).toBe(false);
    expect(fewLinesAfter(ENTER_CHAPTER - 1)).toBe(false);
    expect(fewLinesAfter(ENTER_CHAPTER)).toBe(true);
    expect(fewLinesAfter(ENTER_CHAPTER + 1)).toBe(false);
    expect(fewLinesAfter(ENTER_CHAPTER + R.every)).toBe(true);
    expect(fewLinesEnter(ENTER_CHAPTER - 1)).toBe(false);
    expect(fewLinesEnter(ENTER_CHAPTER)).toBe(true);
  });

  it('starts lines with a capital once learned, keeping ? and ! (milestone 53c)', () => {
    expect(phraseFor('dad has a hat', [...'dahst .'])).toBe('dad has a hat.');
    expect(phraseFor('dad has a hat', [...'dahst .D'])).toBe('Dad has a hat.');
    expect(phraseFor('is it a hat?', [...'isthaI .?'])).toBe('Is it a hat?');
    expect(phraseFor('4 hats', [...'4hats .'])).toBe('4 hats.');
  });

  it('in part two, pages start lines with capitals and bring the new numbers first', () => {
    for (const pack of packs) {
      const chapter = ENTER_CHAPTER + R.every;
      const [first] = fewLinesPages(pack.phrases, US_QWERTY, chapter);
      for (const line of first!) expect(line, line).toMatch(/^[\p{Lu}\d]/u);
      const digits = [chapter, chapter - 1].flatMap((c) => newKeysFor(US_QWERTY, c));
      expect(first!.some((line) => [...line].some((ch) => digits.includes(ch))), `${pack.locale}: ${first!.join(' / ')}`).toBe(true);
    }
  });

  it('only uses phrases whose letters have been learned', () => {
    expect(fittingPhrases(['a sad lad', 'a red hat', 'dad'], [...'adls'])).toEqual(['a sad lad', 'dad']);
  });

  it('shows commas and periods only once they are learned (milestone 52)', () => {
    expect(fittingPhrases(['dad, a lad', 'a red hat'], [...'adl'])).toEqual(['dad, a lad']);
    expect(phraseFor('dad, a lad', [...'adl'])).toBe('dad a lad');
    expect(phraseFor('dad, a lad', [...'adl,'])).toBe('dad, a lad');
    expect(phraseFor('dad, a lad', [...'adl,.'])).toBe('dad, a lad.');
    expect(phraseFor('a lad', [...'adl.'])).toBe('a lad.');
  });

  it('ends every line with a period once QWERTY teaches it', () => {
    const chapter = US_QWERTY.lessons.findIndex((keys) => keys.includes('.'));
    for (const line of fewLinesPhrases(packs[0]!.phrases, US_QWERTY, chapter, 0)!) expect(line.endsWith('.'), line).toBe(true);
    for (const line of fewLinesPhrases(packs[0]!.phrases, US_QWERTY, chapter - 2, 0) ?? []) expect(line).not.toMatch(/[.]/);
  });

  it('has no few-lines page where too few phrases fit', () => {
    expect(fewLinesText(['a sad lad'], US_QWERTY, SPACE_CHAPTER, 0)).toBeNull();
    expect(fewLinesText(packs[0]!.phrases, US_QWERTY, SPACE_CHAPTER - 1, 0)).toBeNull();
    // Between offers the course has none, but Contents can still practise the chapter's keys.
    const between = SPACE_CHAPTER + 2 * R.every + 1;
    expect(hasFewLines(packs[0]!.phrases, US_QWERTY, between)).toBe(false);
    expect(fewLinesText(packs[0]!.phrases, US_QWERTY, between, 0)).not.toBeNull();
  });

  it('joins phrases to short pages, the same every time, from learned keys only', () => {
    for (const pack of packs)
      for (const { id } of LAYOUTS)
        for (const chapter of fewLinesChapters(pack.phrases, layoutById(id, pack.locale))) {
          const layout = layoutById(id, pack.locale);
          const pages = fewLinesPages(pack.phrases, layout, chapter);
          expect(pages).toEqual(fewLinesPages(pack.phrases, layout, chapter));
          const known = new Set([...apprenticeKeys(layout, chapter), ' ']);
          for (const page of pages) {
            const text = page.join(' ');
            expect(page).toHaveLength(R.lines);
            expect(charCount(text)).toBeLessThanOrEqual(R.maxChars);
            expect([...text].filter((ch) => !known.has(ch)), `${pack.locale} ${layout.id} ${chapter}`).toEqual([]);
            const long = wordsOf(text.replaceAll('.', '')).filter((w) => charCount(w) >= 3 && !COMMON_WORDS.has(w));
            expect(new Set(long).size, `${pack.locale} ${layout.id} ${chapter}: ${text}`).toBe(long.length);
          }
        }
  });

  it('shows a different page on each visit, with no phrase repeated until they have all been used', () => {
    for (const pack of packs)
      for (const { id } of LAYOUTS)
        for (const chapter of fewLinesChapters(pack.phrases, layoutById(id, pack.locale))) {
          const layout = layoutById(id, pack.locale);
          const where = `${pack.locale} ${layout.id} chapter ${chapter + 1}`;
          const pages = fewLinesPages(pack.phrases, layout, chapter);
          expect(pages.length, where).toBeGreaterThanOrEqual(R.pages);
          const all = pages.flat();
          expect(new Set(all).size, where).toBe(all.length);
          // The first visits, the last page, and the wrap back round (checking every visit rebuilds the pages each time and timed out on CI).
          const n = pages.length;
          for (const visit of [0, 1, 2, n - 1, n, n + 1, 2 * n - 1])
            expect(fewLinesPhrases(pack.phrases, layout, chapter, visit), `${where} visit ${visit}`).toEqual(pages[visit % n]);
        }
  });

  it('practises the newest keys first', () => {
    const chapter = SPACE_CHAPTER + 3 * R.every; // up to e i, r u, c , and x . on QWERTY: r u c x newest
    const text = fewLinesText(packs[0]!.phrases, US_QWERTY, chapter, 0)!;
    expect([...'rucx'].some((ch) => text.includes(ch))).toBe(true);
  });

  it('can be practised from Contents after every chapter it follows, and more', () => {
    for (const pack of packs)
      for (const { id } of LAYOUTS) {
        const layout = layoutById(id, pack.locale);
        const where = `${pack.locale} on ${layout.id}`;
        for (const chapter of fewLinesChapters(pack.phrases, layout)) expect(canPractiseFewLines(pack.phrases, layout, chapter), where).toBe(true);
        expect(canPractiseFewLines(pack.phrases, layout, SPACE_CHAPTER - 1), where).toBe(false);
        // Once every key is learned, any phrase fits.
        expect(canPractiseFewLines(pack.phrases, layout, APPRENTICE_CHAPTERS - 1), where).toBe(true);
      }
  });

  it('counts visits per words language, layout and chapter', () => {
    expect(fewLinesKey('fr', 'fr-azerty', 12)).toBe('fr:fr-azerty:12');
  });

  it('comes several times in every course, whatever the layout and words language', () => {
    for (const pack of packs) {
      for (const { id } of LAYOUTS) {
        const layout = layoutById(id, pack.locale);
        const chapters = fewLinesChapters(pack.phrases, layout);
        expect(chapters.length, `${pack.locale} on ${layout.id}`).toBeGreaterThanOrEqual(3);
        // The last chance before the Finale always has one.
        expect(chapters.at(-1), `${pack.locale} on ${layout.id}`).toBe(Math.max(...Array.from({ length: APPRENTICE_CHAPTERS }, (_, c) => c).filter(fewLinesAfter)));
      }
      const home = layoutById(HOME_LAYOUTS[pack.locale], pack.locale);
      expect(fewLinesChapters(pack.phrases, home).length, `${pack.locale} on its home layout`).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('phrases for A few lines', () => {
  for (const pack of packs) {
    describe(pack.locale, () => {
      it('are plain words with single spaces and maybe commas, each once', () => {
        for (const phrase of pack.phrases) expect(phrase.split(' ').every((w) => LETTERS[pack.locale]!.test(w)) && !phrase.endsWith(','), phrase).toBe(true);
        expect(new Set(pack.phrases).size).toBe(pack.phrases.length);
      });

      it('pass the word filter', () => {
        expect(pack.phrases.flatMap(wordsOf).filter((w) => pack.blocklist.blocksWord(w))).toEqual([]);
      });

      it('use real words', () => {
        const known = new Set(pack.words.map((e) => e.word));
        // Short words and names the word list leaves out.
        // Names and the bits of it's, don't, c'est, j'ai (milestone 53c).
        const extra = new Set(['a', 'i', 'y', 'o', 'ana', 'mme', 's', 't', 'c', 'j', 'sam', 'meg', 'tom', 'ben', 'max', 'pip', 'paul', 'marie', 'lou', 'lina', 'luis', 'pepe', 'sara', 'teo']);
        const unknown = [...new Set(pack.phrases.flatMap(wordsOf))].filter((w) => !known.has(w) && !extra.has(w));
        expect(unknown).toEqual([]);
      });
    });
  }
});
