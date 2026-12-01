/** Picks the right creature drawing for a target (DESIGN §5). */
import type { SeasonId } from '../../core/seasons';
import { sizeScale, type Target } from '../../core/world';
import { createBlotling } from './blotling';
import { createBottle } from './bottle';
import type { CreatureView } from './common';
import { createDrip } from './drip';
import { createRunon } from './runon';

export type { CreatureView, FrameContext } from './common';

/**
 * `season`: holiday trimmings to wear (render/holidayArt.ts), or none.
 * `tint`: co-op (M45b), a team word's body in its owner's ink colour.
 */
export function createCreature(target: Target, baseScale: number, season: SeasonId | null = null, tint: number | null = null): CreatureView {
  const scale = baseScale * sizeScale(target);
  if (target.bottle) return createBottle(target, scale);
  switch (target.kind) {
    case 'drip':
      return createDrip(target, scale, season);
    case 'blotling':
      return createBlotling(target, scale, season, tint);
    case 'runon':
      return createRunon(target, scale, season);
  }
}
