/**
 * Drip (DESIGN §5): a plump ink droplet carrying one character, with big eyes.
 * It bobs and squashes as it travels, its tail trailing behind.
 */
import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import type { LookId } from '../../core/seasons';
import type { Target } from '../../core/world';
import { HOLIDAY, accessoryFor, drawBlossom, drawEyeShades, drawHeadAccessory } from '../holidayArt';
import { COLORS, glyph } from '../theme';
import {
  MoodTracker,
  applyGhost,
  bodyColor,
  drawCrown,
  drawFace,
  drawHem,
  drawHorns,
  drawPips,
  drawCapTicks,
  drawSpaceGlyph,
  labelStyle,
  measure,
  variantOf,
  wave,
  type CreatureView,
  type FrameContext,
} from './common';

export function createDrip(target: Target, scale: number, season: LookId | null = null): CreatureView {
  const r = 27 * scale;
  const width = r * 2 + 16 * scale;
  const height = r * 2;
  const root = new Container();
  const highlight = new Graphics().circle(r, 0, r + 9).fill({ color: COLORS.highlighter, alpha: 0.8 });
  const bob = new Container();
  const body = new Graphics();
  const face = new Graphics();
  const pips = new Graphics();
  const trim = new Graphics();
  const leafColor = HOLIDAY.leaves[Math.abs(target.id) % HOLIDAY.leaves.length]!;
  const labelTextStyle = new TextStyle(labelStyle(COLORS.label, 24 * scale));
  // A space is drawn as a wide bar (with the ticks) rather than the thin ␣.
  const labelText = (text: string) => (text === ' ' ? '' : glyph(text));
  const label = new Text({ text: labelText(target.text), style: labelTextStyle });
  const caps = new Graphics();
  label.anchor.set(0.5);
  label.position.set(r, r * 0.08);
  bob.addChild(body, face, trim, label, caps);
  root.addChild(highlight, bob, pips);
  highlight.visible = false;

  const mood = new MoodTracker();
  const phase = Math.random() * Math.PI * 2;
  let shown = target.text;
  const drawDripTicks = () => {
    caps.clear();
    if (shown === ' ') {
      drawSpaceGlyph(caps, r, 24 * scale * 0.28, 24 * scale, COLORS.label);
      return;
    }
    const text = glyph(shown);
    drawCapTicks(caps, text, r - measure(text, labelTextStyle) / 2, labelTextStyle, COLORS.label);
  };
  caps.position.set(0, r * 0.08);
  drawDripTicks();
  let drawnLives = 0;

  const view: CreatureView = {
    root,
    highlight,
    width,
    height,
    letterX: () => r,
    update(t: Target, ctx: FrameContext) {
      const { mood: m, blink } = mood.update(t, ctx);
      if (t.text !== shown) {
        shown = t.text;
        label.text = labelText(t.text);
        drawDripTicks();
      }

      // Squash and stretch as it bobs along.
      const squash = 0.05 * wave(ctx, 0.009, phase);
      bob.pivot.set(r, 0);
      bob.position.set(r, 3 * wave(ctx, 0.006, phase));
      bob.scale.set(1 + squash, 1 - squash);

      const color = bodyColor(t.lives);
      const variant = variantOf(t.lives);
      if (drawnLives !== t.lives || variant === 'violet') {
        drawnLives = t.lives;
        body.clear();
        if (variant === 'crimson') {
          // A spiky ball.
          const points: number[] = [];
          const spikes = 14;
          for (let i = 0; i < spikes * 2; i++) {
            const a = (i / (spikes * 2)) * Math.PI * 2;
            const rr = i % 2 === 0 ? r * 1.14 : r * 0.94;
            points.push(r + Math.cos(a) * rr, Math.sin(a) * rr);
          }
          body.poly(points).fill(color);
        } else {
          body.circle(r, 0, r).fill(color);
        }
        // Tail trailing to the right as it moves left.
        body.poly([r + r * 0.55, -r * 0.83, width, -r * 0.05, r + r * 0.7, r * 0.7]).fill(color);
        if (variant === 'violet') drawHem(body, r * 0.25, r * 1.75, r * 0.72, r * 0.26, color, wave(ctx, 0.006, phase));
        body.circle(r - r * 0.58, -r * 0.35, r * 0.13).fill({ color: COLORS.label, alpha: 0.3 });
        pips.clear();
        drawPips(pips, r - 6 * scale * (t.lives - 1), -r - (variant === 'violet' ? 30 : 16) * scale, t.lives, scale);
      }

      face.clear();
      // Eyes peek over the top, leaving the character clear.
      const eyeR = r * 0.2;
      const eyeX = r - r * 0.1;
      const eyeY = -r * 0.92;
      if (variant === 'crimson') drawHorns(face, eyeX, eyeY + eyeR * 0.6, eyeR * 2.4, eyeR * 2.2, color);
      if (variant === 'violet') drawCrown(face, eyeX, eyeY - eyeR * 0.2, eyeR * 4, color);
      drawFace(face, eyeX, eyeY, eyeR, m, blink, ctx.lookX, ctx.lookY, color, null, variant === 'violet' ? 3 : 2);
      trim.clear();
      const accessory = accessoryFor(season, t, variant);
      if (accessory) {
        // On the tail, out of the way of the eyes and life pips.
        if (accessory === 'santaHat' || accessory === 'partyHat') drawHeadAccessory(trim, accessory, eyeX, eyeY - eyeR * 0.7, eyeR * 2.2);
        else if (accessory === 'sunglasses') drawEyeShades(trim, eyeX, eyeY, eyeR);
        // A blossom on the tail's tip, clear of the eyes and the letter.
        else if (accessory === 'blossom') drawBlossom(trim, r * 1.8, -r * 0.05, r * 0.3, HOLIDAY.blossoms[0], 0.3);
        else drawHeadAccessory(trim, accessory, r + r * 0.55, -r * 0.55, eyeR * 2.4, leafColor);
      }
      highlight.visible = ctx.locked;
      label.alpha = ctx.defeated ? 0.55 : 1;
      caps.alpha = label.alpha;
      caps.visible = !applyGhost(t, root, [label], ctx.timeMs, ctx.reducedMotion);
    },
  };
  view.update(target, { timeMs: 0, dtMs: 0, locked: false, lookX: -500, lookY: 0, reducedMotion: true });
  return view;
}
