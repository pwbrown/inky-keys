import { describe, expect, it } from 'vitest';
import { paceOf, pacePosition, quicker } from './ghost';

describe('pacing ghost', () => {
  it('glides steadily from the first key to the end of the run, then stops', () => {
    const pace = paceOf(300, 60_000, 60)!;
    expect(pacePosition(pace, 0)).toBe(0);
    expect(pacePosition(pace, 15_000)).toBe(75);
    expect(pacePosition(pace, 30_000)).toBe(150);
    expect(pacePosition(pace, 90_000)).toBe(300);
  });

  it('has no pace without time or text', () => {
    expect(paceOf(0, 5000, 0)).toBeNull();
    expect(paceOf(100, 0, 0)).toBeNull();
  });

  it('keeps the quicker run as the one to race', () => {
    const slow = paceOf(300, 90_000, 40)!;
    const fast = paceOf(300, 60_000, 60)!;
    expect(quicker(null, slow)).toBe(slow);
    expect(quicker(slow, fast)).toBe(fast);
    expect(quicker(fast, slow)).toBe(fast);
    // Timed tests: same time, more characters is quicker.
    expect(quicker(paceOf(150, 30_000, 60), paceOf(180, 30_000, 72)!).chars).toBe(180);
  });
});
