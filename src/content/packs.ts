/**
 * Content packs, one per words language (REQUIREMENTS §11, §13d). Each loads
 * lazily, so a player only downloads the words they type.
 */
import type { Language } from '../core/languages';
import type { SeasonId } from '../core/seasons';
import { Blocklist, INFLECTIONS } from './blocklist';
import { entriesFromTiers, type WordEntry } from './wordPool';

export interface ContentPack {
  locale: Language;
  /** Every word the family-friendly filter allows. */
  words: WordEntry[];
  /** What the filter blocks: for made-up strings and downloaded words. */
  blocklist: Blocklist;
  /** Holiday words by season; a season a language doesn't keep has none. */
  holidays: Readonly<Partial<Record<SeasonId, readonly string[]>>>;
  /** Handmade phrases for Learn to Type's few-lines pages (core/fewLines.ts). */
  phrases: readonly string[];
}

interface WordsJson {
  tiers: string[];
}
interface BlocklistJson {
  terms: string[];
  allow: string[];
}

function build(locale: Language, words: WordsJson, blocked: BlocklistJson, holidays: ContentPack['holidays'], phrases: readonly string[]): ContentPack {
  return {
    locale,
    words: entriesFromTiers(words.tiers),
    blocklist: new Blocklist(blocked.terms, blocked.allow, INFLECTIONS[locale]),
    holidays,
    phrases,
  };
}

/** Load the words for a language. Each language's files are their own chunks. */
export async function loadPack(lang: Language): Promise<ContentPack> {
  if (lang === 'fr') {
    const [words, blocked, holidays, phrases] = await Promise.all([import('./fr/words.json'), import('./fr/blocklist.json'), import('./fr/holidays'), import('./fr/phrases')]);
    return build('fr', words.default, blocked.default, holidays.HOLIDAY_WORDS, phrases.PHRASES);
  }
  if (lang === 'es') {
    const [words, blocked, holidays, phrases] = await Promise.all([import('./es/words.json'), import('./es/blocklist.json'), import('./es/holidays'), import('./es/phrases')]);
    return build('es', words.default, blocked.default, holidays.HOLIDAY_WORDS, phrases.PHRASES);
  }
  const [words, blocked, holidays, phrases] = await Promise.all([import('./en/words.json'), import('./en/blocklist.json'), import('./en/holidays'), import('./en/phrases')]);
  return build('en', words.default, blocked.default, holidays.HOLIDAY_WORDS, phrases.PHRASES);
}
