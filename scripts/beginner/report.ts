/**
 * Turns the beginner study's run logs (runs/*.jsonl) into summary.json and
 * summary.md, organised by the study's questions (docs/beginner-study/README.md).
 *
 *   node scripts/beginner/report.ts docs/beginner-study/2026-12-04
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

type Entry = Record<string, unknown> & { type: string; minutes: number };

interface ChapterRow {
  chapter: number;
  startedAt: number;
  minutes: number;
  pages: number;
  gameOvers: number;
  /** The boss at the end of the chapter, if any. */
  boss: string | null;
  bossTries: number;
  bossBeaten: boolean;
  grades: Record<string, number>;
  /** Stars on cleared ordinary pages (what the page card shows in Learn to Type), by count. */
  stars: Record<string, number>;
  accuracy: number;
  wpm: number;
  typistWpm: number;
  speed: number;
}

export interface RunSummary {
  id: string;
  end: string;
  minutes: number;
  chapterReached: number;
  chapters: ChapterRow[];
  /** Everything shown for the first time, in order. */
  newThings: { minutes: number; what: string }[];
  newThingsBy: Record<string, number>;
  busiestTenMinutes: { from: number; count: number };
  /** The chapter that took the most tries at its boss. */
  worstWall: { chapter: number; boss: string | null; tries: number; beaten: boolean; minutes: number } | null;
  helpMoments: { minutes: number; why: string }[];
  /** Learn to Type game overs in a row, from the page results: the longest run, and runs of three or more. */
  losingRuns: { longest: number; threeOrMore: number };
  /** Learn to Type chapters with three or more game overs in all. */
  toughChapters: number;
  coasting: { chapter: number; pages: number; minutes: number }[];
  suggestions: { minutes: number; text: string; accepted: unknown }[];
  menuVisits: { minutes: number; primary: unknown; focused: unknown }[];
  /** A few lines pages between chapters (milestone 50): written, or left part-way. */
  fewLines: { chapter: number; result: string; accuracy: number; seconds: number }[];
  poorPageShare: number;
  /** Layer 2 only: what the persona made of each new screen. */
  readings: { minutes: number; screen: string; understood: unknown; thinks: unknown; confusion: unknown; wantsHelp: unknown; mood: unknown; choice: unknown }[];
  firstPage: { grade: unknown; accuracy: unknown } | null;
}

const GOOD = new Set(['A+', 'A']);
const POOR = new Set(['D', 'F']);

export function summarise(id: string, entries: Entry[]): RunSummary {
  const pageEnds = entries.filter((e) => e.type === 'pageEnd');
  const chapters = new Map<number, ChapterRow>();
  for (const start of entries.filter((e) => e.type === 'pageStart' && e.mode === 'apprentice')) {
    const n = Number(start.chapter);
    const bossName = typeof start.boss === 'string' ? start.boss : null;
    if (chapters.has(n) && bossName) chapters.get(n)!.boss = bossName;
    if (!chapters.has(n)) {
      chapters.set(n, {
        chapter: n, startedAt: start.minutes, minutes: 0, pages: 0, gameOvers: 0, boss: null, bossTries: 0, bossBeaten: false, grades: {}, stars: {}, accuracy: 0, wpm: 0,
        typistWpm: Number(start.typistWpm), speed: Number((start.params as Record<string, unknown>)?.speed ?? 0),
      });
      chapters.get(n)!.boss = bossName;
    }
  }
  for (const end of pageEnds) {
    const row = chapters.get(Number(end.chapter));
    if (!row || end.mode !== 'apprentice') continue;
    row.pages++;
    if (end.result === 'gameOver') row.gameOvers++;
    if (end.page === end.pages && row.boss) {
      row.bossTries++;
      if (end.result === 'cleared') row.bossBeaten = true;
    }
    else {
      row.grades[String(end.grade)] = (row.grades[String(end.grade)] ?? 0) + 1;
      if (end.stars !== undefined) row.stars[String(end.stars)] = (row.stars[String(end.stars)] ?? 0) + 1;
    }
    row.accuracy += Number(end.accuracy);
    row.wpm += Number(end.wpm);
  }
  const rows = [...chapters.values()].sort((a, b) => a.chapter - b.chapter);
  rows.forEach((row, i) => {
    const next = rows[i + 1];
    const last = entries.at(-1)?.minutes ?? row.startedAt;
    row.minutes = round((next ? next.startedAt : last) - row.startedAt);
    if (row.pages) {
      row.accuracy = round(row.accuracy / row.pages);
      row.wpm = round(row.wpm / row.pages);
    }
  });

  // New things: first sight of each screen, tip, key set, event kind, toast.
  const newThings: { minutes: number; what: string }[] = [];
  const firsts = new Set<string>();
  const first = (key: string, minutes: number, what: string) => {
    if (firsts.has(key)) return;
    firsts.add(key);
    newThings.push({ minutes, what });
  };
  // One thing on screen can be logged more than once: a toast's title and body come up as toasts of
  // their own, a briefing is both its tip ids and its card, and an unlock card changes its button
  // ("Use it now" → "Using it ✓"). Count each once.
  const toastTexts = entries.filter((e) => e.type === 'toast').map((e) => ({ minutes: e.minutes, text: String(e.text) }));
  const partOfAnother = (e: Entry) =>
    toastTexts.some((t) => Math.abs(t.minutes - e.minutes) < 0.05 && t.text !== e.text && t.text.includes(String(e.text)));
  let lastBriefing = -1;
  let lastDialog = { minutes: -1, start: '' };
  for (const e of entries) {
    if (e.type === 'briefing') {
      lastBriefing = e.minutes;
      for (const tip of e.ids as string[]) first(`tip:${tip}`, e.minutes, `tip: ${tip}`);
    } else if (e.type === 'intro') first(`keys:${String(e.keys)}`, e.minutes, `chapter ${String(e.chapter)} keys: ${String(e.keys)}`);
    else if (e.type === 'toast') {
      if (!partOfAnother(e)) first(`toast:${String(e.text)}`, e.minutes, `toast: ${String(e.text)}`);
    } else if (e.type === 'screen' && e.new && e.dialog) {
      const text = String((e.dialog as { text: string }).text);
      const sameCard = e.minutes - lastDialog.minutes < 0.5 && text.slice(0, 40) === lastDialog.start;
      lastDialog = { minutes: e.minutes, start: text.slice(0, 40) };
      if (sameCard || (e.phase === 'briefing' && e.minutes - lastBriefing < 0.05)) continue;
      first(`screen:${String(e.key)}`, e.minutes, `dialog: ${text.slice(0, 70)}`);
    }
    else if (['guide', 'bossSpawn', 'bottleSpawned', 'charged', 'passiveReady', 'ability', 'marginNote', 'shieldUsed', 'eraserUsed'].includes(e.type)) {
      first(`event:${e.type}`, e.minutes, `first ${e.type}`);
    }
  }
  const newThingsBy = Object.fromEntries([15, 30, 60, 120].map((m) => [`first ${m} min`, newThings.filter((n) => n.minutes <= m).length]));
  let busiest = { from: 0, count: 0 };
  for (const n of newThings) {
    const count = newThings.filter((m) => m.minutes >= n.minutes && m.minutes < n.minutes + 10).length;
    if (count > busiest.count) busiest = { from: n.minutes, count };
  }

  const walls = rows.filter((r) => r.bossTries > 0).sort((a, b) => b.bossTries - a.bossTries || b.minutes - a.minutes);
  const wall = walls[0];

  // Coasting: six or more top grades in a row.
  const coasting: { chapter: number; pages: number; minutes: number }[] = [];
  let run: Entry[] = [];
  for (const e of [...pageEnds, null]) {
    if (e && e.result === 'cleared' && GOOD.has(String(e.grade))) {
      run.push(e);
      continue;
    }
    if (run.length >= 6) coasting.push({ chapter: Number(run[0]!.chapter), pages: run.length, minutes: run[0]!.minutes });
    run = [];
  }

  // Losing runs: game overs in a row, any cleared page ending the run.
  const losingRuns = { longest: 0, threeOrMore: 0 };
  let losing = 0;
  for (const e of pageEnds.filter((p) => p.mode === 'apprentice')) {
    losing = e.result === 'gameOver' ? losing + 1 : 0;
    losingRuns.longest = Math.max(losingRuns.longest, losing);
    if (losing === 3) losingRuns.threeOrMore++;
  }

  const cleared = pageEnds.filter((e) => e.result === 'cleared');
  const end = entries.find((e) => e.type === 'end');
  const firstPageEnd = pageEnds[0];
  return {
    id,
    end: String(end?.reason ?? 'unfinished'),
    minutes: round(end?.minutes ?? entries.at(-1)?.minutes ?? 0),
    chapterReached: Math.max(0, ...rows.map((r) => r.chapter)),
    chapters: rows,
    newThings,
    newThingsBy,
    busiestTenMinutes: { from: round(busiest.from), count: busiest.count },
    worstWall: wall ? { chapter: wall.chapter, boss: wall.boss, tries: wall.bossTries, beaten: wall.bossBeaten, minutes: wall.minutes } : null,
    helpMoments: entries.filter((e) => e.wantsHelp || e.unsure).map((e) => ({ minutes: e.minutes, why: String(e.wantsHelp ?? e.unsure) })),
    losingRuns,
    toughChapters: rows.filter((r) => r.gameOvers >= 3).length,
    coasting,
    suggestions: entries.filter((e) => e.suggestion).map((e) => ({ minutes: e.minutes, text: String(e.suggestion), accepted: e.accepted })),
    menuVisits: entries.filter((e) => e.menuPrimary).map((e) => ({ minutes: e.minutes, primary: e.menuPrimary, focused: e.focused })),
    fewLines: entries
      .filter((e) => e.type === 'fewLinesEnd')
      .map((e) => {
        const right = Number(e.correct ?? 0);
        const wrong = Number(e.errors ?? 0);
        return { chapter: Number(e.chapter), result: String(e.result), accuracy: right + wrong ? Math.round((right / (right + wrong)) * 1000) / 10 : 0, seconds: Number(e.seconds ?? 0) };
      }),
    readings: entries.filter((e) => e.by === 'persona').map((e) => ({
      minutes: e.minutes,
      screen: e.dialog ? String((e.dialog as { text: string }).text).slice(0, 60) : String(e.phase),
      understood: e.understood, thinks: e.thinks, confusion: e.confusion, wantsHelp: e.wantsHelp, mood: e.mood,
      choice: e.invalidChoice ?? JSON.stringify(e.action),
    })),
    poorPageShare: pageEnds.length ? round(pageEnds.filter((e) => e.result === 'gameOver' || POOR.has(String(e.grade))).length / pageEnds.length) : 0,
    firstPage: firstPageEnd ? { grade: firstPageEnd.grade, accuracy: firstPageEnd.accuracy } : cleared[0] ? { grade: cleared[0].grade, accuracy: cleared[0].accuracy } : null,
  };
}

export function readRuns(dir: string): { id: string; entries: Entry[] }[] {
  const runs = join(dir, 'runs');
  return readdirSync(runs)
    .filter((f) => f.endsWith('.jsonl'))
    .sort()
    .map((f) => ({
      id: f.replace(/\.jsonl$/, ''),
      entries: readFileSync(join(runs, f), 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line) as Entry),
    }));
}

export function writeReport(dir: string): string {
  const summaries = readRuns(dir).map((r) => summarise(r.id, r.entries));
  writeFileSync(join(dir, 'summary.json'), JSON.stringify(summaries, null, 2) + '\n');
  const md: string[] = ['# Beginner study: simulated careers', '', 'Made by `scripts/beginner/report.ts` from the logs in `runs/`. See `docs/beginner-study/README.md` for how to read it.', ''];
  md.push('| Run | Ended | Minutes | Chapter reached | First page | Poor pages | Hardest boss | Losing runs (longest / 3+ in a row) | New things in 15 / 30 / 60 min |');
  md.push('|---|---|---|---|---|---|---|---|---|');
  for (const s of summaries) {
    const by = Object.values(s.newThingsBy).slice(0, 3).join(' / ');
    md.push(`| ${s.id} | ${s.end} | ${s.minutes} | ${s.chapterReached} | ${String(s.firstPage?.grade ?? '–')} (${String(s.firstPage?.accuracy ?? '–')}%) | ${Math.round(s.poorPageShare * 100)}% | ${wallText(s.worstWall)} | ${s.losingRuns.longest} / ${s.losingRuns.threeOrMore} | ${by} |`);
  }
  for (const s of summaries) {
    md.push('', `## ${s.id}`, '');
    md.push('**Difficulty by chapter** (Q3): minutes spent, pages, game overs, grades, stars (what a cleared page shows), page accuracy and speed, against how fast the simulated player could type at the start of the chapter.', '');
    md.push('| Ch | Start (min) | Minutes | Pages | Game overs | Boss (tries) | Grades | Stars | Accuracy | Page wpm | Player wpm | Creature speed |');
    md.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
    for (const r of s.chapters) {
      const grades = Object.entries(r.grades).sort().map(([g, n]) => `${g}×${n}`).join(' ');
      const stars = Object.entries(r.stars ?? {}).sort().map(([s, n]) => `${'★'.repeat(Number(s))}×${n}`).join(' ');
      md.push(`| ${r.chapter} | ${round(r.startedAt)} | ${r.minutes} | ${r.pages} | ${r.gameOvers} | ${r.boss ? `${r.boss} (${r.bossTries}${r.bossBeaten ? '' : ', not beaten'})` : ''} | ${grades} | ${stars} | ${r.accuracy}% | ${r.wpm} | ${r.typistWpm} | ${round(r.speed)} |`);
    }
    md.push('', `**Pacing** (Q4): ${Object.entries(s.newThingsBy).map(([k, v]) => `${v} new things in the ${k}`).join(', ')}. Busiest ten minutes: ${s.busiestTenMinutes.count} new things from minute ${s.busiestTenMinutes.from}.`, '');
    md.push('<details><summary>Every first, in order</summary>', '');
    for (const n of s.newThings) md.push(`- ${round(n.minutes)} min: ${n.what}`);
    md.push('', '</details>', '');
    md.push(`**Struggling and coasting** (Q3, Q5): hardest boss ${wallText(s.worstWall)}; ${s.helpMoments.length} moments where they'd want a grown-up${s.helpMoments.length ? ` (first at minute ${round(s.helpMoments[0]!.minutes)}: ${s.helpMoments[0]!.why})` : ''}; longest losing run ${s.losingRuns.longest}, ${s.losingRuns.threeOrMore} runs of three or more; ${s.toughChapters} chapters with three or more game overs in all; ${s.coasting.length ? s.coasting.map((c) => `${c.pages} top grades in a row from chapter ${c.chapter}`).join(', ') : 'never six top grades in a row'}.`, '');
    md.push(`**A few lines** (milestone 50): ${s.fewLines.length ? s.fewLines.map((f) => `after ch ${f.chapter} ${f.result} (${f.accuracy}%, ${f.seconds} s)`).join('; ') : 'none'}.`, '');
    md.push(`**What the game suggested** (Q5): ${s.suggestions.length ? s.suggestions.map((x) => `minute ${round(x.minutes)}: "${x.text.slice(0, 80)}" (accepted: ${String(x.accepted)})`).join('; ') : 'nothing'}.`, '');
    if (s.readings.length) {
      const counts = ['yes', 'partly', 'no'].map((u) => `${s.readings.filter((r) => r.understood === u).length} ${u}`).join(', ');
      md.push(`**What the beginner made of each new screen** (Q1, Q2): understood ${counts}.`, '');
      md.push('| Min | Screen | Understood | What they think it says | Confusion | Would ask a grown-up | Mood |', '|---|---|---|---|---|---|---|');
      const cell = (v: unknown) => (v === null || v === undefined ? '' : String(v).replace(/\|/g, '/').replace(/\n/g, ' '));
      for (const r of s.readings) md.push(`| ${round(r.minutes)} | ${cell(r.screen)} | ${cell(r.understood)} | ${cell(r.thinks)} | ${cell(r.confusion)} | ${cell(r.wantsHelp)} | ${cell(r.mood)} |`);
      md.push('');
    }
    const offMenu = s.menuVisits.filter((v) => !JSON.stringify(v.primary).includes('Learn to Type'));
    md.push(`**Main menu** (Q1): visited ${s.menuVisits.length} times; ${offMenu.length} of them put something other than Learn to Type first (${[...new Set(offMenu.map((v) => JSON.stringify(v.primary)))].join(', ') || 'none'}).`);
  }
  const path = join(dir, 'summary.md');
  writeFileSync(path, md.join('\n') + '\n');
  return path;
}

function wallText(wall: RunSummary['worstWall']): string {
  if (!wall) return 'none yet';
  return `${wall.boss ?? 'boss'}, ch ${wall.chapter}: ${wall.tries} ${wall.tries === 1 ? 'try' : 'tries'}${wall.beaten ? '' : ', not beaten'}, ${wall.minutes} min`;
}

function round(n: number): number {
  return Math.round(n * 10) / 10;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dir = process.argv[2];
  if (!dir) {
    console.error('Usage: node scripts/beginner/report.ts <study folder>');
    process.exit(1);
  }
  console.log(writeReport(dir));
}
