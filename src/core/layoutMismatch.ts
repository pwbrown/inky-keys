/**
 * Spotting a computer that types another layout than the one picked
 * (milestone 57a). The game reads the characters that arrive; with each one
 * comes the physical key (`KeyboardEvent.code`). A key whose character the
 * picked layout doesn't put there, but another known layout does, is a vote
 * for that layout; a key only the picked layout explains clears its votes.
 */
import { GAME_CONFIG } from './config';
import { KEY_LEVELS, type KeyboardLayout, type LayoutId } from '../content/layouts/types';

/** Votes per layout, keys in a row that it explains and the picked one doesn't. */
export type MismatchVotes = Partial<Record<LayoutId, number>>;

/** Whether `layout` types `char` on the physical key `code` (any level, letters either case). */
export function typesOn(layout: KeyboardLayout, code: string, char: string): boolean {
  const key = layout.rows.flat().find((k) => k.code === code);
  if (!key) return false;
  const lower = char.toLowerCase();
  return KEY_LEVELS.some((level) => {
    const at = key[level];
    return at !== undefined && !key.dead?.includes(level) && (at === char || at === lower);
  });
}

/**
 * The votes after one key. `others` are the layouts the computer might be
 * typing instead (not the picked one). A key both or neither explain changes nothing.
 */
export function noteKey(votes: MismatchVotes, picked: KeyboardLayout, others: readonly KeyboardLayout[], char: string, code: string): MismatchVotes {
  const onPicked = typesOn(picked, code, char);
  const next: MismatchVotes = { ...votes };
  for (const other of others) {
    if (other.id === picked.id) continue;
    const onOther = typesOn(other, code, char);
    if (onOther && !onPicked) next[other.id] = (next[other.id] ?? 0) + 1;
    else if (onPicked && !onOther) delete next[other.id];
  }
  return next;
}

/** The layout the computer seems to type, once it has enough votes. */
export function suspectedLayout(votes: MismatchVotes, needed = GAME_CONFIG.layoutMismatch.keys): LayoutId | null {
  let best: LayoutId | null = null;
  let most = 0;
  for (const [id, count] of Object.entries(votes) as [LayoutId, number][]) {
    if (count >= needed && count > most) {
      best = id;
      most = count;
    }
  }
  return best;
}
