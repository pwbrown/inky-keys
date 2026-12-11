/**
 * "New on this page": a short card shown before a page that holds something
 * the player hasn't met yet (core/mechanics.ts). A DOM dialog rather than a
 * canvas card, so screen readers can read it. Enter, Esc or the button starts
 * the page, where the new thing gets a guided first try.
 */
import './dialog.css';
import './unlock.css';
import './briefing.css';
import type { MechanicId } from '../core/mechanics';
import { t, type MessageKey } from '../i18n';
import { artElement } from './art';
import { h, trapFocus } from './dom';
import { tipBody } from './tipToast';

export interface BriefingDialogOptions {
  mechanics: readonly MechanicId[];
  /** Powers fire on their number alone (Learn to Type), so their tips say so. */
  oneKey?: boolean;
  /** A picture of the creature for a mechanic, as an image URL, if it has one. */
  portrait(id: MechanicId): string | null;
  /** Called once, when the card is dismissed. `showTips` is false if the player asked for no more. */
  onClose(showTips: boolean): void;
}

/**
 * The rows of a keyboard in key widths (1 is a letter key), top row first:
 * the last key of the top row is Backspace. Rough on purpose: it only has to
 * say "top right".
 */
const KEY_ROWS: readonly (readonly number[])[] = [
  [...Array<number>(13).fill(1), 2],
  [1.5, ...Array<number>(12).fill(1), 1.5],
  [1.75, ...Array<number>(11).fill(1), 2.25],
  [2.25, ...Array<number>(10).fill(1), 2.75],
];

/** A small keyboard outline with Backspace lit, as SVG markup (colours from dialog.css). */
export function backspaceKeyboardSvg(): string {
  const unit = 14;
  const gap = 2;
  const rects: string[] = [];
  KEY_ROWS.forEach((row, r) => {
    let x = gap;
    row.forEach((width, i) => {
      const w = width * unit + (width - 1) * gap;
      const lit = r === 0 && i === row.length - 1;
      rects.push(`<rect class="${lit ? 'bf-kb-lit' : 'bf-kb-key'}" x="${x}" y="${gap + r * (unit + gap)}" width="${w}" height="${unit}" rx="3"/>`);
      x += w + gap;
    });
  });
  const width = 15 * unit + 16 * gap;
  const height = KEY_ROWS.length * (unit + gap) + gap;
  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">${rects.join('')}</svg>`;
}

/**
 * The key a tip names: a keycap, a small keyboard with the key lit, and where
 * to find it. The persona walkthrough's beginner asked "Which key is
 * Backspace?" on the Run-ons card, then "Where exactly is Backspace?" when it
 * only had the keycap.
 */
function keyFor(id: MechanicId): HTMLElement | null {
  if (id !== 'runon') return null;
  return h('div', { className: 'bf-key' }, [
    artElement(backspaceKeyboardSvg(), 'bf-kb'),
    h('p', {}, [h('kbd', { className: 'bf-cap' }, ['⌫ ', t('keycap.backspace')]), ' ', h('span', {}, [t('tutorial.runon.where')])]),
  ]);
}

export function openBriefingDialog(host: HTMLElement, options: BriefingDialogOptions): { close(): void } {
  const previousFocus = document.activeElement as HTMLElement | null;

  const card = (id: MechanicId) => {
    const picture = options.portrait(id);
    // Carbon Copy's picture is a pair (milestone 56), so it may be wider.
    const pair = id === 'carbon';
    return h('li', { className: 'bf-card' }, [
      picture ? h('img', { className: pair ? 'bf-art bf-art-pair' : 'bf-art', src: picture, alt: '' }) : h('div', { className: 'bf-art bf-art-none', 'aria-hidden': 'true' }, ['✎']),
      h('div', { className: 'bf-text' }, [
        h('strong', { className: 'bf-name' }, [t(`tutorial.${id}.title` as MessageKey)]),
        h('p', {}, [tipBody(id, options.oneKey)]),
        keyFor(id),
      ]),
    ]);
  };

  const noMore = h('input', { type: 'checkbox' });
  const panel = h('div', { className: 'tc-panel ul-panel bf-panel' }, [
    h('h2', { id: 'bf-title' }, [t('tutorial.title')]),
    // With Carbon Copy's pair on the card, every picture gets its wider column, so the text lines up.
    h('ul', { className: options.mechanics.includes('carbon') ? 'bf-cards bf-cards-wide' : 'bf-cards' }, options.mechanics.map(card)),
    h('div', { className: 'tc-actions bf-actions' }, [
      h('label', { className: 'st-option bf-off' }, [noMore, h('span', {}, [t('tutorial.off')])]),
      h('button', { type: 'button', className: 'tc-primary', 'data-id': 'start', onClick: () => close() }, [t('tutorial.start')]),
    ]),
  ]);

  const root = h('div', { className: 'dialog unlock briefing', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'bf-title' }, [panel]);
  let closed = false;

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' || (event.key === 'Enter' && event.target !== noMore)) {
      event.preventDefault();
      event.stopPropagation();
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
    options.onClose(!noMore.checked);
  }

  root.addEventListener('keydown', onKeyDown);
  host.append(root);
  root.querySelector<HTMLButtonElement>('[data-id="start"]')?.focus();
  return { close };
}
