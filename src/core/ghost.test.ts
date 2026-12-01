import { describe, expect, it } from 'vitest';
import { paceOf, pacePosition, savedPace } from './ghost';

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

  it('races a saved best at its pace', () => {
    expect(savedPace({ wpm: 60, pace: { chars: 300, ms: 60_000 } }, null)).toEqual({ chars: 300, ms: 60_000, wpm: 60 });
    expect(savedPace(undefined, null)).toBeNull();
    // An old passage best has no pace; an old timed best glides at its net speed.
    expect(savedPace({ wpm: 60 }, null)).toBeNull();
    expect(savedPace({ wpm: 60 }, 30)).toEqual({ chars: 150, ms: 30_000, wpm: 60 });
  });
});
