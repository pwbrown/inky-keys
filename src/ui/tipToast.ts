/**
 * A one-line tip in the corner the first time something happens in play
 * (core/mechanics.ts, "toast" tips). Like the sticker toast, it never takes
 * the keyboard; screen readers hear it through a live region.
 */
import './dialog.css';
import './stickers.css';
import type { MechanicId } from '../core/mechanics';
import { t, type MessageKey } from '../i18n';
import { h } from './dom';

let current: HTMLElement | null = null;

export function showTipToast(host: HTMLElement, id: MechanicId, ms = 4500): void {
  current?.remove();
  const toast = h('div', { className: 'sticker-toast tip-toast', role: 'status', 'aria-live': 'polite' }, [
    h('span', { className: 'sticker-toast-title' }, [t(`tutorial.${id}.title` as MessageKey)]),
    h('span', {}, [t(`tutorial.${id}.body` as MessageKey)]),
  ]);
  host.append(toast);
  current = toast;
  window.setTimeout(() => {
    toast.classList.add('sticker-toast-leaving');
    window.setTimeout(() => toast.remove(), 320);
  }, ms);
}
