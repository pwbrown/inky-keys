/**
 * The ability wheel (hold Enter while playing): the active powers around the
 * middle of the page, the game crawling behind a paper wash meanwhile. A
 * power's number highlights it, and letting go of Enter uses the highlighted
 * one; letting go with nothing highlighted puts it away (main.ts). Each power
 * keeps its place, clockwise from the top by its number (core/abilities.ts
 * wheelNumber); a power not unlocked yet leaves its place empty.
 *
 * Also the red-pen note that teaches it: "Hold Enter for your powers",
 * pointing at the power icons, until the player first uses one.
 *
 * Reads the world; never changes it.
 */
import { Container, Graphics, Text } from 'pixi.js';
import { ACTIVE_ABILITIES, abilityCost, wheelNumber, type ActiveAbility } from '../core/abilities';
import { WORLD_HEIGHT, WORLD_WIDTH, type World } from '../core/world';
import { t, type MessageKey } from '../i18n';
import { iconSprite } from './cardButton';
import { COLORS, DISPLAY_FONT, DISPLAY_PADDING, TEXT_FONT } from './theme';
import { approach } from './tween';

/** What the app says about the wheel: open (with what's highlighted), or closed. */
export interface WheelShown {
  selected: ActiveAbility | null;
}

const CX = WORLD_WIDTH / 2;
const CY = WORLD_HEIGHT / 2 + 10;
const RING = 118;
const SLOT_R = 40;
const ICON = 36;
const HUB_R = 52;
/** Each power's place around the ring, clockwise from the top. */
const placeOf = (id: ActiveAbility) => {
  const angle = -Math.PI / 2 + ((wheelNumber(id) - 1) / ACTIVE_ABILITIES.length) * Math.PI * 2;
  return { x: Math.cos(angle), y: Math.sin(angle) };
};

interface Slot {
  root: Container;
  disc: Graphics;
  key: string;
}

export class AbilityWheel {
  readonly root = new Container();
  /** The teaching note, drawn with the HUD. */
  readonly coach = new Container();
  private readonly wash = new Graphics();
  private readonly ring = new Container();
  private readonly middle = new Container();
  private readonly title: Text;
  private slots = new Map<ActiveAbility, Slot>();
  private slotsKey = '';
  private shown = 0;
  private readonly coachText: Text;
  private readonly coachArrow = new Graphics();
  private timeMs = 0;

  constructor(private readonly reducedMotion: boolean) {
    this.wash.rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT).fill({ color: COLORS.paper, alpha: 0.62 });
    const hub = new Graphics().circle(0, 0, HUB_R).fill(COLORS.paper).stroke({ width: 3, color: COLORS.ink });
    this.title = new Text({ text: '', style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 20, fontWeight: '700', fill: COLORS.ink, align: 'center', wordWrap: true, wordWrapWidth: HUB_R * 2 - 12 } });
    this.title.anchor.set(0.5);
    this.middle.addChild(hub, this.title);
    this.middle.position.set(CX, CY);
    const spokes = new Graphics().circle(CX, CY, RING).stroke({ width: 2, color: COLORS.inkFaded, alpha: 0.6 });
    this.root.addChild(this.wash, spokes, this.ring, this.middle);
    this.root.visible = false;
    this.root.alpha = 0;

    this.coachText = new Text({ text: t('wheel.coach'), style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 30, fontWeight: '700', fill: COLORS.margin } });
    this.coachText.anchor.set(0.5, 0);
    this.coach.addChild(this.coachArrow, this.coachText);
    this.coach.visible = false;
  }

  /**
   * Draw this frame. `coachAt` is where the HUD's power icons are, when the
   * note that teaches the wheel should point at them (null hides it).
   */
  sync(world: World, wheel: WheelShown | null, coachAt: { x: number; y: number } | null, frameMs: number): void {
    this.timeMs += frameMs;
    const open = wheel !== null && world.phase === 'playing';
    this.shown = this.reducedMotion ? (open ? 1 : 0) : approach(this.shown, open ? 1 : 0, 22, frameMs);
    this.root.visible = this.shown > 0.01;
    this.root.alpha = this.shown;
    if (this.root.visible) this.drawWheel(world, wheel?.selected ?? null, frameMs);
    this.drawCoach(coachAt);
  }

  private drawWheel(world: World, selected: ActiveAbility | null, frameMs: number): void {
    const key = world.abilities.join();
    if (key !== this.slotsKey) {
      this.slotsKey = key;
      for (const child of this.ring.removeChildren()) child.destroy({ children: true });
      this.slots.clear();
      for (const id of ACTIVE_ABILITIES) {
        const place = placeOf(id);
        const root = new Container();
        root.position.set(CX + place.x * RING, CY + place.y * RING);
        const disc = new Graphics();
        root.addChild(disc);
        if (world.abilities.includes(id)) {
          const icon = iconSprite(id, ICON);
          icon.position.set(-ICON / 2, -ICON / 2 - 3);
          // Its number, on a key cap at the top left of the slot: the only key that picks it.
          const cap = new Graphics().roundRect(-SLOT_R - 4, -SLOT_R - 4, 24, 24, 6).fill(COLORS.paper).stroke({ width: 2, color: COLORS.ink });
          const num = new Text({ text: String(wheelNumber(id)), style: { fontFamily: TEXT_FONT, fontSize: 15, fontWeight: '700', fill: COLORS.ink } });
          num.anchor.set(0.5);
          num.position.set(-SLOT_R + 8, -SLOT_R + 8);
          // Its name, outside the ring: above the top slot, under the others.
          const above = place.y < -0.5;
          const name = new Text({ text: t(`ability.${id}` as MessageKey), style: { fontFamily: TEXT_FONT, fontSize: 14, fontWeight: '700', fill: COLORS.ink } });
          name.anchor.set(0.5, above ? 1 : 0);
          name.position.set(0, above ? -SLOT_R - 6 : SLOT_R + 6);
          root.addChild(icon, cap, num, name);
        }
        this.ring.addChild(root);
        this.slots.set(id, { root, disc, key: '' });
      }
    }

    for (const [id, slot] of this.slots) {
      const unlocked = world.abilities.includes(id);
      const cost = abilityCost(id, world.difficulty);
      const ready = unlocked && world.charges >= cost;
      const on = id === selected;
      const look = `${unlocked}:${ready}:${on}`;
      if (look !== slot.key) {
        slot.key = look;
        slot.disc.clear().circle(0, 0, SLOT_R);
        if (!unlocked) slot.disc.fill({ color: COLORS.paper, alpha: 0.5 }).stroke({ width: 2, color: COLORS.inkFaded, alpha: 0.5 });
        else slot.disc.fill(on ? COLORS.highlighter : COLORS.paper).stroke({ width: on ? 4 : 2.5, color: COLORS.ink });
        // The charges it costs, as ink drops on its rim: filled when there are enough.
        for (let i = 0; unlocked && i < cost; i++) {
          const x = (i - (cost - 1) / 2) * 11;
          const y = SLOT_R - 10;
          slot.disc.circle(x, y, 3.2).poly([x - 2.8, y - 1.6, x, y - 7.5, x + 2.8, y - 1.6]);
          if (ready) slot.disc.fill(COLORS.ink);
          else slot.disc.stroke({ width: 1.5, color: COLORS.inkFaded });
        }
      }
      slot.root.alpha = !unlocked ? 0.6 : ready ? 1 : 0.5;
      const goal = on ? 1.12 : 1;
      slot.root.scale.set(this.reducedMotion ? goal : approach(slot.root.scale.x, goal, 20, frameMs));
    }

    // The middle names the highlighted power.
    this.title.text = selected && world.abilities.includes(selected) ? t(`ability.${selected}` as MessageKey) : t('wheel.title');
  }

  /** "Hold Enter for your powers", in red pen under the power icons, with a stroke up to them. */
  private drawCoach(at: { x: number; y: number } | null): void {
    this.coach.visible = at !== null && !this.root.visible;
    if (!at || !this.coach.visible) return;
    const bob = this.reducedMotion ? 0 : Math.sin(this.timeMs / 260) * 3;
    const top = at.y + 52 + bob;
    const x = Math.max(this.coachText.width / 2 + 20, at.x + 40);
    this.coachText.position.set(x, top);
    const tipX = at.x;
    const tipY = at.y + 8;
    const startX = x - this.coachText.width / 2 + 30;
    const startY = top - 4;
    const ctrlX = (startX + tipX) / 2 - 10;
    const ctrlY = (startY + tipY) / 2;
    const angle = Math.atan2(tipY - ctrlY, tipX - ctrlX);
    const head = 9;
    this.coachArrow
      .clear()
      .moveTo(startX, startY)
      .quadraticCurveTo(ctrlX, ctrlY, tipX, tipY)
      .moveTo(tipX + Math.cos(angle + 2.6) * head, tipY + Math.sin(angle + 2.6) * head)
      .lineTo(tipX, tipY)
      .lineTo(tipX + Math.cos(angle - 2.6) * head, tipY + Math.sin(angle - 2.6) * head)
      .stroke({ width: 3, color: COLORS.margin, cap: 'round', join: 'round' });
  }
}
