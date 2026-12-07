import { describe, expect, it } from 'vitest';
import { countsForFinish, finishPoint, meanFinish, recordFinish } from './finishDistance';
import { createStats } from './stats';
import { MARGIN_X, SPAWN_X, WORLD_WIDTH } from './world';

describe('finishPoint', () => {
  it('runs from 0 at the right edge to 1 at the margin', () => {
    expect(finishPoint(WORLD_WIDTH)).toBe(0);
    expect(finishPoint(MARGIN_X)).toBe(1);
    expect(finishPoint((WORLD_WIDTH + MARGIN_X) / 2)).toBeCloseTo(0.5);
  });

  it('clamps words still coming in, or already past the margin', () => {
    expect(finishPoint(SPAWN_X)).toBe(0);
    expect(finishPoint(MARGIN_X - 50)).toBe(1);
  });
});

describe('countsForFinish', () => {
  it('counts creatures, not bottles or bosses', () => {
    expect(countsForFinish({})).toBe(true);
    expect(countsForFinish({ bottle: true })).toBe(false);
    expect(countsForFinish({ boss: true })).toBe(false);
  });
});

describe('recordFinish and meanFinish', () => {
  it('has no mean before any word counts', () => {
    expect(meanFinish(createStats())).toBeNull();
  });

  it('averages the finish points', () => {
    const stats = createStats();
    recordFinish(stats, WORLD_WIDTH);
    recordFinish(stats, MARGIN_X);
    recordFinish(stats, (WORLD_WIDTH + MARGIN_X) / 2);
    expect(stats.finishCount).toBe(3);
    expect(meanFinish(stats)).toBeCloseTo(0.5);
  });
});
