/**
 * Holiday and season trimmings (core/seasons.ts): party hats, streamers and
 * confetti, hats, leaves, holly, turkey
 * tails, snowflakes, blossoms, the sun, sunglasses and knit hats, drawn in
 * PixiJS for the page decor, the creatures, the scribe and the Nib. Colors are
 * fixed (not from the theme) so a Santa hat stays red.
 */
import type { Graphics } from 'pixi.js';
import { GAME_CONFIG } from '../core/config';
import { lookLayer, type LookId } from '../core/seasons';
import type { Target } from '../core/world';
import type { Variant } from './creatures/common';

export const HOLIDAY = {
  santaRed: 0xc62f2f,
  trim: 0xfbf8f1,
  pilgrim: 0x2f2a28,
  pilgrimBand: 0x5b4636,
  buckle: 0xd9b23a,
  holly: 0x2f7a43,
  hollyDark: 0x225c33,
  berry: 0xc62f2f,
  antler: 0x9a6a3f,
  snow: 0x9fbcd6,
  /** Autumn leaves: orange, rust, gold and brown. */
  leaves: [0xd9762b, 0xb4472d, 0xe0a72e, 0x9a6234] as const,
  feathers: [0xb4472d, 0xd9762b, 0xe0a72e, 0x9a6234, 0xd9762b] as const,
  /** Spring blossoms: pink and pale pink, with a gold middle. */
  blossoms: [0xe98aa6, 0xf3b6c6] as const,
  blossomMiddle: 0xe0a72e,
  twig: 0x8a5a3c,
  sprout: 0x5f9b45,
  sun: 0xf0b63a,
  sunRay: 0xe9a23b,
  firefly: 0xf3dc5a,
  fireflyCore: 0xe0a72e,
  /** Sunglasses: coral frames and teal lenses, so they read on dark ink and on paper. */
  shades: 0xe0503a,
  lens: 0x1f5866,
  /** Knit hats: blue with a cream band and bobble. */
  knit: 0x3f6fa8,
  knitDark: 0x2f578a,
  /** New Year: party colours for hats, streamers and confetti (violet, teal, gold, coral). */
  party: [0x7a4fc2, 0x2f8f9a, 0xe0a72e, 0xe0503a] as const,
  partyStripe: 0xfbf8f1,
};

/** Which season's art a look uses: a first day dresses as its season, holidays as themselves. */
export type ArtLook = 'newYear' | 'thanksgiving' | 'christmas' | 'spring' | 'summer' | 'autumn' | 'winter';
export function artLook(look: LookId | null | undefined): ArtLook | null {
  switch (look) {
    case 'newYear':
    case 'thanksgiving':
    case 'christmas':
    case 'spring':
    case 'summer':
    case 'autumn':
    case 'winter':
      return look;
    case 'firstSpring':
      return 'spring';
    case 'firstSummer':
      return 'summer';
    case 'firstAutumn':
      return 'autumn';
    case 'firstWinter':
      return 'winter';
    default:
      return null;
  }
}

/** Points along a pointed leaf shape from its base, `len` long and `width` wide, pointing at `angle`. */
function bladePoints(x: number, y: number, len: number, width: number, angle: number, steps = 10): number[] {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const pts: number[] = [];
  const at = (along: number, across: number) => pts.push(x + along * cos - across * sin, y + along * sin + across * cos);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    at(u * len, Math.sin(u * Math.PI) * width * 0.5);
  }
  for (let i = steps - 1; i > 0; i--) {
    const u = i / steps;
    at(u * len, -Math.sin(u * Math.PI) * width * 0.5);
  }
  return pts;
}

/** An autumn leaf: a three-lobed maple shape with a stem, centered on (x, y). */
export function drawLeaf(g: Graphics, x: number, y: number, size: number, color: number, angle = 0, alpha = 1): void {
  const up = angle - Math.PI / 2;
  for (const [turn, len] of [
    [0, 1],
    [-0.9, 0.78],
    [0.9, 0.78],
    [-1.8, 0.5],
    [1.8, 0.5],
  ] as const) {
    g.poly(bladePoints(x, y, size * len, size * 0.62 * len, up + turn)).fill({ color, alpha });
  }
  const sx = x - Math.cos(up) * size * 0.45;
  const sy = y - Math.sin(up) * size * 0.45;
  g.moveTo(x, y).lineTo(sx, sy).stroke({ width: Math.max(1, size * 0.08), color, alpha, cap: 'round' });
  // Veins, lighter, so the leaf reads as a leaf even when small.
  g.moveTo(x, y)
    .lineTo(x + Math.cos(up) * size * 0.8, y + Math.sin(up) * size * 0.8)
    .stroke({ width: Math.max(0.6, size * 0.05), color: 0xfff3d6, alpha: alpha * 0.45 });
}

/** A holly sprig: two spiky leaves and three berries at (x, y). */
export function drawHolly(g: Graphics, x: number, y: number, size: number, angle = 0, alpha = 1): void {
  for (const side of [-1, 1]) {
    const dir = side > 0 ? angle + 0.5 : angle + Math.PI - 0.5;
    const len = size * 1.25;
    // Spiky edges: a blade with notches pushed in.
    const pts = bladePoints(x, y, len, size * 0.62, dir, 12);
    for (let i = 2; i < pts.length; i += 4) {
      pts[i] = x + (pts[i]! - x) * 0.88;
      pts[i + 1] = y + (pts[i + 1]! - y) * 0.88;
    }
    g.poly(pts).fill({ color: side > 0 ? HOLIDAY.holly : HOLIDAY.hollyDark, alpha });
  }
  const r = size * 0.24;
  for (const [dx, dy] of [
    [-r * 0.9, -r * 0.4],
    [r * 0.9, -r * 0.4],
    [0, r * 0.7],
  ] as const) {
    g.circle(x + dx, y + dy, r).fill({ color: HOLIDAY.berry, alpha });
  }
  g.circle(x - r * 1.1, y - r * 0.7, r * 0.3).fill({ color: 0xffffff, alpha: alpha * 0.6 });
}

/** A Santa hat sitting on (cx, baseY), `w` wide at the band, flopping to the right. */
export function drawSantaHat(g: Graphics, cx: number, baseY: number, w: number): void {
  const h = w * 0.95;
  g.moveTo(cx - w / 2, baseY)
    .quadraticCurveTo(cx - w * 0.2, baseY - h * 1.05, cx + w * 0.35, baseY - h * 0.95)
    .quadraticCurveTo(cx + w * 0.75, baseY - h * 0.85, cx + w * 0.85, baseY - h * 0.45)
    .quadraticCurveTo(cx + w * 0.45, baseY - h * 0.55, cx + w / 2, baseY)
    .closePath()
    .fill(HOLIDAY.santaRed);
  g.roundRect(cx - w * 0.58, baseY - w * 0.12, w * 1.16, w * 0.3, w * 0.15).fill(HOLIDAY.trim);
  g.circle(cx + w * 0.86, baseY - h * 0.42, w * 0.17).fill(HOLIDAY.trim);
}

/** A pilgrim hat sitting on (cx, baseY), `w` wide at the brim. */
export function drawPilgrimHat(g: Graphics, cx: number, baseY: number, w: number): void {
  const h = w * 0.72;
  g.ellipse(cx, baseY, w / 2, w * 0.1).fill(HOLIDAY.pilgrim);
  g.poly([cx - w * 0.3, baseY, cx - w * 0.25, baseY - h, cx + w * 0.25, baseY - h, cx + w * 0.3, baseY]).fill(HOLIDAY.pilgrim);
  g.rect(cx - w * 0.29, baseY - h * 0.36, w * 0.58, h * 0.2).fill(HOLIDAY.pilgrimBand);
  const b = w * 0.16;
  g.rect(cx - b / 2, baseY - h * 0.4, b, h * 0.28).stroke({ width: Math.max(1.2, w * 0.05), color: HOLIDAY.buckle });
  // A faint rim light so a dark hat still reads on a dark ink body.
  g.moveTo(cx - w * 0.25, baseY - h).lineTo(cx + w * 0.25, baseY - h).stroke({ width: Math.max(1, w * 0.04), color: 0xfff3d6, alpha: 0.35 });
}

/** Reindeer antlers growing up from either side of (cx, baseY). */
export function drawAntlers(g: Graphics, cx: number, baseY: number, size: number): void {
  const width = Math.max(1.5, size * 0.16);
  for (const side of [-1, 1]) {
    const x0 = cx + side * size * 0.45;
    const x1 = cx + side * size * 0.95;
    const y1 = baseY - size * 1.2;
    g.moveTo(x0, baseY).quadraticCurveTo(x0 + side * size * 0.05, baseY - size * 0.8, x1, y1);
    g.moveTo(x0 + side * size * 0.12, baseY - size * 0.55).lineTo(x0 + side * size * 0.6, baseY - size * 0.75);
    g.moveTo(x0 + side * size * 0.2, baseY - size * 0.9).lineTo(x0 - side * size * 0.05, baseY - size * 1.25);
    g.stroke({ width, color: HOLIDAY.antler, cap: 'round' });
  }
}

/** A turkey's tail: a fan of feathers spreading up and back from (x, y). */
export function drawTurkeyTail(g: Graphics, x: number, y: number, size: number): void {
  const n = HOLIDAY.feathers.length;
  for (let i = 0; i < n; i++) {
    const angle = -Math.PI / 2 + (i - (n - 1) / 2) * 0.38 + 0.35;
    g.poly(bladePoints(x, y, size, size * 0.42, angle)).fill(HOLIDAY.feathers[i]!);
    // A pale tip band on each feather.
    const tx = x + Math.cos(angle) * size * 0.78;
    const ty = y + Math.sin(angle) * size * 0.78;
    g.circle(tx, ty, size * 0.08).fill({ color: 0xfff3d6, alpha: 0.7 });
  }
}

/** A six-armed snowflake at (x, y). */
export function drawSnowflake(g: Graphics, x: number, y: number, r: number, color: number = HOLIDAY.snow, alpha = 1): void {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ex = x + Math.cos(a) * r;
    const ey = y + Math.sin(a) * r;
    g.moveTo(x, y).lineTo(ex, ey);
    const mx = x + Math.cos(a) * r * 0.55;
    const my = y + Math.sin(a) * r * 0.55;
    for (const side of [-1, 1]) {
      g.moveTo(mx, my).lineTo(mx + Math.cos(a + side * 0.8) * r * 0.32, my + Math.sin(a + side * 0.8) * r * 0.32);
    }
  }
  g.stroke({ width: Math.max(1, r * 0.16), color, alpha, cap: 'round' });
}

/** A five-petal blossom at (x, y), `r` across a petal's reach. */
export function drawBlossom(g: Graphics, x: number, y: number, r: number, color: number = HOLIDAY.blossoms[0], angle = 0, alpha = 1): void {
  for (let i = 0; i < 5; i++) {
    const a = angle + (i / 5) * Math.PI * 2;
    g.circle(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.45).fill({ color, alpha });
  }
  g.circle(x, y, r * 0.28).fill({ color: HOLIDAY.blossomMiddle, alpha });
}

/** A blossom branch growing from (x, y) at `angle`, `len` long, with blossoms along it. */
export function drawBlossomBranch(g: Graphics, x: number, y: number, len: number, angle: number, rand: () => number): void {
  const ex = x + Math.cos(angle) * len;
  const ey = y + Math.sin(angle) * len;
  g.moveTo(x, y)
    .quadraticCurveTo(x + Math.cos(angle - 0.3) * len * 0.5, y + Math.sin(angle - 0.3) * len * 0.5, ex, ey)
    .stroke({ width: Math.max(1.5, len * 0.035), color: HOLIDAY.twig, cap: 'round' });
  for (let i = 1; i <= 4; i++) {
    const u = i / 4.2;
    const bx = x + (ex - x) * u + (rand() - 0.5) * 8;
    const by = y + (ey - y) * u + (rand() - 0.5) * 8;
    drawBlossom(g, bx, by, len * (0.09 + rand() * 0.04), HOLIDAY.blossoms[i % 2]!, rand() * 3);
  }
}

/** A sprout: two round leaves on a short stem standing on (x, y). */
export function drawSprout(g: Graphics, x: number, y: number, size: number): void {
  g.moveTo(x, y).quadraticCurveTo(x - size * 0.1, y - size * 0.5, x, y - size).stroke({ width: Math.max(1.2, size * 0.1), color: HOLIDAY.sprout, cap: 'round' });
  g.poly(bladePoints(x, y - size, size * 0.7, size * 0.45, -Math.PI / 2 - 0.9)).fill(HOLIDAY.sprout);
  g.poly(bladePoints(x, y - size, size * 0.7, size * 0.45, -Math.PI / 2 + 0.9)).fill(HOLIDAY.sprout);
}

/** The sun: a disc with short rays, centred on (x, y). */
export function drawSun(g: Graphics, x: number, y: number, r: number, alpha = 1): void {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.moveTo(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2).lineTo(x + Math.cos(a) * r * 1.55, y + Math.sin(a) * r * 1.55);
  }
  g.stroke({ width: Math.max(1.5, r * 0.1), color: HOLIDAY.sunRay, alpha, cap: 'round' });
  g.circle(x, y, r).fill({ color: HOLIDAY.sun, alpha });
}

/** A firefly: a soft glow round a bright dot at (x, y). */
export function drawFirefly(g: Graphics, x: number, y: number, r: number): void {
  g.circle(x, y, r * 3).fill({ color: HOLIDAY.firefly, alpha: 0.35 });
  g.circle(x, y, r * 1.6).fill({ color: HOLIDAY.firefly, alpha: 0.6 });
  g.circle(x, y, r).fill(HOLIDAY.fireflyCore);
}

/** A bobble knit hat sitting on (cx, baseY), `w` wide at the band. */
export function drawKnitHat(g: Graphics, cx: number, baseY: number, w: number): void {
  const h = w * 0.62;
  g.moveTo(cx - w * 0.48, baseY)
    .quadraticCurveTo(cx - w * 0.5, baseY - h, cx, baseY - h)
    .quadraticCurveTo(cx + w * 0.5, baseY - h, cx + w * 0.48, baseY)
    .closePath()
    .fill(HOLIDAY.knit);
  // Knit ribs.
  for (let i = -2; i <= 2; i++) {
    g.moveTo(cx + i * w * 0.15, baseY - w * 0.12).lineTo(cx + i * w * 0.12, baseY - h * 0.85);
  }
  g.stroke({ width: Math.max(0.8, w * 0.03), color: HOLIDAY.knitDark });
  g.roundRect(cx - w * 0.54, baseY - w * 0.14, w * 1.08, w * 0.26, w * 0.1).fill(HOLIDAY.trim);
  g.circle(cx, baseY - h - w * 0.1, w * 0.16).fill(HOLIDAY.trim);
}

/** A striped party hat sitting on (cx, baseY), `w` wide at the brim, leaning a little right, with a pom-pom. */
export function drawPartyHat(g: Graphics, cx: number, baseY: number, w: number, color: number = HOLIDAY.party[0]): void {
  const h = w * 1.15;
  const tipX = cx + w * 0.16;
  const tipY = baseY - h;
  g.poly([cx - w / 2, baseY, tipX, tipY, cx + w / 2, baseY]).fill(color);
  // Two stripes across the cone, clipped to its sides.
  for (const u of [0.32, 0.64]) {
    const y = baseY - h * u;
    const half = (w / 2) * (1 - u);
    const mid = cx + (tipX - cx) * u;
    const t = h * 0.09;
    const half2 = (w / 2) * (1 - u - 0.09);
    const mid2 = cx + (tipX - cx) * (u + 0.09);
    g.poly([mid - half, y, mid + half, y, mid2 + half2, y - t, mid2 - half2, y - t]).fill({ color: HOLIDAY.partyStripe, alpha: 0.85 });
  }
  g.circle(tipX, tipY, w * 0.13).fill(HOLIDAY.party[2]);
  // A gold brim, so the hat still reads on dark ink.
  g.moveTo(cx - w / 2, baseY).lineTo(cx + w / 2, baseY).stroke({ width: Math.max(1, w * 0.06), color: HOLIDAY.party[2], cap: 'round' });
}

/** A curly paper streamer from (x, y) going `len` along `angle`, wiggling as it goes. */
export function drawStreamer(g: Graphics, x: number, y: number, len: number, angle: number, color: number, alpha = 1): void {
  const steps = 18;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  g.moveTo(x, y);
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const across = Math.sin(u * Math.PI * 3) * len * 0.09;
    g.lineTo(x + u * len * cos - across * sin, y + u * len * sin + across * cos);
  }
  g.stroke({ width: Math.max(2, len * 0.06), color, alpha, cap: 'round', join: 'round' });
}

/** A bit of confetti: a small tilted strip at (x, y). */
export function drawConfettiBit(g: Graphics, x: number, y: number, size: number, color: number, angle = 0, alpha = 1): void {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const hw = size * 0.5;
  const hh = size * 0.22;
  const pts = [-hw, -hh, hw, -hh, hw, hh, -hw, hh].flatMap((v, i, a) =>
    i % 2 === 0 ? [x + v * cos - a[i + 1]! * sin, y + v * sin + a[i + 1]! * cos] : [],
  );
  g.poly(pts).fill({ color, alpha });
}

/** A little burst of confetti above (cx, baseY): what a crowned creature wears at New Year. */
export function drawConfettiBurst(g: Graphics, cx: number, baseY: number, size: number): void {
  const bits: [number, number, number][] = [
    [-0.9, -0.5, 0.4],
    [-0.35, -1.05, -0.6],
    [0.3, -1.2, 0.9],
    [0.9, -0.7, -0.3],
    [0.05, -0.55, 1.3],
  ];
  bits.forEach(([dx, dy, a], i) => drawConfettiBit(g, cx + dx * size, baseY + dy * size, size * 0.42, HOLIDAY.party[i % 4]!, a));
}

/**
 * Sunglasses worn over a pair of eyes drawn by `drawFace` (centred on (cx, cy),
 * eye radius `r`): see-through lenses, so the eyes and their mood still show.
 */
export function drawEyeShades(g: Graphics, cx: number, cy: number, r: number): void {
  const gap = r * 1.25;
  const lensR = r * 1.2;
  const frame = Math.max(1, r * 0.28);
  g.moveTo(cx - gap + lensR * 0.7, cy - lensR * 0.45)
    .quadraticCurveTo(cx, cy - lensR * 0.85, cx + gap - lensR * 0.7, cy - lensR * 0.45)
    .stroke({ width: frame, color: HOLIDAY.shades, cap: 'round' });
  for (const side of [-1, 1]) {
    const x = cx + side * gap;
    g.roundRect(x - lensR, cy - lensR * 0.8, lensR * 2, lensR * 1.6, lensR * 0.65)
      .fill({ color: HOLIDAY.lens, alpha: GAME_CONFIG.seasons.shadesAlpha })
      .stroke({ width: frame, color: HOLIDAY.shades });
    // An arm back to the side of the head.
    g.moveTo(x + side * lensR, cy - lensR * 0.4).lineTo(x + side * lensR * 1.5, cy - lensR * 0.55).stroke({ width: frame, color: HOLIDAY.shades, cap: 'round' });
    g.circle(x - lensR * 0.45, cy - lensR * 0.35, lensR * 0.18).fill({ color: 0xffffff, alpha: 0.7 });
  }
}

/** What a creature wears for the season. */
export type Accessory = 'pilgrimHat' | 'turkeyTail' | 'leaf' | 'santaHat' | 'antlers' | 'holly' | 'blossom' | 'sunglasses' | 'knitHat' | 'partyHat' | 'streamer' | 'confetti';

/** What a plain creature, a crowned (violet) one, a horned (crimson) one and a drip wear in each season. */
const SEASON_WEAR: Record<'spring' | 'summer' | 'autumn' | 'winter', { plain: Accessory; violet: Accessory | null; crimson: Accessory | null; drip: Accessory | null }> = {
  spring: { plain: 'blossom', violet: 'blossom', crimson: 'blossom', drip: 'blossom' },
  summer: { plain: 'sunglasses', violet: null, crimson: 'sunglasses', drip: null },
  autumn: { plain: 'leaf', violet: 'leaf', crimson: 'leaf', drip: 'leaf' },
  winter: { plain: 'knitHat', violet: null, crimson: null, drip: null },
};

/**
 * Pick a creature's accessory from its id, so it never changes mid-page.
 * Violet creatures keep their crown and get a sprig on it; crimson ones keep
 * their horns. In a season only one creature in `trimmingEvery` dresses up (on
 * a season's first day, every one).
 */
export function accessoryFor(look: LookId | null | undefined, target: Pick<Target, 'id' | 'kind'>, variant: Variant): Accessory | null {
  const art = artLook(look);
  if (!art || !look) return null;
  const even = Math.abs(target.id) % 2 === 0;
  if (art === 'thanksgiving') {
    if (variant === 'violet') return 'leaf';
    if (target.kind === 'drip') return 'leaf';
    if (variant === 'crimson' || target.kind === 'runon') return variant === 'crimson' ? 'turkeyTail' : 'pilgrimHat';
    return even ? 'pilgrimHat' : 'turkeyTail';
  }
  if (art === 'newYear') {
    if (variant === 'violet') return 'confetti';
    if (target.kind === 'drip') return variant === 'plain' ? 'partyHat' : 'confetti';
    if (variant === 'crimson' || target.kind === 'runon') return 'partyHat';
    return even ? 'partyHat' : 'streamer';
  }
  if (art === 'christmas') {
    if (variant === 'violet') return 'holly';
    if (target.kind === 'drip') return variant === 'plain' ? 'santaHat' : 'holly';
    if (variant === 'crimson' || target.kind === 'runon') return 'santaHat';
    return even ? 'santaHat' : 'antlers';
  }
  if (lookLayer(look) === 'season' && Math.abs(target.id) % GAME_CONFIG.seasons.trimmingEvery !== 0) return null;
  const wear = SEASON_WEAR[art];
  if (target.kind === 'drip') return wear.drip;
  if (variant === 'violet') return wear.violet;
  if (variant === 'crimson') return wear.crimson;
  return wear.plain;
}

/** Draw a head accessory sitting on (cx, topY), sized to `size` (about an eye's width × 2). */
export function drawHeadAccessory(g: Graphics, accessory: Accessory, cx: number, topY: number, size: number, leafColor: number = HOLIDAY.leaves[0]): void {
  switch (accessory) {
    case 'pilgrimHat':
      drawPilgrimHat(g, cx, topY, size * 1.5);
      break;
    case 'santaHat':
      drawSantaHat(g, cx, topY, size * 1.5);
      break;
    case 'antlers':
      drawAntlers(g, cx, topY + size * 0.15, size * 0.9);
      break;
    case 'leaf':
      drawLeaf(g, cx + size * 0.3, topY - size * 0.45, size * 0.95, leafColor, 0.4);
      break;
    case 'holly':
      drawHolly(g, cx + size * 0.2, topY - size * 0.25, size * 0.7, -0.5);
      break;
    case 'blossom':
      // Tucked to the right of the eyes, never over them.
      drawBlossom(g, cx + size * 1.7, topY - size * 0.2, size * 0.5, HOLIDAY.blossoms[0], 0.3);
      break;
    case 'sunglasses':
      // Worn over the eyes: each creature draws them with drawEyeShades.
      break;
    case 'knitHat':
      drawKnitHat(g, cx, topY + size * 0.1, size * 1.45);
      break;
    case 'partyHat':
      drawPartyHat(g, cx, topY + size * 0.1, size * 1.4);
      break;
    case 'streamer':
      drawStreamer(g, cx - size * 1.1, topY - size * 0.15, size * 3.2, -0.3, HOLIDAY.party[1]);
      drawStreamer(g, cx - size * 0.4, topY - size * 0.35, size * 2.2, 0.3, HOLIDAY.party[3]);
      break;
    case 'confetti':
      drawConfettiBurst(g, cx, topY, size * 1.15);
      break;
    case 'turkeyTail':
      // Drawn at the back by the creature itself.
      break;
  }
}
