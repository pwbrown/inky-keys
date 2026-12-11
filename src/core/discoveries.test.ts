import { describe, expect, it } from 'vitest';
import { DEFAULT_DISCOVERIES, cardDiscovery, markNamed, markUsed, menuDiscovery, type ChapterEndFacts, type MenuFacts } from './discoveries';

const facts = (over: Partial<ChapterEndFacts> = {}): ChapterEndFacts => ({
  mode: 'practice',
  difficulty: 'hard',
  solo: true,
  tips: true,
  powersOn: true,
  courseFinished: false,
  ...over,
});

describe('cardDiscovery', () => {
  it('names powers off after a Free Play chapter on Hard or Expert, while powers are on', () => {
    expect(cardDiscovery(facts(), DEFAULT_DISCOVERIES)).toBe('powersOff');
    expect(cardDiscovery(facts({ difficulty: 'expert' }), DEFAULT_DISCOVERIES)).toBe('powersOff');
    expect(cardDiscovery(facts({ difficulty: 'normal' }), DEFAULT_DISCOVERIES)).toBeNull();
    expect(cardDiscovery(facts({ powersOn: false }), DEFAULT_DISCOVERIES)).toBeNull();
    expect(cardDiscovery(facts({ mode: 'apprentice' }), DEFAULT_DISCOVERIES)).toBeNull();
  });

  it('names another layout after an Expert chapter, or once the course is finished', () => {
    const named = markNamed(DEFAULT_DISCOVERIES, 'powersOff');
    expect(cardDiscovery(facts({ difficulty: 'expert' }), named)).toBe('anotherLayout');
    expect(cardDiscovery(facts({ difficulty: 'hard' }), named)).toBeNull();
    expect(cardDiscovery(facts({ mode: 'apprentice', difficulty: 'relaxed', courseFinished: true }), named)).toBe('anotherLayout');
  });

  it('names each feature once, never one the player used, and never the layout request', () => {
    let state = markNamed(DEFAULT_DISCOVERIES, 'powersOff');
    state = markUsed(state, 'anotherLayout');
    expect(cardDiscovery(facts({ difficulty: 'expert', courseFinished: true }), state)).toBeNull();
    expect(markNamed(state, 'powersOff')).toBe(state);
  });

  it('stays quiet with tips off or in a party', () => {
    expect(cardDiscovery(facts({ tips: false }), DEFAULT_DISCOVERIES)).toBeNull();
    expect(cardDiscovery(facts({ solo: false }), DEFAULT_DISCOVERIES)).toBeNull();
  });
});

describe('menuDiscovery', () => {
  const menu = (over: Partial<MenuFacts> = {}): MenuFacts => ({
    tips: true,
    powersOn: true,
    courseFinished: false,
    playedHard: false,
    playedExpert: false,
    ...over,
  });

  it('says nothing to a player who has done none of it', () => {
    expect(menuDiscovery(menu(), DEFAULT_DISCOVERIES)).toBeNull();
  });

  it('names each feature from what the player has done, in order', () => {
    expect(menuDiscovery(menu({ playedHard: true }), DEFAULT_DISCOVERIES)).toBe('powersOff');
    expect(menuDiscovery(menu({ playedHard: true, powersOn: false }), DEFAULT_DISCOVERIES)).toBeNull();
    expect(menuDiscovery(menu({ courseFinished: true }), DEFAULT_DISCOVERIES)).toBe('anotherLayout');
    expect(menuDiscovery(menu({ playedExpert: true, powersOn: false }), DEFAULT_DISCOVERIES)).toBe('anotherLayout');
    expect(menuDiscovery(menu(), { ...DEFAULT_DISCOVERIES, changedLayout: true })).toBe('layoutRequest');
  });

  it('moves on once one is named or used, and goes quiet with tips off', () => {
    const state = markUsed(markNamed({ ...DEFAULT_DISCOVERIES, changedLayout: true }, 'powersOff'), 'anotherLayout');
    expect(menuDiscovery(menu({ playedHard: true, playedExpert: true }), state)).toBe('layoutRequest');
    expect(menuDiscovery(menu({ playedHard: true }), markNamed(state, 'layoutRequest'))).toBeNull();
    expect(menuDiscovery(menu({ tips: false, playedHard: true }), DEFAULT_DISCOVERIES)).toBeNull();
  });
});
