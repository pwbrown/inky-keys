/**
 * L-Ink (REQUIREMENTS §13e, §13f): start or join a party with players on the
 * same network. There's no server, so joining takes two scans: the guest
 * scans the host's QR code, then the host scans the guest's answer. Copying
 * the link or code is the backup for a device with no camera.
 *
 * The party lives in the open tab, not this dialog: closing it keeps the
 * party, and the top-bar button opens it again.
 */
import './dialog.css';
import './lInk.css';
import { HandshakeError, decodeHandshake, type HandshakeKind } from '../core/net/handshake';
import { MAX_GUESTS, busyGuests, guestsIn, type Activity, type Lobby, type PlayerStatus } from '../core/net/lobby';
import { formatList, formatNumber, t, type MessageKey } from '../i18n';
import type { Badge } from '../storage/profiles';
import { BADGES } from '../storage/profiles';
import { takeRelayedAnswers } from '../net/answerRelay';
import { GuestGame, type GuestEnd } from '../net/guest';
import { HostGame } from '../net/host';
import { PeerError, answerInvite, peersSupported } from '../net/peer';
import { scanCodes, scanSupported } from '../net/scan';
import { encodeQr, qrSvg } from '../core/qr';
import { badgeSvg, artElement } from './art';
import { h, trapFocus } from './dom';

export type Party = { host: HostGame } | { guest: GuestGame };

export interface LInkOptions {
  me: { name: string; badge: Badge };
  /** e.g. "2.39.0". */
  app: string;
  /** A guest's name fit to show (cleaned, through the word filter), or a stand-in. */
  nameFor(sent: string, seat: number): string;
  /** The link that carries a code: `#join=` for the host's, `#answer=` for a guest's. */
  linkFor(kind: 'join' | 'answer', code: string): string;
  /** The party this tab is in, if any. */
  party: Party | null;
  /** Opened from a join link: go straight to joining with this code. */
  joinCode?: string;
  /** An answer link opened in a tab that isn't the hosting one. */
  strayAnswer?: string;
  /** The hosting tab in this browser took that answer, so this tab can be closed. */
  answerRelayed?: boolean;
  /** The party ended while the dialog was closed (or a race was on). */
  ended?: GuestEnd;
  /** This tab started, joined, left or ended a party. */
  onParty(party: Party | null): void;
  /** The host pressed Start: the dialog closes and the race begins. */
  onHostRace(host: HostGame): void;
  onClose(): void;
}

type View =
  | { v: 'choose' }
  | { v: 'party' }
  /** The host pressed Start while someone was busy: the race starts once everyone's free. */
  | { v: 'waiting' }
  | { v: 'adding'; code: string | null }
  | { v: 'joinScan' }
  | { v: 'joinAnswer'; code: string }
  | { v: 'joined' }
  | { v: 'ended'; why: GuestEnd }
  | { v: 'stray'; code: string };

const END_MESSAGES: Record<GuestEnd, MessageKey> = {
  hostLeft: 'together.end.hostLeft',
  lost: 'together.end.lost',
  version: 'together.end.version',
  full: 'together.end.full',
  removed: 'together.end.removed',
};

const ACTIVITY_NAMES: Record<Activity, MessageKey> = {
  practice: 'menu.practice',
  apprentice: 'menu.apprentice',
  accents: 'menu.apprentice',
  daily: 'menu.daily',
  speedTest: 'menu.fairCopy',
};

/** What a player is doing, as the party list shows it (M42). */
export function statusText(status: PlayerStatus): string {
  if (status.s === 'racing') return t('together.status.racing');
  if (status.s === 'menu') return t(status.free ? 'together.status.menu' : 'together.status.busyMenu');
  const mode = t(ACTIVITY_NAMES[status.mode]);
  return status.page === null ? mode : t('together.status.page', { mode, page: formatNumber(status.page) });
}

/** Changes worth redrawing a screen for: who's in and what they're doing (not ping times). */
const partyKey = (lobby: Lobby) => lobby.players.map((p) => `${p.id}:${JSON.stringify(p.status)}`).join('|');

/** What to tell the player about a failed step. */
function problemMessage(error: unknown, expecting: HandshakeKind): string {
  if (error instanceof HandshakeError) {
    if (error.problem === 'empty') return t('together.error.empty');
    if (error.problem === 'version') return t('together.error.version');
    return t('together.error.damaged');
  }
  if (error instanceof PeerError) {
    if (error.problem === 'wrongKind') return t(expecting === 'answer' ? 'together.error.notReply' : 'together.error.notInvite');
    if (error.problem === 'unsupported') return t('together.unsupported');
  }
  return t('together.error.unreachable');
}

export function openLInk(host: HTMLElement, options: LInkOptions): { close(): void } {
  const previousFocus = document.activeElement as HTMLElement | null;
  let party = options.party;
  const hostGame = () => (party && 'host' in party ? party.host : null);
  const guestGame = () => (party && 'guest' in party ? party.guest : null);

  let view: View = options.strayAnswer
    ? { v: 'stray', code: options.strayAnswer }
    : options.ended
      ? { v: 'ended', why: options.ended }
      : hostGame()
        ? { v: 'party' }
        : guestGame()
          ? { v: 'joined' }
          : { v: 'choose' };
  let cancelJoin: (() => void) | null = null;
  let stopRelay: (() => void) | null = null;
  let stopScan: (() => void) | null = null;
  /** Listeners on the party, dropped when the dialog closes (the party carries on). */
  let unlisten: (() => void)[] = [];
  let closed = false;
  let partyShape = '';

  const body = h('div', { className: 'pt-body' });
  const status = h('p', { className: 'sd-status pt-status', role: 'status', 'aria-live': 'polite' });
  const say = (text: string) => {
    status.textContent = text;
  };

  const stopScanning = () => {
    stopScan?.();
    stopScan = null;
  };

  const show = (next: View, focus = true) => {
    view = next;
    render(focus);
  };

  // ---- Pieces ----------------------------------------------------------

  /** A code for the other device: a big QR code of its link, with copying as the backup. */
  const codeBox = (code: string, kind: 'join' | 'answer') => {
    const link = options.linkFor(kind, code);
    const codeText = h('code', { className: 'pt-code', 'aria-label': t('together.codeLabel') }, [code]);
    const copy = async (text: string, done: MessageKey) => {
      try {
        await navigator.clipboard.writeText(text);
        say(t(done));
      } catch {
        // No clipboard: show the code selected, so it can be copied by hand.
        backup.open = true;
        const range = document.createRange();
        range.selectNodeContents(codeText);
        getSelection()?.removeAllRanges();
        getSelection()?.addRange(range);
        say(t('together.copyByHand'));
      }
    };
    const backup = h('details', { className: 'pt-backup' }, [
      h('summary', {}, [t('together.noCamera')]),
      h('div', { className: 'tc-actions pt-actions' }, [
        h('button', { type: 'button', className: 'tc-secondary', 'data-id': 'copy-link', onClick: () => void copy(link, 'together.copiedLink') }, [
          t('together.copyLink'),
        ]),
        h('button', { type: 'button', className: 'tc-secondary', 'data-id': 'copy-code', onClick: () => void copy(code, 'together.copiedCode') }, [
          t('together.copyCode'),
        ]),
      ]),
      codeText,
    ]);
    // The QR code holds the whole link, so a phone's camera app can open it straight away.
    return h('div', { className: 'pt-send' }, [
      h('figure', { className: 'pt-qr' }, [artElement(qrSvg(encodeQr(link), t('together.qrLabel')), 'pt-qr-code')]),
      backup,
    ]);
  };

  /** Reads the other device's code: Scan (the camera) first, pasting as the backup. */
  const readBox = (expecting: HandshakeKind, onCode: (code: string) => Promise<void>) => {
    const input = h('input', {
      type: 'text',
      className: 'tc-name pt-paste',
      'data-id': 'paste',
      autocomplete: 'off',
      spellcheck: 'false',
      'aria-label': t(expecting === 'answer' ? 'together.pasteReply' : 'together.pasteInvite'),
      placeholder: t('together.pastePlaceholder'),
    });
    const connect = h('button', { type: 'submit', className: 'tc-secondary', 'data-id': 'connect' }, [t('together.connect')]);
    let busy = false;
    const submit = async () => {
      if (busy) return;
      busy = true;
      scanOff();
      connect.disabled = true;
      say(t('together.connecting'));
      try {
        await onCode(input.value);
      } catch (error) {
        if (!closed) say(problemMessage(error, expecting));
      } finally {
        busy = false;
        connect.disabled = false;
      }
    };
    const video = h('video', { className: 'pt-camera', 'aria-label': t('together.cameraLabel') });
    const camera = h('div', { className: 'pt-scan', hidden: true }, [video]);
    const scanOff = () => {
      stopScanning();
      camera.hidden = true;
      scan?.setAttribute('aria-pressed', 'false');
      if (scan) scan.textContent = t('together.scan');
    };
    let wrongSaid = false;
    const scan = scanSupported()
      ? h('button', {
          type: 'button',
          className: 'tc-primary pt-scan-btn',
          'data-id': 'scan',
          'data-autofocus': true,
          'aria-pressed': 'false',
          onClick: async () => {
            if (stopScan) {
              scanOff();
              say('');
              return;
            }
            camera.hidden = false;
            wrongSaid = false;
            say(t('together.scanning'));
            try {
              const scanning = await scanCodes(video, (text) => {
                try {
                  const handshake = decodeHandshake(text);
                  if (handshake.kind !== expecting) {
                    if (!wrongSaid) say(t(expecting === 'answer' ? 'together.error.notReply' : 'together.error.notInvite'));
                    wrongSaid = true;
                    return;
                  }
                  input.value = text;
                  void submit();
                } catch {
                  // Some other QR code, or a misread: keep looking.
                }
              });
              if (closed || camera.hidden || !camera.isConnected) return scanning.stop();
              stopScan = scanning.stop;
              scan!.setAttribute('aria-pressed', 'true');
              scan!.textContent = t('together.stopScan');
            } catch {
              camera.hidden = true;
              say(t('together.error.camera'));
            }
          },
        }, [t('together.scan')])
      : null;
    const form = h(
      'form',
      {
        className: 'tc-save pt-receive',
        onSubmit: (event) => {
          event.preventDefault();
          void submit();
        },
      },
      [input, connect],
    );
    if (!scan) input.dataset.autofocus = '';
    return h('div', { className: 'pt-read' }, [
      scan ? h('div', { className: 'pt-scan-row' }, [scan]) : null,
      camera,
      h('p', { className: 'pt-or' }, [t(scan ? 'together.orPaste' : 'together.paste')]),
      form,
    ]);
  };

  const partyList = (lobby: Lobby, you: string, canRemove: boolean) =>
    h(
      'ul',
      { className: 'pt-lobby', 'aria-label': t('together.players') },
      lobby.players.map((p) => {
        const badge = (BADGES as readonly string[]).includes(p.badge) ? (p.badge as Badge) : 'ink';
        const notes = [p.host ? t('together.hostTag') : null, p.id === you ? t('together.youTag') : null].filter(Boolean).join(' · ');
        return h('li', { className: 'pt-player' }, [
          artElement(badgeSvg(badge), 'pt-badge'),
          h('span', { className: 'pt-name' }, [p.name]),
          notes ? h('span', { className: 'pt-note' }, [notes]) : null,
          h('span', { className: `pt-status-tag${p.host || p.status.s === 'menu' && p.status.free ? '' : ' pt-busy'}` }, [statusText(p.status)]),
          p.rttMs !== null ? h('span', { className: 'pt-rtt' }, [t('together.rtt', { ms: p.rttMs })]) : null,
          canRemove && !p.host
            ? h('button', {
                type: 'button',
                className: 'pt-remove',
                'data-id': `remove-${p.id}`,
                'aria-label': t('together.removeName', { name: p.name }),
                onClick: () => {
                  hostGame()?.remove(p.id);
                  say(t('together.removed', { name: p.name }));
                },
              }, [t('together.remove')])
            : null,
        ]);
      }),
    );

  /** Pings only redraw the list, so a half-pasted code or the camera isn't disturbed. */
  const refreshList = () => {
    const list = body.querySelector('.pt-lobby');
    const game = hostGame();
    const guest = guestGame();
    if (list && game) list.replaceWith(partyList(game.lobby, 'host', true));
    else if (list && guest?.lobby) list.replaceWith(partyList(guest.lobby, guest.you ?? '', false));
  };

  const step = (n: number, text: string) => h('h3', { className: 'pt-step' }, [h('span', { className: 'pt-step-n' }, [String(n)]), text]);

  const button = (id: string, label: string, onClick: () => void, primary = false) =>
    h('button', { type: 'button', className: primary ? 'tc-primary' : 'tc-secondary', 'data-id': id, onClick }, [label]);

  // ---- Hosting ---------------------------------------------------------

  const listenToHost = (game: HostGame) => {
    partyShape = partyKey(game.lobby);
    unlisten.push(
      game.onChange((lobby) => {
        if (closed) return;
        if (view.v === 'waiting') return checkWaiting();
        // Someone joining, leaving or getting busy changes what's offered; a ping only changes the list.
        const shape = partyKey(lobby);
        if (shape !== partyShape && view.v === 'party') {
          partyShape = shape;
          render(false);
        } else {
          partyShape = shape;
          refreshList();
        }
      }),
    );
  };

  const startRace = (game: HostGame) => {
    close();
    options.onHostRace(game);
  };

  /** Start when everyone's free: wait (busy guests are asked to join when their page ends), then go. */
  const waitForEveryone = () => {
    const game = hostGame();
    if (!game) return;
    game.setWaiting(true);
    show({ v: 'waiting' });
    checkWaiting();
  };

  const stopWaiting = () => {
    hostGame()?.setWaiting(false);
    show({ v: 'party' });
  };

  const checkWaiting = () => {
    const game = hostGame();
    if (!game || view.v !== 'waiting') return;
    if (guestsIn(game.lobby) === 0) return stopWaiting();
    if (busyGuests(game.lobby).length === 0) return startRace(game);
    // Who's still busy may have changed.
    const keep = body.querySelector('.pt-waiting');
    keep?.replaceWith(waitingLine(game.lobby));
    refreshList();
  };

  const waitingLine = (lobby: Lobby) =>
    h('p', { className: 'tc-intro pt-waiting', role: 'status' }, [
      t('together.waitingFor', { names: formatList(busyGuests(lobby).map((p) => p.name)) }),
    ]);

  const startParty = () => {
    const game = new HostGame({ me: options.me, app: options.app, nameFor: options.nameFor });
    party = { host: game };
    options.onParty(party);
    listenToHost(game);
    void addPlayer();
  };

  /** The guided step: one new player at a time. */
  const addPlayer = async () => {
    const game = hostGame();
    if (!game || closed) return;
    if (game.full) return show({ v: 'party' });
    show({ v: 'adding', code: null });
    say('');
    stopRelay ??= takeRelayedAnswers((code) => void admit(code).catch((error) => say(problemMessage(error, 'answer'))));
    try {
      const code = await game.invite();
      if (closed || view.v !== 'adding') return;
      show({ v: 'adding', code }, false);
    } catch (error) {
      say(problemMessage(error, 'answer'));
    }
  };

  const stopAdding = () => {
    stopRelay?.();
    stopRelay = null;
    hostGame()?.cancelInvite();
  };

  const admit = async (answer: string) => {
    const game = hostGame();
    if (!game || view.v !== 'adding') return;
    const before = new Set(game.lobby.players.map((p) => p.id));
    try {
      await game.admit(answer);
    } catch (error) {
      // A connection that failed can't be retried: make a fresh invite.
      if (error instanceof PeerError) await addPlayer();
      throw error;
    }
    const joined = game.lobby.players.find((p) => !before.has(p.id));
    stopAdding();
    show({ v: 'party' });
    say(joined ? t('together.joined', { name: joined.name }) : t('together.refused'));
  };

  const endParty = () => {
    stopAdding();
    hostGame()?.close();
    party = null;
    options.onParty(null);
    show({ v: 'choose' });
    say(t('together.partyEnded'));
  };

  // ---- Joining ---------------------------------------------------------

  const listenToGuest = (game: GuestGame) => {
    unlisten.push(
      game.onChange(() => {
        if (closed) return;
        if (view.v !== 'joined') {
          show({ v: 'joined' });
          say(t('together.inLobby'));
        } else {
          // The joined screen is just the list, so redrawing that covers joins, leaves and statuses.
          refreshList();
        }
      }),
      game.onEnd((why) => {
        if (closed) return;
        party = null;
        show({ v: 'ended', why });
      }),
    );
  };

  const join = async (offer: string) => {
    cancelJoin?.();
    const joining = await answerInvite(offer);
    cancelJoin = joining.cancel;
    show({ v: 'joinAnswer', code: joining.code });
    say(t('together.waitingForHost'));
    try {
      const peer = await joining.connected;
      if (closed) return peer.close();
      cancelJoin = null;
      const game = new GuestGame(peer, options.me, options.app);
      party = { guest: game };
      options.onParty(party);
      listenToGuest(game);
    } catch {
      if (closed) return;
      show({ v: 'joinScan' });
      say(t('together.error.unreachable'));
    }
  };

  const leaveParty = () => {
    guestGame()?.leave();
    party = null;
    options.onParty(null);
    show({ v: 'choose' });
    say(t('together.left'));
  };

  // ---- Screens ---------------------------------------------------------

  const screens: Record<View['v'], () => (HTMLElement | null)[]> = {
    choose: () =>
      peersSupported()
        ? [
            h('p', { className: 'tc-intro' }, [t('together.intro')]),
            h('div', { className: 'pt-choices' }, [
              h('button', { type: 'button', className: 'tc-primary pt-choice', 'data-id': 'host', 'data-autofocus': true, onClick: startParty }, [
                h('strong', {}, [t('together.host')]),
                h('span', {}, [t('together.hostDetail', { n: MAX_GUESTS })]),
              ]),
              h('button', { type: 'button', className: 'tc-secondary pt-choice', 'data-id': 'join', onClick: () => show({ v: 'joinScan' }) }, [
                h('strong', {}, [t('together.join')]),
                h('span', {}, [t('together.joinDetail')]),
              ]),
            ]),
            h('p', { className: 'tc-intro pt-privacy' }, [t('together.privacy')]),
          ]
        : [h('p', { className: 'sd-message' }, [t('together.unsupported')])],

    party: () => {
      const game = hostGame();
      if (!game) return [];
      const guests = guestsIn(game.lobby);
      return [
        partyList(game.lobby, 'host', true),
        h('div', { className: 'pt-party-actions' }, [
          game.full
            ? h('p', { className: 'pt-note' }, [t('together.full')])
            : button('add', t('together.add'), () => void addPlayer(), guests === 0),
          guests > 0 && busyGuests(game.lobby).length === 0 ? button('start', t('together.start'), () => startRace(game), true) : null,
          guests > 0 && busyGuests(game.lobby).length > 0 ? button('start-when-free', t('together.startWhenFree'), waitForEveryone, true) : null,
          guests > 0 && busyGuests(game.lobby).length > 0 ? button('start-anyway', t('together.startAnyway'), () => startRace(game)) : null,
        ]),
        h('p', { className: 'tc-intro' }, [
          t(guests === 0 ? 'together.needPlayers' : busyGuests(game.lobby).length > 0 ? 'together.someBusy' : 'together.readyToRace'),
        ]),
        h('p', { className: 'pt-leave' }, [button('end', t('together.end'), endParty)]),
      ];
    },

    waiting: () => {
      const game = hostGame();
      if (!game) return [];
      return [
        partyList(game.lobby, 'host', true),
        waitingLine(game.lobby),
        h('p', { className: 'tc-intro' }, [t('together.waitingNote')]),
        h('div', { className: 'pt-party-actions' }, [
          button('start-anyway', t('together.startAnyway'), () => startRace(game), true),
          button('cancel-wait', t('together.cancelAdd'), stopWaiting),
        ]),
      ];
    },

    adding: () => {
      const game = hostGame();
      if (!game || view.v !== 'adding') return [];
      return [
        h('h3', { className: 'pt-adding' }, [t('together.adding', { n: guestsIn(game.lobby) + 1, max: MAX_GUESTS })]),
        h('p', { className: 'tc-intro' }, [t('together.twoScans')]),
        h('div', { className: 'pt-steps' }, [
          h('section', { className: 'pt-step-box' }, [
            step(1, t('together.hostStep1')),
            view.code === null ? h('p', { className: 'sd-message' }, [t('together.making')]) : codeBox(view.code, 'join'),
          ]),
          h('section', { className: 'pt-step-box' }, [step(2, t('together.hostStep2')), readBox('answer', admit)]),
        ]),
        h('p', { className: 'pt-leave' }, [
          button('cancel-add', t('together.cancelAdd'), () => {
            stopAdding();
            show({ v: 'party' });
          }),
        ]),
      ];
    },

    joinScan: () => [
      h('p', { className: 'tc-intro' }, [t('together.twoScansGuest')]),
      step(1, t('together.joinStep1')),
      readBox('offer', join),
      h('p', { className: 'tc-intro pt-privacy' }, [t('together.privacy')]),
    ],

    joinAnswer: () => (view.v === 'joinAnswer' ? [step(2, t('together.joinStep2')), codeBox(view.code, 'answer')] : []),

    joined: () => {
      const game = guestGame();
      if (!game?.lobby || !game.you) return [];
      return [
        partyList(game.lobby, game.you, false),
        h('p', { className: 'tc-intro' }, [t('together.waitingToStart')]),
        h('p', { className: 'pt-leave' }, [button('leave', t('together.leave'), leaveParty)]),
      ];
    },

    ended: () => (view.v === 'ended' ? [h('p', { className: 'sd-message' }, [t(END_MESSAGES[view.why])])] : []),

    stray: () =>
      view.v !== 'stray'
        ? []
        : options.answerRelayed
          ? [h('p', { className: 'sd-message' }, [t('together.relayed')])]
          : [h('p', { className: 'tc-intro' }, [t('together.stray')]), codeBox(view.code, 'answer')],
  };

  function render(focus = true) {
    // The camera's video is about to be replaced.
    stopScanning();
    const focused = body.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.id : undefined;
    const typed = body.querySelector<HTMLInputElement>('.pt-paste')?.value ?? '';
    body.replaceChildren(...screens[view.v]().filter((el): el is HTMLElement => el !== null));
    // Keep a half-pasted code across redraws.
    const paste = body.querySelector<HTMLInputElement>('.pt-paste');
    if (paste && !focus) paste.value = typed;
    const restore = focused ? body.querySelector<HTMLElement>(`[data-id="${focused}"]`) : null;
    if (restore) restore.focus({ preventScroll: true });
    else if (focus || body.contains(document.activeElement) === false)
      (body.querySelector<HTMLElement>('[data-autofocus]') ?? body.querySelector<HTMLElement>('button, input') ?? closeButton).focus({ preventScroll: true });
  }

  // ---- Dialog ----------------------------------------------------------

  const closeButton = h('button', { type: 'button', className: 'tc-secondary', 'data-id': 'close', onClick: () => close() }, [t('together.close')]);
  const panel = h('div', { className: 'tc-panel sd-panel pt-panel' }, [
    h('header', {}, [
      h('h2', { id: 'pt-title' }, [t('together.title'), h('span', { className: 'beta-badge' }, [t('together.beta')])]),
      h('p', { className: 'tc-intro pt-beta' }, [t('together.betaNote')]),
    ]),
    body,
    status,
    h('footer', {}, [h('div', { className: 'tc-actions' }, [closeButton])]),
  ]);
  const root = h('div', { className: 'dialog play-together', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pt-title' }, [panel]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      trapFocus(root, event);
    }
  };

  /** Closes the dialog. The party carries on; a half-finished join or invite doesn't. */
  function close() {
    if (closed) return;
    closed = true;
    stopScanning();
    stopAdding();
    if (view.v === 'waiting') hostGame()?.setWaiting(false);
    cancelJoin?.();
    for (const stop of unlisten) stop();
    unlisten = [];
    root.removeEventListener('keydown', onKeyDown);
    root.remove();
    previousFocus?.focus?.();
    options.onClose();
  }

  root.addEventListener('keydown', onKeyDown);
  host.append(root);
  const startHost = hostGame();
  const startGuest = guestGame();
  if (startHost) listenToHost(startHost);
  if (startGuest) listenToGuest(startGuest);
  render();
  if (options.joinCode && !party) {
    show({ v: 'joinScan' });
    const input = body.querySelector<HTMLInputElement>('.pt-paste');
    if (input) input.value = options.joinCode;
    void join(options.joinCode).catch((error) => say(problemMessage(error, 'offer')));
  } else if (options.joinCode) {
    say(t('together.alreadyIn'));
  }
  return { close };
}
