/**
 * Plays one simulated beginner's career in headless Chrome (see
 * docs/beginner-study/README.md). The bot (bot.ts) types in the page on the
 * game clock; this side handles every screen in between: it "reads" each
 * one for as long as the persona would, decides what to press (a scripted
 * rule here, or Claude in persona.ts), and logs it all as JSON lines.
 */
import { createHash } from 'node:crypto';
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { launchChrome, sleep } from '../lib/cdp.ts';
import type { Persona, TypistState } from './typist.ts';

export interface Button {
  label: string;
  id: string | null;
  primary: boolean;
}

export interface Dialog {
  cls: string;
  text: string;
  buttons: Button[];
}

/** What's on screen, as the driver sees it. */
export interface Screen {
  phase: string;
  mode: string;
  chapter: number;
  page: number;
  dialogs: Dialog[];
  toasts: string[];
  focused: string | null;
  /** A few lines (or another Fair Copy page) is being typed: the bot's hands are busy. */
  writing: boolean;
  /** Learn to Type's last Finale has been reached (the save's `apprentice.finished`, milestone 53). */
  courseFinished: boolean;
}

/** What to do on a screen. */
export type Action =
  | { kind: 'key'; key: string }
  /** Click a button in the topmost dialog, by its data-id or its label. */
  | { kind: 'click'; id?: string | null; label: string }
  | { kind: 'wait' }
  | { kind: 'stop'; reason: string };

export interface Decision {
  action: Action;
  /** How long they look at the screen first (game-free time, ms). */
  readMs: number;
  /** Extra fields for the log (what they understood, and so on). */
  note?: Record<string, unknown>;
}

export interface Context {
  persona: Persona;
  /** Simulated minutes so far (play plus reading). */
  minutes: number;
  /** Game overs in a row: any cleared page resets it. */
  fails: number;
  /** Game overs since the last chapter was finished (cleared pages in between don't reset it). */
  chapterFails: number;
  /** Whether this screen (by its text) has been seen before. */
  seenBefore: boolean;
  /** How many times in a row this same screen has come back (a press that changed nothing). */
  repeats: number;
  /** The screen's PNG, when the decider asks for one. */
  screenshot(): Promise<Buffer>;
}

export type Decider = (screen: Screen, context: Context) => Promise<Decision>;

export interface CareerOptions {
  persona: Persona;
  seed: number;
  /** Simulated hours to play. */
  hours: number;
  speed: number;
  /** The Vite dev server's address. */
  url: string;
  outDir: string;
  decide: Decider;
  /** Save a screenshot of each screen the first time it appears. */
  shots: boolean;
  /** Stop after this much wall-clock time (minutes). */
  wallMinutes: number;
  /** The run's name in file names (default `<persona>-s<seed>`). */
  id?: string;
}

const WIDTH = 1280;
const HEIGHT = 800;

const SCREEN = `(() => {
  const w = window.inkling && window.inkling.world;
  if (!w) return null;
  const vis = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  const clean = (s) => s.replace(/\\s+/g, ' ').trim();
  const dialogs = [...document.querySelectorAll('.dialog')].filter(vis).map((d) => ({
    cls: d.className,
    text: clean(d.innerText).slice(0, 800),
    buttons: [...d.querySelectorAll('button')].filter((b) => vis(b) && !b.disabled).map((b) => ({
      label: clean(b.textContent).slice(0, 60),
      id: b.dataset.id || null,
      primary: /primary/.test(b.className),
    })),
  }));
  const toasts = [...document.querySelectorAll('[class*=toast]')].filter(vis).map((t) => clean(t.innerText).slice(0, 200)).filter(Boolean);
  const copy = window.inkling.fairCopy;
  return { phase: w.phase, mode: w.mode, chapter: w.page.chapter + 1, page: w.page.index + 1, dialogs, toasts, writing: !!copy && !copy.finished,
    courseFinished: !!(window.inkling.store && window.inkling.store.data.apprentice.finished),
    focused: (document.activeElement && document.activeElement.dataset && document.activeElement.dataset.id) || null };
})()`;

/** A screen's identity for "seen before": its phase and text, without numbers that change every time. */
export function screenKey(screen: Screen): string {
  const top = screen.dialogs.at(-1);
  const text = top ? top.text : '';
  return createHash('sha1').update(`${screen.phase}|${text.replace(/\d+/g, '#')}`).digest('hex').slice(0, 12);
}

export async function runCareer(options: CareerOptions): Promise<void> {
  const { persona, seed, speed } = options;
  const id = options.id ?? `${persona.id}-s${seed}`;
  const logPath = join(options.outDir, `${id}.jsonl`);
  const shotDir = join(options.outDir, id);
  mkdirSync(options.outDir, { recursive: true });
  if (options.shots) mkdirSync(shotDir, { recursive: true });
  writeFileSync(logPath, '');
  const log = (entry: Record<string, unknown>) => appendFileSync(logPath, JSON.stringify(entry) + '\n');

  // One profile for the whole career, so breaks between sittings keep the save.
  const profile = mkdtempSync(join(tmpdir(), `inkling-beginner-${id}-`));
  const browser = await launchChrome({ width: WIDTH, height: HEIGHT, profile });
  const wallEnd = Date.now() + options.wallMinutes * 60000;
  let readMs = 0;
  let playMs = 0;
  let typist: TypistState | undefined;
  let fails = 0;
  let chapterFails = 0;
  let sitting = 0;
  let sittingStart = 0;
  let shots = 0;
  let same = 0;
  let lastKey = '';
  /** A page was played since the last screen: the same screen coming back then is a new loss, not a stuck press. */
  let played = false;
  const seen = new Set<string>();
  const toastsSeen = new Set<string>();
  const minutes = () => (readMs + playMs) / 60000;
  const gameOrigin = new URL(options.url).origin;

  const open = async () => {
    await browser.send('Page.navigate', { url: `${options.url}?speed=${speed}&season=none` });
    for (let i = 0; i < 100 && !(await browser.evaluate('Boolean(window.inkling && window.inkling.world)')); i++) await sleep(200);
    await sleep(1500);
    await browser.evaluate(`(async () => {
      const { PERSONAS } = await import('/scripts/beginner/typist.ts');
      const { startBot } = await import('/scripts/beginner/bot.ts');
      window.__study = startBot(PERSONAS[${JSON.stringify(persona.id)}], ${seed}, ${JSON.stringify(typist ?? null)} ?? undefined, ${playMs});
      return true;
    })()`);
    sitting++;
    sittingStart = minutes();
    log({ type: 'sitting', sitting, minutes: round(minutes()) });
  };

  const drain = async () => {
    const entries = (await browser.evaluate('window.__study ? window.__study.drain() : []')) as Record<string, unknown>[];
    playMs = Number(await browser.evaluate('window.__study ? window.__study.playMs() : 0')) || playMs;
    for (const entry of entries) {
      const minutesAt = (readMs + Number(entry.playMs)) / 60000;
      // Game overs in a row (a lost page is tried again on its own since 2.52.2, so any cleared page
      // is getting past it), and game overs since the chapter was last finished.
      if (entry.type === 'pageEnd') {
        if (entry.result === 'gameOver') {
          fails++;
          chapterFails++;
        } else {
          fails = 0;
          if (entry.page === entry.pages) chapterFails = 0;
        }
      }
      if (entry.type === 'pageStart') played = true;
      if (entry.type !== 'phase') log({ ...entry, minutes: round(minutesAt), sitting });
    }
  };

  const context = (seenBefore: boolean): Context => ({
    persona,
    minutes: minutes(),
    fails,
    chapterFails,
    seenBefore,
    repeats: same,
    screenshot: () => browser.screenshot(),
  });

  try {
    await browser.send('Page.navigate', { url: 'about:blank' });
    await open();
    let stop = '';
    while (!stop) {
      if (Date.now() > wallEnd) {
        stop = 'wall-clock limit';
        break;
      }
      if (minutes() >= options.hours * 60) {
        stop = 'hours played';
        break;
      }
      // Anything other than the game in the tab means something else took it over: stop rather than play on.
      const origin = await browser.evaluate('location.origin');
      if (origin !== gameOrigin) {
        stop = `tab left the game (now ${String(origin)})`;
        break;
      }
      await drain();
      await browser.evaluate(`window.__study && window.__study.setSitting(${minutes() - sittingStart})`);
      const screen = (await browser.evaluate(SCREEN)) as Screen | null;
      if (!screen) {
        await sleep(300);
        continue;
      }
      for (const toast of screen.toasts) {
        if (toastsSeen.has(toast)) continue;
        toastsSeen.add(toast);
        log({ type: 'toast', text: toast, minutes: round(minutes()), sitting });
      }
      if ((screen.phase === 'playing' || screen.writing) && !screen.dialogs.length) {
        await sleep(250);
        continue;
      }
      // A break between sittings, at a natural stopping point.
      if (minutes() - sittingStart >= persona.sessionMinutes && (screen.phase === 'pageCleared' || screen.phase === 'intro')) {
        typist = (await browser.evaluate('window.__study.state()')) as TypistState;
        log({ type: 'break', minutes: round(minutes()), sitting });
        await sleep(1500);
        await open();
        continue;
      }
      const key = screenKey(screen);
      const seenBefore = seen.has(key);
      seen.add(key);
      same = key === lastKey && !played ? same + 1 : 0;
      lastKey = key;
      played = false;
      if (same > 40) {
        stop = `stuck on one screen (${screen.phase})`;
        break;
      }
      const decision = await options.decide(screen, context(seenBefore));
      let shot: string | undefined;
      if (options.shots && !seenBefore) {
        shot = `${String(++shots).padStart(3, '0')}-${screen.phase}.png`;
        writeFileSync(join(shotDir, shot), await browser.screenshot());
      }
      const top = screen.dialogs.at(-1);
      log({
        type: 'screen',
        minutes: round(minutes()),
        sitting,
        phase: screen.phase,
        mode: screen.mode,
        chapter: screen.chapter,
        page: screen.page,
        key,
        new: !seenBefore,
        dialog: top ? { cls: top.cls, text: top.text, buttons: top.buttons.map((b) => b.label) } : null,
        focused: screen.focused,
        action: decision.action,
        readMs: Math.round(decision.readMs),
        shot,
        ...decision.note,
      });
      readMs += decision.readMs;
      await sleep(Math.max(250, decision.readMs / speed));
      const action = decision.action;
      if (action.kind === 'stop') stop = action.reason;
      else if (action.kind === 'key') await browser.press(action.key);
      else if (action.kind === 'click') {
        const ok = await browser.evaluate(`(() => {
          const vis = (e) => e.getClientRects().length > 0;
          const dialog = [...document.querySelectorAll('.dialog')].filter(vis).at(-1);
          if (!dialog) return false;
          const buttons = [...dialog.querySelectorAll('button')].filter((b) => vis(b) && !b.disabled);
          const id = ${JSON.stringify(action.id ?? null)};
          const label = ${JSON.stringify(action.label)};
          const el = (id && buttons.find((b) => b.dataset.id === id))
            || buttons.find((b) => b.textContent.replace(/\\s+/g, ' ').trim().startsWith(label));
          if (!el) return false;
          el.click();
          return true;
        })()`);
        if (!ok) log({ type: 'harness', note: `nothing to click for ${action.label}`, minutes: round(minutes()) });
      }
      await sleep(400);
    }
    if (!stop.startsWith('tab left')) await drain();
    log({ type: 'end', reason: stop, minutes: round(minutes()), playMinutes: round(playMs / 60000), readMinutes: round(readMs / 60000), sittings: sitting,
      skills: await browser.evaluate('window.__study && window.__study.typist.skills()') });
  } catch (error) {
    // A lost or hung tab ends this career only; the log so far is kept.
    log({ type: 'end', reason: `harness error: ${(error as Error).message}`, minutes: round(minutes()), playMinutes: round(playMs / 60000), readMinutes: round(readMs / 60000), sittings: sitting });
    throw error;
  } finally {
    await browser.close().catch(() => {});
    rmSync(profile, { recursive: true, force: true });
  }
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Rough reading load of a screen, in words. Cards drawn on the canvas have no text to count. */
export function wordsOn(screen: Screen): number {
  const top = screen.dialogs.at(-1);
  if (top) return top.text.split(' ').length;
  return { intro: 35, briefing: 25, pageCleared: 25, gameOver: 15, notebookComplete: 20 }[screen.phase] ?? 10;
}
