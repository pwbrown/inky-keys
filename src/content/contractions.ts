/**
 * Short words with an apostrophe, for Learn to Type's word pages once the
 * apostrophe is taught (milestone 53b, contentSource.ts `extras`). Handmade
 * and family-friendly; a word only appears once every one of its characters
 * is a key the player knows. Spanish writes no such words, so its apostrophe
 * shows up on drip pages only.
 */
import type { Language } from '../core/languages';

export const CONTRACTIONS: Readonly<Record<Language, readonly string[]>> = {
  en: [
    "don't",
    "can't",
    "it's",
    "I'm",
    "let's",
    "we're",
    "you're",
    "isn't",
    "that's",
    "he's",
    "she's",
    "won't",
    "I'll",
    "we'll",
    "they're",
    "didn't",
    "what's",
    "there's",
  ],
  fr: ["c'est", "j'ai", "l'eau", "d'accord", "qu'il", "n'est", "s'il", "l'ami", "l'arbre", "j'aime", "l'ours", "l'heure", "aujourd'hui"],
  es: [],
};
