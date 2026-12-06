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

/** Powers fired with their number alone in Learn to Type (core/abilities.ts oneKeyPowers): their tips say so. */
const ONE_KEY_TIPS: readonly string[] = ['blotter', 'paperweight', 'highlighter', 'penPals'];

/** A tip's body. `oneKey`: powers fire on their number alone, so their tips skip "Hold Enter". */
export function tipBody(id: MechanicId, oneKey = false): string {
  return t((oneKey && ONE_KEY_TIPS.includes(id) ? `tutorial.${id}.bodyKey` : `tutorial.${id}.body`) as MessageKey);
}

export function showTipToast(host: HTMLElement, id: MechanicId, oneKey = false, ms = 4500): void {
  showNoteToast(host, t(`tutorial.${id}.title` as MessageKey), tipBody(id, oneKey), ms);
}

/** The same one-line toast for any title and body (already translated). */
export function showNoteToast(host: HTMLElement, title: string, body: string, ms = 4500): void {
  current?.remove();
  const toast = h('div', { className: 'sticker-toast tip-toast', role: 'status', 'aria-live': 'polite' }, [
    h('span', { className: 'sticker-toast-title' }, [title]),
    h('span', {}, [body]),
  ]);
  host.append(toast);
  current = toast;
  window.setTimeout(() => {
    toast.classList.add('sticker-toast-leaving');
    window.setTimeout(() => toast.remove(), 320);
  }, ms);
}
