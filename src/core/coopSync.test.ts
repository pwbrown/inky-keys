import { describe, expect, it } from 'vitest';
import { setCoop, type TaggedEvent } from './coop';
import { applySnapshot, followerCoop, makeSnapshot, predictKey, readPlayKey, readSnapshot, snapshotPlayers, stepFollower, type PlayKey } from './coopSync';
import { typeChar, typeCharAs } from './input';
import { createWorld, spawnTarget, type World } from './world';

const HOST = { id: 'host', name: 'Ada', badge: 'teal' };
const SAM = { id: 'p1', name: 'Sam', badge: 'gold' };

function hostWorld(): World {
  const world = createWorld({ random: () => 0.5, keys: ['a', 'b', 'c'] });
  world.phase = 'playing';
  setCoop(world, HOST, [SAM]);
  return world;
}

const add = (world: World, text: string, x: number, lane: number) =>
  spawnTarget(world, { text, x, prevX: x, lane, kind: text.length > 1 ? 'blotling' : 'drip' })!;

/** What goes over the wire and back: JSON, then the guest's checks. */
const send = (world: World, n: number, acks = new Map<string, number>()) => {
  const snap = readSnapshot(JSON.parse(JSON.stringify(makeSnapshot(world, n, acks, world.events))));
  world.events.length = 0;
  expect(snap).not.toBeNull();
  return snap!;
};

function guestWorld(snapPlayers = [HOST, SAM]): World {
  const world = createWorld({ random: () => 0.5, keys: ['a', 'b', 'c'] });
  followerCoop(world, SAM, snapPlayers);
  return world;
}

describe('co-op over L-Ink', () => {
  it('puts the host’s page into a guest’s world, with the guest as its own player', () => {
    const host = hostWorld();
    const a = add(host, 'abc', 300, 0);
    add(host, 'bca', 600, 2);
    typeChar(host, 'a');
    typeCharAs(host, 'p1', 'b');
    const snap = send(host, 1);
    expect(snapshotPlayers(snap)).toEqual([HOST, SAM]);

    const guest = guestWorld();
    expect(applySnapshot(guest, snap, 0, [])).toBe(true);
    expect(guest.phase).toBe('playing');
    expect(guest.targets.map((t) => [t.text, t.typed])).toEqual([
      ['abc', 1],
      ['bca', 1],
    ]);
    // The guest's world: its own lock and score, and the host as a teammate.
    expect(guest.lockedId).toBe(host.coop!.teammates[0]!.state.lockedId);
    expect(guest.stats.score).toBe(host.coop!.teammates[0]!.state.stats.score);
    expect(guest.coop!.teammates.map((m) => [m.id, m.state.lockedId])).toEqual([['host', a.id]]);
  });

  it('never shows an older snapshot over a newer one', () => {
    const host = hostWorld();
    const guest = guestWorld();
    expect(applySnapshot(guest, send(host, 5), 4, [])).toBe(true);
    expect(applySnapshot(guest, send(host, 4), 5, [])).toBe(false);
  });

  it('inks a guest’s letter in at once, and keeps it until the host has it', () => {
    const host = hostWorld();
    const word = add(host, 'abc', 300, 0);
    const guest = guestWorld();
    applySnapshot(guest, send(host, 1), 0, []);

    const pending: PlayKey[] = [{ seq: 1, ch: 'a' }];
    guest.events.length = 0;
    predictKey(guest, 'a');
    expect(guest.lockedId).toBe(word.id);
    expect(guest.targets[0]!.typed).toBe(1);
    expect(guest.events.map((e) => e.type)).toEqual(['locked', 'progress']);

    // A snapshot from before the host had the key: the letter stays inked.
    applySnapshot(guest, send(host, 2), 1, pending);
    expect(guest.targets[0]!.typed).toBe(1);
    expect(pending).toHaveLength(1);

    // The host applies it and says so: confirmed, and not shown twice.
    typeCharAs(host, 'p1', 'a');
    guest.events.length = 0;
    applySnapshot(guest, send(host, 3, new Map([['p1', 1]])), 2, pending);
    expect(pending).toHaveLength(0);
    expect(guest.targets[0]!.typed).toBe(1);
    expect(guest.events.map((e) => e.type)).toEqual([]);
  });

  it('doesn’t predict what only the host can decide', () => {
    const host = hostWorld();
    const word = add(host, 'abc', 300, 0);
    typeChar(host, 'a'); // the host has it
    const guest = guestWorld();
    applySnapshot(guest, send(host, 1), 0, []);
    predictKey(guest, 'a');
    expect(guest.lockedId).toBeNull();
    expect(guest.targets.find((t) => t.id === word.id)!.typed).toBe(1);
  });

  it('shows what teammates did, and the guest’s own mistakes as its own', () => {
    const host = hostWorld();
    add(host, 'abc', 300, 0);
    typeChar(host, 'a');
    typeCharAs(host, 'p1', 'c'); // the guest's slip
    const guest = guestWorld();
    applySnapshot(guest, send(host, 1), 0, []);
    const events = guest.events as TaggedEvent[];
    expect(events.find((e) => e.type === 'progress')).toMatchObject({ by: 'host' });
    const error = events.find((e) => e.type === 'error')!;
    expect(error.by).toBeUndefined();
  });

  it('carries key counts only between pages, for each player’s own save', () => {
    const host = hostWorld();
    add(host, 'a', 300, 0);
    typeCharAs(host, 'p1', 'a');
    expect(send(host, 1).players[1]!.pageStats.hitKeys).toEqual({});
    host.phase = 'pageCleared';
    const snap = send(host, 2);
    expect(snap.players[1]!.pageStats.hitKeys).toEqual({ a: 1 });
    const guest = guestWorld();
    applySnapshot(guest, snap, 0, []);
    expect(guest.pageStats.hitKeys).toEqual({ a: 1 });
    expect(guest.phase).toBe('pageCleared');
    expect(guest.events.at(-1)).toEqual({ type: 'phase', phase: 'pageCleared' });
  });

  it('keeps creatures moving between snapshots', () => {
    const host = hostWorld();
    add(host, 'abc', 600, 0);
    const guest = guestWorld();
    applySnapshot(guest, send(host, 1), 0, []);
    const speed = guest.targets[0]!.speed;
    stepFollower(guest, 100);
    expect(guest.targets[0]!.x).toBeCloseTo(600 - speed * 0.1);
  });

  it('carries the bosses’ state: Vanishing Ink, the Night Writer, Carbon Copy and the Finale', () => {
    const host = hostWorld();
    Object.assign(host.page, { hasBoss: true, bossKind: 'spill', bossSpawned: true, finale: { next: ['squid', 'doubler'], gapMs: 1500 } });
    const vanish = add(host, 'cab', 300, 0);
    Object.assign(vanish, { boss: true, bossKind: 'vanish', seepTo: 2, slips: 1 });
    const lamp = add(host, 'bac', 500, 2);
    Object.assign(lamp, { boss: true, bossKind: 'lamp', lureMs: 1234, dripped: 3, bossTimerMs: 800 });
    const copy = add(host, 'abc', 700, 4);
    Object.assign(copy, { boss: true, bossKind: 'carbon', memory: true });
    host.events.push({ type: 'bossSpawn', target: lamp, drip: copy });
    const snap = send(host, 1);

    const guest = guestWorld();
    expect(applySnapshot(guest, snap, 0, [])).toBe(true);
    expect(guest.page.finale).toEqual({ next: ['squid', 'doubler'], gapMs: 1500 });
    const [v, l, c] = guest.targets;
    expect([v!.seepTo, v!.slips]).toEqual([2, 1]);
    expect([l!.lureMs, l!.dripped]).toEqual([1234, 3]);
    expect(c!.memory).toBe(true);
    expect(snap.events.some((e) => e.type === 'bossSpawn')).toBe(true);

    // A Finale naming a boss that doesn't exist is turned away.
    const bad = JSON.parse(JSON.stringify(makeSnapshot(host, 2, new Map(), [])));
    bad.page.finale.next = ['kraken'];
    expect(readSnapshot(bad)).toBeNull();
  });

  it('turns away snapshots and keys that aren’t right', () => {
    const host = hostWorld();
    add(host, 'abc', 300, 0);
    const good = JSON.parse(JSON.stringify(makeSnapshot(host, 1, new Map(), [])));
    expect(readSnapshot(good)).not.toBeNull();
    const bad = (change: (s: Record<string, unknown>) => void) => {
      const s = structuredClone(good);
      change(s);
      return readSnapshot(s);
    };
    expect(bad((s) => (s.phase = 'dancing'))).toBeNull();
    expect(bad((s) => (s.ink = 'lots'))).toBeNull();
    expect(bad((s) => ((s.targets as unknown[])[0] = { id: 1, kind: 'dragon' }))).toBeNull();
    expect(bad((s) => (s.targets = Array.from({ length: 200 }, () => (good.targets as unknown[])[0])))).toBeNull();
    expect(bad((s) => ((s.players as Record<string, unknown>[])[0]!.id = 'HOST!'))).toBeNull();
    // Unknown fields don't come along, and unknown events are left out.
    const extra = bad((s) => {
      (s.targets as Record<string, unknown>[])[0]!.evil = '<script>';
      s.events = [{ type: 'explode' }, { type: 'reset' }];
    });
    expect(extra!.targets[0]).not.toHaveProperty('evil');
    expect(extra!.events).toEqual([{ type: 'reset' }]);

    expect(readPlayKey({ seq: 3, ch: 'é' })).toEqual({ seq: 3, ch: 'é' });
    expect(readPlayKey({ seq: 4, edit: 'backspace' })).toEqual({ seq: 4, edit: 'backspace' });
    expect(readPlayKey({ seq: 5, tab: true })).toEqual({ seq: 5, tab: true });
    for (const k of [{ seq: 0, ch: 'a' }, { seq: 1, ch: 'ab' }, { seq: 1, edit: 'delete' }, { ch: 'a' }, null]) expect(readPlayKey(k)).toBeNull();
  });
});
