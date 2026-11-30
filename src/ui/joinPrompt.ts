/**
 * L-Ink (milestone 42): a quiet "Race starting. Join?" for a guest who was
 * busy when the host started waiting. It shows only between pages (or on the
 * Speed Test's card), never mid-page, and never takes the keyboard: M on those
 * cards already goes to the menu, which is all joining needs.
 */
import './dialog.css';
import './stickers.css';
import { t } from '../i18n';
import { h } from './dom';

export function showJoinPrompt(host: HTMLElement, actions: { onJoin(): void; onDismiss(): void }): { close(): void } {
  const prompt = h('div', { className: 'sticker-toast join-prompt', role: 'status', 'aria-live': 'polite' }, [
    h('span', { className: 'sticker-toast-title' }, [t('together.joinPrompt')]),
    h('span', { className: 'join-prompt-actions' }, [
      h('button', { type: 'button', className: 'tc-primary', 'data-id': 'join-race', onClick: () => actions.onJoin() }, [t('together.joinRace')]),
      h('button', { type: 'button', className: 'tc-secondary', 'data-id': 'not-now', onClick: () => actions.onDismiss() }, [t('together.notNow')]),
    ]),
  ]);
  host.append(prompt);
  return {
    close: () => {
      prompt.classList.add('sticker-toast-leaving');
      window.setTimeout(() => prompt.remove(), 320);
    },
  };
}
