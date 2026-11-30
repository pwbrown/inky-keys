import { describe, expect, it } from 'vitest';
import { isCancelShortcut } from './cancelShortcut';

const key = (o: Partial<{ key: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean }>) => ({ key: '.', metaKey: false, ctrlKey: false, altKey: false, ...o });

describe('the second Escape (M44)', () => {
  it('is ⌘. or Ctrl+.', () => {
    expect(isCancelShortcut(key({ metaKey: true }))).toBe(true);
    expect(isCancelShortcut(key({ ctrlKey: true }))).toBe(true);
  });

  it('leaves a typed full stop, and AltGr or Option, alone', () => {
    expect(isCancelShortcut(key({}))).toBe(false);
    expect(isCancelShortcut(key({ ctrlKey: true, altKey: true }))).toBe(false);
    expect(isCancelShortcut(key({ metaKey: true, key: ',' }))).toBe(false);
  });
});
