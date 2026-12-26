import { describe, expect, it } from 'vitest';
import { editKey, releaseLock, typeChar } from './input';
import { createWorld, spawnTarget, type World } from './world';

function playingWorld(): World {
  const world = createWorld({ random: () => 0.5, keys: [...'abcdefghijklmnopqrstuvwxyz '] });
  world.phase = 'playing';
  return world;
}

const runon = (world: World, text: string, x = 500, lane = 0) =>
  spawnTarget(world, { kind: 'runon', text, buffer: '', cursor: 0, x, prevX: x, lane })!;

const type = (world: World, text: string) => {
  for (const ch of text) typeChar(world, ch);
};

describe('Run-ons', () => {
  it('locks on the first letter and finishes when the phrase is typed', () => {
    const world = playingWorld();
    const r = runon(world, 'ink pot');
    type(world, 'ink pot');
    expect(world.targets).not.toContain(r);
    expect(world.stats.correct).toBe(7);
    expect(world.stats.destroyed).toBe(1);
  });

  it('keeps mistakes in the buffer until Backspace removes them', () => {
    const world = playingWorld();
    const r = runon(world, 'ink pot');
    type(world, 'inx');
    expect(r.buffer).toBe('inx');
    expect(r.typed).toBe(2);
    expect(world.stats.errors).toBe(1);
    expect(world.stats.missedKeys).toEqual({ k: 1 });

    // Typing on after a mistake is another mistake, even if it's the "right" letter.
    typeChar(world, 'k');
    expect(r.buffer).toBe('inxk');
    expect(world.stats.errors).toBe(2);

    editKey(world, 'backspace');
    editKey(world, 'backspace');
    expect(r.buffer).toBe('in');
    type(world, 'k pot');
    expect(world.targets).not.toContain(r);
  });

  it('never lets Backspace erase letters typed right', () => {
    const world = playingWorld();
    const r = runon(world, 'ink pot');
    type(world, 'inx');
    for (let i = 0; i < 5; i++) editKey(world, 'backspace');
    expect(r.buffer).toBe('in');
    expect(r.cursor).toBe(2);
    expect(r.typed).toBe(2);
    expect(world.stats.errors).toBe(1);
    type(world, 'k pot');
    expect(world.targets).not.toContain(r);
  });

  it('lets Backspace clear everything after a slip, even a letter that happens to match', () => {
    const world = playingWorld();
    const r = runon(world, 'ink pot');
    type(world, 'ixk');
    editKey(world, 'backspace');
    editKey(world, 'backspace');
    expect(r.buffer).toBe('i');
  });

  it('ignores arrows and Delete: Run-ons are typed left to right', () => {
    const world = playingWorld();
    const r = runon(world, 'ink');
    type(world, 'in');
    editKey(world, 'left');
    editKey(world, 'delete');
    expect(r.buffer).toBe('in');
    expect(r.cursor).toBe(2);
  });
});

describe('Tab', () => {
  it('only lets go of the lock, never picks another target', () => {
    const world = playingWorld();
    runon(world, 'ab', 300, 0);
    const b = runon(world, 'cd', 600, 1);
    releaseLock(world);
    expect(world.lockedId).toBeNull();
    typeChar(world, 'c');
    expect(world.lockedId).toBe(b.id);
    releaseLock(world);
    expect(world.lockedId).toBeNull();
  });

  it('lets a half-typed Run-on be left and picked up by its next character', () => {
    const world = playingWorld();
    const a = runon(world, 'abc', 300, 0);
    const d = runon(world, 'de', 600, 1);
    typeChar(world, 'a');
    typeChar(world, 'x'); // a mistake, dropped on letting go
    releaseLock(world);
    expect(a.buffer).toBe('a');
    typeChar(world, 'd');
    expect(world.lockedId).toBe(d.id);
    typeChar(world, 'e');
    typeChar(world, 'b');
    expect(world.lockedId).toBe(a.id);
    expect(a.buffer).toBe('ab');
  });

  it('lets a half-typed word be left and picked up later', () => {
    const world = playingWorld();
    const ink = spawnTarget(world, { text: 'ink', kind: 'blotling', x: 300, prevX: 300, lane: 0 })!;
    const nib = spawnTarget(world, { text: 'nib', kind: 'blotling', x: 600, prevX: 600, lane: 1 })!;
    type(world, 'in');
    releaseLock(world);
    expect(world.lockedId).toBeNull();
    typeChar(world, 'n');
    expect(world.lockedId).toBe(nib.id);
    type(world, 'ib');
    expect(world.targets).toEqual([ink]);
    typeChar(world, 'k');
    expect(world.targets).toEqual([]);
  });
});
