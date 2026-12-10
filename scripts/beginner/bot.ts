/**
 * The simulated beginner's hands inside the page (development builds only).
 * career.ts loads it through Vite with `import('/scripts/beginner/bot.ts')`.
 *
 * It types on the game clock (so `?speed=N` stays faithful): each frame it
 * spends the game time that passed hunting for the next key, then sends that
 * key as a real keydown. It also copies the game's events into a log the
 * driver drains, and works out each page's result.
 */
import type { KeyboardLayout } from '../../src/content/layouts/types.ts';
import { pageGrade } from '../../src/core/grade.ts';
import { pageStars } from '../../src/core/campaign.ts';
import type { GameEvent, Target, World } from '../../src/core/world.ts';
import { isRevealed, pageTotal } from '../../src/core/world.ts';
import { canStart } from '../../src/core/bosses.ts';
import { oneKeyPowers, wheelNumber } from '../../src/core/abilities.ts';
import { type Persona, PERSONAS, Typist, type TypistState } from './typist.ts';

export interface LogEntry {
  /** Game time spent playing so far, all sittings (ms). */
  playMs: number;
  type: string;
  [field: string]: unknown;
}

/** The Fair Copy view's test, as A few lines uses it (only what the bot reads). */
interface CopyTest {
  text: string;
  buffer: string;
  correct: number;
  errors: number;
}

interface Inkling {
  world: World;
  speed: number;
  fairCopy: { finished: boolean; devHelpers(): { test(): CopyTest } } | null;
  renderer: { app: { ticker: { add(fn: (t: { deltaMS: number }) => void): void } } };
}

/** Game events copied to the log as they happen; the rest are only counted per page. */
const DETAILED = new Set([
  'guide', 'marginNote', 'bossSpawn', 'bossDefeated', 'bottleSpawned', 'bottleMissed', 'charged', 'passiveReady',
  'ability', 'abilityEnded', 'shieldUsed', 'eraserUsed', 'inkRestored', 'reset', 'powerTry',
]);

/** How long a beginner takes to read a power try's "Press 1 now!" and find the key (game ms). */
const TRY_FIND_MS = 2500;

interface Plan {
  targetId: number;
  wanted: string;
  char: string;
  wrong: boolean;
  waitMs: number;
}

export interface Study {
  typist: Typist;
  drain(): LogEntry[];
  state(): TypistState;
  playMs(): number;
  setSitting(minutes: number): void;
}

export function startBot(persona: Persona, seed: number, saved?: TypistState, playMsBefore = 0, typing = true): Study {
  const ink = (window as unknown as { inkling: Inkling }).inkling;
  const world = ink.world;
  const typist = new Typist(persona, world.layout, seed, saved);
  const log: LogEntry[] = [];
  const counts: Record<string, number> = {};
  let playMs = playMsBefore;
  let pageMs = 0;
  let plan: Plan | null = null;
  let tryFindMs: number | null = null;
  let lastPhase = world.phase;
  /** The A few lines page being written, and whether its end has been logged. */
  let copyOn: Inkling['fairCopy'] = null;
  let copyEnded = true;
  let linesMs = 0;
  let linePlan: { char: string; waitMs: number } | null = null;

  const write = (type: string, fields: Record<string, unknown> = {}) => log.push({ playMs: Math.round(playMs), type, ...fields });

  /**
   * Copy events as the game pushes them. The renderer empties the array each
   * frame, and starting a new game can swap in a new one, so the hook is
   * checked every frame and put back when it's gone.
   */
  function hook(): void {
    const events = world.events;
    if (Object.prototype.hasOwnProperty.call(events, 'push')) return;
    const push = events.push.bind(events);
    events.push = (...items: GameEvent[]) => {
      for (const event of items) {
        counts[event.type] = (counts[event.type] ?? 0) + 1;
        if (event.type === 'phase') onPhase(event.phase);
        else if (DETAILED.has(event.type)) write(event.type, eventFields(event));
      }
      return push(...items);
    };
  }
  hook();

  function onPhase(phase: World['phase']): void {
    const page = world.page;
    const where = { mode: world.mode, chapter: page.chapter + 1, page: page.index + 1, pages: page.pageCount, difficulty: world.difficulty };
    if (phase === 'playing' && lastPhase !== 'paused') {
      pageMs = 0;
      for (const key of Object.keys(counts)) delete counts[key];
      write('pageStart', { ...where, keys: world.keys.join(''), boss: page.hasBoss ? page.bossKind ?? true : false, params: pageParams(world), typistWpm: typist.wpm(world.keys) });
    }
    if (phase === 'briefing') write('briefing', { ...where, ids: [...world.briefing] });
    if (phase === 'intro') write('intro', { ...where, keys: world.keys.join('') });
    if (phase === 'pageCleared' || phase === 'gameOver') {
      const stats = world.pageStats;
      const minutes = pageMs / 60000;
      write('pageEnd', {
        ...where,
        result: phase === 'pageCleared' ? 'cleared' : 'gameOver',
        grade: pageGrade(stats, pageTotal(page)),
        // What a cleared Learn to Type page shows instead of the grade.
        ...(phase === 'pageCleared' && world.mode === 'apprentice' ? { stars: pageStars(world.mode, page.chapter, stats, pageTotal(page)) } : {}),
        accuracy: stats.correct + stats.errors ? Math.round((stats.correct / (stats.correct + stats.errors)) * 1000) / 10 : 0,
        correct: stats.correct,
        errors: stats.errors,
        leaks: stats.leaks,
        inkLeft: Math.round((world.ink / world.maxInk) * 100),
        seconds: Math.round(pageMs / 1000),
        wpm: minutes > 0 ? Math.round((stats.correct / 5 / minutes) * 10) / 10 : 0,
        typistWpm: typist.wpm(world.keys),
        counts: { ...counts },
      });
    }
    if (phase === 'notebookComplete') write('notebookComplete', where);
    write('phase', { phase, from: lastPhase });
    lastPhase = phase;
  }

  ink.renderer.app.ticker.add((ticker) => {
    hook();
    if (world.phase !== lastPhase) onPhase(world.phase);
    // A few lines between Learn to Type chapters (milestone 50): typed like the Speed Test.
    const copy = typing && world.mode === 'apprentice' ? ink.fairCopy : null;
    if (copy && copy !== copyOn && !copy.finished) {
      copyOn = copy;
      linesMs = 0;
      linePlan = null;
      write('fewLinesStart', { chapter: world.page.chapter + 1, chars: [...copy.devHelpers().test().text].length });
    }
    if (copyOn && (copy !== copyOn || copyOn.finished) && !copyEnded) {
      copyEnded = true;
      const test = copyOn.devHelpers().test();
      write('fewLinesEnd', { chapter: world.page.chapter + 1, result: copyOn.finished ? 'written' : 'left', correct: test.correct, errors: test.errors, seconds: Math.round(linesMs / 1000) });
    }
    if (copy && copy === copyOn && !copy.finished) {
      copyEnded = false;
      writeLines(copy.devHelpers().test(), ticker.deltaMS * ink.speed);
      return;
    }
    if (world.phase !== 'playing') {
      plan = null;
      return;
    }
    let budget = ticker.deltaMS * ink.speed;
    playMs += budget;
    pageMs += budget;
    if (!typing) return;
    // A power's first try asks for its key: they stop, find it and press it, as the note says.
    const asked = world.powerTry?.askedMs != null && oneKeyPowers(world.mode, world.keys) ? world.powerTry : null;
    if (asked) {
      plan = null;
      tryFindMs = (tryFindMs ?? TRY_FIND_MS) - budget;
      if (tryFindMs > 0) return;
      tryFindMs = null;
      sendKey(String(wheelNumber(asked.id)), world.layout);
      return;
    }
    tryFindMs = null;
    for (let presses = 0; presses < 6 && budget > 0; presses++) {
      if (!plan) plan = choose();
      if (!plan) return;
      const spend = Math.min(budget, plan.waitMs);
      plan.waitMs -= spend;
      budget -= spend;
      if (plan.waitMs > 0) return;
      const now = wanted();
      // The key they found is no longer what's wanted (its creature leaked, or another came closer): look again.
      // The same letter on a different creature still counts: the game locks onto whichever it fits.
      if (!now || now.char !== plan.wanted) {
        plan = null;
        continue;
      }
      sendKey(plan.char, world.layout);
      plan = null;
    }
  });

  /** Spend `budget` game ms on A few lines: find the next letter, fix a mistake straight away. */
  function writeLines(test: CopyTest, budget: number): void {
    playMs += budget;
    linesMs += budget;
    // At most one key a frame: the next frame reads the page again.
    if (!linePlan) {
      const text = [...test.text];
      const typed = [...test.buffer];
      const last = typed.length - 1;
      const fix = last >= 0 && typed[last] !== text[last];
      const next = text[typed.length];
      if (fix) linePlan = { char: 'Backspace', waitMs: 500 };
      else if (next === undefined) return;
      else {
        const press = typist.press(next, typed.length === 0 || text[typed.length - 1] === ' ');
        linePlan = { char: press.char, waitMs: press.delayMs };
      }
    }
    linePlan.waitMs -= budget;
    if (linePlan.waitMs > 0) return;
    sendKey(linePlan.char, world.layout);
    linePlan = null;
  }

  function choose(): Plan | null {
    const next = wanted();
    if (!next) return null;
    if (next.char === 'Backspace') return { targetId: next.target.id, wanted: 'Backspace', char: 'Backspace', wrong: false, waitMs: 500 };
    const press = typist.press(next.char, next.startOfWord);
    return { targetId: next.target.id, wanted: next.char, char: press.char, wrong: press.wrong, waitMs: press.delayMs };
  }

  /** The character the game is waiting for, on the creature a beginner would go for. */
  function wanted(): { target: Target; char: string; startOfWord: boolean } | null {
    // Only what the game would take: no hidden ghost text, no boss part that must wait its turn.
    const live = world.targets.filter((t) => {
      if (!isRevealed(t) || !canStart(world, t)) return false;
      const text = [...t.text];
      return t.buffer === undefined ? t.typed < text.length : t.buffer !== t.text;
    });
    if (!live.length) return null;
    const target = live.find((t) => t.id === world.lockedId) ?? live.sort((a, b) => a.x - b.x)[0]!;
    const text = [...target.text];
    if (target.buffer !== undefined) {
      const buffer = [...target.buffer];
      let i = 0;
      while (i < buffer.length && buffer[i] === text[i]) i++;
      if (i < buffer.length) return { target, char: 'Backspace', startOfWord: false };
      return { target, char: text[i] ?? '', startOfWord: i === 0 };
    }
    return { target, char: text[target.typed] ?? '', startOfWord: target.typed === 0 };
  }

  return {
    typist,
    drain: () => log.splice(0, log.length),
    state: () => typist.state(),
    playMs: () => playMs,
    setSitting(minutes: number) {
      typist.sittingMinutes = minutes;
    },
  };
}

/** A real keydown and keyup for `char`, with the code and Shift it takes on this layout ("\n" is Enter, for A few lines' line ends). */
function sendKey(char: string, layout: KeyboardLayout): void {
  if (char === '\n') char = 'Enter';
  let code = char === ' ' ? 'Space' : char === 'Backspace' || char === 'Enter' ? char : '';
  let shiftKey = false;
  if (!code) {
    for (const row of layout.rows) {
      for (const key of row) {
        if (key.base === char) code = key.code;
        else if (key.shift === char) {
          code = key.code;
          shiftKey = true;
        }
        if (code) break;
      }
      if (code) break;
    }
  }
  const init = { key: char, code: code || 'Unidentified', shiftKey, bubbles: true, cancelable: true };
  window.dispatchEvent(new KeyboardEvent('keydown', init));
  window.dispatchEvent(new KeyboardEvent('keyup', init));
}

function pageParams(world: World): Record<string, unknown> {
  const params = world.page.params as unknown as Record<string, unknown>;
  return Object.fromEntries(Object.entries(params).filter(([, v]) => typeof v === 'number' || typeof v === 'string'));
}

function eventFields(event: GameEvent): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(event)) {
    if (key === 'type') continue;
    if (value && typeof value === 'object') {
      const target = value as Partial<Target>;
      if (typeof target.text === 'string') out[key] = { kind: target.kind, text: target.text };
    } else out[key] = value;
  }
  return out;
}

/**
 * Logs a real player's session the same way, without typing for them: for
 * checking the typist model against a real beginner (docs/beginner-study/README.md).
 * In the browser console of `npm run dev`:
 *   const { record } = await import('/scripts/beginner/bot.ts'); window.study = record();
 * and afterwards: copy(JSON.stringify(study.drain()))
 */
export function record(): Study {
  return startBot({ ...PERSONAS.average!, id: 'real' }, 0, undefined, 0, false);
}
