/**
 * The welcome a brand-new browser gets (M38, core/onboarding.ts), and a
 * player just added from the menu (who skips the first step), in three
 * short steps: a name and ink colour, the keyboard and words language
 * (guessed from the browser, shown in one line until "Not right? Change
 * it"), then "New to typing?". The name can be left empty. Picking an answer
 * finishes it; the quiet "Skip this" link under the answers, or Escape at
 * any step, goes to the menu with what was picked so far. Plain DOM, like the
 * other dialogs, so screen readers can follow it.
 */
import './dialog.css';
import './welcome.css';
import { LAYOUT_IDS } from '../content/layouts';
import { layoutRequestLink } from './layoutRequest';
import type { LayoutId, Platform } from '../content/layouts/types';
import { LANGUAGES, LANGUAGE_NAMES, type Language } from '../core/languages';
import { EXPERIENCES, type Experience } from '../core/onboarding';
import { t, type MessageKey } from '../i18n';
import { BADGES, MAX_NAME_LENGTH, type Badge } from '../storage/profiles';
import { artElement, badgeSvg } from './art';
import { h, trapFocus } from './dom';

/** What the first two steps pick: kept even when the level question is skipped. */
export interface WelcomeSetup {
  name: string;
  badge: Badge;
  layout: LayoutId;
  wordsLanguage: Language;
}

export interface WelcomeChoices extends WelcomeSetup {
  experience: Experience;
}

export interface WelcomeOptions {
  /** Used when the name is left empty ("Player 1"). */
  defaultName: string;
  badge: Badge;
  layout: LayoutId;
  wordsLanguage: Language;
  /** Mac or PC (Settings' keyboard kind), for the layout request link. */
  platform: Platform;
  /** The keys the first Learn to Type chapter teaches on a layout, for the "I'm new" answer (e.g. "F and J"). */
  firstKeys(layout: LayoutId): string;
  /** A player just added from the menu: they've picked a name and ink already, so start at the keyboard. */
  skipName?: boolean;
  /**
   * "Bring your progress": open Saves, to import a backup. The welcome hides
   * meanwhile; call `back` when Saves closes without an import to show it again.
   */
  onBringProgress(back: () => void): void;
  onFinish(choices: WelcomeChoices): void;
  /** "Skip this" or Escape: keep what was picked, start nothing, show the menu. */
  onMenu(setup: WelcomeSetup): void;
}


let groupId = 0;

export function openWelcomeDialog(host: HTMLElement, options: WelcomeOptions): { close(): void } {
  const previousFocus = document.activeElement as HTMLElement | null;
  const chosen = { name: '', badge: options.badge, layout: options.layout, wordsLanguage: options.wordsLanguage };
  const firstStep = options.skipName ? 2 : 1;
  let step = firstStep;
  /** The keyboard step shows its guess in one line until "Not right? Change it" opens the full lists. */
  let changing = false;

  const panel = h('div', { className: 'tc-panel ul-panel wl-panel' });
  const root = h('div', { className: 'dialog unlock welcome', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'wl-title' }, [panel]);

  const stepLine = () => h('p', { className: 'wl-step' }, [t('welcome.step', { step: step - firstStep + 1, steps: 4 - firstStep })]);
  const button = (id: string, label: string, primary: boolean, onClick: () => void, type: 'button' | 'submit' = 'button') =>
    h('button', { type, className: primary ? 'tc-primary' : 'tc-secondary', 'data-id': id, onClick: type === 'submit' ? undefined : onClick }, [label]);
  const setup = (): WelcomeSetup => ({ ...chosen, name: chosen.name.trim() || options.defaultName });
  const toMenu = () => {
    close();
    options.onMenu(setup());
  };
  /** Step aside for Saves (it sits under this card otherwise), and come back to the same place after. */
  const bringProgress = () => {
    root.style.display = 'none';
    options.onBringProgress(() => {
      if (!open) return;
      root.style.display = '';
      panel.querySelector<HTMLElement>('[data-id=bring]')?.focus();
    });
  };
  const go = (to: number) => {
    step = to;
    render();
  };

  /** A labelled group of radio buttons, as in Settings. */
  const radios = <T extends string>(legend: string, values: readonly T[], current: T, label: (v: T) => string, onPick: (v: T) => void) => {
    const name = `welcome-${groupId++}`;
    return h('fieldset', { className: 'st-group' }, [
      h('legend', {}, [legend]),
      h(
        'div',
        { className: 'st-options' },
        values.map((value) => {
          const input = h('input', { type: 'radio', name, value, onChange: () => onPick(value) });
          input.checked = value === current;
          return h('label', { className: 'st-option' }, [input, h('span', {}, [label(value)])]);
        }),
      ),
    ]);
  };

  const nameStep = (): HTMLElement[] => {
    const name = h('input', {
      type: 'text',
      id: 'welcome-name',
      className: 'menu-input',
      maxlength: MAX_NAME_LENGTH,
      autocomplete: 'off',
      spellcheck: 'false',
      placeholder: options.defaultName,
      value: chosen.name,
      'aria-describedby': 'welcome-name-hint',
      'data-id': 'welcome-name',
      onInput: (event) => {
        chosen.name = (event.target as HTMLInputElement).value;
      },
    });
    const badges = h(
      'div',
      { className: 'wl-badges', role: 'radiogroup', 'aria-label': t('welcome.ink') },
      BADGES.map((badge) =>
        h(
          'button',
          {
            type: 'button',
            role: 'radio',
            className: 'wl-badge',
            'aria-checked': String(badge === chosen.badge),
            'aria-label': t(`badge.${badge}` as MessageKey),
            'data-id': `badge-${badge}`,
            onClick: () => {
              chosen.badge = badge;
              for (const el of badges.querySelectorAll('[role=radio]')) el.setAttribute('aria-checked', String(el.getAttribute('data-id') === `badge-${badge}`));
            },
          },
          [artElement(badgeSvg(badge), 'wl-badge-art')],
        ),
      ),
    );
    return [
      stepLine(),
      h('h2', { id: 'wl-title' }, [t('welcome.title')]),
      h(
        'form',
        {
          className: 'wl-form',
          onSubmit: (event) => {
            event.preventDefault();
            go(2);
          },
        },
        [
          h('label', { className: 'menu-field', for: 'welcome-name' }, [t('welcome.name')]),
          name,
          // Someone who can't type yet shouldn't feel stuck here (an empty name becomes the default).
          h('p', { className: 'wl-hint', id: 'welcome-name-hint' }, [t('welcome.nameOptional')]),
          h('fieldset', { className: 'st-group' }, [h('legend', {}, [t('welcome.ink')]), badges]),
          h('div', { className: 'tc-actions' }, [button('next', t('welcome.next'), true, () => {}, 'submit')]),
        ],
      ),
      h('p', { className: 'wl-elsewhere' }, [
        t('welcome.elsewhere'),
        ' ',
        h('button', { type: 'button', className: 'linkish', 'data-id': 'bring', onClick: bringProgress }, [t('welcome.bring')]),
      ]),
    ];
  };

  /** The guess in one line, with a way to change it: a beginner can't judge the full lists. */
  const guessLine = (): HTMLElement =>
    h('div', { className: 'wl-guess' }, [
      h('p', { className: 'wl-guess-text' }, [
        t('welcome.guess', { layout: t(`layout.${chosen.layout}` as MessageKey), language: LANGUAGE_NAMES[chosen.wordsLanguage] }),
      ]),
      h('button', { type: 'button', className: 'linkish', 'data-id': 'change', onClick: () => {
        changing = true;
        render();
      } }, [t('welcome.change')]),
    ]);

  const keyboardStep = (): HTMLElement[] => [
    stepLine(),
    h('h2', { id: 'wl-title' }, [t('welcome.keyboardTitle')]),
    h('p', { className: 'tc-intro' }, [t(options.skipName ? 'welcome.keyboardIntroAdded' : 'welcome.keyboardIntro')]),
    ...(changing
      ? [
          radios(t('settings.layout'), LAYOUT_IDS, chosen.layout, (id) => t(`layout.${id}` as MessageKey), (id) => {
            chosen.layout = id;
          }),
          radios(t('settings.wordsLanguage'), LANGUAGES, chosen.wordsLanguage, (lang) => LANGUAGE_NAMES[lang], (lang) => {
            chosen.wordsLanguage = lang;
          }),
          layoutRequestLink(() => ({ layout: chosen.layout, lang: chosen.wordsLanguage, platform: options.platform })),
        ]
      : [guessLine()]),
    h('div', { className: 'tc-actions' }, [
      ...(firstStep === 1 ? [button('back', t('welcome.back'), false, () => go(1))] : []),
      button('next', t('welcome.next'), true, () => go(3)),
    ]),
  ];

  const levelStep = (): HTMLElement[] => [
    stepLine(),
    h('h2', { id: 'wl-title' }, [t('welcome.levelTitle')]),
    h(
      'div',
      { className: 'wl-answers' },
      EXPERIENCES.map((experience) =>
        h(
          'button',
          {
            type: 'button',
            className: 'wl-answer',
            'data-id': `answer-${experience}`,
            onClick: () => {
              close();
              options.onFinish({ ...setup(), experience });
            },
          },
          [
            h('span', { className: 'wl-answer-label' }, [t(`welcome.${experience}` as MessageKey)]),
            h('span', { className: 'wl-answer-detail' }, [
              experience === 'new' ? t('welcome.newDetail', { keys: options.firstKeys(chosen.layout) }) : t(`welcome.${experience}Detail` as MessageKey),
            ]),
          ],
        ),
      ),
    ),
    h('div', { className: 'tc-actions' }, [button('back', t('welcome.back'), false, () => go(2))]),
    // Someone unsure which answer fits shouldn't be stuck here: every answer can be changed later anyway.
    h('p', { className: 'wl-elsewhere wl-skip' }, [
      h('button', { type: 'button', className: 'linkish', 'data-id': 'skip', onClick: toMenu }, [t('welcome.skip')]),
    ]),
  ];

  function render() {
    panel.replaceChildren(...(step === 1 ? nameStep() : step === 2 ? keyboardStep() : levelStep()));
    const first =
      step === 1
        ? panel.querySelector<HTMLElement>('#welcome-name')
        : step === 3
          ? panel.querySelector<HTMLElement>('.wl-answer')
          : changing
            ? panel.querySelector<HTMLElement>('input:checked')
            : panel.querySelector<HTMLElement>('[data-id=next]');
    first?.focus();
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      toMenu();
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
  }

  root.addEventListener('keydown', onKeyDown);
  host.append(root);
  render();
  return { close };
}
