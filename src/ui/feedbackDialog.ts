/**
 * "Tell us what you think" (milestone 58): a short card from About with the
 * places to write to us: a form and an email for anyone, an itch.io page for
 * reviews, and GitHub for bugs. Each is a link opened in a new tab; the game
 * sends nothing (src/core/feedbackLinks.ts). Testers can copy their runs here
 * too, to paste in themselves.
 */
import './dialog.css';
import './unlock.css';
import { FEEDBACK_LINKS, ISSUES_URL, feedbackFormUrl, feedbackMailto, type FeedbackFacts } from '../core/feedbackLinks';
import { t } from '../i18n';
import { h, trapFocus } from './dom';

export interface FeedbackOptions {
  facts: FeedbackFacts;
  /** Where the player's recent runs ended, as text to copy, or null when there are none. */
  runsText(): string | null;
  onClose(): void;
}

/** The choices the card offers, in order; a place not set up yet is left out. */
export function feedbackChoices(facts: FeedbackFacts, subject: string, links = FEEDBACK_LINKS): { id: string; href: string }[] {
  const form = feedbackFormUrl(facts, links.form);
  const email = feedbackMailto(facts, subject, links.email);
  return [
    form ? { id: 'form', href: form } : null,
    email ? { id: 'email', href: email } : null,
    links.itch ? { id: 'review', href: links.itch } : null,
    { id: 'bug', href: ISSUES_URL },
  ].filter((choice): choice is { id: string; href: string } => choice !== null);
}

const LABELS = {
  form: 'feedback.form',
  email: 'feedback.email',
  review: 'feedback.review',
  bug: 'feedback.bug',
} as const;

export function openFeedback(host: HTMLElement, options: FeedbackOptions): { close(): void } {
  const previousFocus = document.activeElement as HTMLElement | null;

  const links = feedbackChoices(options.facts, t('feedback.subject')).map(({ id, href }, i) =>
    h(
      'a',
      {
        // An email opens the mail app, so it needs no new tab.
        className: i === 0 ? 'tc-primary feedback-link' : 'tc-secondary feedback-link',
        href,
        ...(id === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' }),
        'data-id': `feedback-${id}`,
      },
      [t(LABELS[id as keyof typeof LABELS]), id === 'email' ? null : h('span', { className: 'visually-hidden' }, [' ', t('about.newTab')])],
    ),
  );

  const status = h('p', { className: 'st-help', 'aria-live': 'polite' });
  const runs = options.runsText();
  const runsRow = runs
    ? h('p', { className: 'st-help feedback-runs' }, [
        t('feedback.runs'),
        ' ',
        h('button', { type: 'button', className: 'linkish', 'data-id': 'feedback-runs', onClick: async () => {
          try {
            await navigator.clipboard.writeText(runs);
            status.textContent = t('saveData.runsCopied');
          } catch {
            status.textContent = t('feedback.runsFailed');
          }
        } }, [t('saveData.copyRuns')]),
      ])
    : null;

  const panel = h('div', { className: 'tc-panel ul-panel choice-panel feedback' }, [
    h('div', { className: 'ul-burst', 'aria-hidden': 'true' }, ['✉️']),
    h('h2', { id: 'feedback-title' }, [t('feedback.title')]),
    h('p', { className: 'tc-intro' }, [t('feedback.intro')]),
    h('div', { className: 'tc-actions feedback-links' }, links),
    h('p', { className: 'st-help' }, [t('feedback.sendsNothing')]),
    runsRow,
    status,
    h('div', { className: 'tc-actions choice-actions' }, [
      h('button', { type: 'button', className: 'tc-secondary', 'data-id': 'feedback-close', onClick: () => close() }, [t('feedback.close')]),
    ]),
  ]);
  const root = h('div', { className: 'dialog unlock choice', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'feedback-title' }, [panel]);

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
  root.querySelector<HTMLElement>('.feedback-link')?.focus();
  return { close };
}
