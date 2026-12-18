/**
 * Scrawler (DESIGN §5): a wobbly ink blot carrying a word, with eyes peeking
 * over its top edge and little legs scurrying underneath.
 */
import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import type { LookId } from '../../core/seasons';
import type { Target } from '../../core/world';
import { splitAt } from '../../core/text';
import { HOLIDAY, accessoryFor, drawEyeShades, drawHeadAccessory, drawTurkeyTail } from '../holidayArt';
import { COLORS } from '../theme';
import {
  MoodTracker,
  applyGhost,
  bodyColor,
  drawCrown,
  drawFace,
  drawHem,
  drawHorns,
  drawSpikes,
  variantOf,
  drawPips,
  drawCapTicks,
  labelStyle,
  letterCenter,
  measure,
  wave,
  WORD_LETTER_SPACING,
  type CreatureView,
  type FrameContext,
} from './common';

/** `tint`: co-op (M45b), a team word wears a band in its owner's ink colour. */
export function createBlotling(target: Target, scale: number, season: LookId | null = null, tint: number | null = null): CreatureView {
  const height = 46 * scale;
  const padX = 20 * scale;
  const fontSize = 26 * scale;
  const typedStyle = new TextStyle(labelStyle(COLORS.inkFaded, fontSize, WORD_LETTER_SPACING));
  const restStyle = new TextStyle(labelStyle(COLORS.label, fontSize, WORD_LETTER_SPACING));

  const root = new Container();
  const highlight = new Graphics();
  const legs = new Graphics();
  const body = new Graphics();
  const face = new Graphics();
  const pips = new Graphics();
  /** Boss trimmings: the Spill's gathering drops, Squid tentacles, the Doubler's fold. */
  const extras = new Graphics();
  /** Holiday trimmings: a tail behind the body, a hat or sprig on top. */
  const behind = new Graphics();
  const trim = new Graphics();
  /** Bars under capital letters, so they can't be mistaken for lowercase. */
  const caps = new Graphics();
  const leafColor = HOLIDAY.leaves[Math.abs(target.id) % HOLIDAY.leaves.length]!;
  const typedLabel = new Text({ text: '', style: typedStyle });
  const restLabel = new Text({ text: target.text, style: restStyle });
  /** Vanishing Ink: the letters that have vanished, fading out just after they go. */
  const fadeLabel = new Text({ text: '', style: restStyle });
  for (const label of [typedLabel, restLabel, fadeLabel]) label.anchor.set(0, 0.5);
  root.addChild(highlight, behind, legs, body, extras, typedLabel, restLabel, fadeLabel, caps, face, trim, pips);
  highlight.visible = false;

  const mood = new MoodTracker();
  const phase = Math.random() * Math.PI * 2;
  let width = 0;
  let shownText = '';
  let shownTyped = -1;
  let shownUpTo: number | undefined;
  /** When Vanishing Ink's word last vanished, to fade it out from then. */
  let vanishedAt = -Infinity;

  /** What makes each boss look like itself (see bosses.ts for what they do). */
  const drawBossExtras = (t: Target, ctx: FrameContext, color: number) => {
    switch (t.bossKind) {
      case 'spill':
        // Drops gathering under its belly, about to fall off behind it.
        for (let i = 0; i < 3; i++) {
          const x = width * (0.45 + i * 0.22);
          const swell = ctx.reducedMotion ? 1 : 0.75 + 0.25 * Math.sin(ctx.timeMs * 0.006 + i * 2.1);
          extras.ellipse(x, height / 2 + 4 * scale, 4 * scale * swell, 6 * scale * swell).fill(color);
        }
        break;
      case 'doubler': {
        // A Rorschach fold down its middle, with matching blots either side: it splits along it.
        const mid = width / 2;
        for (let y = -height / 2 + 6 * scale; y < height / 2 - 4 * scale; y += 9 * scale) {
          extras.moveTo(mid, y).lineTo(mid, y + 4.5 * scale);
        }
        extras.stroke({ width: 2 * scale, color: COLORS.paper, alpha: 0.6 });
        for (const side of [-1, 1]) {
          extras.circle(mid + side * width * 0.3, height / 2 - 5 * scale, 4 * scale).fill({ color: COLORS.inkLight, alpha: 0.6 });
          extras.circle(mid + side * width * 0.18, -height / 2 + 7 * scale, 3 * scale).fill({ color: COLORS.inkLight, alpha: 0.6 });
        }
        break;
      }
      case 'lamp': {
        // An angler fish: fangs hanging under its front, clear of its word (its lure is drawn by the renderer, over the dark).
        const jawY = height / 2 - 3 * scale;
        for (let i = 0; i < 5; i++) {
          const tx = 8 * scale + i * 9 * scale;
          const long = i % 2 === 0 ? 9 : 6;
          extras.poly([tx, jawY, tx + 6 * scale, jawY, tx + 3 * scale, jawY + long * scale]).fill(COLORS.paper);
        }
        break;
      }
      case 'vanish': {
        // Wisps rising off its back as it evaporates.
        for (let i = 0; i < 3; i++) {
          const rise = ctx.reducedMotion ? 0.5 : ((ctx.timeMs * 0.0006 + i / 3) % 1);
          const x = width * (0.55 + i * 0.15) + Math.sin(rise * 6 + i) * 4 * scale;
          const y = -height / 2 - 4 * scale - rise * 26 * scale;
          extras.circle(x, y, (5 - rise * 3) * scale).fill({ color, alpha: 0.55 * (1 - rise) });
        }
        // A faint dot where each vanished letter was.
        if (shownUpTo !== undefined) {
          const chars = [...t.text];
          for (let i = shownUpTo; i < chars.length; i++) {
            if (chars[i] === ' ') continue;
            extras.circle(letterCenter(shownText, i, padX, restStyle), 2, 2.2 * scale).fill({ color: COLORS.paper, alpha: 0.45 });
          }
        }
        break;
      }
      case 'carbon': {
        // A carbon sheet peeking out behind it, offset up and back: it's a copy of a copy.
        const off = 7 * scale;
        behind
          .roundRect(off, -height / 2 - off, width, height, height / 2)
          .fill({ color: COLORS.ink, alpha: 0.18 })
          .stroke({ width: 1.5 * scale, color: COLORS.ink, alpha: 0.35 });
        if (t.memory) {
          // A blank copy: a dash for each letter still to type, typed from memory.
          const chars = [...t.text];
          const y = 8 * scale;
          for (let i = t.typed; i < chars.length; i++) {
            if (chars[i] === ' ') continue;
            const cx = letterCenter(shownText, i, padX, restStyle);
            extras.moveTo(cx - 5 * scale, y).lineTo(cx + 5 * scale, y);
          }
          extras.stroke({ width: 2.5 * scale, color: COLORS.paper, alpha: 0.85, cap: 'round' });
        }
        break;
      }
      case 'squid':
        if (t.partOf === undefined) {
          // Tentacles curling out underneath.
          for (let i = 0; i < 4; i++) {
            const x = width * (0.2 + i * 0.2);
            const sway = ctx.reducedMotion ? 0 : Math.sin(ctx.timeMs * 0.004 + i) * 5 * scale;
            extras
              .moveTo(x, height / 2 - 4 * scale)
              .quadraticCurveTo(x + sway, height / 2 + 14 * scale, x + 10 * scale + sway, height / 2 + 20 * scale)
              .stroke({ width: 6 * scale, color, cap: 'round' });
          }
        } else {
          // A tentacle: a curl at the back and suckers along the bottom.
          const sway = ctx.reducedMotion ? 0 : Math.sin(ctx.timeMs * 0.005 + (t.partIndex ?? 0)) * 6 * scale;
          // About to squirt: the curl swells and it's ringed in red pen, with a "!" over it.
          const pulse = ctx.warning ? (ctx.reducedMotion ? 1 : 0.5 + 0.5 * Math.sin(ctx.timeMs * 0.03)) : 0;
          const curl = 9 * scale * (1 + 0.6 * pulse);
          extras
            .moveTo(width - 4 * scale, 0)
            .bezierCurveTo(width + 22 * scale, -6 * scale + sway, width + 26 * scale, 18 * scale, width + 10 * scale, 14 * scale)
            .stroke({ width: curl, color, cap: 'round' });
          if (ctx.warning) {
            extras
              .roundRect(-6 * scale, -height / 2 - 6 * scale, width + 12 * scale, height + 12 * scale, height / 2 + 6 * scale)
              .stroke({ width: (2 + 2 * pulse) * scale, color: COLORS.margin });
            const bx = width - 6 * scale;
            const by = -height / 2 - 14 * scale;
            extras
              .moveTo(bx, by - 12 * scale)
              .lineTo(bx, by - 2 * scale)
              .stroke({ width: 4 * scale, color: COLORS.margin, cap: 'round' })
              .circle(bx, by + 4 * scale, 2.4 * scale)
              .fill(COLORS.margin);
          }
          for (let x = 14 * scale; x < width - 8 * scale; x += 16 * scale) {
            extras.circle(x, height / 2 - 2 * scale, 3.5 * scale).fill(COLORS.inkLight);
          }
        }
        break;
    }
  };

  const view: CreatureView = {
    root,
    highlight,
    width: 0,
    height,
    letterX: (index) => letterCenter(shownText, index, padX, restStyle),
    update(t: Target, ctx: FrameContext) {
      const { mood: m, blink } = mood.update(t, ctx);

      if (t.text !== shownText || t.typed !== shownTyped || ctx.shownUpTo !== shownUpTo) {
        if (ctx.shownUpTo !== undefined && shownUpTo === undefined) vanishedAt = ctx.timeMs;
        shownUpTo = ctx.shownUpTo;
        if (t.text !== shownText) {
          shownText = t.text;
          width = measure(t.text, restStyle) + padX * 2;
          view.width = width;
          highlight
            .clear()
            .roundRect(-8, -height / 2 - 14, width + 16, height + 22, (height + 22) / 2)
            .fill({ color: COLORS.highlighter, alpha: 0.8 });
        }
        shownTyped = t.typed;
        const [typed, rest] = splitAt(t.text, t.typed);
        // Vanishing Ink: what's left splits into the letters still showing and those that have vanished.
        const [visible, gone] = shownUpTo === undefined ? [rest, ''] : splitAt(rest, Math.max(0, shownUpTo - t.typed));
        typedLabel.text = typed;
        restLabel.text = visible;
        fadeLabel.text = gone;
        typedLabel.x = padX;
        restLabel.x = padX + (typed ? measure(typed, typedStyle) : 0);
        fadeLabel.x = restLabel.x + (visible ? measure(visible, restStyle) : 0);
        caps.clear();
        drawCapTicks(caps, typed, typedLabel.x, typedStyle, COLORS.inkFaded);
        drawCapTicks(caps, visible, restLabel.x, restStyle, COLORS.label);
        pips.clear();
        drawPips(pips, width - 8 * scale * t.lives, -height / 2 - 10 * scale, t.lives, scale);
      }

      // Wobbly body: a rounded blob with bumps that rise and fall. Crimson
      // ones bristle with spikes; violet ones are lumpier, with a wavy hem.
      const color = bodyColor(t.lives);
      const variant = variantOf(t.lives);
      body.clear().roundRect(0, -height / 2, width, height, height / 2).fill(color);
      const bumps = Math.max(2, Math.round(width / (36 * scale)));
      if (variant === 'crimson') {
        const lift = 2 * scale * wave(ctx, 0.008, phase);
        drawSpikes(body, height * 0.35, width - height * 0.35, -height / 2 + 2 * scale, bumps * 2, 9 * scale + lift, -1, color);
        drawSpikes(body, height * 0.45, width - height * 0.45, height / 2 - 2 * scale, bumps + 1, 6 * scale, 1, color);
      } else {
        const lumpy = variant === 'violet' ? 1.3 : 1;
        for (let i = 0; i < bumps; i++) {
          const bx = ((i + 0.5) / bumps) * width;
          const lift = 2 * scale * lumpy * wave(ctx, 0.005, phase + i * 1.7);
          body.circle(bx, -height / 2 + 4 * scale + lift, height * 0.24 * lumpy).fill(color);
          if (i % 2 === 0 && variant === 'plain') body.circle(bx + 9 * scale, height / 2 - 4 * scale - lift, height * 0.18).fill(color);
        }
      }
      if (variant === 'violet') drawHem(body, height * 0.3, width - height * 0.3, height / 2 - 2 * scale, 7 * scale, color, wave(ctx, 0.006, phase));
      // A drip hanging off the back.
      body.circle(width + -2 * scale, height * 0.15, 5 * scale).fill(color);
      // Co-op: a team word's owner, as a band of their ink round its middle, under the letters,
      // edged in paper so it shows on any body (and a blue-black owner's still shows on blue-black).
      if (tint !== null) {
        const bandH = 7 * scale;
        const bandY = height / 2 - bandH - 3 * scale;
        const inset = height * 0.3;
        body.roundRect(inset, bandY, width - inset * 2, bandH, bandH / 2).fill(tint).stroke({ width: 1.5 * scale, color: COLORS.paper, alpha: 0.8 });
      }

      // Legs scurry: alternate pairs lift in turn. (Violet ones glide on their hem.)
      legs.clear();
      if (variant !== 'violet') {
        const legCount = Math.max(3, Math.round(width / (28 * scale)));
        for (let i = 0; i < legCount; i++) {
          const lx = ((i + 0.5) / legCount) * width;
          const step = ctx.defeated ? 0 : 3 * scale * wave(ctx, 0.016, i * Math.PI);
          legs.ellipse(lx + step, height / 2 + 3 * scale - Math.abs(step) * 0.6, 4.5 * scale, 3.2 * scale).fill(COLORS.inkLight);
        }
      }

      // Eyes peek over the front (left) of the body, toward where it's heading.
      face.clear();
      extras.clear();
      const eyeR = 7 * scale;
      const eyeX = padX + eyeR * (variant === 'violet' ? 1.6 : 0.6);
      const eyeY = -height / 2 - 3 * scale;
      // Squid tentacles have no face of their own.
      const faceless = t.bossKind === 'squid' && t.partOf !== undefined;
      if (!faceless) {
        // Horns and crown grow out of the body, behind the eyes.
        if (variant === 'crimson') drawHorns(body, eyeX, eyeY + eyeR * 0.4, eyeR * 2.3, eyeR * 2.4, color);
        if (variant === 'violet') drawCrown(body, eyeX, eyeY - eyeR * 0.4, eyeR * 4.2, color);
        drawFace(face, eyeX, eyeY, eyeR, m, blink, ctx.lookX, ctx.lookY, color, null, variant === 'violet' ? 3 : 2);
      }
      behind.clear();
      trim.clear();
      const accessory = faceless ? null : accessoryFor(season, t, variant);
      if (accessory) {
        // Bosses wear theirs bigger. Hats sit on the eyes; a crown gets its sprig on top.
        const size = eyeR * 2 * (t.boss ? 1.5 : 1);
        if (accessory === 'turkeyTail') drawTurkeyTail(behind, width - 6 * scale, -height * 0.1, height * (t.boss ? 1.15 : 0.95));
        else if (accessory === 'sunglasses') drawEyeShades(trim, eyeX, eyeY, eyeR);
        else {
          const top = variant === 'violet' ? eyeY - eyeR * 2.8 : variant === 'crimson' ? eyeY - eyeR * 0.9 : eyeY - eyeR * 0.75;
          drawHeadAccessory(trim, accessory, eyeX, top, size, leafColor);
        }
      }
      drawBossExtras(t, ctx, color);
      highlight.visible = ctx.locked;
      caps.visible = !applyGhost(t, root, [typedLabel, restLabel], ctx.timeMs, ctx.reducedMotion);
      restLabel.alpha = ctx.guarded ? 0.45 : 1;
      fadeLabel.alpha = shownUpTo === undefined || ctx.reducedMotion ? 0 : Math.max(0, 1 - (ctx.timeMs - vanishedAt) / 350);
      // A blank Carbon Copy hides what's left of its word (and the capital ticks that would give it away).
      restLabel.visible = !t.memory;
      if (t.memory) caps.visible = false;
    },
  };
  view.update(target, { timeMs: 0, dtMs: 0, locked: false, lookX: -500, lookY: 0, reducedMotion: true });
  return view;
}
