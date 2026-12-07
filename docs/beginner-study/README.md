# Beginner study

How a player who has never typed, and has never seen Inky Keys, gets on with the learning side of the game. Nobody on the team is a beginner, so a simulated one plays instead. The study answers:

1. Can a new player start learning with little outside help (a parent or teacher now and then)?
2. Is there enough information at every stage for it to feel obvious?
3. Does it stay too easy, or get hard too fast?
4. Are new mechanics brought in at a good pace, or does the start pile them on?
5. Does the game suggest other modes at the right time, and react when the player does well or struggles?

## How it works

The game runs in real time, and a language model can't type key by key or honestly be bad at typing. So the work is split:

- **Hands: a typist model** (`scripts/beginner/typist.ts`). Each key's skill grows with practice by the power law of practice. Skill sets how long a key takes to find and how often a wrong key (usually a physical neighbour) gets pressed. New keys get extra hunting time, and mistakes rise as a sitting goes on. The personas are `average` (never typed, error-prone at first, learns at an average rate), `slow`, `quick` and `kid` (a seven-year-old: slower reading, shorter sittings). Runs are seeded, so they repeat.
- **In the page: the bot** (`scripts/beginner/bot.ts`). It types on the game clock, so the dev-only `?speed=N` (up to 30) stays faithful. It also copies the game's events into a log and grades each page with the game's own `pageGrade`.
- **Between pages: the driver** (`scripts/beginner/driver.ts`). It handles every screen: it waits as long as the persona would take to read it, picks what to press, saves a screenshot the first time a screen appears, and writes everything to `runs/<run>.jsonl`. After `sessionMinutes` of play it takes a break and reloads, as a new sitting.

Three layers, cheapest first:

| Layer | Command | Who decides on screens | Cost |
|---|---|---|---|
| 1. Simulated careers | `npm run beginner` | A script: the obvious next step | No tokens. About 1 minute of wall time per 15 simulated minutes |
| 2. Persona walkthrough | `npm run beginner:persona` + a Claude subagent | Claude playing the beginner, on screens they haven't seen before | See below |
| 3. Findings | Ask Claude to read `summary.md` and the logs | Claude (Opus) | A few minutes |

`scripts/beginner/report.ts` writes `summary.md` and `summary.json` for every run in a study folder (career.ts and persona.ts run it at the end).

## Layer 1: simulated careers

```bash
npm run beginner -- --personas average,slow,quick,kid --seeds 2 --hours 6
```

Options: `--personas`, `--seeds` (runs per persona), `--hours` (simulated play), `--speed` (default 15), `--parallel` (browsers at once, default 3), `--wall` (minutes before a run stops anyway), `--out` (default `docs/beginner-study/<date>`) and `--no-shots`.

Each headless Chrome resolves only localhost and takes a debugging port the OS picks. Every DevTools call times out after 60 s. A career whose tab closes, hangs or leaves the game ends there, with the reason on the log's last line (`end`), and the other careers carry on.

What the summary shows, by question:
- **Q3**: per chapter, the minutes spent, pages, game overs, grades and accuracy, against how fast the simulated player could type then (`Player wpm`) and the page's creature speed. Also the longest run of game overs, the share of pages graded D, F or game over, and stretches of six or more top grades in a row (coasting).
- **Q4**: every first (tip, new keys, dialog, sticker toast, first boss, first power), with the counts for the first 15, 30, 60 and 120 minutes and the busiest ten minutes.
- **Q5**: any suggestion the game made ("Ready for more?"), and whether they took it.
- **Q1**: what the main menu put first on each visit, and the moments they'd have wanted a grown-up (at least the persona's `patience` game overs in a row; any cleared page ends a run). Also the losing runs from the page results (longest, and runs of three or more) and the chapters with three or more game overs in all.
  - Studies up to `2026-12-07-ease-sooner` counted a moment from game overs since the last finished chapter, with cleared pages in between not resetting it. Once a lost page was retried on its own (2.52.2), that overcounted: most of those moments came straight after a single loss. Their losing runs can be recounted from `runs/` with `report.ts`.

## Layer 2: persona walkthrough

Start the run, then hand its inbox to a Claude Code subagent that plays the beginner:

```bash
npm run beginner:persona -- --persona kid --hours 1.5
```

The driver writes each new screen to `inbox/<run>/NNN.json` with `NNN.png`, and waits (up to `--wait` minutes, default 10) for `NNN.answer.json`. Screens seen before get the scripted choice, so only new screens cost anything. `--max-questions` (default 150) caps the total.

Prompt for the subagent (spawn it with Sonnet, see below). Give it read and write access to the inbox folder only:

> You are a seven-year-old (or: an adult) who has never typed and has never played Inky Keys. You know only what's on the screen. You read slowly and skip long text. Watch the folder `<inbox>`. For each new `NNN.json`, look at `NNN.png` and the JSON, decide what you'd do, then write `NNN.answer.json`:
> `{"choice": "<one of buttons, or Enter or Escape>", "understood": "yes" | "partly" | "no", "thinks": "what you think this screen is telling you, in your own words", "confusion": "what's unclear, or null", "wantsHelp": "what you'd ask a grown-up, or null", "mood": "one word"}`.
> Don't open any other file. Stop when `<inbox>/done` exists or nothing new arrives for 15 minutes.

The summary then gets a table of what the beginner made of each new screen. Their `thinks`, `confusion` and `wantsHelp` are the evidence for Q1 and Q2.

## Which model

| Job | Model | Why |
|---|---|---|
| The persona on new screens | Claude Sonnet 5.5 (`claude-sonnet-5-5`), low to medium effort | Good at reading screenshots and staying in character, and half Opus's price. Each answer is a short judgement. |
| Routine checks, if a later version adds glances during play | Claude Haiku 5.5 (`claude-haiku-5-5`) | Much cheaper and fast. Hands off to Sonnet on anything new. |
| Findings from the logs (Layer 3) | Claude Opus 5.5 (`claude-opus-5-5`), high effort | Reads everything and ties findings to files. Runs once. |

Before a big run, play the same 20 screens with Sonnet and with Opus as the persona and compare the confusion notes. Switch to Opus only if it catches real problems Sonnet misses. The persona's realism comes from seeing nothing but the screen, not from a bigger model.

## Cost and time

- Layer 1 uses no tokens. One simulated hour takes about 4 to 6 minutes of wall time at 15×. 4 personas × 2 seeds × 6 hours, 3 at a time, is about 1.5 hours.
- Layer 2: a 90-minute career has 40 to 60 new screens, at about 2k tokens each (screenshot plus text) plus the answer. That's roughly 0.1–0.2M tokens per walkthrough on Sonnet (well under a dollar at API prices, or a small part of a Claude plan's usage), and about an hour of wall time.
- Layer 3: about 150k tokens in, once.

## When to run it

- Once now, all three layers, for a baseline.
- Layer 1 before each release that touches the learning path (Learn to Type, tips, bosses or pacing in `src/core/config.ts`, onboarding). Compare `summary.md` with the last baseline.
- Layer 2 when onboarding, tips or the first chapters change, or about once a milestone.

## Checking the typist against a real beginner

Watch a real beginner play one sitting on `npm run dev`. In the browser console, run:

```js
const { record } = await import('/scripts/beginner/bot.ts'); window.study = record();
```

Afterwards, run `copy(JSON.stringify(study.drain()))` and save the result as a `.jsonl` (one entry per line) in a study's `runs/` folder. The report treats it like any other run. If the real chapter times and accuracy are far from the `kid` or `average` persona's, tune `practiceScale`, `alpha` and `errorRate` in `scripts/beginner/typist.ts`.

## Limits

- The bot reads a creature's text even when the game hides it (Vanishing Ink, ghosts). A real beginner can't, so those bosses look easier here than they are.
- The scripted beginner always takes the obvious button, so it never wanders into Free Play or the menus by mistake. Layer 2 is where that shows up.
- Sounds and animations aren't judged.

## What's kept

`summary.md` and `summary.json` are worth committing for each study. The `runs/` logs and screenshots, and `inbox/`, can be large, so they're git-ignored.
