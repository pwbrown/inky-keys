/**
 * Every Inky Keys release, newest first, and the rules for which notes a
 * player sees. See docs/RELEASING.md for how versions are chosen.
 *
 * Notes describe only what changes the game for a player. Everything else
 * (fixes, tuning, code, docs) is summed up by `fixes: true` as one
 * "Bug fixes and small improvements" line.
 *
 * Kept free of DOM and runtime imports so scripts/tag-release.ts can read it
 * with plain Node.
 */
import type { MessageKey } from '../i18n/en';

export interface Release {
  /** Semantic version, without a leading "v" (the git tag is `v<version>`). */
  version: string;
  /** Release day, YYYY-MM-DD. */
  date: string;
  /** One short line each, for players. Empty for a fixes-only release. */
  notes: readonly MessageKey[];
  /** Also show "Bug fixes and small improvements". */
  fixes?: boolean;
}

/** Several older releases, summed up together. */
export interface ReleaseGroup {
  /** Oldest and newest version it covers. */
  from: string;
  to: string;
  /** First and last release day, YYYY-MM-DD. */
  start: string;
  end: string;
  /** A short heading, such as "Playing together". */
  title: MessageKey;
  /** One short line each, for players. */
  notes: readonly MessageKey[];
}

/** The latest releases, newest first. Older ones are in `RELEASE_GROUPS`. */
export const RELEASES: readonly Release[] = [
  {
    version: '2.67.3',
    date: '2026-12-29',
    notes: ['release.2.67.3.backspace'],
  },
  {
    version: '2.67.2',
    date: '2026-12-25',
    notes: ['release.2.67.2.backspace'],
  },
  {
    version: '2.67.1',
    date: '2026-12-24',
    notes: [],
    fixes: true,
  },
  {
    version: '2.67.0',
    date: '2026-12-18',
    notes: ['release.2.67.0.look', 'release.2.67.0.sticker', 'release.2.67.0.passages', 'release.2.67.0.sort'],
    fixes: true,
  },
  {
    version: '2.66.1',
    date: '2026-12-18',
    notes: [],
    fixes: true,
  },
  {
    version: '2.66.0',
    date: '2026-12-18',
    notes: ['release.2.66.0.desk', 'release.2.66.0.hats', 'release.2.66.0.calendar', 'release.2.66.0.stickers'],
    fixes: true,
  },
  {
    version: '2.65.0',
    date: '2026-12-18',
    notes: ['release.2.65.0.seasons', 'release.2.65.0.firstDays'],
    fixes: true,
  },
  {
    version: '2.64.3',
    date: '2026-12-17',
    notes: [],
    fixes: true,
  },
  {
    version: '2.64.2',
    date: '2026-12-17',
    notes: ['release.2.64.2.ghosts', 'release.2.64.2.welcomeSkip'],
    fixes: true,
  },
  {
    version: '2.64.1',
    date: '2026-12-15',
    notes: ['release.2.64.1.whatsNew'],
    fixes: true,
  },
];

/** The most notes the update card shows at once; older new releases go under "Earlier updates". */
/**
 * Older releases, summed up a few at a time, newest first. Only the latest
 * `MAX_SINGLE_RELEASES` keep their own entry in `RELEASES`; when a new release
 * pushes one out, add it to the newest group (or start a new group if it's
 * about something else) and delete its strings.
 */
export const RELEASE_GROUPS: readonly ReleaseGroup[] = [
  {
    from: '2.64.0',
    to: '2.64.0',
    start: '2026-12-11',
    end: '2026-12-11',
    title: 'releaseGroup.2.64.0.title',
    notes: ['releaseGroup.2.64.0.tellUs', 'releaseGroup.2.64.0.review'],
  },
  {
    from: '2.63.0',
    to: '2.63.0',
    start: '2026-12-11',
    end: '2026-12-11',
    title: 'releaseGroup.2.63.0.title',
    notes: ['releaseGroup.2.63.0.didYouKnow', 'releaseGroup.2.63.0.anotherLayout', 'releaseGroup.2.63.0.mismatch', 'releaseGroup.2.63.0.request'],
  },
  {
    from: '2.60.0',
    to: '2.62.0',
    start: '2026-12-10',
    end: '2026-12-11',
    title: 'releaseGroup.2.62.0.title',
    notes: ['releaseGroup.2.62.0.units', 'releaseGroup.2.62.0.stickers', 'releaseGroup.2.62.0.resume', 'releaseGroup.2.62.0.locked'],
  },
  {
    from: '2.59.0',
    to: '2.59.0',
    start: '2026-12-10',
    end: '2026-12-10',
    title: 'releaseGroup.2.59.0.title',
    notes: ['releaseGroup.2.59.0.partTwo', 'releaseGroup.2.59.0.fewLines', 'releaseGroup.2.59.0.powers', 'releaseGroup.2.59.0.open'],
  },
  {
    from: '2.58.0',
    to: '2.58.1',
    start: '2026-12-10',
    end: '2026-12-10',
    title: 'releaseGroup.2.58.0.title',
    notes: ['releaseGroup.2.58.0.pairs', 'releaseGroup.2.58.0.order', 'releaseGroup.2.58.0.progress'],
  },
  {
    from: '2.50.1',
    to: '2.57.1',
    start: '2026-12-05',
    end: '2026-12-10',
    title: 'releaseGroup.2.57.0.title',
    notes: ['releaseGroup.2.57.0.pace', 'releaseGroup.2.57.0.retry', 'releaseGroup.2.57.0.fewLines', 'releaseGroup.2.57.0.watching'],
  },
  {
    from: '2.48.0',
    to: '2.50.0',
    start: '2026-12-04',
    end: '2026-12-04',
    title: 'releaseGroup.2.50.0.title',
    notes: ['releaseGroup.2.50.0.bosses', 'releaseGroup.2.50.0.finale', 'releaseGroup.2.50.0.bossPage'],
  },
  {
    from: '2.43.0',
    to: '2.47.1',
    start: '2026-12-01',
    end: '2026-12-02',
    title: 'releaseGroup.2.47.1.title',
    notes: ['releaseGroup.2.47.1.together', 'releaseGroup.2.47.1.passages', 'releaseGroup.2.47.1.wheel', 'releaseGroup.2.47.1.tab'],
  },
  {
    from: '2.32.0',
    to: '2.42.1',
    start: '2026-11-24',
    end: '2026-11-30',
    title: 'releaseGroup.2.42.1.title',
    notes: ['releaseGroup.2.42.1.lInk', 'releaseGroup.2.42.1.names', 'releaseGroup.2.42.1.welcome', 'releaseGroup.2.42.1.ghost'],
  },
  {
    from: '2.28.0',
    to: '2.31.1',
    start: '2026-11-20',
    end: '2026-11-24',
    title: 'releaseGroup.2.31.1.title',
    notes: ['releaseGroup.2.31.1.languages', 'releaseGroup.2.31.1.keyboards', 'releaseGroup.2.31.1.accents', 'releaseGroup.2.31.1.settings'],
  },
  {
    from: '2.23.0',
    to: '2.27.0',
    start: '2026-11-20',
    end: '2026-11-20',
    title: 'releaseGroup.2.27.0.title',
    notes: ['releaseGroup.2.27.0.speedTest', 'releaseGroup.2.27.0.best', 'releaseGroup.2.27.0.stickers'],
  },
  {
    from: '2.14.0',
    to: '2.22.0',
    start: '2026-11-17',
    end: '2026-11-19',
    title: 'releaseGroup.2.22.0.title',
    notes: ['releaseGroup.2.22.0.menu', 'releaseGroup.2.22.0.wikipedia', 'releaseGroup.2.22.0.scribe', 'releaseGroup.2.22.0.faster'],
  },
  {
    from: '2.10.0',
    to: '2.13.0',
    start: '2026-11-17',
    end: '2026-11-17',
    title: 'releaseGroup.2.13.0.title',
    notes: ['releaseGroup.2.13.0.daily', 'releaseGroup.2.13.0.share', 'releaseGroup.2.13.0.stickers', 'releaseGroup.2.13.0.transfer'],
  },
  {
    from: '2.6.0',
    to: '2.9.0',
    start: '2026-11-16',
    end: '2026-11-16',
    title: 'releaseGroup.2.9.0.title',
    notes: ['releaseGroup.2.9.0.name', 'releaseGroup.2.9.0.freePlay', 'releaseGroup.2.9.0.bosses', 'releaseGroup.2.9.0.notes'],
  },
  {
    from: '2.0.0',
    to: '2.5.0',
    start: '2026-11-12',
    end: '2026-11-14',
    title: 'releaseGroup.2.5.0.title',
    notes: ['releaseGroup.2.5.0.course', 'releaseGroup.2.5.0.ink', 'releaseGroup.2.5.0.players', 'releaseGroup.2.5.0.powers'],
  },
  {
    from: '1.1.0',
    to: '1.4.0',
    start: '2026-11-12',
    end: '2026-11-12',
    title: 'releaseGroup.1.4.0.title',
    notes: ['releaseGroup.1.4.0.creatures', 'releaseGroup.1.4.0.runOns', 'releaseGroup.1.4.0.menu'],
  },
  {
    from: '0.1.0',
    to: '1.0.0',
    start: '2026-11-12',
    end: '2026-11-12',
    title: 'releaseGroup.1.0.0.title',
    notes: ['releaseGroup.1.0.0.drips', 'releaseGroup.1.0.0.chapters', 'releaseGroup.1.0.0.typeCase', 'releaseGroup.1.0.0.saves'],
  },
];

/** How many releases keep their own entry before moving into a group. */
export const MAX_SINGLE_RELEASES = 10;

export const MAX_NEW_RELEASES_SHOWN = 3;

const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

export function isVersion(value: unknown): value is string {
  return typeof value === 'string' && SEMVER.test(value);
}

/** Negative if a < b, 0 if equal, positive if a > b. Invalid versions sort lowest. */
export function compareVersions(a: string, b: string): number {
  const parse = (v: string) => SEMVER.exec(v)?.slice(1).map(Number) ?? [-1, -1, -1];
  const pa = parse(a);
  const pb = parse(b);
  for (let i = 0; i < 3; i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function findRelease(version: string, releases: readonly Release[] = RELEASES): Release | undefined {
  return releases.find((r) => r.version === version);
}

/**
 * Releases to announce when the game starts, newest first.
 *
 * - `lastSeen` is the version this browser last ran, or null if it never
 *   recorded one (a new player, or someone who last played before the game
 *   kept track).
 * - `returning` says whether there's sign of earlier play. A returning
 *   player with no `lastSeen` gets just the current release's notes; a brand
 *   new player gets nothing, since every feature is new to them.
 */
export function releasesToAnnounce(
  lastSeen: string | null,
  current: string,
  returning: boolean,
  releases: readonly Release[] = RELEASES,
): Release[] {
  if (lastSeen === null || !isVersion(lastSeen)) {
    const latest = findRelease(current, releases);
    return returning && latest ? [latest] : [];
  }
  return releases.filter((r) => compareVersions(r.version, lastSeen) > 0 && compareVersions(r.version, current) <= 0);
}

/**
 * Groups to fold under "Earlier versions" after an update: those with a
 * release newer than the version this browser last ran. None when there's no
 * record, since then only the current release is announced.
 */
export function groupsToAnnounce(
  lastSeen: string | null,
  groups: readonly ReleaseGroup[] = RELEASE_GROUPS,
): ReleaseGroup[] {
  if (lastSeen === null || !isVersion(lastSeen)) return [];
  return groups.filter((g) => compareVersions(g.to, lastSeen) > 0);
}
