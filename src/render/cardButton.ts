/**
 * Buttons on the game's cards (M44): the page, chapter and game-over cards,
 * the Speed Test's result and the race card. Each has an outline (or, for
 * the Enter action, a solid fill), a small line icon and its label with the
 * shortcut key, so it looks like something to click and still says which
 * key does the same.
 */
import { Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import { iconSvgFile, type IconId } from '../ui/icons';
import { COLORS, TEXT_FONT } from './theme';

export interface ButtonSpec {
  label: string;
  icon: IconId;
  /** The Enter action: drawn solid, first in the row. */
  primary?: boolean;
  onTap(): void;
}

const ICON = 22;
const CARD_HEIGHT = 40;
const SMALL_HEIGHT = 34;
const PAD_X = 14;
const GAP = 8;

const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

/** Decoded icon pictures, by icon and colours. */
const textures = new Map<string, Texture>();
const pending = new Map<string, Promise<Texture>>();

/** An icon's picture, drawn at twice its size for sharp edges. */
function iconTexture(id: IconId, ink: number, accent: number, size = ICON): Texture | Promise<Texture> {
  const key = `${id}:${ink}:${accent}:${size}`;
  const ready = textures.get(key);
  if (ready) return ready;
  let loading = pending.get(key);
  if (!loading) {
    loading = new Promise<Texture>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const texture = Texture.from(img);
        textures.set(key, texture);
        pending.delete(key);
        resolve(texture);
      };
      img.onerror = reject;
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvgFile(id, hex(ink), hex(accent), size * 2))}`;
    });
    loading.catch(() => pending.delete(key));
    pending.set(key, loading);
  }
  return loading;
}

/** An icon as a sprite `size` across (it appears once its picture has loaded). */
export function iconSprite(id: IconId, size: number, ink: number = COLORS.ink, accent: number = COLORS.margin): Sprite {
  const sprite = new Sprite();
  const place = (texture: Texture) => {
    if (sprite.destroyed) return;
    sprite.texture = texture;
    sprite.setSize(size, size);
  };
  const texture = iconTexture(id, ink, accent, size);
  if (texture instanceof Texture) place(texture);
  else void texture.then(place, () => undefined);
  return sprite;
}

export function cardButton(spec: ButtonSpec, small = false): Container {
  const button = new Container();
  const fg = spec.primary ? COLORS.paper : COLORS.ink;
  const HEIGHT = small ? SMALL_HEIGHT : CARD_HEIGHT;
  const label = new Text({ text: spec.label, style: { fontFamily: TEXT_FONT, fontSize: small ? 15 : 17, fontWeight: '700', fill: fg } });
  const width = PAD_X + ICON + GAP + label.width + PAD_X;
  const draw = (hover: boolean) =>
    bg
      .clear()
      .roundRect(0, 0, width, HEIGHT, 10)
      .fill(spec.primary ? (hover ? COLORS.inkLight : COLORS.ink) : hover ? COLORS.highlighter : COLORS.paper)
      .stroke({ width: 2, color: COLORS.ink });
  const bg = new Graphics();
  draw(false);
  label.position.set(PAD_X + ICON + GAP, (HEIGHT - label.height) / 2);
  const icon = new Sprite();
  icon.position.set(PAD_X, (HEIGHT - ICON) / 2);
  const place = (texture: Texture) => {
    if (icon.destroyed) return;
    icon.texture = texture;
    icon.setSize(ICON, ICON);
  };
  const texture = iconTexture(spec.icon, fg, spec.primary ? COLORS.paper : COLORS.margin);
  if (texture instanceof Texture) place(texture);
  else void texture.then(place, () => undefined);
  button.addChild(bg, icon, label);
  button.eventMode = 'static';
  button.cursor = 'pointer';
  button.on('pointertap', () => spec.onTap());
  button.on('pointerover', () => draw(true));
  button.on('pointerout', () => draw(false));
  return button;
}

/**
 * Lays buttons out centred on x = 0 in `layer`, in order, wrapping onto a new
 * row when the next one wouldn't fit `maxWidth`. Returns the height they take.
 */
export function layoutButtons(layer: Container, specs: readonly ButtonSpec[], maxWidth: number): number {
  for (const child of layer.removeChildren()) child.destroy({ children: true });
  const buttons = specs.map((spec) => cardButton(spec));
  if (buttons.length === 0) return 0;
  const gap = 12;
  const widthOf = (row: Container[]) => row.reduce((sum, b) => sum + b.width, 0) + gap * (row.length - 1);
  const rows: Container[][] = [[]];
  for (const b of buttons) {
    const row = rows[rows.length - 1]!;
    if (row.length > 0 && widthOf([...row, b]) > maxWidth) rows.push([b]);
    else row.push(b);
  }
  rows.forEach((row, r) => {
    let x = -widthOf(row) / 2;
    for (const b of row) {
      b.position.set(x, r * (CARD_HEIGHT + 10));
      x += b.width + gap;
    }
  });
  layer.addChild(...buttons);
  return rows.length * (CARD_HEIGHT + 10) - 10;
}

/**
 * The small button in the bottom-right corner while typing (M44): Pause on a
 * page, Menu in the Speed Test, Leave in a race. Escape (or ⌘. / Ctrl+.) does
 * the same, but a keyboard without Escape, a trackpad or a touch screen needs
 * something to press, and it shows that pausing exists.
 */
export function cornerButton(spec: Omit<ButtonSpec, 'primary'>, right: number, bottom: number): Container {
  const button = cardButton(spec, true);
  button.position.set(right - button.width, bottom - SMALL_HEIGHT);
  return button;
}
