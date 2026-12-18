import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from '../core/config';
import { DEFAULT_KEYS } from '../core/config';
import { APPRENTICE_CHAPTERS } from '../core/campaign';
import { SAVE_VERSION, SaveFormatError, defaultSave, fromExport, migrate, toExport } from './schema';

describe('save schema', () => {
  it('starts new players on the home row and Normal', () => {
    const save = defaultSave();
    expect(save.version).toBe(SAVE_VERSION);
    expect(save.keys).toEqual([...DEFAULT_KEYS]);
    expect(save.difficulty).toBe('normal');
    expect(save.notebook).toBeNull();
  });

  it('round-trips a valid save unchanged', () => {
    const save = defaultSave();
    save.keys = ['a', 'B', '!', ' '];
    save.keyStats = { a: { hits: 10, misses: 2 } };
    save.customPresets = [{ id: 'p1', name: 'Mine', chars: ['a', 'b'] }];
    save.records.bestScore.hard = 1200;
    expect(migrate(structuredClone(save))).toEqual(save);
  });

  it('starts an empty run log for saves from before version 17, and drops odd entries', () => {
    expect(migrate({ ...defaultSave(), version: 16, runLog: undefined }).runLog).toEqual([]);
    const good = { day: '2026-11-30', app: '2.41.0', mode: 'practice', difficulty: 'hard', chapter: 3, page: 2, end: 'ink', wpm: 41, accuracy: 93, keys: 53 };
    const save = migrate({ ...defaultSave(), runLog: [good, { ...good, mode: 'chess' }, { ...good, chapter: 0 }, 'x'] });
    expect(save.runLog).toEqual([good]);
  });

  it('upgrades version 1 saves, adding empty word lists', () => {
    const save = migrate({ version: 1, keys: ['q'], difficulty: 'hard' });
    expect(save.version).toBe(SAVE_VERSION);
    expect(save.vocab).toEqual([]);
    expect(save.keys).toEqual(['q']);
    expect(save.difficulty).toBe('hard');
  });

  it('upgrades version 2 saves: Apprentice progress starts fresh, old notebooks are Practice', () => {
    const save = migrate({ version: 2, notebook: { difficulty: 'hard', chapter: 1, page: 2, ink: 50 } });
    expect(save.version).toBe(SAVE_VERSION);
    expect(save.apprentice).toEqual({ unlocked: 1, stars: {}, completed: false, finished: false, accentStars: {}, difficulty: 'relaxed' });
    expect(save.notebook?.mode).toBe('practice');
  });

  it('keeps valid Apprentice progress and drops bad entries', () => {
    const save = migrate({ version: SAVE_VERSION, apprentice: { unlocked: 99, stars: { '0-1': 3, '2-0': 7, bad: 2 }, completed: true } });
    expect(save.apprentice).toEqual({ unlocked: APPRENTICE_CHAPTERS, stars: { '0-1': 3 }, completed: true, finished: false, accentStars: {}, difficulty: 'relaxed' });
  });

  it('upgrades version 3 saves with no ink and default cosmetics', () => {
    const save = migrate({ version: 3, keys: ['q'] });
    expect(save.profile).toEqual({ ink: 0, cosmetics: { nib: 'classic', splatter: 'ink', paper: 'ruled', hat: 'none' }, wearCalendar: true });
  });

  it('keeps known cosmetics and replaces unknown ones', () => {
    const save = migrate({ version: 4, profile: { ink: 420, cosmetics: { nib: 'quill', splatter: 'rainbow', paper: 'graph' } } });
    expect(save.profile).toEqual({ ink: 420, cosmetics: { nib: 'quill', splatter: 'ink', paper: 'graph', hat: 'none' }, wearCalendar: true });
  });

  it('upgrades version 4 saves with a fresh Apprentice course, keeping Practice', () => {
    const appr = migrate({
      version: 4,
      apprentice: { unlocked: 5, stars: { '0-0': 3 }, completed: false },
      notebook: { mode: 'apprentice', difficulty: 'normal', chapter: 3, page: 1, ink: 50 },
      profile: { ink: 300, cosmetics: { nib: 'quill' } },
    });
    expect(appr.apprentice).toEqual({ unlocked: 1, stars: {}, completed: false, finished: false, accentStars: {}, difficulty: 'relaxed' });
    expect(appr.notebook).toBeNull();
    expect(appr.profile.ink).toBe(300);

    const prac = migrate({ version: 4, notebook: { mode: 'practice', difficulty: 'hard', chapter: 2, page: 0, ink: 70 } });
    expect(prac.notebook?.chapter).toBe(2);
  });

  it('drops the old per-player word filter level from version 6–10 saves', () => {
    expect('contentLevel' in migrate({ version: 5, keys: ['a'] })).toBe(false);
    expect('contentLevel' in migrate({ version: 10, contentLevel: 'grownUps', keys: ['a'] })).toBe(false);
  });

  it('gives version 11 saves no hat, keeping their other cosmetics', () => {
    const save = migrate({ version: 11, profile: { ink: 50, cosmetics: { nib: 'quill', splatter: 'teal', paper: 'graph' } } });
    expect(save.profile.cosmetics).toEqual({ nib: 'quill', splatter: 'teal', paper: 'graph', hat: 'none' });
    const kept = migrate({ version: 12, profile: { ink: 50, cosmetics: { nib: 'quill', splatter: 'teal', paper: 'winter', hat: 'santa' } } });
    expect(kept.profile.cosmetics).toEqual({ nib: 'quill', splatter: 'teal', paper: 'winter', hat: 'santa' });
    expect(migrate({ version: 12, profile: { cosmetics: { hat: 'crown' } } }).profile.cosmetics.hat).toBe('none');
  });

  it('upgrades version 6 saves with tips on, crediting mechanics the player has already met', () => {
    const fresh = migrate({ version: 6, keys: ['a'] });
    expect(fresh.tutorials).toEqual({ enabled: true, seen: [] });

    // Seven chapters opened means six finished: everything up to crimson (chapter 5), not yet the Spill.
    const veteran = migrate({ version: 6, apprentice: { unlocked: 7, stars: {}, completed: false } });
    expect(veteran.tutorials.seen.sort()).toEqual(['basics', 'blotling', 'blotter', 'combo', 'crimson']);
    expect(veteran.tutorials.seen).not.toContain('mistakes');

    const done = migrate({ version: 6, apprentice: { unlocked: 27, stars: {}, completed: true } });
    expect(done.tutorials.seen).toEqual(expect.arrayContaining(['spill', 'ghost', 'runon', 'violet']));
    // Misprints were removed in milestone 17, so their id is dropped.
    expect(done.tutorials.seen).not.toContain('misprint');
    expect(done.tutorials.seen).not.toContain('eraser');
  });

  it('gives version 6 notebooks no ability charges, and keeps valid ones later', () => {
    const old = migrate({ version: 6, notebook: { mode: 'practice', difficulty: 'normal', chapter: 1, page: 0, ink: 60 } });
    expect(old.notebook).toMatchObject({ charges: 0, eraser: false, shield: false });
    const now = migrate({ version: 7, notebook: { mode: 'practice', difficulty: 'normal', chapter: 1, page: 0, ink: 60, charges: 2, eraser: true, shield: 'yes' } });
    expect(now.notebook).toMatchObject({ charges: 2, eraser: true, shield: false });
  });

  it('puts players from before version 8 on US QWERTY, and keeps a chosen layout', () => {
    expect(migrate({ version: 7 }).layout).toBe('us-qwerty');
    expect(migrate({ version: 1 }).layout).toBe('us-qwerty');
    expect(migrate({ ...defaultSave(), layout: 'dvorak' }).layout).toBe('dvorak');
    expect(migrate({ ...defaultSave(), layout: 'azerty' }).layout).toBe('us-qwerty');
    expect(defaultSave().layout).toBe('us-qwerty');
  });

  it('gives version 8 saves page bests and Daily records, keeping their other records', () => {
    const save = migrate({ version: 8, records: { bestScore: { normal: 1200 }, furthestChapter: { normal: 3 } } });
    expect(save.records).toEqual({ bestScore: { normal: 1200 }, furthestChapter: { normal: 3 }, pageBest: {} });
    expect(save.daily).toEqual({ lastId: null, streak: 0, bestStreak: 0, best: 0, results: {} });
  });

  it('checks page bests and Daily results', () => {
    const save = migrate({
      ...defaultSave(),
      records: { bestScore: {}, furthestChapter: {}, pageBest: { 'practice:hard:2-0': 900, 'bogus': 5, 'daily:normal:0-0': 3, 'apprentice:normal:1-1': -4 } },
      daily: {
        lastId: 4,
        streak: 2,
        bestStreak: 'lots',
        best: 800,
        results: { 4: { score: 800, grades: ['A', 'Z', 'F'], wpm: 50, accuracy: 140, finished: true }, x: { score: 1 } },
      },
    });
    expect(save.records.pageBest).toEqual({ 'practice:hard:2-0': 900 });
    expect(save.daily).toEqual({
      lastId: 4,
      streak: 2,
      bestStreak: 0,
      best: 800,
      results: { 4: { score: 800, grades: ['A', 'F'], wpm: 50, accuracy: 100, finished: true } },
    });
  });

  it('gives version 9 saves an empty sticker book, and checks a saved one', () => {
    expect(migrate({ version: 9 }).stickers).toEqual({ earned: {}, unseen: [], bossesBeaten: [] });
    const save = migrate({
      ...defaultSave(),
      stickers: {
        earned: { goldStar: '2026-11-18T10:00:00.000Z', madeUp: 'x', firstPage: 5 },
        unseen: ['goldStar', 'firstPage', 'madeUp'],
        bossesBeaten: ['squid', 'dragon', 'squid'],
      },
    });
    expect(save.stickers).toEqual({ earned: { goldStar: '2026-11-18T10:00:00.000Z' }, unseen: ['goldStar'], bossesBeaten: ['squid'] });
  });

  it('gives version 13 saves no Fair Copy results, and checks saved ones', () => {
    expect(migrate({ version: 13 }).fairCopy).toEqual({ tests: 0, best: {}, copied: [], passages: {}, recent: {} });
    const good = { wpm: 61.5, accuracy: 0.97, at: '2026-11-20T10:00:00.000Z' };
    const save = migrate({
      ...defaultSave(),
      fairCopy: {
        tests: 4.7,
        best: { passage: good, '60': good, '45': good, '30': { ...good, wpm: -3 }, sprint: good },
      },
    });
    expect(save.fairCopy).toEqual({ tests: 4, best: { passage: good, '60': good }, copied: [], passages: {}, recent: {} });
    expect(migrate({ ...defaultSave(), fairCopy: { tests: 2, best: { passage: { ...good, accuracy: 2 } } } }).fairCopy.best).toEqual({});
  });

  it('gives version 14 saves no copied passages, keeping their bests, and checks saved ones', () => {
    const best = { passage: { wpm: 50, accuracy: 1, at: '2026-11-20T10:00:00.000Z' } };
    expect(migrate({ ...defaultSave(), version: 14, fairCopy: { tests: 3, best } }).fairCopy).toEqual({ tests: 3, best, copied: [], passages: {}, recent: {} });
    const save = migrate({ ...defaultSave(), fairCopy: { tests: 1, best: {}, copied: ['twain-huck', 'made-up', 'twain-huck', 7] } });
    expect(save.fairCopy.copied).toEqual(['twain-huck']);
  });

  it('gives version 17 saves no passage bests, keeping the rest, and checks saved ones', () => {
    const best = { passage: { wpm: 50, accuracy: 1, at: '2026-11-20T10:00:00.000Z' } };
    const old = { ...defaultSave(), version: 17, fairCopy: { tests: 3, best, copied: ['twain-huck'] } };
    expect(migrate(old).fairCopy).toEqual({ tests: 3, best, copied: ['twain-huck'], passages: {}, recent: {} });
    const run = { wpm: 60, accuracy: 0.98, at: '2026-12-01T10:00:00.000Z', pace: { chars: 300, ms: 70_000 } };
    const save = migrate({
      ...defaultSave(),
      fairCopy: {
        tests: 2,
        best: { '30': { ...run, pace: { chars: -1, ms: 30_000 } } },
        copied: [],
        passages: { 'twain-huck': run, 'made-up': run, 'austen-pride': { ...run, wpm: 'fast' } },
      },
    });
    expect(save.fairCopy.passages).toEqual({ 'twain-huck': run });
    // A bad pace is dropped, keeping the best.
    expect(save.fairCopy.best['30']).toEqual({ wpm: 60, accuracy: 0.98, at: run.at });
  });

  it('gives version 15 saves English words, strict accents and no accent stars', () => {
    const old = { ...defaultSave(), version: 15, apprentice: { unlocked: 4, stars: { '0-0': 3 }, completed: false } } as Record<string, unknown>;
    delete old.wordsLanguage;
    delete old.accents;
    const save = migrate(old);
    expect(save.wordsLanguage).toBe('en');
    expect(save.accents).toEqual({ forgiving: false, seen: [] });
    // (Its chapters then move onto the v27 course: courseMigration.test.ts.)
    expect(save.apprentice).toMatchObject({ completed: false, accentStars: {}, difficulty: 'relaxed' });
  });

  it('checks the words language, accent options and accent stars', () => {
    const save = migrate({
      ...defaultSave(),
      wordsLanguage: 'klingon',
      accents: { forgiving: true, seen: ['é', 'é', 'xx', 3] },
      apprentice: { unlocked: 1, stars: {}, completed: false, accentStars: { fr: [3, 99, -1], xx: [1] } },
    });
    expect(save.wordsLanguage).toBe('en');
    expect(save.accents).toEqual({ forgiving: true, seen: ['é'] });
    expect(save.apprentice.accentStars).toEqual({ fr: [3, 9, 0] });
    expect(migrate({ ...defaultSave(), wordsLanguage: 'fr' }).wordsLanguage).toBe('fr');
  });

  it('drops unknown tutorial ids and keeps the tips choice', () => {
    const save = migrate({ version: 7, tutorials: { enabled: false, seen: ['basics', 'nonsense', 'basics', 4] } });
    expect(save.tutorials).toEqual({ enabled: false, seen: ['basics'] });
  });

  it('keeps valid word lists and drops bad ones', () => {
    const save = migrate({
      version: 2,
      vocab: [
        { id: 'a', topic: 'ocean', words: ['sea', 'Bad', 'reef', 'sea', 7], enabled: false, fetchedAt: '2026-01-01' },
        { id: 'b', topic: 'empty', words: [] },
        'junk',
      ],
    });
    expect(save.vocab).toEqual([{ id: 'a', lang: 'en', topic: 'ocean', words: ['sea', 'reef'], enabled: false, fetchedAt: '2026-01-01' }]);
  });

  it('cleans up bad fields instead of trusting them', () => {
    const save = migrate({
      version: 2,
      keys: ['a', 'ab', 7, 'a', 'b'],
      difficulty: 'impossible',
      keyStats: { a: { hits: -3, misses: 2.7 }, toolong: { hits: 1, misses: 1 }, b: 'nope' },
      customPresets: [{ id: 'x', name: 'Empty', chars: [] }, { id: 'y', name: 'Ok', chars: ['z'] }, 'junk'],
      records: { bestScore: { normal: 'lots', hard: 50 } },
      notebook: { difficulty: 'hard', chapter: 2, page: 1, ink: 60 },
    });
    expect(save.keys).toEqual(['a', 'b']);
    expect(save.difficulty).toBe('normal');
    expect(save.keyStats).toEqual({ a: { hits: 0, misses: 2 } });
    expect(save.customPresets).toEqual([{ id: 'y', name: 'Ok', chars: ['z'] }]);
    expect(save.records.bestScore).toEqual({ normal: 0, hard: 50 });
    expect(save.notebook).toMatchObject({ difficulty: 'hard', chapter: 2, page: 1, ink: 60, score: 0 });
  });

  it('falls back to default keys if none are usable', () => {
    expect(migrate({ version: 2, keys: [] }).keys).toEqual([...DEFAULT_KEYS]);
  });

  it('rejects things that are not saves', () => {
    for (const raw of [null, 'save', [], {}, { version: 0 }, { version: 'one' }]) {
      expect(() => migrate(raw)).toThrow(SaveFormatError);
    }
  });

  it('refuses saves from a newer version of the game', () => {
    try {
      migrate({ version: SAVE_VERSION + 1 });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(SaveFormatError);
      expect((error as SaveFormatError).reason).toBe('newer');
    }
  });
});

describe('export files', () => {
  it('round-trips through export and import', () => {
    const save = defaultSave();
    save.keys = ['q', 'w'];
    const text = JSON.stringify(toExport(save, new Date('2026-01-02T03:04:05Z')));
    expect(JSON.parse(text).exportedAt).toBe('2026-01-02T03:04:05.000Z');
    expect(fromExport(text)).toEqual(save);
  });

  it('rejects other JSON and non-JSON', () => {
    expect(() => fromExport('not json')).toThrow(SaveFormatError);
    expect(() => fromExport('{"app":"other","save":{}}')).toThrow(SaveFormatError);
    expect(() => fromExport(JSON.stringify({ version: 1 }))).toThrow(SaveFormatError);
  });
});

describe('team best (version 19)', () => {
  it('starts empty, migrates from 18, and keeps only a sensible best', () => {
    expect(defaultSave().coopBest).toBeNull();
    expect(migrate({ ...defaultSave(), version: 18, coopBest: undefined }).coopBest).toBeNull();
    const best = { score: 4200, chapter: 3, players: 2 };
    expect(migrate({ ...defaultSave(), coopBest: best }).coopBest).toEqual(best);
    for (const bad of [{ score: -1, chapter: 1, players: 2 }, { score: 10, chapter: 0, players: 2 }, { score: 10, chapter: 1, players: 1 }, { score: 1.5, chapter: 1, players: 2 }, 'lots'])
      expect(migrate({ ...defaultSave(), coopBest: bad }).coopBest).toBeNull();
  });
});

describe('recent Speed Test runs (version 20)', () => {
  it('starts empty, migrates from 19, and keeps only sensible runs', () => {
    expect(defaultSave().fairCopy.recent).toEqual({});
    const old = { ...defaultSave(), version: 19, fairCopy: { tests: 1, best: {}, copied: [], passages: {} } };
    expect(migrate(old).fairCopy.recent).toEqual({});
    const at = '2026-12-01T10:00:00.000Z';
    const recent = { passage: [{ wpm: 40, at }, { wpm: -3, at }, { wpm: 50, at }], nope: [{ wpm: 40, at }], '60': 'x' };
    expect(migrate({ ...defaultSave(), fairCopy: { ...defaultSave().fairCopy, recent } }).fairCopy.recent).toEqual({ passage: [{ wpm: 40, at }, { wpm: 50, at }] });
  });
});

describe('power switches (version 20)', () => {
  it('start on, migrate from 19 on, and keep a switch turned off', () => {
    expect(defaultSave().powers).toEqual({ passive: true, triggered: true });
    expect(migrate({ ...defaultSave(), version: 19, powers: undefined }).powers).toEqual({ passive: true, triggered: true });
    expect(migrate({ ...defaultSave(), powers: { passive: false, triggered: true } }).powers).toEqual({ passive: false, triggered: true });
  });
});

describe('lost tries at a boss (version 21)', () => {
  it('starts empty, migrates from 20, and keeps only a sensible count', () => {
    expect(defaultSave().bossLosses).toBeNull();
    expect(migrate({ ...defaultSave(), version: 20, bossLosses: undefined }).bossLosses).toBeNull();
    const saved = { mode: 'apprentice', chapter: 2, losses: 5 };
    expect(migrate({ ...defaultSave(), bossLosses: saved }).bossLosses).toEqual(saved);
    for (const bad of [{ mode: 'daily', chapter: 2, losses: 5 }, { mode: 'practice', chapter: 2, losses: 0 }, { mode: 'practice', chapter: 2, losses: -3 }, 'lots'])
      expect(migrate({ ...defaultSave(), bossLosses: bad }).bossLosses).toBeNull();
  });
});

describe("Learn to Type's slowdown (version 22)", () => {
  it('starts at 0, migrates from 21, and keeps only a sensible count', () => {
    expect(defaultSave().paceLosses).toBe(0);
    expect(migrate({ ...defaultSave(), version: 21, paceLosses: undefined }).paceLosses).toBe(0);
    expect(migrate({ ...defaultSave(), paceLosses: 4 }).paceLosses).toBe(4);
    for (const bad of [-2, 'lots', Number.NaN]) expect(migrate({ ...defaultSave(), paceLosses: bad }).paceLosses).toBe(0);
  });
});

describe("Learn to Type's own level (version 23)", () => {
  it('starts at relaxed, and the migration resets everyone', () => {
    expect(defaultSave().apprentice.difficulty).toBe('relaxed');
    const old = defaultSave();
    const notebook = { ...old.notebook, mode: 'apprentice', difficulty: 'hard', chapter: 4, page: 2, ink: 0, score: 0, correct: 0, errors: 0, destroyed: 0, bestCombo: 0, playMs: 0, charges: 0, eraser: false, shield: false, savedAt: new Date(0).toISOString() };
    const save = migrate({ ...old, version: 22, difficulty: 'expert', apprentice: { ...old.apprentice, difficulty: undefined }, notebook });
    expect(save.apprentice.difficulty).toBe('relaxed');
    // v27 then drops a Learn to Type notebook, as the course was rebuilt.
    expect(save.notebook).toBeNull();
    expect(save.difficulty).toBe('expert');
  });

  it('leaves a Free Play notebook alone', () => {
    const old = defaultSave();
    const notebook = { mode: 'practice', difficulty: 'hard', chapter: 1, page: 0, ink: 0, score: 0, correct: 0, errors: 0, destroyed: 0, bestCombo: 0, playMs: 0, charges: 0, eraser: false, shield: false, savedAt: new Date(0).toISOString() };
    expect(migrate({ ...old, version: 22, notebook }).notebook?.difficulty).toBe('hard');
  });

  it('keeps only relaxed or normal', () => {
    const save = defaultSave();
    expect(migrate({ ...save, apprentice: { ...save.apprentice, difficulty: 'normal' } }).apprentice.difficulty).toBe('normal');
    for (const bad of ['expert', 'hard', 'lots', 3]) expect(migrate({ ...save, apprentice: { ...save.apprentice, difficulty: bad } }).apprentice.difficulty).toBe('relaxed');
  });
});

describe('The Snob (version 24)', () => {
  it('starts locked, migrates from 23, and keeps only sensible values', () => {
    expect(defaultSave().snob).toEqual({ unlocked: false, run: 0 });
    expect(migrate({ ...defaultSave(), version: 23, snob: undefined }).snob).toEqual({ unlocked: false, run: 0 });
    expect(migrate({ ...defaultSave(), snob: { unlocked: true, run: 2 } }).snob).toEqual({ unlocked: true, run: 2 });
    for (const bad of [null, 'yes', { unlocked: 'true', run: -1 }]) expect(migrate({ ...defaultSave(), snob: bad }).snob).toEqual({ unlocked: false, run: 0 });
  });

  it('keeps a saved Snob pick and records', () => {
    const save = migrate({ ...defaultSave(), difficulty: 'snob', records: { bestScore: { snob: 900 }, furthestChapter: { snob: 3 }, pageBest: {} } });
    expect(save.difficulty).toBe('snob');
    expect(save.records.bestScore.snob).toBe(900);
  });
});

describe('Learn to Type typing speed (version 25)', () => {
  it('starts unmeasured, migrates from 24, and keeps only sensible values', () => {
    expect(defaultSave().typingCpm).toBe(0);
    expect(migrate({ ...defaultSave(), version: 24, typingCpm: undefined }).typingCpm).toBe(0);
    expect(migrate({ ...defaultSave(), typingCpm: 42.5 }).typingCpm).toBe(42.5);
    for (const bad of [-5, 'fast', null, Number.NaN]) expect(migrate({ ...defaultSave(), typingCpm: bad }).typingCpm).toBe(0);
  });
});

describe('A few lines visits (version 26)', () => {
  it('starts empty, migrates from 25, and keeps only well-formed keys and counts', () => {
    expect(defaultSave().fewLines).toEqual({});
    expect(migrate({ ...defaultSave(), version: 25, fewLines: undefined }).fewLines).toEqual({});
    const kept = migrate({ ...defaultSave(), fewLines: { 'en:us-qwerty:12': 3, 'fr:fr-azerty:20': 1 } }).fewLines;
    expect(kept).toEqual({ 'en:us-qwerty:12': 3, 'fr:fr-azerty:20': 1 });
    const bad = migrate({ ...defaultSave(), fewLines: { 'en:us-qwerty:12': -1, nonsense: 4, 'en:us-qwerty:x': 2, 'es:es-iso:9': 'two' } }).fewLines;
    expect(bad).toEqual({});
    expect(migrate({ ...defaultSave(), fewLines: 'lots' }).fewLines).toEqual({});
  });
});

describe('Learn to Type part two (version 28)', () => {
  it('opens chapter 16 for a player who finished the letters, and nobody has finished the whole course', () => {
    const v27 = (apprentice: Record<string, unknown>) => ({ ...defaultSave(), version: 27, apprentice });
    const done = migrate(v27({ unlocked: 15, stars: {}, completed: true, accentStars: {} })).apprentice;
    expect(done).toMatchObject({ unlocked: 16, completed: true, finished: false });
    expect(migrate(v27({ unlocked: 9, stars: {}, completed: false })).apprentice).toMatchObject({ unlocked: 9, finished: false });
    expect(migrate({ ...defaultSave(), apprentice: { ...defaultSave().apprentice, finished: 'yes' } }).apprentice.finished).toBe(false);
  });
});

describe('word-page comfort (version 29)', () => {
  it('starts everyone at the old headroom and keeps a saved comfort in range', () => {
    expect(migrate({ ...defaultSave(), version: 28, wordComfort: undefined }).wordComfort).toBe(0);
    expect(migrate({ ...defaultSave(), wordComfort: 3 }).wordComfort).toBe(3);
    expect(migrate({ ...defaultSave(), wordComfort: 99 }).wordComfort).toBe(GAME_CONFIG.apprentice.wordPace.comfortSteps);
    expect(migrate({ ...defaultSave(), wordComfort: 1.5 }).wordComfort).toBe(0);
  });
});

describe('hidden features (version 30)', () => {
  it('starts everyone with none named or used, and keeps only known ids once', () => {
    expect(migrate({ ...defaultSave(), version: 29, discoveries: undefined }).discoveries).toEqual({ named: [], used: [], changedLayout: false });
    const kept = migrate({ ...defaultSave(), discoveries: { named: ['powersOff', 'powersOff', 'nope'], used: ['anotherLayout', 3], changedLayout: true } });
    expect(kept.discoveries).toEqual({ named: ['powersOff'], used: ['anotherLayout'], changedLayout: true });
  });
});

describe('feedback asks (version 31)', () => {
  it('starts counting days from now, and keeps only sound values', () => {
    expect(migrate({ ...defaultSave(), version: 30, feedbackAsk: undefined }).feedbackAsk).toEqual({ days: 0, lastDay: null, asked: [] });
    const kept = migrate({ ...defaultSave(), feedbackAsk: { days: 4.7, lastDay: '2026-12-11', asked: ['week', 'week', 'nope'] } });
    expect(kept.feedbackAsk).toEqual({ days: 4, lastDay: '2026-12-11', asked: ['week'] });
    const odd = migrate({ ...defaultSave(), feedbackAsk: { days: -2, lastDay: 'yesterday', asked: 'week' } });
    expect(odd.feedbackAsk).toEqual({ days: 0, lastDay: null, asked: [] });
  });
});

describe('Wear the calendar (version 32)', () => {
  it('starts on, and keeps a player who turned it off', () => {
    const old = migrate({ ...defaultSave(), version: 31, profile: { ink: 10, cosmetics: { hat: 'santa' } } });
    expect(old.profile.wearCalendar).toBe(true);
    expect(old.profile.cosmetics.hat).toBe('santa');
    const off = migrate({ ...defaultSave(), profile: { ...defaultSave().profile, wearCalendar: false } });
    expect(off.profile.wearCalendar).toBe(false);
    expect(migrate({ ...defaultSave(), profile: { ...defaultSave().profile, cosmetics: { hat: 'topHat' } } }).profile.cosmetics.hat).toBe('topHat');
  });
});
