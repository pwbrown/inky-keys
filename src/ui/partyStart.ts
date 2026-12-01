/**
 * Starting a party game from a mode's own menu (milestone 45): the host
 * picked With party in the Speed Test (or Free Play) menu. If every guest is
 * free it starts straight away; if some are busy, the host can wait for them
 * (they're asked to join when their page ends, and it starts once everyone's
 * free) or start without them. This used to be the L-Ink dialog's Start.
 */
import { busyGuests, guestsIn, type Lobby } from '../core/net/lobby';
import { formatList, t } from '../i18n';
import type { HostGame } from '../net/host';
import { openChoiceDialog } from './choiceDialog';

export interface PartyStartOptions {
  /** Start the game for everyone in the party. */
  start(): void;
  /** The host's own game, solo, if everyone left while waiting. */
  alone?(): void;
  /** A dialog opened or closed (main.ts keeps the game's keys away while one is open). */
  onDialog(open: boolean): void;
}

const busyNames = (lobby: Lobby) => formatList(busyGuests(lobby).map((p) => p.name));

/** Starts now, or asks how to start when someone's busy. */
export function startTogether(container: HTMLElement, host: HostGame, options: PartyStartOptions): void {
  if (guestsIn(host.lobby) === 0) return options.alone?.() ?? options.start();
  if (busyGuests(host.lobby).length === 0) return options.start();

  let dialog: { close(): void } | null = null;
  let stop: (() => void) | null = null;
  const finish = (then: () => void) => {
    stop?.();
    stop = null;
    host.setWaiting(false);
    dialog?.close();
    dialog = null;
    then();
  };
  const open = (waiting: boolean) => {
    dialog?.close();
    options.onDialog(true);
    dialog = openChoiceDialog(container, {
      title: t(waiting ? 'together.waitingTitle' : 'together.someBusyTitle'),
      lines: waiting
        ? [t('together.waitingFor', { names: busyNames(host.lobby) }), t('together.waitingNote')]
        : [t('together.someBusyNames', { names: busyNames(host.lobby) })],
      choices: waiting
        ? [
            { id: 'start-anyway', label: t('together.startAnyway'), primary: true, onPick: () => finish(options.start) },
            { id: 'cancel-wait', label: t('together.cancelAdd'), onPick: () => finish(() => {}) },
          ]
        : [
            { id: 'start-when-free', label: t('together.startWhenFree'), primary: true, onPick: () => wait() },
            { id: 'start-anyway', label: t('together.startAnyway'), onPick: () => finish(options.start) },
            { id: 'cancel', label: t('together.cancelAdd'), onPick: () => finish(() => {}) },
          ],
      onClose: () => options.onDialog(false),
    });
  };
  const wait = () => {
    host.setWaiting(true);
    let names = busyNames(host.lobby);
    stop = host.onChange((lobby) => {
      if (guestsIn(lobby) === 0) return finish(options.alone ?? (() => {}));
      if (busyGuests(lobby).length === 0) return finish(options.start);
      // Who's still busy changed: say so.
      const now = busyNames(lobby);
      if (now !== names) {
        names = now;
        open(true);
      }
    });
    // Choosing closes the first card; open the waiting one after it.
    queueMicrotask(() => {
      if (stop) open(true);
    });
  };
  open(false);
}
