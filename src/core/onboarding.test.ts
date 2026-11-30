import { describe, expect, it } from 'vitest';
import { EXPERIENCES, guessSetup, isBrandNew, opensFromLink, startPlan } from './onboarding';

describe('onboarding', () => {
  it('starts a beginner on Learn to Type with every tip', () => {
    expect(startPlan('new')).toMatchObject({ mode: 'apprentice', skipTips: [] });
  });

  it('starts someone who knows their way around on Free Play, Relaxed, with the usual letters', () => {
    expect(startPlan('some')).toMatchObject({ mode: 'practice', difficulty: 'relaxed', keys: 'default' });
  });

  it('starts a quick typist on every key, Normal, without the drip and spacebar tips', () => {
    const plan = startPlan('fast');
    expect(plan).toMatchObject({ mode: 'practice', difficulty: 'normal', keys: 'everything' });
    expect([...plan.skipTips].sort()).toEqual(['basics', 'space']);
  });

  it('has a plan for every answer', () => {
    for (const e of EXPERIENCES) expect(startPlan(e).mode).toBeTruthy();
  });

  it('guesses the keyboard and words from the menu language', () => {
    expect(guessSetup('en')).toEqual({ layout: 'us-qwerty', wordsLanguage: 'en' });
    expect(guessSetup('fr')).toEqual({ layout: 'fr-azerty', wordsLanguage: 'fr' });
    expect(guessSetup('es')).toEqual({ layout: 'es-iso', wordsLanguage: 'es' });
  });

  it('only welcomes a browser with no players and no save', () => {
    expect(isBrandNew(false, false)).toBe(true);
    // Played before there were players: a save, but no list.
    expect(isBrandNew(false, true)).toBe(false);
    expect(isBrandNew(true, false)).toBe(false);
  });

  it('leaves links with their own first screen alone', () => {
    expect(opensFromLink('#c=abc')).toBe(true);
    expect(opensFromLink('#t=abc')).toBe(true);
    expect(opensFromLink('#join=abc')).toBe(true);
    expect(opensFromLink('')).toBe(false);
    expect(opensFromLink('#about')).toBe(false);
  });
});
