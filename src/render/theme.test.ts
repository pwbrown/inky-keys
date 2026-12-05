import { describe, expect, it } from 'vitest';
import { UNLOCKS } from '../core/rewards';
import { PALETTES, THEMES, paperColor } from './theme';

/** WCAG relative luminance of a 0xRRGGBB colour. */
function luminance(c: number): number {
  const [r, g, b] = [16, 8, 0].map((shift) => {
    const v = ((c >> shift) & 0xff) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

/** WCAG contrast ratio between two colours (1 to 21). */
function contrast(a: number, b: number): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

/** Body text needs 4.5:1 (WCAG AA). */
const TEXT = 4.5;
const PAPERS = Object.keys(UNLOCKS.paper);

describe('every theme on every paper', () => {
  for (const theme of THEMES) {
    const p = PALETTES[theme];
    for (const style of PAPERS) {
      it(`keeps text readable: ${theme} on ${style} paper`, () => {
        const paper = paperColor(p, style);
        // Text drawn straight on the paper: inks, the pencil, small red-pen text,
        // Fair Copy's letters still to type, and crimson and violet creatures' bodies.
        for (const key of ['ink', 'inkLight', 'pencil', 'marginText', 'inkWaiting', 'inkCrimson', 'inkViolet'] as const) {
          expect(contrast(p[key], paper), `${key} on ${style}`).toBeGreaterThanOrEqual(TEXT);
        }
      });
    }

    it(`keeps labels readable on creature bodies: ${theme}`, () => {
      for (const body of [p.ink, p.inkCrimson, p.inkViolet]) expect(contrast(p.label, body)).toBeGreaterThanOrEqual(TEXT);
      // A Run-on's wrong letters sit on its ink body.
      expect(contrast(p.labelWrong, p.ink)).toBeGreaterThanOrEqual(TEXT);
    });
  }
});
