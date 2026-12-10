/**
 * Learn to Type's letter order after the home row, for each layout and words
 * language (milestone 52): the mirrored pairs from `pairs.ts`, each as a
 * string of its keys. First written by `npm run course:coverage -- --pairs
 * --write` (pairs ranked by the common words they unlock), then tuned by hand.
 */
import type { Language } from '../../core/languages';
import type { LayoutId } from './types';

export const COURSE_ORDERS: Readonly<Record<LayoutId, Readonly<Record<Language, readonly string[]>>>> = {
  'us-qwerty': {
    en: ['ei', 'ru', 'c,', 'x.', 'ty', 'bn', 'wo', 'vm', 'qpz'],
    fr: ['ei', 'ru', 'c,', 'x.', 'bn', 'ty', 'wo', 'vm', 'qpz'],
    es: ['ei', 'ru', 'c,', 'x.', 'wo', 'bn', 'ty', 'vm', 'qpz'],
  },
  dvorak: {
    en: ['pg', ',r', '.c', 'km', 'lz', 'yf', 'xb', 'qv', 'jw'],
    fr: [',r', 'pg', '.c', 'lz', 'km', 'qv', 'xb', 'yf', 'jw'],
    es: ['.c', ',r', 'pg', 'km', 'lz', 'qv', 'xb', 'yf', 'jw'],
  },
  colemak: {
    en: ['pl', 'c,', 'fu', 'x.', 'vm', 'gj', 'wy', 'bk', 'qz'],
    fr: ['pl', 'fu', 'c,', 'x.', 'vm', 'gj', 'bk', 'qz', 'wy'],
    es: ['pl', 'vm', 'c,', 'x.', 'fu', 'gj', 'bk', 'qz', 'wy'],
  },
  'fr-azerty': {
    en: ['ei', 'ap', 'ru', 'v,', 'bn', 'ty', 'zo', 'c', 'wx'],
    fr: ['ei', 'ru', 'ap', 'v,', 'bn', 'ty', 'zo', 'c', 'wx'],
    es: ['ei', 'ap', 'ru', 'v,', 'zo', 'bn', 'ty', 'c', 'wx'],
  },
  'es-iso': {
    en: ['ei', 'ru', 'c,', 'x.', 'ty', 'bn', 'wo', 'vm', 'qpz'],
    fr: ['ei', 'ru', 'c,', 'x.', 'bn', 'ty', 'wo', 'vm', 'qpz'],
    es: ['ei', 'ru', 'c,', 'x.', 'wo', 'bn', 'ty', 'vm', 'qpz'],
  },
};
