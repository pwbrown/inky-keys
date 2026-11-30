import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from './config';
import { addRun, localDay, runLogText, type RunEnd } from './runLog';

const run = (o: Partial<RunEnd> = {}): RunEnd => ({
  day: '2026-11-30',
  app: '2.41.0',
  mode: 'practice',
  difficulty: 'normal',
  chapter: 3,
  page: 2,
  end: 'ink',
  wpm: 34,
  accuracy: 92,
  keys: 53,
  ...o,
});

describe('run log', () => {
  it('keeps only the most recent runs', () => {
    let log: RunEnd[] = [];
    for (let i = 1; i <= GAME_CONFIG.runLog.max + 5; i++) log = addRun(log, run({ chapter: i }));
    expect(log.length).toBe(GAME_CONFIG.runLog.max);
    expect(log[0]!.chapter).toBe(6);
    expect(log.at(-1)!.chapter).toBe(GAME_CONFIG.runLog.max + 5);
  });

  it('writes the calendar day without a time', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('copies as text: where runs ran out of ink for each mode, then every run, newest first', () => {
    const log = [run({ chapter: 2 }), run({ chapter: 4 }), run({ chapter: 5, end: 'quit' }), run({ mode: 'daily', end: 'done', chapter: 1, page: 3 })];
    const text = runLogText(log, '2.41.0');
    const lines = text.split('\n');
    expect(lines[0]).toBe('Inky Keys 2.41.0 run log: 4 runs');
    expect(text).toContain('practice normal: 2, median 3, 2–4 · 1 · 0');
    expect(text).toContain('daily normal: 0 · 0 · 1');
    expect(lines.at(-1)).toBe('2026-11-30 practice normal 2-2 ink 34 92% 53 2.41.0');
    expect(lines.findIndex((l) => l.includes('daily normal 1-3 done'))).toBeLessThan(lines.length - 1);
  });

  it('says so when there are no runs yet', () => {
    expect(runLogText([], '2.41.0')).toBe('Inky Keys 2.41.0 run log: 0 runs');
  });
});
