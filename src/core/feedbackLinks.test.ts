import { describe, expect, it } from 'vitest';
import { feedbackFactsLine, feedbackFormUrl, feedbackMailto, type FeedbackFacts } from './feedbackLinks';

const facts: FeedbackFacts = { version: '2.64.0', layout: 'fr-azerty', lang: 'fr', platform: 'mac' };

describe('feedbackFormUrl', () => {
  it('is null until there is a form', () => {
    expect(feedbackFormUrl(facts, null)).toBeNull();
  });

  it('fills in the hidden fields and nothing else', () => {
    const url = new URL(feedbackFormUrl(facts, 'https://tally.so/r/abc123')!);
    expect(url.origin + url.pathname).toBe('https://tally.so/r/abc123');
    expect(Object.fromEntries(url.searchParams)).toEqual({ version: '2.64.0', layout: 'fr-azerty', language: 'fr', computer: 'Mac' });
  });
});

describe('feedbackMailto', () => {
  it('is null until there is an address', () => {
    expect(feedbackMailto(facts, 'Inky Keys', null)).toBeNull();
  });

  it('fills in the subject and a facts line under room to write', () => {
    const link = feedbackMailto({ ...facts, platform: 'pc' }, 'Inky Keys feedback', 'feedback@example.com')!;
    expect(link.startsWith('mailto:feedback@example.com?subject=Inky%20Keys%20feedback&body=')).toBe(true);
    expect(link).not.toContain('+');
    const body = decodeURIComponent(link.split('&body=')[1]!);
    expect(body).toBe(`\n\n\n—\n${feedbackFactsLine({ ...facts, platform: 'pc' })}`);
    expect(body).toContain('Inky Keys 2.64.0 · fr-azerty · words in fr · PC');
  });
});
