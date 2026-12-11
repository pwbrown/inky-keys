/**
 * "My layout isn't here" (milestone 57a): a quiet link under the layout
 * pickers that opens GitHub's new-issue page with the layout template,
 * filled in from the game. Only a link the player opens: the game sends nothing.
 */
import type { Platform, LayoutId } from '../content/layouts/types';
import type { Language } from '../core/languages';
import { t } from '../i18n';
import { h } from './dom';
import { REPO_URL } from './menu';

export interface LayoutRequestFacts {
  /** The layout the player is using now. */
  layout: LayoutId;
  lang: Language;
  platform: Platform;
}

/** The new-issue page for `.github/ISSUE_TEMPLATE/layout_request.yml`, its "using" field filled in. */
export function layoutRequestUrl(facts: LayoutRequestFacts): string {
  const params = new URLSearchParams({
    template: 'layout_request.yml',
    title: 'Layout: ',
    using: `${facts.layout}, words in ${facts.lang}, ${facts.platform === 'mac' ? 'Mac' : 'PC'}`,
  });
  return `${REPO_URL}/issues/new?${params.toString()}`;
}

/**
 * The quiet link, in a new tab so the game stays open. `facts` is read again
 * when it's followed, so a layout just picked in the same list is the one sent.
 */
export function layoutRequestLink(facts: () => LayoutRequestFacts): HTMLElement {
  const link = h('a', { href: layoutRequestUrl(facts()), target: '_blank', rel: 'noopener noreferrer', 'data-id': 'layout-request' }, [
    t('layoutRequest.link'),
    h('span', { className: 'visually-hidden' }, [' ', t('about.newTab')]),
  ]);
  const refresh = () => (link.href = layoutRequestUrl(facts()));
  link.addEventListener('pointerdown', refresh);
  link.addEventListener('focus', refresh);
  link.addEventListener('click', refresh);
  return h('p', { className: 'st-help layout-request' }, [link]);
}
