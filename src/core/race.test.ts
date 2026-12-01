import { describe, expect, it } from 'vitest';
import { forPlatform, layoutById } from '../content/layouts';
import { GAME_CONFIG } from './config';
import { applyFinish, applyProgress, createRace, isOver, markLeft, needsForgiving, raceLimitMs, racePassages, standings, type RaceTest } from './race';

const passage: RaceTest = { kind: 'passage', passageId: 'austen-pride' };
const timed: RaceTest = { kind: 'timed', seconds: 30, seed: 7 };

const result = (ms: number, netWpm = 40) => ({ ms, netWpm, accuracy: 0.95, errors: 1 });

describe('Speed Test together', () => {
  it('keeps when each sample was taken, ignoring ones that arrive late', () => {
    let race = createRace(passage, 'en', 100, 0, ['host', 'p1']);
    race = applyProgress(race, 'p1', 20, 2000);
    race = applyProgress(race, 'p1', 12, 1500);
    expect(race.racers[1]).toMatchObject({ at: 20, ms: 2000 });
    race = applyFinish(race, 'p1', result(9000));
    expect(race.racers[1]).toMatchObject({ at: 100, ms: 9000 });
  });

  it('ranks a timed test by net speed, and ends it when its time is up', () => {
    let race = createRace(timed, 'en', 2000, 1000, ['host', 'p1', 'p2']);
    race = applyFinish(race, 'host', result(30_000, 52), 260);
    race = applyFinish(race, 'p1', result(30_000, 61), 300);
    race = applyProgress(race, 'p2', 90, 12_000);
    expect(standings(race).map((r) => r.id)).toEqual(['p1', 'host', 'p2']);
    expect(race.racers[0]!.at).toBe(260);
    expect(isOver(race, 1000 + 30_000)).toBe(false);
    expect(isOver(race, 1000 + raceLimitMs(timed))).toBe(true);
    expect(raceLimitMs(timed)).toBe(30_000 + GAME_CONFIG.race.timedGraceMs);
  });

  it('deals a timed test the same passages on every device, from its seed', () => {
    const a = racePassages(timed, 'en')!;
    const b = racePassages(timed, 'en')!;
    expect(a.map((p) => p.id)).toEqual(b.map((p) => p.id));
    expect(a.every((p) => p.lang === 'en')).toBe(true);
    expect(a.reduce((n, p) => n + p.text.length, 0)).toBeGreaterThan(600);
    expect(racePassages({ ...timed, seed: 8 }, 'en')!.map((p) => p.id)).not.toEqual(a.map((p) => p.id));
    expect(racePassages(timed, 'fr')!.every((p) => p.lang === 'fr')).toBe(true);
    expect(racePassages(passage, 'en')!.map((p) => p.id)).toEqual(['austen-pride']);
    expect(racePassages({ kind: 'passage', passageId: 'nope' }, 'en')).toBeNull();
  });

  it('ranks finishers by time, then progress, then those who left', () => {
    let race = createRace(passage, 'en', 100, 0, ['host', 'p1', 'p2', 'p3']);
    race = applyProgress(race, 'p1', 40, 1000);
    race = applyProgress(race, 'p2', 70, 1000);
    race = applyFinish(race, 'p3', result(30_000));
    race = applyFinish(race, 'host', result(25_000));
    race = markLeft(race, 'p2');
    expect(standings(race).map((r) => r.id)).toEqual(['host', 'p3', 'p1', 'p2']);
    expect(standings(race)[0]!.at).toBe(100);
  });

  it('keeps progress on the page and ignores news after finishing or leaving', () => {
    let race = createRace(passage, 'en', 100, 0, ['host', 'p1']);
    race = applyProgress(race, 'p1', 250, 500);
    expect(race.racers[1]!.at).toBe(100);
    race = applyFinish(race, 'p1', result(9000));
    race = applyProgress(race, 'p1', 3, 9500);
    race = markLeft(race, 'p1');
    expect(race.racers[1]).toMatchObject({ at: 100, left: false });
  });

  it('is over when everyone is done or gone, or time runs out', () => {
    let race = createRace(passage, 'en', 100, 1000, ['host', 'p1']);
    expect(isOver(race, 2000)).toBe(false);
    expect(isOver(race, 1000 + GAME_CONFIG.race.maxMs)).toBe(true);
    race = applyFinish(race, 'host', result(1));
    race = markLeft(race, 'p1');
    expect(isOver(race, 2000)).toBe(true);
  });

  it('forgives accents that are not on the player’s own keyboard', () => {
    const french = 'Il était une fois, à Noël.';
    expect(needsForgiving('Plain English text.', layoutById('us-qwerty'), 'mac')).toBe(false);
    expect(needsForgiving(french, layoutById('us-qwerty'), 'mac')).toBe(true);
    expect(needsForgiving(french, layoutById('us-qwerty'), 'pc')).toBe(true);
    expect(needsForgiving(french, forPlatform(layoutById('fr-azerty'), 'pc'), 'pc')).toBe(false);
    expect(needsForgiving('¿Qué? ¡Sí! Niño.', forPlatform(layoutById('es-iso'), 'pc'), 'pc')).toBe(false);
    expect(needsForgiving('El niño.', forPlatform(layoutById('fr-azerty'), 'pc'), 'pc')).toBe(false);
    expect(needsForgiving('El niño.', layoutById('dvorak'), 'pc')).toBe(true);
  });
});
