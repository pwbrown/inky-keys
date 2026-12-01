/**
 * Co-op Free Play (M45b): what the page shows of the other players. Each
 * teammate has a Nib in the margin in their ink colour, with their initial,
 * gliding to the line of the creature they've locked and pointing at it; that
 * creature gets an underline in their colour with their initial, so colour
 * is never the only sign of whose it is. A team creature's words carry their
 * owner's drop and initial, joined by a dotted ink thread.
 *
 * Pen Pals (core/penPals.ts) are drawn the same way while they're here,
 * fading in as they arrive.
 *
 * Reads the world; never changes it. The local player's own Nib and lock
 * are drawn by the renderer as always.
 */
import { Container, Graphics, Text } from 'pixi.js';
import { coopPlayers, locks } from '../core/coop';
import { LINE_SPACING, MARGIN_X, WORLD_HEIGHT, FIRST_LINE_Y, type World } from '../core/world';
import { badgeColor, initialOf } from './raceView';
import { COLORS, TEXT_FONT } from './theme';

const NIB_LENGTH = 40;
/** Teammates' Nibs stand further into the margin than the local player's (MARGIN_X - 90), so they don't sit on it. */
const NIB_X = MARGIN_X - 118;
const NIB_ALPHA = 0.92;

/** Where a creature is drawn this frame, from the renderer. */
export interface ShownCreature {
  x: number;
  /** Its middle line. */
  y: number;
  width: number;
  height: number;
}

interface MateNib {
  root: Container;
  body: Graphics;
  initial: Text;
  y: number;
  rotation: number;
}

const approach = (from: number, to: number, rate: number, ms: number) => from + (to - from) * (1 - Math.exp((-rate * ms) / 1000));

export class TeamNibs {
  readonly root = new Container();
  /** Underlines and team marks, drawn with the creatures. */
  readonly marks = new Container();
  private readonly lines = new Graphics();
  private readonly nibs = new Map<string, MateNib>();
  private readonly tags = new Map<string, Text>();
  private readonly tagDots = new Graphics();

  constructor(private readonly reducedMotion: boolean) {
    this.marks.addChild(this.lines, this.tagDots);
  }

  /** Where a teammate's Nib tip is, for ink flicked from it. */
  tipOf(id: string): { x: number; y: number } | null {
    const nib = this.nibs.get(id);
    if (!nib) return null;
    return { x: nib.root.x + Math.cos(nib.rotation) * NIB_LENGTH, y: nib.root.y + Math.sin(nib.rotation) * NIB_LENGTH };
  }

  sync(world: World, shown: (id: number) => ShownCreature | null, frameMs: number): void {
    const coop = world.coop;
    const mates = [...(coop?.teammates ?? []), ...world.pals];
    this.root.visible = this.marks.visible = mates.length > 0;
    this.lines.clear();
    this.tagDots.clear();
    const players = new Map(coopPlayers(world).map((p) => [p.id, p]));
    const held = locks(world);

    // Teammates' Nibs, spread down the margin while idle.
    const seen = new Set<string>();
    mates.forEach((mate, i) => {
      seen.add(mate.id);
      const nib = this.nibFor(mate.id, mate.name, mate.badge);
      nib.root.alpha = this.reducedMotion ? NIB_ALPHA : approach(nib.root.alpha, NIB_ALPHA, 6, frameMs);
      const lockedId = held.get(mate.id) ?? null;
      const target = lockedId === null ? null : shown(lockedId);
      const homeY = WORLD_HEIGHT / 2 + (i + 1) * LINE_SPACING * 2 * (i % 2 === 0 ? 1 : -1);
      const goalY = target ? Math.min(Math.max(target.y, FIRST_LINE_Y), WORLD_HEIGHT - LINE_SPACING) : homeY;
      nib.y = this.reducedMotion ? goalY : approach(nib.y, goalY, 10, frameMs);
      const goalAngle = target ? Math.atan2(target.y - nib.y, target.x - NIB_X) : 0;
      nib.rotation = this.reducedMotion ? goalAngle : approach(nib.rotation, Math.max(-0.7, Math.min(0.7, goalAngle)), 14, frameMs);
      nib.root.position.set(NIB_X, nib.y);
      nib.body.rotation = nib.rotation;
    });
    for (const [id, nib] of this.nibs) {
      if (seen.has(id)) continue;
      nib.root.destroy({ children: true });
      this.nibs.delete(id);
    }

    // Teammates' locks: an underline in their colour, with their initial at its start.
    const tagged = new Set<string>();
    for (const mate of mates) {
      const lockedId = held.get(mate.id) ?? null;
      const target = lockedId === null ? null : shown(lockedId);
      if (!target) continue;
      // A team word already wears its owner's band and initial: no second line under it.
      const word = world.targets.find((t) => t.id === lockedId);
      if (word?.owner === mate.id) continue;
      const color = badgeColor(mate.badge);
      const uy = target.y + target.height / 2 + 10;
      this.lines
        .moveTo(target.x - 4, uy)
        .quadraticCurveTo(target.x + target.width / 2, uy + 4, target.x + target.width + 4, uy - 1)
        .stroke({ width: 3, color, cap: 'round', alpha: 0.85 });
      this.tag(`lock:${mate.id}`, mate.name, color, target.x - 14, uy, tagged);
    }

    // Team creatures: each word's owner by its side, and a thread joining the words.
    const teams = new Map<number, ShownCreature[]>();
    for (const t of world.targets) {
      if (t.team === undefined || t.owner === undefined) continue;
      const at = shown(t.id);
      const owner = players.get(t.owner);
      if (!at || !owner) continue;
      const list = teams.get(t.team) ?? [];
      list.push(at);
      teams.set(t.team, list);
      this.tag(`team:${t.id}`, owner.name, badgeColor(owner.badge), at.x - 14, at.y, tagged);
    }
    for (const parts of teams.values()) {
      if (parts.length < 2) continue;
      const sorted = [...parts].sort((a, b) => a.y - b.y);
      const x = sorted[0]!.x - 14;
      for (let y = sorted[0]!.y + 12; y < sorted.at(-1)!.y - 12; y += 7) this.lines.circle(x, y, 1.6).fill({ color: COLORS.inkLight, alpha: 0.7 });
    }
    for (const [key, text] of this.tags) {
      if (tagged.has(key)) continue;
      text.destroy();
      this.tags.delete(key);
    }
  }

  /** A small ink drop with the player's initial on it. */
  private tag(key: string, name: string, color: number, x: number, y: number, tagged: Set<string>): void {
    tagged.add(key);
    let text = this.tags.get(key);
    if (!text) {
      text = new Text({ text: initialOf(name), style: { fontFamily: TEXT_FONT, fontSize: 12, fontWeight: '700', fill: COLORS.paper } });
      text.anchor.set(0.5);
      this.marks.addChild(text);
      this.tags.set(key, text);
    }
    this.tagDots.circle(x, y, 9).fill(color);
    text.position.set(x, y);
  }

  private nibFor(id: string, name: string, badge: string): MateNib {
    let nib = this.nibs.get(id);
    if (nib) return nib;
    const color = badgeColor(badge);
    const body = new Graphics()
      .poly([0, -15, NIB_LENGTH, 0, 0, 15, 8, 0])
      .fill(color)
      .moveTo(26, 0)
      .lineTo(NIB_LENGTH - 5, 0)
      .stroke({ width: 2, color: COLORS.paper });
    const drop = new Graphics().circle(-9, 0, 9).fill(color);
    const initial = new Text({ text: initialOf(name), style: { fontFamily: TEXT_FONT, fontSize: 13, fontWeight: '700', fill: COLORS.paper } });
    initial.anchor.set(0.5);
    initial.position.set(-9, 0);
    const root = new Container();
    root.addChild(body, drop, initial);
    root.alpha = 0;
    this.root.addChild(root);
    nib = { root, body, initial, y: WORLD_HEIGHT / 2, rotation: 0 };
    this.nibs.set(id, nib);
    return nib;
  }
}
