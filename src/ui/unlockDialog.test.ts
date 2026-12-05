import { describe, expect, it } from 'vitest';
import { nextAfterEquip } from './unlockDialog';

describe('using an unlock straight away', () => {
  it('closes the card when that was the only one', () => {
    expect(nextAfterEquip(0, [true])).toBeNull();
  });

  it('moves on to the next thing not in use yet, then closes', () => {
    expect(nextAfterEquip(0, [true, false, false])).toBe(1);
    // A pen already in use is skipped.
    expect(nextAfterEquip(0, [true, true, false])).toBe(2);
    expect(nextAfterEquip(2, [true, false, true])).toBeNull();
  });
});
