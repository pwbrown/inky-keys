/**
 * Takes a standard set of screenshots of the game for the progression
 * gallery in docs/progression/ (see its README).
 *
 *   npm run snapshots -- m15        # writes docs/progression/m15/*.png
 *   npm run snapshots -- latest     # refreshes the "latest" column
 *   npm run snapshots -- m26 holidays   # only the holiday and season shots (M26, M59)
 *   npm run snapshots -- public social  # the link-preview card and install screenshot, into public/
 *
 * It starts the Vite dev server (which exposes `window.inkling`, see
 * src/main.ts), opens headless Chrome, and drives the game over the Chrome
 * DevTools Protocol: menus by clicking buttons by their text, and gameplay
 * with a little auto-typer that reads the targets from the world. One shot is
 * staged: "lineup" replaces the targets with one of every kind and variant so
 * creature looks can be compared between versions.
 *
 * Needs Google Chrome or Chromium (set CHROME_PATH if it isn't found) and
 * Node 22+ (for the built-in WebSocket). Nothing here touches the network
 * beyond localhost.
 *
 * When a milestone adds a new screen, add a step to TOUR below so later
 * milestones keep capturing it.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { launchChrome, sleep } from './lib/cdp.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const folder = process.argv[2];
if (!folder || !/^[\w-]+$/.test(folder)) {
  console.error('Usage: npm run snapshots -- <folder>   (for example m15 or latest)');
  process.exit(1);
}
const mode = process.argv[3];
const outDir = mode === 'social' ? join(root, 'public') : join(root, 'docs/progression', folder);
const WIDTH = 1280;
const HEIGHT = 800;

type Step =
  | { shot: string }
  | { wait: number }
  | { key: string }
  | { click: string }
  | { eval: string }
  | { play: number; maxX?: number }
  /** Reload the game with this query string (e.g. `?season=christmas`; dev server only). */
  | { open: string }
  /** Change the window size. */
  | { viewport: [number, number] }
  /** Act as a phone (touch only, M29) or go back to a desktop with a mouse. */
  | { phone: boolean };

/** Scroll every scrolled box back to the top, so long dialogs show their start. */
const SCROLL_TOP = `document.querySelectorAll('*').forEach((e) => { if (e.scrollTop) e.scrollTop = 0; })`;

/** Swap the targets for one of each kind and variant, barely moving. */
const LINEUP = `(() => {
  const w = window.inkling.world;
  const base = w.targets[0];
  if (!base) return 'no targets yet';
  const make = (o) => ({ ...base, typed: 0, buffer: undefined, cursor: undefined, lives: 1, maxLives: undefined,
    ghost: false, boss: false, speed: 4, ...o, y: 120 + o.lane * 48, prevX: o.x, id: w.nextId++ });
  const items = [
    { kind: 'drip', text: 'f', x: 520, lane: 0 },
    { kind: 'blotling', text: 'quill', x: 760, lane: 2 },
    { kind: 'blotling', text: 'ink', x: 1000, lane: 4, lives: 2, maxLives: 2 },
    { kind: 'blotling', text: 'pen', x: 640, lane: 6, lives: 3, maxLives: 3 },
    { kind: 'runon', text: 'ink pot', buffer: '', cursor: 0, x: 860, lane: 8 },
  ];
  w.page.spawned += items.length - w.targets.length;
  w.targets = items.map(make);
  w.lockedId = null;
  return 'ok';
})()`;

/**
 * The margin (M39): a drip crossing the red line with the margin note on it,
 * and a crimson creature just after its first word, caught sliding back.
 */
/** M47: every power unlocked and charged, so the HUD shows its icons and the "Hold Enter" note. */
const POWERS_READY = `(() => {
  const w = window.inkling.world;
  w.abilities = ['blotter', 'eraser', 'paperweight', 'highlighter', 'blottingPaper', 'penPals'];
  w.charges = 2;
  w.eraser = true;
  w.tips = true;
  w.seenMechanics = w.seenMechanics.filter((m) => m !== 'wheel');
  // The margin note from the shot before would hide the wheel's note (they never show together).
  w.marginNote = null;
  return 'ok';
})()`;

/** M47: Enter held for the ability wheel, with 3 (the Blotter) highlighted. */
const WHEEL_OPEN = `(() => {
  const key = (type, key, code) => window.dispatchEvent(new KeyboardEvent(type, { key, code, bubbles: true, cancelable: true }));
  key('keydown', 'Enter', 'Enter');
  key('keydown', '3', 'Digit3');
  return 'ok';
})()`;

/** Put the wheel away without using anything (Escape, then letting go of Enter). */
const WHEEL_CANCEL = `(() => {
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
  window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', bubbles: true }));
  return 'ok';
})()`;

const MARGIN = `(() => {
  const w = window.inkling.world;
  const base = w.targets[0];
  if (!base) return 'no targets yet';
  const make = (o) => ({ ...base, typed: 0, buffer: undefined, cursor: undefined, lives: 1, maxLives: undefined,
    ghost: false, boss: false, entering: false, stallMs: 0, knockPx: 0, speed: 4, ...o, y: 120 + o.lane * 48, prevX: o.x, id: w.nextId++ });
  const crossing = make({ kind: 'drip', text: 'k', x: 115, lane: 2 });
  const sliding = make({ kind: 'blotling', text: 'paper', x: 560, lane: 5, lives: 1, maxLives: 2, knockPx: 70 });
  w.page.spawned += 2 - w.targets.length;
  w.targets = [crossing, sliding];
  w.lockedId = null;
  w.tips = true;
  w.marginNote = crossing.id;
  // Nothing new arrives while the shot is taken.
  w.page.spawnTimerMs = 60000;
  w.events.push({ type: 'knockback', target: sliding, fromX: sliding.x });
  return 'ok';
})()`;

/**
 * The lineup again with capitals beside their lowercase twins (M30: capitals
 * get a bar underneath), one word part typed.
 */
const CAPITALS = `(() => {
  const w = window.inkling.world;
  const base = w.targets[0];
  if (!base) return 'no targets yet';
  const make = (o) => ({ ...base, typed: 0, buffer: undefined, cursor: undefined, lives: 1, maxLives: undefined,
    ghost: false, boss: false, speed: 4, ...o, y: 120 + o.lane * 48, prevX: o.x, id: w.nextId++ });
  const items = [
    { kind: 'drip', text: 'C', x: 520, lane: 0 },
    { kind: 'drip', text: 'c', x: 640, lane: 0 },
    { kind: 'drip', text: 'S', x: 760, lane: 0 },
    { kind: 'drip', text: 's', x: 880, lane: 0 },
    { kind: 'blotling', text: 'Oxford', x: 760, lane: 2 },
    { kind: 'blotling', text: 'WoW', x: 1000, lane: 4, lives: 2, maxLives: 2 },
    { kind: 'blotling', text: 'Vivid', typed: 2, x: 640, lane: 6 },
    { kind: 'runon', text: 'Pick up Kim', buffer: '', cursor: 0, x: 860, lane: 8 },
  ];
  w.page.spawned += items.length - w.targets.length;
  w.targets = items.map(make);
  w.lockedId = null;
  return 'ok';
})()`;

/** Scrolls Settings to the keyboard layout choice, if there is one. */
const SHOW_LAYOUT = `(() => {
  const legend = [...document.querySelectorAll('.settings legend')].find((l) => /layout/i.test(l.textContent));
  if (legend) legend.scrollIntoView({ block: 'center' });
  return 'ok';
})()`;

/** Scrolls How to play to its bosses, if it has a section for them (M19). */
const SHOW_BOSSES = `(() => {
  const heading = [...document.querySelectorAll('.how-section h3')].find((h) => /boss/i.test(h.textContent));
  if (heading) heading.scrollIntoView({ block: 'start' });
  return 'ok';
})()`;

/**
 * A sample Daily Page history for the shot (M20): a three-day streak that
 * includes today, so the streak strip, page grades and share text all show.
 * Only in memory, for the picture; nothing is saved.
 */
const SAMPLE_DAILY = `(() => {
  const store = window.inkling && window.inkling.store;
  if (!store || !store.data.daily) return 'no daily';
  const now = new Date();
  const today = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2026, 10, 17)) / 86400000) + 1;
  const result = (score, grades) => ({ score, grades, wpm: 38, accuracy: 96, finished: true });
  store.data.daily = {
    lastId: today,
    streak: 3,
    bestStreak: 5,
    best: 6120,
    results: {
      [today - 2]: result(4410, ['A', 'B', 'A']),
      [today - 1]: result(5230, ['A+', 'A', 'B']),
      [today]: result(4820, ['A+', 'B', 'C']),
    },
  };
  return 'ok';
})()`;

/**
 * Some sample stickers for the sticker book shot (M21), a couple marked new.
 * Only in memory, for the picture; nothing is saved.
 */
const SAMPLE_STICKERS = `(() => {
  const store = window.inkling && window.inkling.store;
  if (!store || !store.data.stickers) return 'no stickers';
  const at = new Date().toISOString();
  const ids = ['firstPage', 'goldStar', 'onARoll', 'quickPen', 'firstBoss', 'scribe', 'dailyFirst', 'onFire', 'midnightOil'];
  store.data.stickers = { earned: Object.fromEntries(ids.map((id) => [id, at])), unseen: ['onFire', 'midnightOil'], bossesBeaten: ['spill'] };
  return 'ok';
})()`;

/**
 * Open a sample challenge link (M22): the same as a friend's link would,
 * through the address's #c=… part. The game reads it and shows the challenge.
 */
const SAMPLE_CHALLENGE = `(() => {
  const now = new Date();
  const today = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2026, 10, 17)) / 86400000) + 1;
  const json = JSON.stringify({ v: 1, d: today, l: 'us-qwerty', s: 5230, g: 'A+,A,B', n: 'Pip' });
  location.hash = 'c=' + btoa(json).replace(/[+]/g, '-').replace(/[/]/g, '_').replace(/=+$/, '');
  return 'ok';
})()`;

/**
 * Open a sample transfer link (M23), made by the game's own code from a copy
 * of this save with a little progress, as if "Pip" sent it from another device.
 */
const SAMPLE_TRANSFER = `(async () => {
  const { encodeTransfer } = await import('/src/storage/transfer.ts');
  const save = structuredClone(window.inkling.store.data);
  save.profile.ink = 5200;
  save.apprentice.unlocked = 9;
  location.hash = await encodeTransfer(save, { name: 'Pip', badge: 'teal' });
  return 'ok';
})()`;

/** The next character the auto-typer should press, or '' to wait. */
const NEXT_KEY = (maxX: number) => `(() => {
  const w = window.inkling && window.inkling.world;
  if (!w || !w.targets) return '';
  const live = w.targets.filter((t) => t.typed < t.text.length && t.buffer === undefined && t.x < ${maxX});
  if (!live.length) return '';
  const t = live.find((t) => t.typed > 0) || live.sort((a, b) => a.x - b.x)[0];
  return t.text[t.typed];
})()`;

/** Every holiday sticker earned (M26), so their keepsakes are open on the Desk. In memory only. */
const HOLIDAY_STICKERS = `(() => {
  const store = window.inkling && window.inkling.store;
  if (!store || !store.data.stickers) return 'no stickers';
  const now = new Date().toISOString();
  Object.assign(store.data.stickers.earned, { harvestHelper: now, snowScribe: now, countdown: now });
  return 'ok';
})()`;

/** Opens the Desk's Pen tab: the Desk remembers its last tab (milestone 60). */
const SHOW_PEN = `(() => {
  document.querySelector('[data-id="desk-tab-pen"]')?.click();
  return 'ok';
})()`;

/** Opens the Desk's Costume tab (milestone 60): the everyday hats. */
const SHOW_COSTUME = `(() => {
  document.querySelector('[data-id="desk-tab-costume"]')?.click();
  return 'ok';
})()`;

/** Opens the Desk's Holidays tab (milestone 60), where the holiday sets are. */
const SHOW_HATS = `(() => {
  const tab = document.querySelector('[data-id="desk-tab-holidays"]');
  if (!tab) return 'no tab';
  tab.click();
  return 'ok';
})()`;

/** Scrolls the sticker book to the Holidays shelf. */
const SHOW_HOLIDAY_SHELF = `(() => {
  const heading = [...document.querySelectorAll('h3, legend, h2')].find((h) => /Holidays/.test(h.textContent));
  if (heading) heading.scrollIntoView({ block: 'center' });
  return 'ok';
})()`;

/**
 * French (M33): French menus and words on AZERTY, with the letter course
 * finished and the first three accent chapters done, so the Contents page's
 * Accents part is open. Saved, so it survives the reload that changes the menu language.
 */
const FRENCH = `(() => {
  const store = window.inkling && window.inkling.store;
  if (!store || !('wordsLanguage' in store.data)) return 'no languages';
  store.update((save) => {
    save.wordsLanguage = 'fr';
    save.layout = 'fr-azerty';
    save.apprentice.unlocked = 15;
    save.apprentice.completed = true;
    save.apprentice.accentStars = { fr: [9, 8, 9] };
  });
  const settings = JSON.parse(localStorage.getItem('inkling.settings') || '{}');
  localStorage.setItem('inkling.settings', JSON.stringify({ ...settings, menuLanguage: 'fr' }));
  return store.flush().then(() => 'ok');
})()`;

/**
 * Spanish (M34): Spanish menus and words on the Spanish (Spain) keyboard, with
 * the letter course finished and the first four accent chapters done, so the
 * ¿ ¡ chapter is open.
 */
const SPANISH = `(() => {
  const store = window.inkling && window.inkling.store;
  if (!store || !('wordsLanguage' in store.data)) return 'no languages';
  store.update((save) => {
    save.wordsLanguage = 'es';
    save.layout = 'es-iso';
    save.apprentice.unlocked = 15;
    save.apprentice.completed = true;
    save.apprentice.accentStars = { es: [9, 9, 8, 9] };
  });
  const settings = JSON.parse(localStorage.getItem('inkling.settings') || '{}');
  localStorage.setItem('inkling.settings', JSON.stringify({ ...settings, menuLanguage: 'es' }));
  return store.flush().then(() => 'ok');
})()`;

/** Back to English menus and words on US QWERTY, for the rest of the tour. */
const ENGLISH = `(() => {
  const store = window.inkling && window.inkling.store;
  if (!store || !('wordsLanguage' in store.data)) return 'no languages';
  store.update((save) => {
    save.wordsLanguage = 'en';
    save.layout = 'us-qwerty';
    save.apprentice.unlocked = 1;
    save.apprentice.completed = false;
    save.apprentice.accentStars = {};
  });
  const settings = JSON.parse(localStorage.getItem('inkling.settings') || '{}');
  localStorage.setItem('inkling.settings', JSON.stringify({ ...settings, menuLanguage: 'en' }));
  return store.flush().then(() => 'ok');
})()`;

/** Scrolls the Contents page to its Accents part (M33). */
const SHOW_ACCENTS = `(() => {
  document.querySelector('.menu-accents')?.scrollIntoView({ block: 'center' });
  return 'ok';
})()`;

/**
 * L-Ink's party list mid-session (M42), staged with a stand-in host: a real party needs a second
 * device. Two guests are busy, so Start offers to wait for them.
 */
const PARTY = `(async () => {
  const { openLInk } = await import('/src/ui/lInk.ts');
  const player = (id, name, badge, status, rttMs) => ({ id, name, badge, look: { v: 1 }, host: id === 'host', status, rttMs });
  const players = [
    player('host', 'Ada', 'teal', { s: 'menu', free: true }, null),
    player('p1', 'Sam', 'gold', { s: 'menu', free: true }, 4),
    player('p2', 'Noor', 'moss', { s: 'playing', mode: 'practice', page: 3 }, 6),
    player('p3', 'Leo', 'crimson', { s: 'playing', mode: 'speedTest', page: null }, 5),
  ];
  const host = { lobby: { players }, full: true, onChange: () => () => {}, setWaiting() {}, cancelInvite() {}, remove() {}, close() {} };
  openLInk(document.body, { me: { name: 'Ada', badge: 'teal' }, app: 'demo', nameFor: (n) => n, linkFor: () => '', party: { host },
    onParty() {}, onHostRace() {}, onClose() {} });
  return 'ok';
})()`;

/**
 * Starting a party game while someone's busy (M45): the host picked With party in a mode's
 * menu, and two guests are still playing, so it asks whether to wait (ui/partyStart.ts).
 */
const PARTY_START = `(async () => {
  const { startTogether } = await import('/src/ui/partyStart.ts');
  const player = (id, name, badge, status) => ({ id, name, badge, look: { v: 1 }, host: id === 'host', status, rttMs: null });
  const players = [
    player('host', 'Ada', 'teal', { s: 'menu', free: true }),
    player('p1', 'Sam', 'gold', { s: 'menu', free: true }),
    player('p2', 'Noor', 'moss', { s: 'playing', mode: 'practice', page: 3 }),
    player('p3', 'Leo', 'crimson', { s: 'playing', mode: 'speedTest', page: null }),
  ];
  const host = { lobby: { players }, onChange: () => () => {}, setWaiting() {} };
  startTogether(document.body, host, { start() {}, onDialog() {} });
  return 'ok';
})()`;

/** Co-op Free Play (M45b): wait until a whole team creature is on the page, before anyone has typed theirs. */
const TEAM_ON_PAGE = `(async () => {
  const w = window.inkling?.world;
  if (!w?.coop) return 'no co-op';
  for (let i = 0; i < 150; i++) {
    const teams = new Map();
    for (const t of w.targets) if (t.team !== undefined) teams.set(t.team, [...(teams.get(t.team) ?? []), t]);
    if ([...teams.values()].some((parts) => parts.length >= 3 && parts[0].x < 1000)) return 'ok';
    await new Promise((r) => setTimeout(r, 100));
  }
  return 'no team creature';
})()`;

/** Co-op: wait for the page to be cleared (bot teammates do the typing). */
const COOP_PAGE_DONE = `(async () => {
  const w = window.inkling?.world;
  // The host never types, so the page ends at the margin: nearly out of ink, it ends soon.
  // Waits under the 60 s evaluate timeout (scripts/lib/cdp.ts).
  if (w) w.ink = Math.min(w.ink, 1);
  for (let i = 0; i < 500 && w?.phase === 'playing'; i++) await new Promise((r) => setTimeout(r, 100));
  document.querySelectorAll('.sticker-toast').forEach((el) => el.remove());
  return w?.phase ?? 'no world';
})()`;

/** The quiet "Race starting. Join?" a busy guest gets when their page ends (M42). */
const JOIN_PROMPT = `(async () => {
  const { showJoinPrompt } = await import('/src/ui/joinPrompt.ts');
  document.querySelectorAll('.sticker-toast').forEach((el) => el.remove());
  showJoinPrompt(document.body, { onJoin() {}, onDismiss() {} });
  return 'ok';
})()`;

/** The free-play mode's button: its tile (Free Play since M37), or "Free Write" (M17) or "Practice" text before. */
const FREE_WRITE = '[data-id=practice]|Free Write|Practice';

/**
 * Holiday looks (M26) and season looks (M59) on any day: the same menu and
 * creature lineup dressed for each look (the first day of summer shows a
 * first day: every creature dressed, the sun rising in). The rest of the tour runs with `?season=none`, so its
 * shots compare with earlier milestones whatever the date.
 */
/** Sticker toasts earned along the way would cover a corner of the shot. */
const CLEAR_TOASTS = `document.querySelectorAll('.sticker-toast').forEach((el) => el.remove())`;

/** Close the first-run welcome (M38) if it's showing, keeping the defaults, as Escape does. */
const SKIP_WELCOME: Step = {
  eval: `document.querySelector('.welcome')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`,
};

const HOLIDAY_TOUR: Step[] = [
  { open: '?season=none' }, SKIP_WELCOME,
  ...(['newYear', 'thanksgiving', 'christmas', 'spring', 'summer', 'autumn', 'winter', 'firstSummer'] as const).flatMap((season): Step[] => [
    { open: `?season=${season}` },
    { shot: `menu-${season}` },
    { click: FREE_WRITE }, { click: 'Start writing' }, { wait: 800 }, { key: 'Enter' },
    { wait: 4000 }, { eval: LINEUP }, { wait: 700 }, { shot: `lineup-${season}` },
    { key: 'Escape' }, { click: 'Quit to menu' },
  ]),
  // The holiday keepsakes on the Desk and the Holidays shelf, with every holiday sticker earned.
  { eval: HOLIDAY_STICKERS }, { click: 'Desk' }, { eval: SHOW_HATS }, { wait: 300 }, { shot: 'desk-holidays' }, { key: 'Escape' },
  { click: 'Sticker book' }, { eval: SHOW_HOLIDAY_SHELF }, { wait: 300 }, { shot: 'stickers-holidays' }, { key: 'Escape' },
];

/** Shows the splash screen from index.html again (M28): it's gone by the time the game is ready. */
const SHOW_SPLASH = `(async () => {
  const html = await (await fetch('/index.html', { cache: 'no-store' })).text();
  const found = html.match(/<div id="splash"[\\s\\S]*?<\\/svg>\\s*<\\/div>/);
  if (!found) return 'no splash';
  const box = document.createElement('div');
  box.innerHTML = found[0];
  box.firstElementChild.style.zIndex = '10000';
  document.body.append(box.firstElementChild);
  return 'ok';
})()`;

/** Ink Race demo (M36): type the start of the passage, leaving a mistake to fix. */
const RACE_TYPE_SOME = `(() => { const r = window.race; if (!r) return 'no race'; r.play("You don't know about me without you have raed", 160); return 'ok'; })()`;
/** Ink Race demo: type the whole passage, so the card comes up. */
const RACE_FINISH = `(() => { const r = window.race; if (!r) return 'no race'; r.play(r.test().text, 40); return 'ok'; })()`;

/** The Snob (M48) unlocked and picked, as after three good Expert chapters (core/snob.ts). */
const SNOB_UNLOCKED = `(() => {
  const i = window.inkling;
  if (!i?.store.data.snob) return 'no Snob';
  i.store.update((s) => { s.snob.unlocked = true; s.difficulty = 'snob'; s.notebook = null; });
  return 'ok';
})()`;

/** A few lines (M50): ten chapters finished, so Contents shows their pencils (15 chapters since M52). */
const CHAPTERS_DONE = `(() => {
  const i = window.inkling;
  if (!i?.store.data.fewLines) return 'no A few lines';
  i.store.update((s) => { s.apprentice.unlocked = 11; s.notebook = null; });
  return 'ok';
})()`;

/** Contents scrolled to chapters 7 to 10, which have pencils. */
const SHOW_PENCILS = `(() => {
  const card = document.querySelector('[data-id=chapter-8]');
  if (!card) return 'no chapter 9';
  card.scrollIntoView({ block: 'center' });
  return 'ok';
})()`;

/** Chapter 10's pencil (period and comma learned on QWERTY), then its first line typed, so the "Space: next line" note shows. */
const FEW_LINES_FIRST = `(async () => {
  const pencil = document.querySelector('[data-id=fewLines-9]');
  if (!pencil) return 'no pencil';
  pencil.click();
  await new Promise((r) => setTimeout(r, 400));
  const f = window.fairCopy;
  if (!f) return 'no page';
  // The page's first phrase, from the session the menu opened (window.inkling.fairCopy).
  const first = window.inkling.fairCopy?.options?.fewLines?.phrases?.[0];
  if (!first) return 'no phrases';
  f.play(first, 200);
  f.settle(600);
  return 'ok';
})()`;

/** The rest of the page, for its card. */
const FEW_LINES_FINISH = `(() => {
  const f = window.fairCopy;
  if (!f) return 'no page';
  const t = f.test();
  f.play(t.text.slice([...t.buffer].length), 200);
  f.settle(2000);
  return 'ok';
})()`;

/** Past any "New on this page" cards, as Enter does. */
const SKIP_BRIEFING = `(async () => {
  for (let i = 0; i < 6 && window.inkling.world.phase === 'briefing'; i++) {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', bubbles: true }));
    await new Promise((r) => setTimeout(r, 500));
  }
  return window.inkling.world.phase;
})()`;

/** The one-line toast The Snob's unlock shows (src/main.ts), drawn over the page. */
const SNOB_TOAST = `(async () => {
  const { showNoteToast } = await import('/src/ui/tipToast.ts');
  const { t } = await import('/src/i18n/index.ts');
  document.querySelectorAll('.sticker-toast').forEach((el) => el.remove());
  showNoteToast(document.body, t('snob.unlocked.title'), t('snob.unlocked.body'), 60000);
  return 'ok';
})()`;

/** Lose a Snob page: almost out of ink, then wait for a creature to reach the margin. */
const SNOB_LOSE = `(async () => {
  const w = window.inkling.world;
  document.querySelectorAll('.sticker-toast').forEach((el) => el.remove());
  w.ink = 1;
  for (let i = 0; i < 300 && w.phase === 'playing'; i++) await new Promise((r) => setTimeout(r, 100));
  return w.phase;
})()`;

/** Every chapter of the course open, part two's included (M53). */
const COURSE_OPEN = `(() => {
  const i = window.inkling;
  if (!('finished' in i.store.data.apprentice)) return 'no part two';
  i.store.update((s) => { s.apprentice.unlocked = 25; s.apprentice.completed = true; s.notebook = null; });
  i.store.flush?.();
  return 'ok';
})()`;

/** A few lines after chapter 19 (numbers): its first line typed, so the "Enter: next line" note shows. */
const FEW_LINES_ENTER = `(() => {
  const f = window.fairCopy;
  if (!f) return 'no page';
  f.play(f.test().text.split('\\n')[0], 200);
  f.settle(600);
  return 'ok';
})()`;

/** Units (M54): chapter 6 the newest open, a few stars, so Contents shows progress; then chapter 6 cleared page by page to its "Unit finished" card. */
const UNITS_START = `(() => {
  const i = window.inkling;
  i.store.update((s) => {
    s.apprentice.unlocked = 6;
    s.notebook = null;
    for (let c = 0; c < 5; c++) for (let p = 0; p < 4; p++) s.apprentice.stars[c + '-' + p] = 2 + (p % 2);
    for (const id of Object.keys(s.stickers.earned)) if (id.startsWith('unit')) delete s.stickers.earned[id];
  });
  i.store.flush?.();
  return 'ok';
})()`;

/** Play chapter 6 from Contents with every page cleared at once, through its cards, to the "Unit finished" card. */
const UNIT_FINISH = `(async () => {
  const i = window.inkling;
  const w = i.world;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const chapter = document.querySelector('[data-id=chapter-5]');
  if (!chapter) return 'no chapter 6';
  chapter.click();
  await sleep(600);
  for (let n = 0; n < 40; n++) {
    if (document.querySelector('[data-id=unit-next]')) return 'ok';
    const skip = document.querySelector('[data-id=fewLines-skip]');
    const dialog = document.querySelector('.dialog:not(.menu)');
    if (skip) skip.click();
    else if (dialog) {
      const buttons = [...dialog.querySelectorAll('button')];
      (buttons.find((b) => /keep going|got it|later/i.test(b.textContent)) ?? buttons.at(-1)).click();
    } else if (w.phase === 'playing') {
      w.page.spawned = w.page.params.size;
      w.targets = [];
      w.page.hasBoss = false;
    } else window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }));
    await sleep(600);
  }
  return 'no unit card';
})()`;

/** Units (M54): Contents' unit list with some progress, and the card after a unit's last chapter. `-- <folder> units` takes only these. */
const UNITS_TOUR: Step[] = [
  { open: '?season=none' }, { eval: UNITS_START }, { wait: 600 }, { open: '?season=none' },
  { click: '[data-id=apprentice]|Apprentice' }, { wait: 300 }, { shot: 'contents-units' },
  { click: '[data-id=unit-0]' }, { wait: 300 }, { eval: UNIT_FINISH }, { wait: 800 }, { eval: CLEAR_TOASTS }, { shot: 'unit-finished' },
];

/** Resume (M55): chapter 7 left on its third page, so Contents shows "page 3 of 4" and opening chapter 8 asks first. */
const RESUME_START = `(() => {
  const i = window.inkling;
  i.store.update((s) => {
    s.apprentice.unlocked = 8;
    for (const key of Object.keys(s.apprentice.stars)) if (Number(key.split('-')[0]) >= 6) delete s.apprentice.stars[key];
    s.fewLines = {};
    s.notebook = { mode: 'apprentice', difficulty: s.difficulty, chapter: 6, page: 2, ink: 100, score: 0, correct: 0, errors: 0, destroyed: 0, bestCombo: 0, playMs: 0, charges: 0, eraser: false, shield: false, savedAt: new Date().toISOString() };
  });
  i.store.flush?.();
  return 'ok';
})()`;

/** Resume (M55): the chapter in progress on Contents, and the card when another chapter is opened. `-- <folder> resume` takes only these. */
const RESUME_TOUR: Step[] = [
  { open: '?season=none' }, { eval: RESUME_START }, { wait: 600 }, { open: '?season=none' },
  { click: '[data-id=apprentice]|Apprentice' }, { click: '[data-id=unit-1]' }, { wait: 300 }, { shot: 'contents-resume' },
  { click: '[data-id=chapter-7]' }, { wait: 500 }, { shot: 'chapter-in-progress' }, { key: 'Escape' },
];

/** Loose ends (M56): chapter 10 just cleared, so unit 3 and chapter 11 say what opens them; Carbon Copy's tips not yet seen. */
const LOOSE_ENDS_START = `(() => {
  const i = window.inkling;
  i.store.update((s) => {
    s.apprentice.unlocked = 10;
    s.notebook = null;
    s.tutorials = { enabled: true, seen: s.tutorials.seen.filter((id) => id !== 'carbon') };
  });
  i.store.flush?.();
  return 'ok';
})()`;

/** Loose ends (M56): locked units and chapters say what opens them, and Carbon Copy's card shows a blank copy. `-- <folder> looseEnds` takes only these. */
const LOOSE_ENDS_TOUR: Step[] = [
  { open: '?season=none' }, { eval: LOOSE_ENDS_START }, { wait: 600 }, { open: '?season=none' },
  { click: '[data-id=apprentice]|Apprentice' }, { wait: 300 }, { shot: 'contents-locked-unit' },
  { eval: `(() => { window.inkling.store.update((s) => { s.apprentice.unlocked = 9; }); window.inkling.menu.openUnit(1); return 'ok'; })()` }, { wait: 300 }, { shot: 'contents-locked-chapter' },
  { open: '?season=none&boss=carbon' }, { wait: 1500 }, { shot: 'briefing-carbon' }, { key: 'Enter' },
];

/** Hidden features (M57): a player who has played Expert, powers on, nothing named yet but powers off. */
const HIDDEN_START = `(() => {
  const i = window.inkling;
  i.store.update((s) => {
    s.layout = 'us-qwerty';
    s.notebook = null;
    s.powers = { passive: true, triggered: true };
    s.tutorials.enabled = true;
    s.records.furthestChapter.expert = Math.max(s.records.furthestChapter.expert ?? 0, 3);
    s.discoveries = { named: ['powersOff'], used: [], changedLayout: false };
  });
  i.store.flush?.();
  return 'ok';
})()`;

/** Past the briefings into play, then the chapter's last page cleared (so its card shows). */
const HIDDEN_CHAPTER_END = `(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const w = window.inkling.world;
  window.inkling.store.update((s) => { s.discoveries = { named: [], used: [], changedLayout: false }; });
  for (let n = 0; n < 20 && w.phase !== 'playing'; n++) {
    const dialog = document.querySelector('.dialog:not(.menu)');
    if (dialog) [...dialog.querySelectorAll('button')].at(-1).click();
    else window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }));
    await sleep(500);
  }
  w.page.index = w.page.pageCount - 1;
  w.targets = [];
  w.phase = 'pageCleared';
  w.events.push({ type: 'phase', phase: 'pageCleared' });
  return 'ok';
})()`;

/** Into the next page, then six keys as a Dvorak computer types f (the key US QWERTY calls Y). */
const HIDDEN_MISMATCH = `(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const w = window.inkling.world;
  for (let n = 0; n < 20 && w.phase !== 'playing'; n++) {
    const dialog = document.querySelector('.dialog:not(.menu)');
    if (dialog) [...dialog.querySelectorAll('button')].at(-1).click();
    else window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }));
    await sleep(500);
  }
  for (let n = 0; n < 6; n++) {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', code: 'KeyY', bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'f', code: 'KeyY', bubbles: true }));
    await sleep(80);
  }
  return 'ok';
})()`;

/** Hidden features (M57): the menu's "Did you know?" line, the learn-another-layout card, a chapter card's note and the mismatch note. `-- <folder> hidden` takes only these. */
const HIDDEN_TOUR: Step[] = [
  { open: '?season=none' }, { eval: HIDDEN_START }, { wait: 600 }, { open: '?season=none' },
  { eval: `document.querySelector('.menu-discovery')?.scrollIntoView({ block: 'center' })` }, { wait: 300 }, { shot: 'menu-did-you-know' },
  { click: '[data-id=discovery-open]' }, { wait: 400 }, { shot: 'another-layout' }, { key: 'Escape' },
  { click: '[data-id=practice]|Free Play' }, { click: '[data-id=difficulty-hard]' }, { click: '[data-id=start]' }, { wait: 1200 },
  { eval: HIDDEN_CHAPTER_END }, { wait: 1200 }, { eval: CLEAR_TOASTS }, { shot: 'chapter-card-discovery' },
  { key: 'Enter' }, { wait: 800 }, { eval: HIDDEN_MISMATCH }, { wait: 600 }, { eval: CLEAR_TOASTS }, { shot: 'layout-mismatch' }, { key: 'Escape' },
];

/** Player feedback (M58): a week of play, tips on, every hidden feature already named (so no "Did you know?" line). */
const FEEDBACK_START = `(() => {
  const i = window.inkling;
  i.store.update((s) => {
    s.layout = 'us-qwerty';
    s.notebook = null;
    s.tutorials.enabled = true;
    s.discoveries = { named: ['powersOff', 'anotherLayout', 'layoutRequest'], used: [], changedLayout: false };
    s.feedbackAsk = { days: 7, lastDay: '2000-01-01', asked: [] };
  });
  i.store.flush?.();
  return 'ok';
})()`;

/** Learn to Type's last Finale just finished: the course's last card, past any level-up card. */
const FEEDBACK_COURSE_END = `(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const i = window.inkling;
  const w = i.world;
  i.store.update((s) => { s.feedbackAsk = { days: 0, lastDay: null, asked: [] }; });
  i.menu.hide();
  w.mode = 'apprentice';
  w.page = { ...w.page, chapter: 24, index: w.page.pageCount - 1 };
  w.targets = [];
  w.phase = 'notebookComplete';
  w.events.push({ type: 'phase', phase: 'notebookComplete' });
  await sleep(1200);
  for (let n = 0; n < 5; n++) {
    const dialog = document.querySelector('.dialog:not(.menu)');
    if (!dialog) break;
    [...dialog.querySelectorAll('button')].at(-1).click();
    await sleep(500);
  }
  return 'ok';
})()`;

/** Player feedback (M58): the menu's ask after a week, the feedback card, and the course's last card asking a grown-up. `-- <folder> feedback` takes only these. */
const FEEDBACK_TOUR: Step[] = [
  { open: '?season=none' }, { eval: FEEDBACK_START }, { wait: 600 }, { open: '?season=none' },
  { eval: `document.querySelector('[data-id=feedback-ask]')?.scrollIntoView({ block: 'center' })` }, { wait: 300 }, { shot: 'menu-feedback-ask' },
  { click: '[data-id=feedback-ask-open]' }, { wait: 400 }, { shot: 'feedback-card' }, { key: 'Escape' },
  { eval: FEEDBACK_COURSE_END }, { wait: 800 }, { eval: CLEAR_TOASTS }, { shot: 'course-end-ask' },
];

/** Part two (M53): Contents' part-two heading, the first capitals chapter's card, and A few lines with Enter at line ends. `-- <folder> partTwo` takes only these. */
const PART_TWO_TOUR: Step[] = [
  { open: '?season=none' }, { eval: COURSE_OPEN }, { wait: 600 }, { open: '?season=none' },
  { click: '[data-id=apprentice]|Apprentice' }, { click: '[data-id=unit-3]' }, { wait: 300 }, { shot: 'contents-part-two' },
  { click: '[data-id=chapter-15]' }, { wait: 800 }, { shot: 'chapter-intro-capitals' },
  { open: '?season=none&fewLines=19' }, { wait: 1500 }, { click: '[data-id=fewLines-write]|Write it' }, { wait: 800 }, { eval: FEW_LINES_ENTER }, { wait: 600 }, { eval: CLEAR_TOASTS }, { shot: 'few-lines-enter' },
];

/** A few lines (M50): the offer between chapters, the pencils on Contents, a page with its line-end note, and its card. `-- <folder> fewLines` takes only these. */
const FEW_LINES_TOUR: Step[] = [
  { open: '?season=none' }, { eval: CHAPTERS_DONE }, { wait: 600 }, { open: '?season=none&fewLines=10' }, { wait: 1500 }, { shot: 'few-lines-offer' },
  { open: '?season=none' }, { click: '[data-id=apprentice]|Apprentice' }, { click: '[data-id=unit-1]' }, { eval: SHOW_PENCILS }, { wait: 300 }, { shot: 'contents-few-lines' },
  { eval: FEW_LINES_FIRST }, { wait: 600 }, { eval: CLEAR_TOASTS }, { shot: 'few-lines' },
  { eval: FEW_LINES_FINISH }, { wait: 1500 }, { shot: 'few-lines-card' },
];

const MAIN_TOUR: Step[] = [
  // The one-time "Made for a keyboard" notice on a phone (M29), then back to a desktop.
  { phone: true }, { open: '?season=none' }, { shot: 'keyboard-notice' }, { click: 'Play anyway' }, { phone: false },
  { open: '?season=none' },
  // A brand-new browser's welcome (M38): its three steps, then Escape keeps the defaults.
  { wait: 300 }, { shot: 'welcome' }, { click: 'Next' }, { shot: 'welcome-keyboard' }, { click: 'Next' }, { shot: 'welcome-level' }, SKIP_WELCOME,
  { eval: SHOW_SPLASH }, { wait: 300 }, { shot: 'splash' }, { eval: `document.getElementById('splash')?.remove()` },
  { shot: 'menu' },
  // About, with links to the website's pages (M27).
  { click: 'About' }, { shot: 'about' }, { key: 'Escape' },
  { click: 'Desk' }, { eval: SHOW_PEN }, { eval: SCROLL_TOP }, { shot: 'desk' }, { eval: SHOW_COSTUME }, { wait: 200 }, { shot: 'desk-costume' }, { eval: SHOW_PEN }, { key: 'Escape' },
  { click: 'Switch player' }, { shot: 'players' }, { key: 'Escape' },
  { click: 'Settings' }, { shot: 'settings' }, { key: 'Escape' },
  { click: 'Word lists' }, { shot: 'word-lists' }, { key: 'Escape' },
  // Another keyboard layout (M16): the Type Case and the first chapter card follow it.
  { click: 'Settings' }, { click: 'Dvorak' }, { eval: SHOW_LAYOUT }, { shot: 'settings-layout' }, { key: 'Escape' },
  { click: FREE_WRITE }, { click: 'Change keys' }, { shot: 'type-case-dvorak' }, { key: 'Escape' }, { key: 'Escape' },
  { click: '[data-id=apprentice]|Apprentice' }, { click: '[data-id=unit-0]' }, { click: 'Chapter 1' }, { shot: 'chapter-intro-dvorak' }, { key: 'Escape' }, { key: 'Escape' },
  // ISO keyboards (M32): AZERTY, with digits on Shift and the extra key left of W, and Spanish with ñ.
  { click: 'Settings' }, { click: 'French AZERTY' }, { key: 'Escape' },
  { click: FREE_WRITE }, { click: 'Change keys' }, { shot: 'type-case-azerty' }, { key: 'Escape' }, { key: 'Escape' },
  { click: 'Settings' }, { click: 'Spanish (Spain)' }, { key: 'Escape' },
  { click: FREE_WRITE }, { click: 'Change keys' }, { shot: 'type-case-spanish' }, { key: 'Escape' }, { key: 'Escape' },
  { click: 'Settings' }, { click: 'US QWERTY' }, { key: 'Escape' },
  // French (M33): French menus and words on AZERTY, the Contents page's Accents part,
  // an accent chapter's opening card, the accent help card and the Type Case's Accents strip.
  { eval: FRENCH }, { open: '?season=none' }, { shot: 'menu-fr' },
  { click: '[data-id=apprentice]|Apprenti' }, { eval: SHOW_ACCENTS }, { wait: 300 }, { shot: 'contents-accents' },
  { click: 'â ê î ô û' }, { wait: 2600 }, { shot: 'accent-intro' }, { key: 'Escape' },
  { click: 'Comment taper les accents' }, { wait: 400 }, { shot: 'accent-help' }, { key: 'Escape' }, { key: 'Escape' },
  { click: '[data-id=practice]|Écriture libre' }, { click: 'Changer les touches' }, { shot: 'type-case-accents' }, { key: 'Escape' }, { key: 'Escape' },
  // Spanish (M34): Spanish menus, the Accents part with its ¿ ¡ chapter, and that chapter's opening card.
  { eval: SPANISH }, { open: '?season=none' }, { shot: 'menu-es' },
  { click: '[data-id=apprentice]|Aprendiz' }, { eval: SHOW_ACCENTS }, { wait: 300 }, { shot: 'contents-accents-es' },
  { click: '¿ ¡' }, { wait: 2600 }, { shot: 'accent-intro-es' }, { key: 'Escape' },
  { click: 'Cómo escribir acentos' }, { wait: 400 }, { shot: 'accent-help-es' }, { key: 'Escape' }, { key: 'Escape' },
  { eval: ENGLISH }, { open: '?season=none' },
  { click: 'How to play' }, { eval: SCROLL_TOP }, { shot: 'how-to-play' },
  { eval: SHOW_BOSSES }, { wait: 300 }, { shot: 'how-to-play-bosses' }, { key: 'Escape' },
  // L-Ink (M41): the dialog and the host's first add-a-player step; then Ink Race (M36) against two
  // bots (`?race=demo`): the countdown, partway with a mistake to fix, and the race card.
  { click: '[data-id=together]' }, { wait: 300 }, { shot: 'l-ink' },
  { click: '[data-id=host]' }, { wait: 3500 }, { shot: 'l-ink-add' }, { key: 'Escape' },
  // M42: what everyone's doing. M45: starting a party game from a mode's menu while some are busy.
  { eval: PARTY }, { wait: 300 }, { shot: 'l-ink-party' }, { key: 'Escape' },
  { eval: PARTY_START }, { wait: 300 }, { shot: 'party-start' }, { key: 'Escape' },
  // Co-op Free Play (M45) with two bot teammates: a team creature on the page, then the page card with a row each.
  { open: '?season=none&coop=demo&bots=14,10' }, { wait: 1500 }, { eval: TEAM_ON_PAGE }, { wait: 600 }, { eval: CLEAR_TOASTS }, { shot: 'coop' },
  { open: '?season=none&coop=demo&bots=400,300' }, { wait: 1500 }, { eval: COOP_PAGE_DONE }, { wait: 1500 }, { shot: 'coop-card' },
  { open: '?season=none&race=demo&passage=twain-huck&bots=40,30' }, { wait: 1200 }, { shot: 'race-countdown' },
  { wait: 2600 }, { eval: RACE_TYPE_SOME }, { wait: 6000 }, { shot: 'race' },
  { open: '?season=none&race=demo&passage=twain-huck&bots=2000,1500' }, { wait: 4200 }, { eval: RACE_FINISH }, { wait: 1500 }, { shot: 'race-card' },
  { open: '?season=none' },
  // The Daily Page (M20), with a sample streak.
  { eval: SAMPLE_DAILY }, { click: '[data-id=daily]|Daily Page' }, { eval: SCROLL_TOP }, { shot: 'daily' }, { key: 'Escape' },
  // The sticker book (M21), with some sample stickers.
  { eval: SAMPLE_STICKERS }, { click: 'Sticker book' }, { eval: SCROLL_TOP }, { shot: 'stickers' }, { key: 'Escape' },
  // A challenge link from a friend (M22).
  { eval: SAMPLE_CHALLENGE }, { wait: 500 }, { shot: 'challenge' }, { click: 'Not now' },
  // Moving to another device (M23): the transfer row in Saves ("Manage saves" before M24), then opening a link.
  { click: 'Manage saves|Saves' }, { shot: 'save-data' }, { key: 'Escape' },
  { eval: SAMPLE_TRANSFER }, { wait: 800 }, { shot: 'transfer' }, { click: 'Not now' },
  { click: FREE_WRITE }, { shot: 'practice' },
  { click: 'Change keys' }, { shot: 'type-case' }, { key: 'Escape' },
  // A fresh player gets the "New on this page" briefing before their first page.
  { click: 'Start writing' }, { wait: 800 }, { shot: 'briefing' }, { key: 'Enter' },
  { wait: 4000 }, { eval: LINEUP }, { wait: 700 }, { shot: 'lineup' },
  { eval: CAPITALS }, { wait: 700 }, { shot: 'capitals' },
  { eval: MARGIN }, { wait: 150 }, { shot: 'margin' },
  // M47: power icons with the note that teaches the wheel, then the wheel itself (the game crawling behind it).
  { eval: POWERS_READY }, { wait: 500 }, { eval: CLEAR_TOASTS }, { shot: 'powers' },
  { eval: WHEEL_OPEN }, { wait: 400 }, { shot: 'wheel' }, { eval: WHEEL_CANCEL }, { wait: 300 },
  { key: 'Escape' }, { click: 'Quit to menu' },
  { click: '[data-id=apprentice]|Apprentice' }, { shot: 'contents' },
  { click: '[data-id=unit-0]' }, { shot: 'contents-unit' },
  { click: 'Chapter 1' }, { shot: 'chapter-intro' }, { key: 'Enter' },
  { play: 8000, maxX: 700 }, { shot: 'play' },
  { key: 'Escape' }, { shot: 'pause' }, { key: 'Escape' },
  // Let the grade stamp and the stars fill in before the shot.
  { play: 60000, maxX: 1000 }, { wait: 1500 }, { shot: 'page-done' },
  { eval: JOIN_PROMPT }, { wait: 400 }, { shot: 'join-prompt' }, { eval: CLEAR_TOASTS },
  // The Speed Test's pacing ghost (M40): a passage copied out, its card, then racing its best with G (M46; off unless asked for since M47).
  { open: '?season=none&fairCopy=passage&passage=0' }, { wait: 800 },
  { eval: `(() => { const f = window.fairCopy; if (!f) return 'no Speed Test'; f.play(f.test().text, 200); f.settle(2000); return 'ok'; })()` },
  { wait: 1200 }, { eval: CLEAR_TOASTS }, { shot: 'speed-test-card' }, { key: 'g' }, { wait: 500 },
  { eval: `(() => { const f = window.fairCopy; if (!f) return 'no Speed Test'; f.play(f.test().text.slice(0, 60), 330); f.settle(400); return 'ok'; })()` },
  { wait: 900 }, { eval: CLEAR_TOASTS }, { shot: 'speed-test-ghost' },
  // The Speed Test menu's two groups and choosing a passage (M46), with the best just kept.
  { key: 'Escape' }, { wait: 500 }, { shot: 'speed-test-menu' }, { key: 'c' }, { wait: 500 }, { eval: SCROLL_TOP }, { shot: 'speed-test-passages' },
  // The Snob (M48), once unlocked: the fifth difficulty, its unlock toast over a page, and its game-over card.
  { open: '?season=none' }, { eval: SNOB_UNLOCKED }, { wait: 600 }, { open: '?season=none' },
  { click: FREE_WRITE }, { shot: 'free-play-snob' },
  { click: 'Start writing' }, { wait: 800 }, { eval: SKIP_BRIEFING }, { wait: 2500 }, { eval: SNOB_TOAST }, { wait: 500 }, { shot: 'snob-toast' },
  { eval: SNOB_LOSE }, { wait: 1500 }, { shot: 'snob-game-over' },
  ...FEW_LINES_TOUR,
  ...PART_TWO_TOUR,
  ...UNITS_TOUR,
  ...RESUME_TOUR,
  ...LOOSE_ENDS_TOUR,
  ...HIDDEN_TOUR,
  ...FEEDBACK_TOUR,
];


/**
 * The link-preview card (1200×630, for og:image) and the install screenshot
 * (manifest `screenshots`), written to public/ (M27). The card lays the logo
 * and a line about the game over the creature lineup.
 */
const SOCIAL_CARD = `(() => {
  const card = document.createElement('div');
  card.style.cssText = 'position:fixed;left:190px;top:366px;width:470px;padding:16px 30px 18px;background:#f7f1e3;border:3px solid #1f2a44;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,0.35);z-index:99;font-family:"Atkinson Hyperlegible Next",sans-serif;color:#1f2a44';
  // The menu's logo (src/ui/menu.ts), drawn here because the menu is hidden during play.
  card.insertAdjacentHTML('beforeend', '<svg viewBox="0 -4 390 100" width="330" style="display:block;overflow:visible">' +
    '<path d="M44 6 L26 48 A21 21 0 1 0 62 48 Z" fill="#1f2a44"/>' +
    '<circle cx="38" cy="62" r="4.2" fill="#f7f1e3"/><circle cx="52" cy="62" r="4.2" fill="#f7f1e3"/>' +
    '<circle cx="34" cy="50" r="3" fill="#f7f1e3"/><path d="M39 72 q6 5 12 0" fill="none" stroke="#f7f1e3" stroke-width="2.4" stroke-linecap="round"/>' +
    '<text x="80" y="70" fill="#1f2a44" font-family="Georgia, serif" font-style="italic" font-size="66">Inky Keys</text>' +
    '<path d="M84 82 C160 74 270 90 366 78" fill="none" stroke="#d64545" stroke-width="3" stroke-linecap="round"/></svg>');
  const line = document.createElement('p');
  line.textContent = 'A free typing game where you choose the keys.';
  line.style.cssText = 'margin:10px 0 0;font-size:28px;font-weight:700;line-height:1.25';
  const more = document.createElement('p');
  more.textContent = 'No ads, no accounts. Works offline.';
  more.style.cssText = 'margin:12px 0 0;font-size:22px;color:#46506b';
  card.append(line, more);
  document.body.append(card);
  return 'ok';
})()`;

const SOCIAL_TOUR: Step[] = [
  { open: '?season=none' }, SKIP_WELCOME,
  { click: FREE_WRITE }, { click: 'Start writing' }, { wait: 800 }, { key: 'Enter' },
  { wait: 4000 }, { eval: LINEUP }, { wait: 700 }, { shot: 'screenshots/play-wide' },
  { viewport: [1200, 630] }, { wait: 600 }, { eval: SOCIAL_CARD }, { wait: 400 }, { shot: 'social-card' },
];

/** The website's plain pages (M27): a path, not a query, so `open` doesn't wait for the game. */
const SITE_TOUR: Step[] = [
  { open: 'parents-and-teachers/' }, { shot: 'site-parents' }, { open: 'how-to-play/' }, { shot: 'site-how-to-play' },
  // The feedback page, for grown-ups (M58).
  { open: 'feedback/' }, { shot: 'site-feedback' },
  // French pages (M33), with the accent help page.
  { open: 'fr/accents/' }, { shot: 'site-fr-accents' },
  // Spanish pages (M34), with the accent help page.
  { open: 'es/accents/' }, { shot: 'site-es-accents' },
];

const TOUR: Step[] =
  mode === 'holidays' ? HOLIDAY_TOUR : mode === 'social' ? SOCIAL_TOUR : mode === 'fewLines' ? FEW_LINES_TOUR : mode === 'partTwo' ? PART_TWO_TOUR : mode === 'units' ? UNITS_TOUR : mode === 'resume' ? RESUME_TOUR : mode === 'looseEnds' ? LOOSE_ENDS_TOUR : mode === 'hidden' ? HIDDEN_TOUR : mode === 'feedback' ? FEEDBACK_TOUR : [...MAIN_TOUR, ...HOLIDAY_TOUR, ...SITE_TOUR];

const server = await createServer({ root, logLevel: 'error', server: { port: 5199, strictPort: false } });
await server.listen();
const url = server.resolvedUrls?.local[0] ?? 'http://localhost:5199/';
const browser = await launchChrome({ width: WIDTH, height: HEIGHT, name: 'inkling-snapshots' });
const { send, evaluate, press } = browser;

async function click(label: string): Promise<void> {
  if (!(await browser.click(label))) console.warn(`  (no "${label}" button on screen; skipped)`);
}

try {
  mkdirSync(outDir, { recursive: true });
  const open = async (query: string) => {
    await send('Page.navigate', { url: url + query });
    await sleep(500);
    // A website page has no game to wait for.
    if (query === '' || query.startsWith('?')) {
      for (let i = 0; i < 100 && !(await evaluate('Boolean(window.inkling)')); i++) await sleep(200);
    }
    await sleep(1000);
  };
  if (!('open' in TOUR[0]!)) await open('');
  for (const step of TOUR) {
    if ('open' in step) {
      await open(step.open);
    } else if ('phone' in step) {
      if (step.phone) {
        await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
        await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      } else {
        await send('Emulation.setTouchEmulationEnabled', { enabled: false });
        await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
      }
    } else if ('viewport' in step) {
      await send('Emulation.setDeviceMetricsOverride', { width: step.viewport[0], height: step.viewport[1], deviceScaleFactor: 1, mobile: false });
    } else if ('shot' in step) {
      mkdirSync(dirname(join(outDir, `${step.shot}.png`)), { recursive: true });
      writeFileSync(join(outDir, `${step.shot}.png`), await browser.screenshot());
      console.log(`  ${folder}/${step.shot}.png`);
    } else if ('wait' in step) {
      await sleep(step.wait);
    } else if ('key' in step) {
      await press(step.key);
      await sleep(400);
    } else if ('click' in step) {
      await click(step.click);
      await sleep(900);
    } else if ('eval' in step) {
      await evaluate(step.eval);
    } else {
      const end = Date.now() + step.play;
      const nextKey = NEXT_KEY(step.maxX ?? 700);
      while (Date.now() < end) {
        if (await evaluate("window.inkling.world.phase !== 'playing'")) break;
        const key = await evaluate(nextKey);
        if (typeof key === 'string' && key) await press(key);
        await sleep(typeof key === 'string' && key ? 80 : 150);
      }
      await sleep(800);
    }
  }
} finally {
  await browser.close();
  await server.close();
}
