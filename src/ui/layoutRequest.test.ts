import { describe, expect, it } from 'vitest';
import { layoutRequestUrl } from './layoutRequest';

describe('layoutRequestUrl', () => {
  it('opens the layout template with what the player uses filled in', () => {
    const url = new URL(layoutRequestUrl({ layout: 'fr-azerty', lang: 'fr', platform: 'mac' }));
    expect(url.origin + url.pathname).toBe('https://github.com/pwbrown/inky-keys/issues/new');
    expect(url.searchParams.get('template')).toBe('layout_request.yml');
    expect(url.searchParams.get('title')).toBe('Layout: ');
    expect(url.searchParams.get('using')).toBe('fr-azerty, words in fr, Mac');
  });
});
