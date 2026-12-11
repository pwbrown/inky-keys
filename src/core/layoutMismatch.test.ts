import { describe, expect, it } from 'vitest';
import { LAYOUTS, findKey, layoutById } from '../content/layouts';
import type { KeyboardLayout, LayoutId } from '../content/layouts/types';
import { noteKey, suspectedLayout, typesOn, type MismatchVotes } from './layoutMismatch';

const layout = (id: LayoutId) => layoutById(id);

/** What arrives when someone types `text` on a computer set to `computer`: each character and its physical key. */
function typed(computer: KeyboardLayout, text: string): { char: string; code: string }[] {
  return [...text].map((char) => {
    const key = findKey(computer, char.toLowerCase()) ?? findKey(computer, char);
    if (!key) throw new Error(`no key for ${char}`);
    return { char, code: key.code };
  });
}

function votesFor(picked: LayoutId, computer: LayoutId, text: string): MismatchVotes {
  const others = LAYOUTS.map((l) => layout(l.id));
  return typed(layout(computer), text).reduce((votes, { char, code }) => noteKey(votes, layout(picked), others, char, code), {} as MismatchVotes);
}

describe('typesOn', () => {
  it('finds a character on its physical key, either case', () => {
    expect(typesOn(layout('us-qwerty'), 'KeyF', 'f')).toBe(true);
    expect(typesOn(layout('us-qwerty'), 'KeyF', 'F')).toBe(true);
    expect(typesOn(layout('dvorak'), 'KeyF', 'f')).toBe(false);
    expect(typesOn(layout('dvorak'), 'KeyY', 'f')).toBe(true);
  });

  it('knows nothing about keys a layout has no place for', () => {
    expect(typesOn(layout('us-qwerty'), 'Numpad4', '4')).toBe(false);
  });
});

describe('noteKey and suspectedLayout', () => {
  it('stays quiet when the computer matches the picked layout', () => {
    for (const l of LAYOUTS) {
      const votes = votesFor(l.id, l.id, 'the quick brown fox jumps over the lazy dog');
      expect(suspectedLayout(votes)).toBeNull();
    }
  });

  it('spots Dvorak typed into a QWERTY game, and QWERTY into a Dvorak one', () => {
    expect(suspectedLayout(votesFor('us-qwerty', 'dvorak', 'fjfj dkdk slsl'))).toBe('dvorak');
    expect(suspectedLayout(votesFor('dvorak', 'us-qwerty', 'the quick brown fox'))).toBe('us-qwerty');
  });

  it('spots AZERTY typed into a QWERTY game', () => {
    expect(suspectedLayout(votesFor('us-qwerty', 'fr-azerty', 'aqaqzwzw'))).toBe('fr-azerty');
  });

  it('needs several keys in a row, and a key only the picked layout explains starts again', () => {
    const picked = layout('us-qwerty');
    const others = LAYOUTS.map((l) => layout(l.id));
    // On a Dvorak computer, the key QWERTY calls Y types f.
    let votes: MismatchVotes = {};
    for (let i = 0; i < 5; i++) votes = noteKey(votes, picked, others, 'f', 'KeyY');
    expect(suspectedLayout(votes)).toBeNull();
    votes = noteKey(votes, picked, others, 'y', 'KeyY');
    expect(votes.dvorak).toBeUndefined();
    for (let i = 0; i < 6; i++) votes = noteKey(votes, picked, others, 'f', 'KeyY');
    expect(suspectedLayout(votes)).toBe('dvorak');
  });

  it('ignores keys both layouts type the same, and characters from dead keys', () => {
    const votes = votesFor('us-qwerty', 'colemak', 'aaaa    qqqq');
    expect(votes).toEqual({});
    const picked = layout('fr-azerty');
    const others = LAYOUTS.map((l) => layout(l.id));
    expect(noteKey({}, picked, others, 'ê', 'KeyE')).toEqual({});
  });
});
