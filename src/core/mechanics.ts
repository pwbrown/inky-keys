/**
 * Mechanics the game teaches the first time they come up. Show more, say less
 * (REQUIREMENTS §13f): a card before the page only for things played
 * differently, at most one a page; a note on a creature's guided first try
 * (it arrives alone and slowed) for creatures that are just tougher; and a
 * one-line toast the moment something first happens for the rest. What a page
 * holds is read from the same settings the spawner uses, so the tutorials
 * can't drift from the rules.
 */
import { ABILITIES, abilityCost, isActive, type AbilityId, type ActiveAbility } from './abilities';
import { GAME_CONFIG, mistakeInk } from './config';
import type { GameEvent, Target, World } from './world';

export type MechanicId =
  | 'basics'
  | 'space'
  | 'combo'
  | 'blotling'
  | 'mistakes'
  | 'recovery'
  | 'crimson'
  | 'ghost'
  | 'spill'
  | 'squid'
  | 'doubler'
  | 'carbon'
  | 'finale'
  | 'vanish'
  | 'lamp'
  | 'runon'
  | 'violet'
  | 'bottle'
  | 'margin'
  /** Co-op Free Play (M45d): a team creature arrives, and a teammate beat you to a creature. */
  | 'team'
  | 'clash'
  /** Holding Enter for the ability wheel: taught by a toast once two or more active abilities are unlocked. */
  | 'wheel'
  /** A power fired by its number alone in Learn to Type, often by a slip: said once, naming it (main.ts). */
  | 'oneKey'
  | AbilityId;

/** In teaching order: when several are new at once, the earlier ones are shown first. */
export const MECHANICS: readonly MechanicId[] = [
  'basics',
  // The ␣ glyph isn't obvious: explained the first time a page can show it.
  'space',
  'blotling',
  'combo',
  'mistakes',
  'recovery',
  'bottle',
  'margin',
  'crimson',
  'spill',
  'squid',
  'doubler',
  'carbon',
  'finale',
  'vanish',
  'lamp',
  'ghost',
  'runon',
  'violet',
  'team',
  'clash',
  ...ABILITIES,
  'wheel',
  'oneKey',
];

export function isMechanic(value: unknown): value is MechanicId {
  return (MECHANICS as readonly unknown[]).includes(value);
}

/**
 * How each mechanic is taught:
 * - card: a card before the page, for things played differently (a new key, a boss, a power to press).
 * - note: only the handwritten note on its guided first try, for creatures that are just tougher.
 * - toast: a one-line toast the first time it happens, with no interruption.
 */
export type TipStyle = 'card' | 'note' | 'toast';

export const TIP_STYLE: Record<MechanicId, TipStyle> = {
  basics: 'card',
  space: 'card',
  blotling: 'card',
  combo: 'toast',
  mistakes: 'toast',
  recovery: 'toast',
  bottle: 'toast',
  // A note on the first creature to come close to the margin (stepWorld), not before a page.
  margin: 'note',
  crimson: 'note',
  violet: 'note',
  ghost: 'note',
  spill: 'card',
  squid: 'card',
  doubler: 'card',
  carbon: 'card',
  finale: 'card',
  vanish: 'card',
  lamp: 'card',
  runon: 'card',
  blotter: 'card',
  paperweight: 'card',
  highlighter: 'card',
  eraser: 'toast',
  blottingPaper: 'toast',
  penPals: 'card',
  wheel: 'toast',
  oneKey: 'toast',
  team: 'toast',
  clash: 'toast',
};

/** New things explained on cards before one page, at most. The rest wait for a later page. */
export const MAX_BRIEFINGS = 5;

/** What mechanicsForPage reads from the world. `keys` is optional so callers that only care about creatures can skip it. */
type PageWorld = Pick<World, 'page' | 'mode' | 'difficulty' | 'abilities'> & Partial<Pick<World, 'keys'>>;

/** Everything that can come up on the page about to be played. */
export function mechanicsForPage(world: PageWorld): MechanicId[] {
  const { page, mode, difficulty, abilities } = world;
  const hasSpace = world.keys?.includes(' ') ?? false;
  const { kind, variants, sprinkles } = page.params;
  // A boss page brings no ordinary creatures, so it has none of theirs to teach.
  const ordinary = page.params.size > 0;
  const word = ordinary && kind === 'blotling';
  const plain = ordinary && (kind === 'drip' || kind === 'blotling');
  const has: Record<MechanicId, boolean> = {
    basics: true,
    // A drip showing ␣, or a Run-on phrase with spaces in it.
    space: ordinary && hasSpace && ((kind === 'drip' && page.params.pool !== 'symbols') || kind === 'runon' || sprinkles.runon > 0),
    blotling: word,
    // A run of keys only matters once there's a page behind you.
    combo: page.index > 0 || page.chapter > 0,
    mistakes: mistakeInk(difficulty, page.chapter, mode === 'apprentice') > 0,
    recovery: page.index > 0 || page.chapter > 0,
    // Bottles only come when the well runs low, so this is taught when one appears.
    bottle: false,
    margin: false,
    // Co-op only, and taught when they happen.
    team: false,
    clash: false,
    crimson: plain && variants.crimson > 0,
    violet: plain && variants.violet > 0,
    ghost: plain && variants.ghost > 0,
    spill: page.bossKind === 'spill',
    squid: page.bossKind === 'squid',
    doubler: page.bossKind === 'doubler',
    carbon: page.bossKind === 'carbon',
    finale: page.finale !== undefined,
    vanish: page.bossKind === 'vanish',
    lamp: page.bossKind === 'lamp',
    runon: ordinary && (kind === 'runon' || sprinkles.runon > 0),
    blotter: abilities.includes('blotter'),
    eraser: abilities.includes('eraser'),
    paperweight: abilities.includes('paperweight'),
    highlighter: abilities.includes('highlighter'),
    blottingPaper: abilities.includes('blottingPaper'),
    penPals: abilities.includes('penPals'),
    // Taught when Enter is tapped with a choice of powers (main.ts).
    wheel: false,
    oneKey: false,
  };
  return MECHANICS.filter((id) => has[id]);
}

/** Cards to show before this page: mechanics on it the player hasn't been shown yet, one at a time. */
export function pendingBriefings(
  world: PageWorld,
  seen: readonly string[],
  max = MAX_BRIEFINGS,
): MechanicId[] {
  return mechanicsForPage(world)
    .filter((id) => TIP_STYLE[id] === 'card' && !seen.includes(id))
    .slice(0, max);
}

/** A tougher creature on this page the player hasn't met, taught by a note on its guided try, or null. */
export function pendingNote(world: PageWorld, seen: readonly string[]): MechanicId | null {
  return mechanicsForPage(world).find((id) => TIP_STYLE[id] === 'note' && !seen.includes(id)) ?? null;
}

/** The toast tip an event teaches, if it's the kind that is taught when it first happens. */
export function tipForEvent(event: GameEvent): MechanicId | null {
  switch (event.type) {
    case 'comboStep':
      return 'combo';
    case 'error':
      return event.inkLost > 0 ? 'mistakes' : null;
    case 'inkRestored':
      return event.source === 'streak' ? 'recovery' : null;
    case 'bottleSpawned':
      return 'bottle';
    case 'eraserUsed':
      return 'eraser';
    case 'shieldUsed':
      return 'blottingPaper';
    case 'teamSpawned':
      return 'team';
    case 'clashForgiven':
      return 'clash';
    default:
      return null;
  }
}

/** How the first creature of a newly taught kind is spawned for its guided try, or null if there's nothing to spawn. */
export function guidedSpawn(id: MechanicId): Partial<Target> | null {
  switch (id) {
    case 'space':
      return { kind: 'drip', text: ' ', lives: 1, ghost: false };
    case 'blotling':
      return { kind: 'blotling', lives: 1, ghost: false };
    case 'crimson':
      return { lives: 2, maxLives: 2, ghost: false };
    case 'violet':
      return { lives: 3, maxLives: 3, ghost: false };
    case 'ghost':
      return { lives: 1, ghost: true };
    case 'runon':
      return { kind: 'runon', lives: 1, ghost: false };
    default:
      return null;
  }
}

/**
 * Set a page up to teach what was just explained: the first new creature gets
 * a guided try, and each new ability is handed over ready to use once. The
 * first new power to press also gets a try: the page will ask for its key.
 */
export function applyBriefings(world: World, ids: readonly MechanicId[]): void {
  const creature = ids.find((id) => guidedSpawn(id) !== null);
  // A page with no new creature on its card may still have one taught by a note (beginPage).
  if (creature) world.guide = { id: creature, targetId: null, spawned: false };
  for (const id of ids) {
    if (id === 'eraser') world.eraser = true;
    else if (id === 'blottingPaper') world.shield = true;
    else if ((ABILITIES as readonly string[]).includes(id) && isActive(id as AbilityId)) {
      const cost = abilityCost(id as ActiveAbility, world.difficulty);
      world.charges = Math.min(GAME_CONFIG.abilities.maxCharges, Math.max(world.charges, cost));
      world.powerTry ??= { id: id as ActiveAbility, askedMs: null };
    }
  }
}
