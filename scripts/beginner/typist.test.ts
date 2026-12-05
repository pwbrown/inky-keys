import { describe, expect, it } from 'vitest';
import { US_QWERTY } from '../../src/content/layouts/us-qwerty.ts';
import { neighbours, PERSONAS, Typist } from './typist.ts';

const average = PERSONAS.average!;

describe('the simulated beginner', () => {
  it('finds neighbours on the keyboard', () => {
    const near = neighbours(US_QWERTY);
    expect(near.get('f')).toEqual(expect.arrayContaining(['d', 'g', 'r', 'v']));
    expect(near.get('f')).not.toContain('j');
  });

  it('starts slow and error-prone, and improves with practice', () => {
    const typist = new Typist(average, US_QWERTY, 1);
    const sample = (n: number) => {
      let ms = 0;
      let wrong = 0;
      for (let i = 0; i < n; i++) {
        const press = typist.press('f');
        ms += press.delayMs;
        if (press.wrong) wrong++;
      }
      return { ms: ms / n, wrong: wrong / n };
    };
    const first = sample(50);
    for (let i = 0; i < 2000; i++) typist.press('f');
    const later = sample(500);
    expect(first.ms).toBeGreaterThan(1000);
    expect(first.wrong).toBeGreaterThan(0.15);
    expect(later.ms).toBeLessThan(first.ms / 2);
    expect(later.wrong).toBeLessThan(first.wrong / 2);
  });

  it('gets better at a key with each press (the curve never dips)', () => {
    const typist = new Typist(average, US_QWERTY, 2);
    let last = typist.keySkill('j');
    for (let i = 0; i < 300; i++) {
      typist.press('j');
      const now = typist.keySkill('j');
      expect(now).toBeGreaterThanOrEqual(last);
      last = now;
    }
  });

  it('slips onto physical neighbours', () => {
    const typist = new Typist(average, US_QWERTY, 3);
    const near = new Set([...(neighbours(US_QWERTY).get('k') ?? []), ' ']);
    for (let i = 0; i < 400; i++) {
      const press = typist.press('k');
      if (press.wrong) expect(near.has(press.char)).toBe(true);
    }
  });

  it('is repeatable from a seed, across a break', () => {
    const a = new Typist(average, US_QWERTY, 7);
    const b = new Typist(average, US_QWERTY, 7);
    const typeSome = (t: Typist) => [...'fjfj jff jjf'].map((c) => t.press(c));
    expect(typeSome(a)).toEqual(typeSome(b));
    const resumed = new Typist(average, US_QWERTY, 7, a.state());
    expect(typeSome(resumed)).toEqual(typeSome(a));
  });

  it('quick learners improve faster than slow ones', () => {
    const quick = new Typist(PERSONAS.quick!, US_QWERTY, 1);
    const slow = new Typist(PERSONAS.slow!, US_QWERTY, 1);
    for (let i = 0; i < 500; i++) {
      quick.press('f');
      slow.press('f');
    }
    expect(quick.wpm(['f'])).toBeGreaterThan(slow.wpm(['f']));
  });
});
