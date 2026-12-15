import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { en } from '../i18n/en';
import {
  MAX_SINGLE_RELEASES,
  RELEASES,
  RELEASE_GROUPS,
  compareVersions,
  groupsToAnnounce,
  isVersion,
  releasesToAnnounce,
  type Release,
  type ReleaseGroup,
} from './releases';

const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string };

describe('RELEASES', () => {
  it('starts with the version in package.json', () => {
    expect(RELEASES[0]?.version).toBe(pkg.version);
  });

  it('is newest first, with valid, unique versions and dates', () => {
    for (const [i, r] of RELEASES.entries()) {
      expect(isVersion(r.version), r.version).toBe(true);
      expect(r.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const older = RELEASES[i + 1];
      if (older) {
        expect(compareVersions(r.version, older.version), `${r.version} after ${older.version}`).toBeGreaterThan(0);
        expect(r.date >= older.date, `${r.version} dated before ${older.version}`).toBe(true);
      }
    }
  });

  it('says something in every release, in strings that exist', () => {
    for (const r of RELEASES) {
      expect(r.notes.length > 0 || r.fixes, r.version).toBeTruthy();
      for (const key of r.notes) expect(en[key], key).toBeTruthy();
    }
  });

  it('keeps notes brief', () => {
    for (const r of RELEASES) {
      expect(r.notes.length, r.version).toBeLessThanOrEqual(4);
      for (const key of r.notes) expect(en[key].length, key).toBeLessThanOrEqual(120);
    }
  });
});

describe('RELEASE_GROUPS', () => {
  it('keeps only the latest releases on their own', () => {
    expect(RELEASES.length).toBeLessThanOrEqual(MAX_SINGLE_RELEASES);
  });

  it('covers every older release, newest first, without overlaps', () => {
    const oldest = RELEASES.at(-1)!;
    expect(RELEASE_GROUPS[0]!.end <= oldest.date).toBe(true);
    expect(compareVersions(RELEASE_GROUPS[0]!.to, oldest.version)).toBeLessThan(0);
    expect(RELEASE_GROUPS.at(-1)!.from).toBe('0.1.0');
    for (const [i, g] of RELEASE_GROUPS.entries()) {
      expect(isVersion(g.from) && isVersion(g.to), g.to).toBe(true);
      expect(compareVersions(g.from, g.to), g.to).toBeLessThanOrEqual(0);
      expect(g.start <= g.end, g.to).toBe(true);
      const older = RELEASE_GROUPS[i + 1];
      if (older) {
        expect(compareVersions(older.to, g.from), `${older.to} before ${g.from}`).toBeLessThan(0);
        expect(older.end <= g.start, `${older.to} dated after ${g.from}`).toBe(true);
      }
    }
  });

  it('has a title and a few brief lines, in strings that exist', () => {
    for (const g of RELEASE_GROUPS) {
      expect(en[g.title], g.title).toBeTruthy();
      expect(g.notes.length, g.to).toBeGreaterThan(0);
      expect(g.notes.length, g.to).toBeLessThanOrEqual(4);
      for (const key of g.notes) {
        expect(en[key], key).toBeTruthy();
        expect(en[key].length, key).toBeLessThanOrEqual(120);
      }
    }
  });
});

describe('groupsToAnnounce', () => {
  const groups: ReleaseGroup[] = [
    { from: '1.1.0', to: '1.3.0', start: '2026-01-02', end: '2026-01-04', title: 'whatsNew.title', notes: [] },
    { from: '1.0.0', to: '1.0.5', start: '2026-01-01', end: '2026-01-01', title: 'whatsNew.title', notes: [] },
  ];

  it('shows the groups with something newer than the last version seen', () => {
    expect(groupsToAnnounce('1.0.5', groups).map((g) => g.to)).toEqual(['1.3.0']);
    expect(groupsToAnnounce('1.2.0', groups).map((g) => g.to)).toEqual(['1.3.0']);
    expect(groupsToAnnounce('0.9.0', groups).map((g) => g.to)).toEqual(['1.3.0', '1.0.5']);
    expect(groupsToAnnounce('1.3.0', groups)).toEqual([]);
  });

  it('shows none without a record', () => {
    expect(groupsToAnnounce(null, groups)).toEqual([]);
  });
});

describe('compareVersions', () => {
  it('compares numerically, not as text', () => {
    expect(compareVersions('2.10.0', '2.9.0')).toBeGreaterThan(0);
    expect(compareVersions('1.0.0', '1.0.0')).toBe(0);
    expect(compareVersions('0.9.9', '1.0.0')).toBeLessThan(0);
    expect(compareVersions('bad', '0.0.0')).toBeLessThan(0);
  });
});

describe('releasesToAnnounce', () => {
  const list: Release[] = [
    { version: '1.2.0', date: '2026-01-03', notes: [], fixes: true },
    { version: '1.1.0', date: '2026-01-02', notes: [], fixes: true },
    { version: '1.0.0', date: '2026-01-01', notes: [], fixes: true },
  ];
  const versions = (rs: Release[]) => rs.map((r) => r.version);

  it('shows nothing to a brand new player', () => {
    expect(releasesToAnnounce(null, '1.2.0', false, list)).toEqual([]);
  });

  it('shows only the current release to a returning player with no record', () => {
    expect(versions(releasesToAnnounce(null, '1.2.0', true, list))).toEqual(['1.2.0']);
    expect(versions(releasesToAnnounce('garbage', '1.2.0', true, list))).toEqual(['1.2.0']);
  });

  it('shows every release since the last one seen, newest first', () => {
    expect(versions(releasesToAnnounce('1.0.0', '1.2.0', true, list))).toEqual(['1.2.0', '1.1.0']);
  });

  it('shows nothing when nothing changed, or after going back a version', () => {
    expect(releasesToAnnounce('1.2.0', '1.2.0', true, list)).toEqual([]);
    expect(releasesToAnnounce('1.2.0', '1.1.0', true, list)).toEqual([]);
  });

  it('never announces releases newer than the running game', () => {
    expect(versions(releasesToAnnounce('1.0.0', '1.1.0', true, list))).toEqual(['1.1.0']);
  });
});
