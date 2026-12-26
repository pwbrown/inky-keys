import { describe, expect, it } from 'vitest';
import { addSample, caretFrame, createTrack, positionAt } from './teamCarets';

describe('team carets', () => {
  it('glides between samples instead of hopping', () => {
    const samples = [
      { ms: 100, at: 2 },
      { ms: 200, at: 6 },
    ];
    expect(positionAt(samples, 0)).toBe(0);
    expect(positionAt(samples, 50)).toBeCloseTo(1);
    expect(positionAt(samples, 150)).toBeCloseTo(4);
    expect(positionAt(samples, 200)).toBe(6);
  });

  it('waits at the newest sample when no more come', () => {
    const track = createTrack();
    addSample(track, { ms: 100, at: 3 });
    expect(positionAt(track.samples, 5000)).toBe(3);
  });

  it('draws behind real time, so the next sample is usually already in', () => {
    const track = createTrack();
    addSample(track, { ms: 100, at: 2 });
    addSample(track, { ms: 200, at: 4 });
    addSample(track, { ms: 300, at: 6 });
    // At 370 ms with a 220 ms delay, the caret is drawn at 150 ms: between the first two samples.
    expect(caretFrame(track, 370, 16, { delayMs: 220, smoothMs: 0 })).toBeCloseTo(3);
  });

  it('ignores late or repeated samples, keeping the newer count', () => {
    const track = createTrack();
    addSample(track, { ms: 200, at: 5 });
    addSample(track, { ms: 100, at: 2 });
    expect(track.samples).toEqual([{ ms: 200, at: 5 }]);
    addSample(track, { ms: 200, at: 6 });
    expect(track.samples).toEqual([{ ms: 200, at: 6 }]);
  });

  it('drops old samples but keeps one to glide from', () => {
    const track = createTrack();
    for (let ms = 100; ms <= 3000; ms += 100) addSample(track, { ms, at: ms / 100 }, 500);
    expect(track.samples[0]!.ms).toBeLessThan(2500);
    expect(track.samples[1]!.ms).toBeGreaterThanOrEqual(2500);
    expect(track.samples.at(-1)!.ms).toBe(3000);
  });

  it('never jumps backwards: a caret that has to move back eases there', () => {
    const track = createTrack();
    addSample(track, { ms: 100, at: 10 });
    expect(caretFrame(track, 1000, 16, { delayMs: 0, smoothMs: 60 })).toBe(10);
    // Progress that goes back (a teammate on a version where Backspace could erase right letters).
    addSample(track, { ms: 1100, at: 6 });
    const next = caretFrame(track, 1200, 16, { delayMs: 0, smoothMs: 60 });
    expect(next).toBeLessThan(10);
    expect(next).toBeGreaterThan(6);
  });

  it('follows the target smoothly frame by frame and settles exactly on it', () => {
    const track = createTrack();
    addSample(track, { ms: 100, at: 0 });
    caretFrame(track, 100, 16, { delayMs: 0 });
    addSample(track, { ms: 200, at: 5 });
    let shown = 0;
    let last = 0;
    for (let frame = 0; frame < 60; frame++) {
      shown = caretFrame(track, 200 + frame * 16, 16, { delayMs: 0, smoothMs: 60 });
      expect(shown).toBeGreaterThanOrEqual(last);
      last = shown;
    }
    expect(shown).toBe(5);
  });

  it('jumps straight there with reduced motion', () => {
    const track = createTrack();
    addSample(track, { ms: 100, at: 4 });
    caretFrame(track, 0, 16);
    expect(caretFrame(track, 1000, 16, { delayMs: 0, reducedMotion: true })).toBe(4);
  });
});
