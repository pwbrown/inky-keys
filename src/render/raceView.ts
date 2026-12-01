/**
 * A Speed Test together (Ink Race in M36; both kinds of test from M45): the
 * Speed Test page (FairCopyView, in party mode) with each teammate's caret
 * gliding through the text in their ink colour, a roster of who's typing in
 * the corner, a 3-2-1 countdown, and the result card once everyone's done.
 * The race track strip above the passage went in milestone 45: carets show
 * where everyone is, and work for timed tests too. Reads the race; never
 * changes it.
 */
import { Container, Graphics, Text } from 'pixi.js';
import { type FairCopy, type FairCopyEvent, type PassageSpan } from '../core/fairCopy';
import { standings, type RaceTest, type Racer } from '../core/race';
import type { Cosmetics } from '../core/rewards';
import type { SeasonId } from '../core/seasons';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../core/world';
import { formatNumber, t, type MessageKey } from '../i18n';
import { FairCopyView, formatClock, type TeammateShown } from './fairCopyView';
import { cornerButton, layoutButtons } from './cardButton';
import { COLORS, DISPLAY_FONT, DISPLAY_PADDING, TEXT_FONT } from './theme';
import { outCubic } from './tween';

export interface RaceLane {
  id: string;
  name: string;
  /** Ink-drop color (storage/profiles.ts Badge). */
  badge: string;
  you: boolean;
}

export interface RaceViewActions {
  /** Host only: another test of the same kind. */
  onAgain?(): void;
  /** Host: everyone back to the menu. Guest: leave for the menu. */
  onLobby(): void;
}

/** Ink-drop colors, as in the menus (ui/art.ts). */
export function badgeColor(badge: string): number {
  switch (badge) {
    case 'crimson':
      return COLORS.inkCrimson;
    case 'violet':
      return COLORS.inkViolet;
    case 'teal':
      return 0x1f7f86;
    case 'gold':
      return 0xc9a227;
    case 'moss':
      return 0x4f7a3a;
    default:
      return COLORS.ink;
  }
}

/** The first letter of a name, for a teammate's caret. */
export const initialOf = (name: string): string => ([...name.trim()][0] ?? '?').toLocaleUpperCase();

const CARD_WIDTH = 560;
const PAD = 30;

const placeText = (place: number) => t(`race.place${Math.min(place, 4)}` as MessageKey);

export class RaceView {
  readonly root = new Container();
  private readonly page: FairCopyView;
  private readonly countdown: Text;
  private readonly waiting: Text;
  /** Who else is typing, top right: their drop, name, and place once they finish a passage. */
  private readonly roster = new Container();
  private rosterKey = '';
  private readonly result = new Container();
  private readonly leave: Container;
  private card: Container | null = null;
  private cardMs = 0;

  constructor(
    text: string,
    spans: readonly PassageSpan[],
    private readonly laneInfo: readonly RaceLane[],
    private readonly test: RaceTest,
    setup: { cosmetics: Cosmetics; season: SeasonId | null },
    private readonly reducedMotion: boolean,
    private readonly isHost: boolean,
    private readonly actions: RaceViewActions,
  ) {
    const noop = () => {};
    const seconds = test.kind === 'timed' ? test.seconds : null;
    this.page = new FairCopyView(text, { spans, seconds, cosmetics: setup.cosmetics, season: setup.season, party: true }, reducedMotion, {
      onNext: noop,
      onAgain: noop,
      onChoose: noop,
      onMenu: noop,
    });

    this.countdown = new Text({ text: '', style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 140, fontWeight: '700', fill: COLORS.margin } });
    this.countdown.anchor.set(0.5);
    this.countdown.position.set(WORLD_WIDTH / 2, WORLD_HEIGHT / 2 + 40);
    this.waiting = new Text({ text: '', style: { fontFamily: TEXT_FONT, fontSize: 16, fill: COLORS.inkLight } });
    this.waiting.anchor.set(0.5, 1);
    this.waiting.position.set(WORLD_WIDTH / 2, WORLD_HEIGHT - 8);
    this.roster.position.set(WORLD_WIDTH - 24, 44);
    // Leave, in the corner while typing (M44), as Escape does.
    this.leave = cornerButton({ label: t('race.leave'), icon: 'leave', onTap: () => this.actions.onLobby() }, WORLD_WIDTH - 16, WORLD_HEIGHT - 8);
    this.root.addChild(this.page.root, this.roster, this.countdown, this.waiting, this.result, this.leave);
  }

  react(test: FairCopy, events: FairCopyEvent[]): void {
    this.page.react(test, events);
  }

  /**
   * @param now performance.now(), for the page.
   * @param untilStart ms until "Go" (negative once started).
   * @param teammates where each teammate's caret is drawn this frame.
   */
  sync(test: FairCopy, now: number, untilStart: number, frameMs: number, racers: readonly Racer[], teammates: readonly TeammateShown[], over: boolean, note: string | null): void {
    this.page.setTeammates(over ? [] : teammates);
    this.page.sync(test, now, frameMs);
    this.syncRoster(racers);

    // 3, 2, 1, then "Go!" for a moment.
    if (untilStart > 0) {
      this.countdown.text = String(Math.ceil(untilStart / 1000));
      this.countdown.alpha = 1;
      this.countdown.scale.set(this.reducedMotion ? 1 : 1 + 0.25 * ((untilStart % 1000) / 1000));
    } else if (untilStart > -700) {
      this.countdown.text = t('race.go');
      this.countdown.alpha = this.reducedMotion ? 1 : 1 + untilStart / 700;
      this.countdown.scale.set(1);
    } else {
      this.countdown.text = '';
    }

    const done = test.finishedAt !== null;
    this.leave.visible = !over;
    this.waiting.text = untilStart > 0 ? (note ?? t('race.getReady')) : done && !over ? t('race.waitingForOthers') : over ? '' : t('race.footer');

    if (over) {
      if (!this.card) this.buildCard(racers, test);
      this.cardMs += frameMs;
      const pop = this.reducedMotion ? 1 : outCubic(Math.min(1, this.cardMs / 260));
      this.card!.alpha = pop;
      this.card!.scale.set(0.92 + 0.08 * pop);
    }
  }

  /** Right-aligned, one row per teammate; rebuilt only when a place or a leaver changes. */
  private syncRoster(racers: readonly Racer[]): void {
    const order = standings({ test: this.test, racers: [...racers] }).filter((r) => r.result);
    const rows = this.laneInfo
      .filter((l) => !l.you)
      .map((lane) => {
        const racer = racers.find((r) => r.id === lane.id);
        const place = racer?.result && this.test.kind === 'passage' ? order.indexOf(racer) + 1 : null;
        return { lane, place, left: racer?.left ?? false };
      });
    const key = rows.map((r) => `${r.lane.id}:${r.place}:${r.left}`).join(',');
    if (key === this.rosterKey) return;
    this.rosterKey = key;
    for (const child of this.roster.removeChildren()) child.destroy({ children: true });
    rows.forEach(({ lane, place, left }, i) => {
      const row = new Container();
      const label = new Text({
        text: left ? `${lane.name} · ${t('race.left')}` : place !== null ? `${lane.name} · ${placeText(place)}` : lane.name,
        style: { fontFamily: TEXT_FONT, fontSize: 15, fontWeight: '600', fill: COLORS.inkLight },
      });
      label.anchor.set(1, 0.5);
      const dot = new Graphics().circle(-label.width - 12, 0, 6).fill(badgeColor(lane.badge));
      row.addChild(dot, label);
      row.alpha = left ? 0.5 : 1;
      row.y = i * 22;
      this.roster.addChild(row);
    });
  }

  private buildCard(racers: readonly Racer[], test: FairCopy): void {
    const backdrop = new Graphics().rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT).fill({ color: COLORS.desk, alpha: 0.35 });
    const card = new Container();
    const cx = WORLD_WIDTH / 2;
    const left = (WORLD_WIDTH - CARD_WIDTH) / 2;
    const parts: Container[] = [];
    let y = PAD;
    const timed = this.test.kind === 'timed';
    const title = new Text({
      text: timed ? t('fairCopy.card.timeUp') : t('race.card.title'),
      style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 50, fontWeight: '700', fill: COLORS.ink },
    });
    title.anchor.set(0.5, 0);
    title.position.set(cx, y);
    parts.push(title);
    y += title.height + 12;

    const length = [...test.text].length;
    const ranked = standings({ test: this.test, racers: [...racers] });
    ranked.forEach((racer, i) => {
      const lane = this.laneInfo.find((l) => l.id === racer.id);
      if (!lane) return;
      const row = new Container();
      const h = 44;
      const place = new Text({
        text: racer.result ? placeText(i + 1) : '–',
        style: { fontFamily: DISPLAY_FONT, padding: DISPLAY_PADDING, fontSize: 30, fontWeight: '700', fill: i === 0 && racer.result ? COLORS.margin : COLORS.ink },
      });
      place.anchor.set(0, 0.5);
      place.position.set(left + PAD, h / 2);
      const dot = new Graphics().circle(left + PAD + 70, h / 2, 9).fill(badgeColor(lane.badge));
      const name = new Text({
        text: lane.you ? t('race.you', { name: lane.name }) : lane.name,
        style: { fontFamily: TEXT_FONT, fontSize: 19, fontWeight: lane.you ? '700' : '600', fill: COLORS.ink },
      });
      name.anchor.set(0, 0.5);
      name.position.set(left + PAD + 88, h / 2);
      const r = racer.result;
      const wpm = r ? formatNumber(Math.round(r.netWpm)) : '';
      const accuracy = r ? formatNumber(Math.round(r.accuracy * 100)) : '';
      const stats = new Text({
        text: r
          ? timed
            ? t('race.card.statsTimed', { wpm, accuracy })
            : t('race.card.stats', { wpm, accuracy, time: formatClock(r.ms) })
          : racer.left
            ? t('race.left')
            : timed
              ? '–'
              : t('race.card.unfinished', { percent: formatNumber(Math.round((racer.at / Math.max(1, length)) * 100)) }),
        style: { fontFamily: TEXT_FONT, fontSize: 16, fill: COLORS.inkLight },
      });
      stats.anchor.set(1, 0.5);
      stats.position.set(left + CARD_WIDTH - PAD, h / 2);
      const rule = new Graphics().moveTo(left + PAD, h).lineTo(left + CARD_WIDTH - PAD, h).stroke({ width: 1, color: COLORS.rule });
      row.addChild(rule, place, dot, name, stats);
      row.y = y;
      parts.push(row);
      y += h;
    });
    y += 18;

    // Every action is a button, with its key, like the game's cards (M44).
    const buttons = new Container();
    const buttonsHeight = layoutButtons(
      buttons,
      this.isHost
        ? [
            { label: t('race.card.again'), icon: 'flag', primary: true, onTap: () => this.actions.onAgain?.() },
            { label: t('race.card.lobby'), icon: 'home', onTap: () => this.actions.onLobby() },
          ]
        : [{ label: t('race.card.leave'), icon: 'home', onTap: () => this.actions.onLobby() }],
      CARD_WIDTH - PAD * 2,
    );
    buttons.position.set(cx, y);
    parts.push(buttons);
    y += buttonsHeight + 10;
    if (!this.isHost) {
      const note = new Text({ text: t('race.card.waitingForHost'), style: { fontFamily: TEXT_FONT, fontSize: 15, fill: COLORS.pencil } });
      note.anchor.set(0.5, 0);
      note.position.set(cx, y);
      parts.push(note);
      y += note.height + 4;
    }
    y += PAD - 8;

    const bg = new Graphics()
      .roundRect(left + 6, 8, CARD_WIDTH, y, 14)
      .fill({ color: COLORS.desk, alpha: 0.25 })
      .roundRect(left, 0, CARD_WIDTH, y, 14)
      .fill(COLORS.paper)
      .stroke({ width: 2, color: COLORS.ink });
    card.addChild(bg, ...parts);
    card.pivot.set(cx, y / 2);
    card.position.set(cx, (WORLD_HEIGHT - y) / 2 + y / 2);
    this.card = card;
    this.result.addChild(backdrop, card);
  }
}
