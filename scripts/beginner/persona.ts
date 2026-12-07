/**
 * Layer 2 of the beginner study (docs/beginner-study/README.md): the same
 * career as career.ts, but each screen the player hasn't seen before is
 * handed to Claude playing a first-time typist, through a file inbox:
 *
 *   inbox/007.json   what's on screen (dialog text, buttons, chapter, game overs so far)
 *   inbox/007.png    the screenshot
 *   inbox/007.answer.json   written by the persona: what they'd press, and what they made of it
 *
 * The persona is a Claude Code subagent told to read only the inbox (the
 * prompt is in docs/beginner-study/README.md), so it knows nothing the
 * screen doesn't show. Screens seen before get the scripted choice, which
 * keeps the number of questions (and tokens) down. While a question waits
 * the game sits on that screen, so no game time passes.
 *
 *   npm run beginner:persona -- --persona kid --hours 1.5
 *
 * Options as career.ts, plus --wait (minutes to wait for an answer before
 * falling back to the scripted choice) and --max-questions.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createServer } from 'vite';
import { sleep } from '../lib/cdp.ts';
import { scripted } from './career.ts';
import { type Action, type Decider, type Decision, runCareer, wordsOn } from './driver.ts';
import { writeReport } from './report.ts';
import { PERSONAS } from './typist.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');

/** What the persona writes back. */
export interface Answer {
  /** A button's label exactly as listed, or "Enter" or "Escape". */
  choice: string;
  understood: 'yes' | 'partly' | 'no';
  /** What they think this screen is telling them, in their own words. */
  thinks: string;
  confusion?: string | null;
  /** Set when they'd call a grown-up over, with what they'd ask. */
  wantsHelp?: string | null;
  mood?: string;
}

export function inboxDecider(inbox: string, waitMinutes: number, maxQuestions: number): Decider {
  let asked = 0;
  return async (screen, context) => {
    const fallback = await scripted(screen, context);
    if (context.seenBefore || asked >= maxQuestions) return { ...fallback, note: { ...fallback.note, by: 'script' } };
    asked++;
    const n = String(asked).padStart(3, '0');
    const top = screen.dialogs.at(-1);
    writeFileSync(join(inbox, `${n}.png`), await context.screenshot());
    writeFileSync(join(inbox, `${n}.json`), JSON.stringify({
      question: asked,
      minutesPlayed: Math.round(context.minutes),
      gameOversInARow: context.fails,
      gameOversThisChapter: context.chapterFails,
      screenshot: `${n}.png`,
      // Cards drawn on the page itself have no text here: read them from the screenshot.
      dialogText: top?.text ?? null,
      buttons: top ? top.buttons.map((b) => b.label).filter(Boolean) : [],
      keys: ['Enter', 'Escape'],
    }, null, 2) + '\n');
    const answerPath = join(inbox, `${n}.answer.json`);
    const deadline = Date.now() + waitMinutes * 60000;
    while (!existsSync(answerPath) && Date.now() < deadline) await sleep(500);
    if (!existsSync(answerPath)) return { ...fallback, note: { ...fallback.note, by: 'script', noAnswer: n } };
    let answer: Answer;
    try {
      answer = JSON.parse(readFileSync(answerPath, 'utf8')) as Answer;
    } catch {
      return { ...fallback, note: { ...fallback.note, by: 'script', badAnswer: n } };
    }
    const action = toAction(answer.choice, top?.buttons ?? []);
    const note = {
      by: 'persona', question: n, understood: answer.understood, thinks: answer.thinks,
      confusion: answer.confusion ?? null, wantsHelp: answer.wantsHelp ?? null, mood: answer.mood ?? null,
    };
    // A choice that isn't on screen: a grown-up steps in with the obvious one.
    if (!action) return { ...fallback, note: { ...note, invalidChoice: answer.choice } };
    const readMs = Math.max(1200, (wordsOn(screen) / context.persona.readWpm) * 60000);
    return { action, readMs, note } satisfies Decision;
  };
}

function toAction(choice: string, buttons: { label: string; id: string | null }[]): Action | null {
  if (choice === 'Enter' || choice === 'Escape') return { kind: 'key', key: choice };
  const button = buttons.find((b) => b.label === choice) ?? buttons.find((b) => b.label && b.label.startsWith(choice));
  return button ? { kind: 'click', id: button.id, label: button.label } : null;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { values } = parseArgs({
    options: {
      persona: { type: 'string', default: 'average' },
      seed: { type: 'string', default: '1' },
      hours: { type: 'string', default: '1.5' },
      speed: { type: 'string', default: '15' },
      wall: { type: 'string', default: '240' },
      wait: { type: 'string', default: '10' },
      'max-questions': { type: 'string', default: '150' },
      out: { type: 'string' },
    },
  });
  const persona = PERSONAS[values.persona];
  if (!persona) throw new Error(`No persona "${values.persona}". Try: ${Object.keys(PERSONAS).join(', ')}`);
  const outDir = values.out ?? join(root, 'docs/beginner-study', new Date().toISOString().slice(0, 10));
  const inbox = join(outDir, 'inbox', `${persona.id}-s${values.seed}`);
  mkdirSync(inbox, { recursive: true });
  const server = await createServer({ root, logLevel: 'error', server: { port: 5298, strictPort: false, hmr: false, watch: null } });
  await server.listen();
  const url = server.resolvedUrls?.local[0] ?? 'http://localhost:5298/';
  console.log(`Persona run: ${persona.label}. Questions go to ${inbox}`);
  try {
    await runCareer({
      persona, seed: Number(values.seed), hours: Number(values.hours), speed: Number(values.speed), url,
      outDir: join(outDir, 'runs'), decide: inboxDecider(inbox, Number(values.wait), Number(values['max-questions'])),
      shots: true, wallMinutes: Number(values.wall), id: `persona-${persona.id}-s${values.seed}`,
    });
  } finally {
    // Tells the persona to stop watching the inbox (docs/beginner-study/README.md).
    writeFileSync(join(inbox, 'done'), '');
    await server.close();
  }
  console.log(`Report: ${writeReport(outDir)}`);
}
