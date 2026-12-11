/**
 * "Learn another layout" (milestone 57c): pick a layout to learn, see how to
 * switch the computer's keyboard to it, and make a player for it, so Learn
 * to Type starts at chapter 1 and the player's own progress stays as it is.
 * Opened from the main menu's "Did you know?" line or a chapter card's note.
 */
import './dialog.css';
import './unlock.css';
import { LAYOUT_IDS } from '../content/layouts';
import type { LayoutId, Platform } from '../content/layouts/types';
import type { Language } from '../core/languages';
import { t, type MessageKey } from '../i18n';
import { h, trapFocus } from './dom';
import { layoutRequestLink } from './layoutRequest';

export interface AnotherLayoutOptions {
  /** The player's layout now (not offered). */
  current: LayoutId;
  lang: Language;
  platform: Platform;
  /** The new player's name for a layout ("Sam · Dvorak"), shown on the button's line. */
  playerName(layout: LayoutId): string;
  onMake(layout: LayoutId): void;
  onClose(): void;
}

/** The layouts to offer: every other one, the ones made for learning (Dvorak, Colemak) first. */
export function layoutsToLearn(current: LayoutId): LayoutId[] {
  const learnFirst: LayoutId[] = ['dvorak', 'colemak'];
  const others = LAYOUT_IDS.filter((id) => id !== current);
  return [...others.filter((id) => learnFirst.includes(id)), ...others.filter((id) => !learnFirst.includes(id))];
}

let groupId = 0;

export function openAnotherLayout(host: HTMLElement, options: AnotherLayoutOptions): { close(): void } {
  const previousFocus = document.activeElement as HTMLElement | null;
  const choices = layoutsToLearn(options.current);
  let picked: LayoutId = choices[0]!;
  const name = `another-layout-${groupId++}`;
  const layoutName = (id: LayoutId) => t(`layout.${id}` as MessageKey);

  const newPlayer = h('p', { className: 'st-help', 'aria-live': 'polite' });
  const steps = h('p', { className: 'st-help' });
  const update = () => {
    newPlayer.textContent = t('anotherLayout.player', { name: options.playerName(picked) });
    steps.textContent = t(options.platform === 'mac' ? 'anotherLayout.steps.mac' : 'anotherLayout.steps.pc', { layout: layoutName(picked) });
  };

  const radios = h(
    'div',
    { className: 'st-options' },
    choices.map((id) => {
      const input = h('input', {
        type: 'radio',
        name,
        value: id,
        onChange: () => {
          picked = id;
          update();
        },
      });
      input.checked = id === picked;
      return h('label', { className: 'st-option' }, [input, h('span', {}, [layoutName(id)])]);
    }),
  );
  update();

  const make = h('button', { type: 'button', className: 'tc-primary', 'data-id': 'another-layout-make', onClick: () => {
    close();
    options.onMake(picked);
  } }, [t('anotherLayout.make')]);
  const notNow = h('button', { type: 'button', className: 'tc-secondary', 'data-id': 'another-layout-close', onClick: () => close() }, [t('anotherLayout.notNow')]);

  const panel = h('div', { className: 'tc-panel ul-panel choice-panel another-layout' }, [
    h('div', { className: 'ul-burst', 'aria-hidden': 'true' }, ['⌨️']),
    h('h2', { id: 'another-layout-title' }, [t('anotherLayout.title')]),
    h('p', { className: 'tc-intro' }, [t('anotherLayout.intro')]),
    h('fieldset', { className: 'st-group' }, [h('legend', {}, [t('anotherLayout.pick')]), radios, newPlayer]),
    h('fieldset', { className: 'st-group' }, [h('legend', {}, [t('anotherLayout.computer')]), steps]),
    layoutRequestLink(() => ({ layout: options.current, lang: options.lang, platform: options.platform })),
    h('div', { className: 'tc-actions choice-actions' }, [make, notNow]),
  ]);
  const root = h('div', { className: 'dialog unlock choice', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'another-layout-title' }, [panel]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    } else if (event.key === 'Tab') {
      trapFocus(root, event);
    }
  };

  let open = true;
  function close() {
    if (!open) return;
    open = false;
    root.removeEventListener('keydown', onKeyDown);
    root.remove();
    previousFocus?.focus?.();
    options.onClose();
  }

  root.addEventListener('keydown', onKeyDown);
  host.append(root);
  root.querySelector<HTMLInputElement>('input:checked')?.focus();
  return { close };
}
