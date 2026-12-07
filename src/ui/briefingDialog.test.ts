import { describe, expect, it } from 'vitest';
import { backspaceKeyboardSvg } from './briefingDialog';

describe('the Run-ons card keyboard', () => {
  it('lights one key, the last of the top row', () => {
    const svg = backspaceKeyboardSvg();
    const rects = [...svg.matchAll(/<rect class="([^"]+)" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)"/g)].map((m) => ({
      lit: m[1] === 'bf-kb-lit',
      x: Number(m[2]),
      y: Number(m[3]),
      right: Number(m[2]) + Number(m[4]),
    }));
    const lit = rects.filter((r) => r.lit);
    expect(lit).toHaveLength(1);
    const top = Math.min(...rects.map((r) => r.y));
    expect(lit[0]!.y).toBe(top);
    expect(lit[0]!.right).toBe(Math.max(...rects.filter((r) => r.y === top).map((r) => r.right)));
  });
});
