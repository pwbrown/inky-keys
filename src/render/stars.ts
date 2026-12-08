/**
 * The page-card star (render/overlay.ts) and Learn to Type's few-lines card
 * (render/fairCopyView.ts): an outline, with the earned fill on top.
 */
import { Container, Graphics } from 'pixi.js';
import { COLORS } from './theme';

/** A five-pointed star of radius `r`, as polygon points around (0, 0). */
export function starPoints(r: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    out.push(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  return out;
}

/** One star: its pale outline (child 0) and its highlighter fill (child 1, hidden until earned). */
export function star(r = 17): Container {
  const node = new Container();
  node.addChild(
    new Graphics().poly(starPoints(r)).stroke({ width: 2, color: COLORS.inkFaded, join: 'round' }),
    new Graphics().poly(starPoints(r)).fill(COLORS.highlighter).stroke({ width: 2, color: COLORS.ink, join: 'round' }),
  );
  return node;
}

/** Three stars in a row centred on (0, 0), `earned` of them filled. */
export function starRow(earned: number, r = 17, spacing = 46): Container {
  const row = new Container();
  for (let i = 0; i < 3; i++) {
    const s = star(r);
    s.children[1]!.visible = i < earned;
    s.position.set((i - 1) * spacing, 0);
    row.addChild(s);
  }
  return row;
}
