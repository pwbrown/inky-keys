import { describe, expect, it } from 'vitest';
import type { FeedbackFacts } from '../core/feedbackLinks';
import { feedbackChoices } from './feedbackDialog';

const facts: FeedbackFacts = { version: '2.64.0', layout: 'us-qwerty', lang: 'en', platform: 'pc' };

describe('feedbackChoices', () => {
  it('offers only GitHub until the other places are set up', () => {
    expect(feedbackChoices(facts, 'Hi', { form: null, email: null, itch: null }).map((c) => c.id)).toEqual(['bug']);
  });

  it('offers the form, email and review first, GitHub last', () => {
    const choices = feedbackChoices(facts, 'Hi', { form: 'https://tally.so/r/x', email: 'a@example.com', itch: 'https://example.itch.io/inky-keys' });
    expect(choices.map((c) => c.id)).toEqual(['form', 'email', 'review', 'bug']);
    expect(choices[1]!.href.startsWith('mailto:a@example.com?')).toBe(true);
  });
});
