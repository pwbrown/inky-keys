/**
 * Where players tell us what they think (milestone 58): a hosted form, an
 * email address and an itch.io page for reviews, beside GitHub's issue
 * chooser. Only links the player opens in their browser: the game sends
 * nothing. The form and the email are filled in with a few facts from the
 * game (version, keyboard layout, words language, Mac or PC), never a name
 * or progress. Used by the feedback card (src/ui/feedbackDialog.ts) and the
 * website's feedback page (scripts/site-pages.ts).
 */
import type { LayoutId, Platform } from '../content/layouts/types';
import type { Language } from './languages';

/**
 * The places, in one spot. `null` leaves that choice out until it exists
 * (milestone 58a: the owner sets up the form, the address and the page).
 */
export const FEEDBACK_LINKS: { form: string | null; email: string | null; itch: string | null } = {
  /** A Tally form with hidden fields `version`, `layout`, `language` and `computer`. */
  form: 'https://tally.so/r/EqP14X',
  /** Forwarded by Cloudflare Email Routing, so no personal address is published. */
  email: 'feedback@inkykeys.com',
  itch: 'https://pwbrown.itch.io/inky-keys',
};

export const REPO_URL = 'https://github.com/pwbrown/inky-keys';
/** GitHub's issue chooser: bugs and ideas from people with an account. */
export const ISSUES_URL = `${REPO_URL}/issues/new/choose`;

/** What the form and the email are filled in with. */
export interface FeedbackFacts {
  version: string;
  layout: LayoutId;
  lang: Language;
  platform: Platform;
}

const computer = (platform: Platform) => (platform === 'mac' ? 'Mac' : 'PC');

/** The form with its hidden fields filled in, or null while there's no form. */
export function feedbackFormUrl(facts: FeedbackFacts, form = FEEDBACK_LINKS.form): string | null {
  if (!form) return null;
  const url = new URL(form);
  url.searchParams.set('version', facts.version);
  url.searchParams.set('layout', facts.layout);
  url.searchParams.set('language', facts.lang);
  url.searchParams.set('computer', computer(facts.platform));
  return url.toString();
}

/** One line under the email's body, so we know what the player is using. */
export function feedbackFactsLine(facts: FeedbackFacts): string {
  return `Inky Keys ${facts.version} · ${facts.layout} · words in ${facts.lang} · ${computer(facts.platform)}`;
}

/**
 * A `mailto:` link with the subject and the facts line filled in, a blank
 * space above it for the player's words. Null while there's no address.
 */
export function feedbackMailto(facts: FeedbackFacts, subject: string, email = FEEDBACK_LINKS.email): string | null {
  if (!email) return null;
  // mailto wants %20 for spaces, not URLSearchParams' "+".
  const enc = encodeURIComponent;
  return `mailto:${email}?subject=${enc(subject)}&body=${enc(`\n\n\n—\n${feedbackFactsLine(facts)}`)}`;
}
