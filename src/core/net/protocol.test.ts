import { describe, expect, it } from 'vitest';
import { IN_MENU, LOOK_VERSION, MAX_GUESTS, addPlayer, busyGuests, createLobby, guestsIn, isFree, isFull, removePlayer, setRtt, setStatus } from './lobby';
import { PROTOCOL_VERSION, clockSample, readGuestMessage, readHostMessage, writeMessage } from './protocol';

describe('protocol', () => {
  it('round-trips every message', () => {
    const lobby = createLobby({ name: 'Ada', badge: 'teal' });
    const hello = { t: 'hello', protocol: PROTOCOL_VERSION, app: '2.32.0', name: 'Sam', badge: 'gold' } as const;
    expect(readGuestMessage(writeMessage(hello))).toEqual(hello);
    expect(readGuestMessage(writeMessage({ t: 'pong', n: 3, sentAt: 10, guestAt: 99 }))).toEqual({ t: 'pong', n: 3, sentAt: 10, guestAt: 99 });
    expect(readHostMessage(writeMessage({ t: 'welcome', you: 'p1', lobby }))).toEqual({ t: 'welcome', you: 'p1', lobby });
    expect(readHostMessage(writeMessage({ t: 'refuse', reason: 'full', app: '2.32.0' }))).toEqual({ t: 'refuse', reason: 'full', app: '2.32.0' });
    expect(readHostMessage(writeMessage({ t: 'leave' }))).toEqual({ t: 'leave' });
    expect(readHostMessage(writeMessage({ t: 'removed' }))).toEqual({ t: 'removed' });
  });

  it('carries what each player is doing, and turns away odd statuses', () => {
    const playing = { s: 'playing', mode: 'practice', page: 3 } as const;
    expect(readGuestMessage(writeMessage({ t: 'status', status: playing }))).toEqual({ t: 'status', status: playing });
    expect(readGuestMessage(writeMessage({ t: 'status', status: { s: 'playing', mode: 'speedTest', page: null } }))).not.toBeNull();
    expect(readGuestMessage(writeMessage({ t: 'status', status: { s: 'inGame', game: 'freePlay' } }))).toEqual({ t: 'status', status: { s: 'inGame', game: 'freePlay' } });
    expect(readGuestMessage(JSON.stringify({ t: 'status', status: { s: 'inGame', game: 'chess' } }))).toBeNull();
    // Before milestone 45: no longer a status.
    expect(readGuestMessage(JSON.stringify({ t: 'status', status: { s: 'racing' } }))).toBeNull();
    for (const bad of [{ s: 'playing', mode: 'chess', page: 1 }, { s: 'playing', mode: 'daily', page: 0 }, { s: 'menu' }, { s: 'nap' }, null]) {
      expect(readGuestMessage(JSON.stringify({ t: 'status', status: bad }))).toBeNull();
    }
    expect(readHostMessage(writeMessage({ t: 'waiting', on: true }))).toEqual({ t: 'waiting', on: true });
    expect(readHostMessage(JSON.stringify({ t: 'waiting', on: 'yes' }))).toBeNull();
    // A list from a device that doesn't send statuses shows everyone in the menu.
    const m = readHostMessage(JSON.stringify({ t: 'lobby', lobby: { players: [{ id: 'host', name: 'A', badge: 'ink', host: true, rttMs: null }] } }));
    expect(m?.t === 'lobby' && m.lobby.players[0]!.status).toEqual(IN_MENU);
  });

  it('sends each player\'s look with a version, and still shows a look it does not know', () => {
    const lobby = addPlayer(createLobby({ name: 'Ada', badge: 'teal' }), { name: 'Sam', badge: 'gold' }).lobby;
    expect(lobby.players.every((p) => p.look.v === LOOK_VERSION)).toBe(true);
    const player = (look: unknown) => ({ id: 'host', name: 'A', badge: 'ink', look, host: true, rttMs: null });
    const read = (look: unknown) => {
      const m = readHostMessage(JSON.stringify({ t: 'lobby', lobby: { players: [player(look)] } }));
      return m?.t === 'lobby' ? m.lobby.players[0]!.look : null;
    };
    // A newer device's look: its version is kept, its fields are left for a newer reader.
    expect(read({ v: LOOK_VERSION + 1, pen: 'quill' })).toEqual({ v: LOOK_VERSION + 1 });
    expect(read(undefined)).toEqual({ v: LOOK_VERSION });
    expect(read({ v: 'x' })).toEqual({ v: LOOK_VERSION });
  });

  it('turns away anything that is not a message', () => {
    for (const bad of ['', 'nope', '[]', 'null', '{"t":"hello"}', '{"t":"ping","n":"1","sentAt":0}', '{"t":"shout"}', 42, 'x'.repeat(20_000)]) {
      expect(readGuestMessage(bad)).toBeNull();
      expect(readHostMessage(bad)).toBeNull();
    }
  });

  it('rejects a lobby with odd players', () => {
    const msg = (players: unknown) => JSON.stringify({ t: 'lobby', lobby: { players } });
    expect(readHostMessage(msg([]))).toBeNull();
    expect(readHostMessage(msg([{ id: 'HOST!', name: 'A', badge: 'ink', host: true, rttMs: null }]))).toBeNull();
    expect(readHostMessage(msg([{ id: 'host', name: 'A', badge: '<b>', host: true, rttMs: null }]))).toBeNull();
    expect(readHostMessage(msg([{ id: 'host', name: 'A', badge: 'ink', host: true, rttMs: null }]))).not.toBeNull();
  });

  it('reads a hello from a newer version, so the host can say why it refuses', () => {
    const hello = readGuestMessage(JSON.stringify({ t: 'hello', protocol: PROTOCOL_VERSION + 1, future: true }));
    expect(hello).toEqual({ t: 'hello', protocol: PROTOCOL_VERSION + 1, app: '?', name: '', badge: 'ink' });
  });

  it('works out round trips and clock offsets', () => {
    expect(clockSample(1000, 1040, 5020)).toEqual({ rttMs: 40, offsetMs: 4000 });
    expect(clockSample(1000, 990, 1000).rttMs).toBe(0);
  });
});

describe('lobby', () => {
  it('adds players with new ids and names', () => {
    let lobby = createLobby({ name: 'Sam', badge: 'ink' });
    const a = addPlayer(lobby, { name: 'sam', badge: 'gold' });
    lobby = a.lobby;
    const b = addPlayer(lobby, { name: 'Sam', badge: 'moss' });
    lobby = b.lobby;
    expect([a.id, b.id]).toEqual(['p1', 'p2']);
    expect(lobby.players.map((p) => p.name)).toEqual(['Sam', 'sam 2', 'Sam 3']);
  });

  it('fills at four, reuses free ids, and never removes the host', () => {
    let lobby = createLobby({ name: 'H', badge: 'ink' });
    for (const name of ['A', 'B', 'C']) lobby = addPlayer(lobby, { name, badge: 'ink' }).lobby;
    expect(isFull(lobby)).toBe(true);
    lobby = removePlayer(lobby, 'p2');
    lobby = removePlayer(lobby, 'host');
    expect(lobby.players.map((p) => p.id)).toEqual(['host', 'p1', 'p3']);
    expect(addPlayer(lobby, { name: 'D', badge: 'ink' }).id).toBe('p2');
  });

  it('counts guests, up to three', () => {
    let lobby = createLobby({ name: 'H', badge: 'ink' });
    expect(guestsIn(lobby)).toBe(0);
    for (const name of ['A', 'B', 'C']) lobby = addPlayer(lobby, { name, badge: 'ink' }).lobby;
    expect(guestsIn(lobby)).toBe(3);
    expect(MAX_GUESTS).toBe(3);
  });

  it('knows who would sit a race out', () => {
    let lobby = createLobby({ name: 'H', badge: 'ink' });
    for (const name of ['A', 'B']) lobby = addPlayer(lobby, { name, badge: 'ink' }).lobby;
    expect(busyGuests(lobby)).toEqual([]);
    lobby = setStatus(lobby, 'p1', { s: 'playing', mode: 'daily', page: 1 });
    lobby = setStatus(lobby, 'p2', { s: 'menu', free: false });
    expect(busyGuests(lobby).map((p) => p.name)).toEqual(['A', 'B']);
    // The host is never waited for.
    expect(busyGuests(setStatus(lobby, 'host', { s: 'inGame', game: 'speedTest' })).length).toBe(2);
    expect(isFree({ s: 'menu', free: true })).toBe(true);
    expect(isFree({ s: 'inGame', game: 'speedTest' })).toBe(false);
  });

  it('records round trips', () => {
    const lobby = addPlayer(createLobby({ name: 'H', badge: 'ink' }), { name: 'A', badge: 'ink' }).lobby;
    expect(setRtt(lobby, 'p1', 12.6).players[1]!.rttMs).toBe(13);
  });
});

describe('race messages', () => {
  const racers = [
    { id: 'host', at: 120, ms: 30000, result: { ms: 30000, netWpm: 48, accuracy: 0.97, errors: 2 }, left: false },
    { id: 'p1', at: 64, ms: 14200, result: null, left: false },
  ];

  it('round-trips', () => {
    const race = { t: 'race' as const, test: { kind: 'passage' as const, passageId: 'austen-pride' }, lang: 'en' as const, startAt: 123456.5, ids: ['host', 'p1'] };
    expect(readHostMessage(writeMessage(race))).toEqual(race);
    const timed = { ...race, test: { kind: 'timed' as const, seconds: 60, seed: 41 } };
    expect(readHostMessage(writeMessage(timed))).toEqual(timed);
    expect(readHostMessage(writeMessage({ t: 'standings', racers, over: false }))).toEqual({ t: 'standings', racers, over: false });
    expect(readHostMessage(writeMessage({ t: 'toLobby' }))).toEqual({ t: 'toLobby' });
    expect(readGuestMessage(writeMessage({ t: 'progress', at: 12, ms: 3100 }))).toEqual({ t: 'progress', at: 12, ms: 3100 });
    expect(readGuestMessage(writeMessage({ t: 'finish', result: racers[0]!.result!, at: 260 }))).toEqual({ t: 'finish', result: racers[0]!.result, at: 260 });
    expect(readGuestMessage(writeMessage({ t: 'finish', result: racers[0]!.result! }))).toEqual({ t: 'finish', result: racers[0]!.result });
    expect(readGuestMessage(writeMessage({ t: 'leaveRace' }))).toEqual({ t: 'leaveRace' });
  });

  it('rejects unknown passages, languages and odd results', () => {
    const race = (over: object) => JSON.stringify({ t: 'race', test: { kind: 'passage', passageId: 'austen-pride' }, lang: 'en', startAt: 1, ids: ['host'], ...over });
    expect(readHostMessage(race({}))).not.toBeNull();
    expect(readHostMessage(race({ test: { kind: 'passage', passageId: 'not-a-book' } }))).toBeNull();
    expect(readHostMessage(race({ test: { kind: 'timed', seconds: 45, seed: 1 } }))).toBeNull();
    expect(readHostMessage(race({ test: { kind: 'timed', seconds: 30, seed: 1.5 } }))).toBeNull();
    expect(readHostMessage(race({ test: { kind: 'sprint' } }))).toBeNull();
    // Before milestone 45 a race named its passage directly.
    expect(readHostMessage(JSON.stringify({ t: 'race', passageId: 'austen-pride', lang: 'en', startAt: 1, ids: ['host'] }))).toBeNull();
    expect(readHostMessage(race({ lang: 'de' }))).toBeNull();
    expect(readHostMessage(race({ ids: [] }))).toBeNull();
    expect(readGuestMessage(JSON.stringify({ t: 'finish', result: { ms: 1, netWpm: 40, accuracy: 1.5, errors: 0 } }))).toBeNull();
    expect(readGuestMessage(JSON.stringify({ t: 'progress', at: -3, ms: 1 }))).toBeNull();
    expect(readGuestMessage(JSON.stringify({ t: 'progress', at: 3 }))).toBeNull();
    expect(readHostMessage(JSON.stringify({ t: 'standings', racers: [{ id: 'p1', at: 1, ms: 1, result: { ms: 'fast' }, left: false }], over: true }))).toBeNull();
  });
});

describe('co-op messages', () => {
  it('round-trips, and turns away odd players', async () => {
    const { createWorld } = await import('../world');
    const { setCoop } = await import('../coop');
    const { makeSnapshot } = await import('../coopSync');
    const players = [
      { id: 'host', name: 'Ada', badge: 'teal' },
      { id: 'p1', name: 'Sam', badge: 'gold' },
    ];
    const play = { t: 'play' as const, difficulty: 'normal' as const, players };
    expect(readHostMessage(writeMessage(play))).toEqual(play);
    expect(readHostMessage(JSON.stringify({ ...play, players: players.slice(0, 1) }))).toBeNull();
    expect(readHostMessage(JSON.stringify({ ...play, difficulty: 'nightmare' }))).toBeNull();
    expect(readHostMessage(JSON.stringify({ ...play, players: [players[0], { id: 'p1', name: 'Sam', badge: '<b>' }] }))).toBeNull();

    const world = createWorld({ random: () => 0.5, keys: ['a'] });
    setCoop(world, players[0]!, [players[1]!]);
    const state = readHostMessage(writeMessage({ t: 'playState', s: makeSnapshot(world, 1, new Map(), []) }));
    expect(state?.t).toBe('playState');
    expect(readHostMessage(writeMessage({ t: 'playEnd' }))).toEqual({ t: 'playEnd' });
    expect(readGuestMessage(writeMessage({ t: 'playKey', key: { seq: 1, ch: 'a' } }))).toEqual({ t: 'playKey', key: { seq: 1, ch: 'a' } });
    expect(readGuestMessage(JSON.stringify({ t: 'playKey', key: { seq: 1, ch: 'abc' } }))).toBeNull();
    expect(readGuestMessage(writeMessage({ t: 'leavePlay' }))).toEqual({ t: 'leavePlay' });
  });
});
