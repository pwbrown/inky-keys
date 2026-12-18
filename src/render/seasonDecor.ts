/**
 * Page decor for the look (core/seasons.ts): streamers, leaves, holly, blossoms, the sun
 * or snowflakes tucked into the page's bottom-right corner, and a few bits
 * (confetti, leaves, snowflakes, petals, fireflies) drifting behind the creatures. Kept
 * to the edges and faint, so text always reads first (DESIGN pillar 4).
 * Seasons are lighter than holidays. Reduced motion keeps the corner and
 * drops the drifting.
 */
import { Container, Graphics } from 'pixi.js';
import { GAME_CONFIG } from '../core/config';
import { mulberry32 } from '../core/rng';
import type { LookId } from '../core/seasons';
import { MARGIN_X, WORLD_HEIGHT, WORLD_WIDTH } from '../core/world';
import { HOLIDAY, artLook, drawBlossom, drawBlossomBranch, drawConfettiBit, drawPartyHat, drawStreamer, drawFirefly, drawHolly, drawLeaf, drawSnowflake, drawSprout, drawSun, type ArtLook } from './holidayArt';

type Motion = 'fall' | 'wander';

interface Faller {
  g: Graphics;
  x: number;
  y: number;
  speed: number;
  phase: number;
  spin: number;
  motion: Motion;
}

/** The sun peeks in from the right edge, above the Pause button. */
const SUN_Y = WORLD_HEIGHT - 170;

const SEEDS: Record<ArtLook, number> = { newYear: 1, thanksgiving: 11, christmas: 25, spring: 3, summer: 6, autumn: 9, winter: 12 };

export class SeasonDecor {
  readonly root = new Container();
  private readonly fallers: Faller[] = [];
  private timeMs = 0;
  /** First day of summer: the sun, coming up over the corner. */
  private sunrise: Graphics | null = null;

  constructor(look: LookId | null, reducedMotion: boolean) {
    const art = artLook(look);
    if (!art || !look) return;
    const cfg = GAME_CONFIG.seasons.decor;
    const rand = mulberry32(SEEDS[art] + (art === look ? 0 : 100));
    const corners = new Graphics();
    corners.alpha = cfg.alpha;
    this.root.addChild(corners);
    const W = WORLD_WIDTH;
    const H = WORLD_HEIGHT;

    // Bottom corners only: the HUD owns the top, and the scribe sits by the margin.
    switch (art) {
      case 'thanksgiving': {
        const pile = (x: number, y: number, dir: 1 | -1) => {
          for (let i = 0; i < 7; i++) {
            const color = HOLIDAY.leaves[i % HOLIDAY.leaves.length]!;
            drawLeaf(corners, x + dir * (i * 17 + rand() * 12), y - rand() * 26 - (i % 3) * 10, 16 + rand() * 9, color, (rand() - 0.5) * 2.4);
          }
        };
        pile(W - 22, H - 10, -1);
        pile(W - 10, H - 70, -1);
        // A few down the right edge, where creatures arrive from.
        for (let y = 150; y < H - 140; y += 130 + rand() * 40) {
          drawLeaf(corners, W - 12 - rand() * 8, y, 13 + rand() * 5, HOLIDAY.leaves[Math.floor(rand() * 4)]!, -0.9 + rand() * 0.5);
        }
        break;
      }
      case 'newYear': {
        // Streamers curling in from the right edge, a party hat and a scatter of confetti, above the Pause button.
        drawStreamer(corners, W + 2, H - 150, 120, Math.PI + 0.35, HOLIDAY.party[0]);
        drawStreamer(corners, W + 2, H - 120, 90, Math.PI + 0.75, HOLIDAY.party[1]);
        drawStreamer(corners, W + 2, H - 190, 70, Math.PI + 0.1, HOLIDAY.party[3]);
        drawPartyHat(corners, W - 64, H - 64, 40, HOLIDAY.party[1]);
        for (let i = 0; i < 14; i++) {
          drawConfettiBit(corners, W - 20 - rand() * 150, H - 56 - rand() * 50, 7 + rand() * 4, HOLIDAY.party[i % 4]!, rand() * 3);
        }
        for (let y = 150; y < H - 230; y += 110 + rand() * 30) {
          drawConfettiBit(corners, W - 16 - rand() * 8, y, 8, HOLIDAY.party[Math.floor(rand() * 4)]!, rand() * 3);
        }
        break;
      }
      case 'christmas':
        drawHolly(corners, W - 48, H - 40, 34, -0.3);
        drawHolly(corners, W - 120, H - 22, 26, 0.2);
        drawHolly(corners, W - 24, H - 116, 24, -1.1);
        drawHolly(corners, W - 180, H - 12, 18, 0.4);
        for (let y = 150; y < H - 150; y += 120 + rand() * 30) {
          drawSnowflake(corners, W - 18 - rand() * 6, y, 7 + rand() * 4);
        }
        break;
      case 'spring':
        drawBlossomBranch(corners, W + 4, H - 30, 150, Math.PI + 0.35, rand);
        drawBlossomBranch(corners, W + 4, H - 110, 90, Math.PI + 0.75, rand);
        drawSprout(corners, W - 150, H - 4, 18);
        drawSprout(corners, W - 176, H - 4, 12);
        // The first day of spring: one blossom fully open, bigger than the rest.
        if (look === 'firstSpring') drawBlossom(corners, W - 70, H - 64, 20, HOLIDAY.blossoms[1], 0.4);
        break;
      case 'summer':
        if (look === 'firstSummer' && !reducedMotion) {
          // The sun comes up: drawn on its own so it can rise (in from the edge).
          this.sunrise = new Graphics();
          drawSun(this.sunrise, 0, 0, 44);
          this.sunrise.alpha = cfg.alpha;
          this.root.addChild(this.sunrise);
        } else {
          drawSun(corners, W + 6, SUN_Y, 44);
        }
        break;
      case 'autumn':
        // A small pile above the Pause button, and a couple down the edge.
        for (let i = 0; i < 5; i++) {
          drawLeaf(corners, W - 18 - i * 17 - rand() * 10, H - 62 - rand() * 18 - (i % 2) * 8, 14 + rand() * 7, HOLIDAY.leaves[i % 4]!, (rand() - 0.5) * 2.4);
        }
        drawLeaf(corners, W - 14, H - 200, 13, HOLIDAY.leaves[2], -0.8);
        drawLeaf(corners, W - 20, H - 330, 11, HOLIDAY.leaves[1], -1.1);
        break;
      case 'winter':
        // A soft snow drift along the bottom corner.
        // A few snowflakes gathered in the corner above the Pause button, and some down the edge.
        drawSnowflake(corners, W - 40, H - 74, 14);
        drawSnowflake(corners, W - 82, H - 58, 9);
        drawSnowflake(corners, W - 22, H - 118, 9);
        drawSnowflake(corners, W - 118, H - 70, 6);
        for (let y = 200; y < H - 170; y += 120 + rand() * 30) {
          drawSnowflake(corners, W - 18 - rand() * 6, y, 7 + rand() * 4);
        }
        break;
    }

    if (reducedMotion) return;
    const count = cfg.falling[look] ?? cfg.falling[art] ?? 0;
    const [slow, fast] = cfg.fallSpeed;
    for (let i = 0; i < count; i++) {
      const g = new Graphics();
      let speed = slow! + rand() * (fast! - slow!);
      let motion: Motion = 'fall';
      switch (art) {
        case 'newYear':
          drawConfettiBit(g, 0, 0, 7 + rand() * 4, HOLIDAY.party[i % 4]!, 0);
          speed *= 0.8;
          break;
        case 'thanksgiving':
        case 'autumn':
          // The first day of autumn: one big leaf, the first to fall.
          drawLeaf(g, 0, 0, look === 'firstAutumn' ? 22 : 11 + rand() * 6, HOLIDAY.leaves[i % 4]!, 0);
          if (look === 'firstAutumn') speed = slow!;
          break;
        case 'christmas':
        case 'winter':
          drawSnowflake(g, 0, 0, 3 + rand() * 4);
          speed *= 0.7;
          break;
        case 'spring':
          g.ellipse(0, 0, 4 + rand() * 2, 2.4).fill(HOLIDAY.blossoms[i % 2]!);
          speed *= 0.6;
          break;
        case 'summer':
          drawFirefly(g, 0, 0, 2.6);
          motion = 'wander';
          speed *= 0.4;
          break;
      }
      g.alpha = cfg.fallingAlpha;
      const faller: Faller = {
        g,
        x: MARGIN_X + rand() * (W - MARGIN_X),
        y: motion === 'wander' ? H * 0.35 + rand() * H * 0.6 : rand() * H,
        speed,
        phase: rand() * Math.PI * 2,
        spin: (rand() - 0.5) * 1.2,
        motion,
      };
      this.fallers.push(faller);
      this.root.addChild(g);
    }
    this.update(0);
  }

  update(frameMs: number): void {
    this.timeMs += frameMs;
    if (this.sunrise) {
      const u = Math.min(1, this.timeMs / (GAME_CONFIG.seasons.decor.sunriseSec * 1000));
      const eased = 1 - (1 - u) ** 3;
      this.sunrise.position.set(WORLD_WIDTH + 70 - eased * 64, SUN_Y);
    }
    if (this.fallers.length === 0) return;
    const sway = GAME_CONFIG.seasons.decor.sway;
    for (const f of this.fallers) {
      if (f.motion === 'wander') {
        // Fireflies drift slowly about and blink.
        f.x += Math.cos(this.timeMs / 2100 + f.phase) * f.speed * (frameMs / 1000);
        f.y += Math.sin(this.timeMs / 1700 + f.phase * 1.3) * f.speed * 0.6 * (frameMs / 1000);
        f.g.position.set(f.x, f.y);
        f.g.alpha = 0.45 + 0.4 * Math.sin(this.timeMs / 600 + f.phase * 3);
        continue;
      }
      f.y += (f.speed * frameMs) / 1000;
      if (f.y > WORLD_HEIGHT + 20) {
        f.y = -20;
        f.x = MARGIN_X + Math.random() * (WORLD_WIDTH - MARGIN_X);
      }
      f.g.position.set(f.x + Math.sin(this.timeMs / 900 + f.phase) * sway, f.y);
      f.g.rotation = Math.sin(this.timeMs / 1300 + f.phase) * f.spin;
    }
  }
}
