import { mix } from './tween';

/** Shared colors and fonts for the Inkwell look (DESIGN §7). */
export type ThemeId = 'classic' | 'contrast' | 'night';

export const THEMES: readonly ThemeId[] = ['classic', 'contrast', 'night'];

export type Palette = {
  desk: number;
  paper: number;
  rule: number;
  margin: number;
  ink: number;
  inkLight: number;
  inkFaded: number;
  highlighter: number;
  pencil: number;
  /** Text drawn on top of ink (target labels). */
  label: number;
  /** Text still to be typed that sits on the paper (Fair Copy): lighter than ink, still easy to read on every paper. */
  inkWaiting: number;
  /** The margin's red pen, deep enough for small text on every paper (big handwriting can use `margin`). */
  marginText: number;
  /** A wrong letter drawn on top of ink (a Run-on's slips). */
  labelWrong: number;
  /** What each tinted paper mixes into this theme's paper, and how much. Dark themes take dark tints, so pale ink stays readable. */
  paperTints: Record<'parchment' | 'harvest' | 'winter' | 'confetti', { color: number; amount: number }>;
  /** Crimson ink: creatures that need two completions. */
  inkCrimson: number;
  /** Violet ink: creatures that need three completions. */
  inkViolet: number;
  /** Open eyes: the white, and (when set) the pupil and a ring that override the creature's own colours. */
  eyeWhite: number;
  eyePupil: number | null;
  eyeRing: number | null;
};

/**
 * Palettes. None relies on red/green, and state is never shown by color
 * alone (shapes, underlines, strikethroughs too), so all are colorblind-safe.
 */
export const PALETTES: Record<ThemeId, Palette> = {
  classic: {
    desk: 0x2b2622,
    paper: 0xf7f1e3,
    rule: 0xb9cfe0,
    margin: 0xd9534f,
    ink: 0x1f2a44,
    inkLight: 0x3a4a6b,
    inkFaded: 0x8a96b0,
    highlighter: 0xffe066,
    pencil: 0x5b5b5b,
    label: 0xf7f1e3,
    marginText: 0xa83230,
    inkWaiting: 0x56617a,
    labelWrong: 0xff8a7a,
    paperTints: {
      parchment: { color: 0xe3c98f, amount: 0.45 },
      harvest: { color: 0xf0c890, amount: 0.35 },
      winter: { color: 0xdde9f5, amount: 0.6 },
      confetti: { color: 0xece4f6, amount: 0.6 },
    },
    inkCrimson: 0xa3203a,
    inkViolet: 0x5b2a86,
    eyeWhite: 0xf7f1e3,
    eyePupil: null,
    eyeRing: null,
  },
  // Maximum contrast: pure black on white, with a strong blue margin.
  contrast: {
    desk: 0x000000,
    paper: 0xffffff,
    rule: 0x8aa4bf,
    margin: 0x0050c8,
    ink: 0x000000,
    inkLight: 0x1a1a1a,
    inkFaded: 0x9a9a9a,
    highlighter: 0xffd400,
    pencil: 0x333333,
    label: 0xffffff,
    marginText: 0x0050c8,
    inkWaiting: 0x595959,
    labelWrong: 0xff7a7a,
    paperTints: {
      parchment: { color: 0xe3c98f, amount: 0.45 },
      harvest: { color: 0xf0c890, amount: 0.35 },
      winter: { color: 0xdde9f5, amount: 0.6 },
      confetti: { color: 0xece4f6, amount: 0.6 },
    },
    inkCrimson: 0xb00020,
    inkViolet: 0x5a00a0,
    eyeWhite: 0xffffff,
    eyePupil: null,
    eyeRing: null,
  },
  // Dark paper, pale ink (DESIGN §7, "night mode").
  night: {
    desk: 0x0d0f16,
    paper: 0x1d2130,
    rule: 0x34405a,
    margin: 0xff8a7a,
    ink: 0xe9e4d4,
    inkLight: 0xc4bfae,
    inkFaded: 0x6f7486,
    highlighter: 0x8a6d00,
    pencil: 0xa8a8a8,
    label: 0x1d2130,
    marginText: 0xff8a7a,
    inkWaiting: 0x9ca2b8,
    labelWrong: 0xa3203a,
    paperTints: {
      parchment: { color: 0x3b3322, amount: 0.7 },
      harvest: { color: 0x40281c, amount: 0.6 },
      winter: { color: 0x1c3550, amount: 0.6 },
      confetti: { color: 0x2c2244, amount: 0.6 },
    },
    inkCrimson: 0xff9aa8,
    inkViolet: 0xcfb2ff,
    // Light eye whites with dark pupils, ringed so they stand out on the pale bodies:
    // dark whites read as empty, creepy eyes.
    eyeWhite: 0xfffbef,
    eyePupil: 0x1d2130,
    eyeRing: 0x1d2130,
  },
};

/** The paper's colour for a paper style: the theme's paper, tinted for parchment and the holiday papers. */
export function paperColor(palette: Palette, style: string): number {
  const tint = palette.paperTints[style as keyof Palette['paperTints']];
  return tint ? mix(palette.paper, tint.color, tint.amount) : palette.paper;
}

/** The active palette. Mutated by `setTheme`; the renderer rebuilds afterwards. */
export const COLORS: Palette = { ...PALETTES.classic };

export function setTheme(theme: ThemeId): void {
  Object.assign(COLORS, PALETTES[theme]);
}

/**
 * Legible text for anything the player has to read or type (DESIGN §7).
 * Atkinson Hyperlegible keeps look-alikes (l I 1, 0 O) distinct; see src/fonts.ts.
 */
export const TEXT_FONT = '"Atkinson Hyperlegible Next", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

/** Handwritten headings, grades and notes (Caveat, see src/fonts.ts). Never used for text the player types. */
export const DISPLAY_FONT = 'Caveat, "Segoe Print", "Bradley Hand", Georgia, serif';

/** Handwriting strokes run past their measured width; this much padding keeps them from being clipped. */
export const DISPLAY_PADDING = 8;

/** The OS "reduce motion" setting (REQUIREMENTS §10). Settings can override it. */
export function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** How to show a character on a target: space gets a visible symbol. */
export function glyph(text: string): string {
  return text === ' ' ? '␣' : text === '\n' ? '↵' : text;
}

/** How to show a key in UI text. */
export function keyLabel(key: string): string {
  return key === ' ' ? 'Space' : key === '\n' ? 'Enter' : key;
}
