/**
 * Layer 1 of the beginner study (docs/beginner-study/README.md): simulated
 * careers of players who have never typed, with no LLM. A scripted rule
 * handles each screen the way a beginner most likely would, the typist model
 * does the typing, and everything is logged for report.ts.
 *
 *   npm run beginner                                   # average learner, 10 hours, 15× speed
 *   npm run beginner -- --personas average,slow,quick --seeds 2 --hours 6
 *   npm run beginner -- --personas kid --hours 1 --speed 10 --wall 20
 *
 * Options: --personas (average, slow, quick, kid), --seeds (runs per persona),
 * --hours (simulated play), --speed (game clock multiplier, ≤ 30), --parallel
 * (browsers at once), --wall (minutes before each run stops anyway),
 * --out (folder; default docs/beginner-study/<date>), --no-shots.
 */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createServer } from 'vite';
import { type Decider, type Decision, runCareer, type Screen, wordsOn } from './driver.ts';
import { writeReport } from './report.ts';
import { PERSONAS } from './typist.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');

/** The scripted beginner: always takes the obvious next step, and logs what that was. */
export const scripted: Decider = async (screen, context) => {
  const persona = context.persona;
  const words = wordsOn(screen);
  // A screen seen before gets a glance, not a read.
  const readMs = Math.max(context.seenBefore ? 600 : 1200, (words / persona.readWpm) * 60000 * (context.seenBefore ? 0.25 : 1));
  const top = screen.dialogs.at(-1);
  if (top) return { readMs, ...dialogChoice(screen, top, persona.acceptsSuggestions, context.repeats) };
  switch (screen.phase) {
    case 'intro':
    case 'briefing':
    case 'pageCleared':
      return { readMs, action: { kind: 'key', key: 'Enter' } };
    case 'gameOver':
      return { readMs, action: { kind: 'key', key: 'Enter' }, note: context.fails >= persona.patience ? { wantsHelp: `${context.fails} game overs in a row`, chapterFails: context.chapterFails } : undefined };
    case 'paused':
      return { readMs, action: { kind: 'key', key: 'Escape' } };
    case 'notebookComplete':
      // The letters' Finale (chapter 15) leads on to part two (milestone 53): only the course's last ends the run.
      if (screen.mode === 'apprentice' && !screen.courseFinished) return { readMs, action: { kind: 'key', key: 'Enter' } };
      return { readMs, action: { kind: 'stop', reason: 'finished the course' } };
    default:
      return { readMs, action: { kind: 'key', key: 'Escape' }, note: { unsure: `nothing to press on "${screen.phase}"` } };
  }
};

function dialogChoice(screen: Screen, top: Screen['dialogs'][number], accepts: boolean, repeats: number): Omit<Decision, 'readMs'> {
  const byId = (id: string) => top.buttons.find((b) => b.id === id);
  const byText = (pattern: RegExp) => top.buttons.find((b) => pattern.test(b.label));
  const click = (b: { id: string | null; label: string }) => ({ kind: 'click' as const, id: b.id, label: b.label });
  const primary = top.buttons.filter((b) => b.primary).map((b) => b.label);

  // The title menu: a beginner wants to learn, but note what the menu offered them first.
  const learn = byId('apprentice');
  if (learn) return { action: click(learn), note: { menuPrimary: primary, focused: screen.focused } };
  // Contents (milestone 54): the newest unit open, then in it the newest chapter open.
  const units = top.buttons.filter((b) => /^unit-\d+$/.test(b.id ?? ''));
  if (units.length) {
    const newest = units.sort((a, b) => Number(b.id!.slice(5)) - Number(a.id!.slice(5)))[0]!;
    return { action: click(newest), note: { unitChosen: Number(newest.id!.slice(5)) + 1 } };
  }
  const chapters = top.buttons.filter((b) => /^chapter-\d+$/.test(b.id ?? ''));
  if (chapters.length) {
    const newest = chapters.sort((a, b) => Number(b.id!.slice(8)) - Number(a.id!.slice(8)))[0]!;
    return { action: click(newest), note: { chapterChosen: Number(newest.id!.slice(8)) + 1 } };
  }
  // The first-run welcome.
  const newToTyping = byText(/new to typing/i);
  if (newToTyping) return { action: click(newToTyping) };
  // A suggestion ("Ready for more?" and the like).
  if (/ready for more|try |would you like/i.test(top.text)) {
    const yes = top.buttons.find((b) => b.primary) ?? top.buttons[0];
    const no = byText(/not now|no thanks|later|keep|stay/i);
    // Stuck on a chapter, a child (or the grown-up nearby) takes the easier setting.
    const pick = accepts || /tricky/i.test(top.text) ? yes : no ?? yes;
    if (pick) return { action: click(pick), note: { suggestion: top.text.slice(0, 200), accepted: pick === yes } };
  }
  // The obvious button first; if pressing it left the same screen up, try the others in turn.
  const obvious = byText(/^(carry on|next|got it|ok|okay|continue|start|begin|play|done|close)\b/i) ?? top.buttons.find((b) => b.primary);
  const order = [...new Set([obvious, ...top.buttons.filter((b) => b.label && !/^(back|main menu)/i.test(b.label))])].filter((b) => b !== undefined);
  const next = order[repeats % Math.max(1, order.length)];
  if (next) return { action: click(next), note: repeats ? { retry: repeats } : undefined };
  return { action: { kind: 'key', key: 'Escape' }, note: { unsure: 'no obvious button' } };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const { values } = parseArgs({
    options: {
      personas: { type: 'string', default: 'average' },
      seeds: { type: 'string', default: '1' },
      hours: { type: 'string', default: '10' },
      speed: { type: 'string', default: '15' },
      parallel: { type: 'string', default: '3' },
      wall: { type: 'string', default: '90' },
      out: { type: 'string' },
      'no-shots': { type: 'boolean', default: false },
    },
  });
  const personas = values.personas.split(',').map((id) => {
    const persona = PERSONAS[id.trim()];
    if (!persona) throw new Error(`No persona "${id}". Try: ${Object.keys(PERSONAS).join(', ')}`);
    return persona;
  });
  const outDir = values.out ?? join(root, 'docs/beginner-study', new Date().toISOString().slice(0, 10));
  const runsDir = join(outDir, 'runs');
  const server = await createServer({ root, logLevel: 'error', server: { port: 5299, strictPort: false, hmr: false, watch: null } });
  await server.listen();
  const url = server.resolvedUrls?.local[0] ?? 'http://localhost:5299/';
  const jobs = personas.flatMap((persona) => Array.from({ length: Number(values.seeds) }, (_, i) => ({ persona, seed: i + 1 })));
  const parallel = Math.max(1, Number(values.parallel));
  console.log(`${jobs.length} career(s), ${values.hours} h each at ${values.speed}×, ${parallel} at a time → ${runsDir}`);
  try {
    const queue = [...jobs];
    await Promise.all(
      Array.from({ length: Math.min(parallel, jobs.length) }, async () => {
        for (let job = queue.shift(); job; job = queue.shift()) {
          const started = Date.now();
          console.log(`  start ${job.persona.id}-s${job.seed}`);
          try {
            await runCareer({
              persona: job.persona, seed: job.seed, hours: Number(values.hours), speed: Number(values.speed), url,
              outDir: runsDir, decide: scripted, shots: !values['no-shots'], wallMinutes: Number(values.wall),
            });
            console.log(`  done  ${job.persona.id}-s${job.seed} (${Math.round((Date.now() - started) / 60000)} min)`);
          } catch (error) {
            // One broken career shouldn't stop the others; its log ends with the reason.
            console.log(`  FAILED ${job.persona.id}-s${job.seed}: ${(error as Error).message}`);
          }
        }
      }),
    );
  } finally {
    await server.close();
  }
  const report = writeReport(outDir);
  console.log(`Report: ${report}`);
}
