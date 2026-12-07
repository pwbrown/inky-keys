/**
 * "You unlocked something!": shown when a page's ink raises the player's
 * level and unlocks new pens, inks or paper. Each new thing is shown as a
 * picture, with a button to start using it straight away.
 */
import './dialog.css';
import './unlock.css';
import { GAME_CONFIG } from '../core/config';
import type { CosmeticSlot } from '../core/rewards';
import { t, type MessageKey } from '../i18n';
import { artElement, cosmeticSvg } from './art';
import { h, trapFocus } from './dom';

export interface UnlockedItem {
  slot: CosmeticSlot;
  item: string;
}

export interface UnlockDialogOptions {
  /** New level and rank name, if the player levelled up. */
  levelUp: { level: number; rank: string } | null;
  items: UnlockedItem[];
  /** Whether an item is the one equipped now. */
  isEquipped(item: UnlockedItem): boolean;
  onEquip(item: UnlockedItem): void;
  onClose(): void;
}

/**
 * After "Use it now" on item `index`: the next item not in use yet, to move
 * on to, or null when there's none left and the dialog should close. With one
 * item, using it closes the dialog straight away (a second press, or finding
 * "Keep going", was a step too many for a beginner).
 */
export function nextAfterEquip(index: number, inUse: readonly boolean[]): number | null {
  for (let i = index + 1; i < inUse.length; i++) if (!inUse[i]) return i;
  return null;
}

export function openUnlockDialog(host: HTMLElement, options: UnlockDialogOptions): { close(): void } {
  const previousFocus = document.activeElement as HTMLElement | null;
  const buttons: HTMLButtonElement[] = [];

  const card = (unlocked: UnlockedItem, index: number) => {
    const name = t(`${unlocked.slot}.${unlocked.item}` as MessageKey);
    const slot = t(`desk.${unlocked.slot}` as MessageKey);
    const button = h('button', { type: 'button', className: 'tc-primary ul-equip' }, []);
    const art = artElement(cosmeticSvg(unlocked.slot, unlocked.item), `ul-art ul-art-${unlocked.slot}`);
    // The button says what it does for this kind of thing ("Write with this pen"): the persona
    // walkthrough's child never pressed a plain "Use it now", and asked what it did.
    const equip = t(`unlock.equip.${unlocked.slot}` as MessageKey);
    const sync = () => {
      const on = options.isEquipped(unlocked);
      button.textContent = on ? t('unlock.equipped') : equip;
      button.setAttribute('aria-pressed', String(on));
      button.setAttribute('aria-label', `${on ? t('unlock.equipped') : equip}: ${name}`);
    };
    button.addEventListener('click', () => {
      // A press while the last one is still showing does nothing.
      if (showing) return;
      options.onEquip(unlocked);
      for (const s of syncs) s();
      // Show that it took ("Using it ✓", the picture pops), then move on or close.
      art.classList.remove('ul-art-on');
      void art.offsetWidth;
      art.classList.add('ul-art-on');
      showing = true;
      window.setTimeout(() => {
        showing = false;
        if (closed) return;
        const next = nextAfterEquip(index, options.items.map((item) => options.isEquipped(item)));
        if (next === null) close();
        else buttons[next]?.focus();
      }, GAME_CONFIG.menu.equipShowMs);
    });
    buttons.push(button);
    syncs.push(sync);
    sync();
    return h('li', { className: 'ul-card' }, [
      art,
      h('span', { className: 'ul-slot' }, [slot]),
      h('strong', { className: 'ul-name' }, [name]),
      button,
    ]);
  };
  const syncs: (() => void)[] = [];
  let showing = false;
  let closed = false;

  const panel = h('div', { className: 'tc-panel ul-panel' }, [
    h('div', { className: 'ul-burst', 'aria-hidden': 'true' }, ['★']),
    h('h2', { id: 'ul-title' }, [t('unlock.title')]),
    options.levelUp ? h('p', { className: 'ul-level' }, [t('unlock.levelUp', { level: options.levelUp.level, rank: options.levelUp.rank })]) : null,
    h('ul', { className: 'ul-cards' }, options.items.map(card)),
    h('div', { className: 'tc-actions' }, [
      h('button', { type: 'button', className: 'tc-secondary', 'data-id': 'later', onClick: () => close() }, [t('unlock.later')]),
    ]),
  ]);

  const root = h('div', { className: 'dialog unlock', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ul-title' }, [panel]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      trapFocus(root, event);
    }
  };

  function close() {
    if (closed) return;
    closed = true;
    root.removeEventListener('keydown', onKeyDown);
    root.remove();
    previousFocus?.focus?.();
    options.onClose();
  }

  root.addEventListener('keydown', onKeyDown);
  host.append(root);
  root.querySelector<HTMLButtonElement>('.ul-equip')?.focus();
  return { close };
}
