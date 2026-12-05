# Beginner gameplay analysis agent

Claude Code session started 2026-12-05. 5 prompts.

Exported with `npm run transcript`. Tool output, hidden reasoning and system prompts are left out; commands are cut short when long. Private details (email, home folder) are removed.

---

## 🧑 Prompt

> I have been slowly improving different aspects of the game, but I haven't really revisited the learning side of the game and that's because I'm not a beginner and most of the people I've shown this game to are also not beginners except for my kids.
>
> With that in mind I would really like to come up with a way to analyze the game as if I was an absolute begginer.
>
> Could you come up with a plan to deploy an agent or something similar that can test the game given the following set of parameters:
>
> * They don't know how to type at all. This is their first time.
> * They have never played the game before so they are approaching it as a complete beginner.
> * They are easily prone to mistakes in the beginning but learn at an "average" rate and slowly improve their accuracy over time.
>
>
> The goals of this analysis would be to answer at least these questions:
>
> * Is it easy for a new player to start learning how to type with minimal outside support (in real life this would be a parent or teacher helping them occasionally)
> * Is there enough information at every stage of the learning process for it to be intuitive.
> * Does the game stay too easy or does it get too difficult too quickly.
> * Is the player bombarded with new features and game mechanics in the beginning or is the game paced well.
> * Does the game introduce other game modes when appropriate or react to the skill level of the player when they are doing well or having trouble playing.
> * Other goals TBD...
>
>
> Could you plan out:
>
> * What would this automated process look like and what kind of setup would be required to run this analysis in a reasonable amount of time.
> * How much would this analysis cost in tokens or time and are there ways to optimize it.
> * Should it be setup as a recurring analysis or would one time be sufficient

<details><summary>6 tool calls</summary>

- **Read** `docs/ARCHITECTURE.md`
- **Shell:** List package scripts and source layout

  ```bash
  cat package.json | head -60 && ls scripts docs && ls src src/core | head -100
  ```
- **Shell:** Read core code map, snapshot script, dev URL params

  ```bash
  cat src/core/CLAUDE.md && sed -n 1,80p scripts/snapshots.ts && grep -n "searchParams\|params.get" src/main.ts | head -40 && grep -rn "playwright\|puppeteer" package.json scripts | head
  ```
- **Shell:** Inspect onboarding, nudges, campaign and the dev hook

  ```bash
  grep -n "window.inkling\|inkling = \|timeScale" src/main.ts | head -20 && sed -n 1,60p src/core/onboarding.ts && grep -n "export" src/core/nudges.ts src/core/campaign.ts src/core/mechanics.ts | head -40 && grep -n "apprentice\|nudges\|onboarding\|mastery\|recovery" src/core/config.ts | head -30 && sed -n 80,200p scripts/snapshots.ts | grep -n "play\|autoType\|typeChar" | head -20
  ```
- **Skill** `{"skill":"claude-api","args":"pricing per model for Opus 5.5, Sonnet 5.5, Haiku 5.5, and prompt caching / batch discounts; image token cost"}`
- **Shell:** Read mechanics order and beginner tuning config

  ```bash
  sed -n 40,70p src/core/mechanics.ts && sed -n 296,320p src/core/config.ts && sed -n 498,530p src/core/config.ts && sed -n 612,670p src/core/config.ts && sed -n 1,40p src/core/nudges.ts | sed -n 1,14p && ls docs/progression | head
  ```

</details>

### 🤖 Claude

Gathering is done. I've confirmed the game already exposes `window.inkling` and has a headless Chrome driver in `scripts/snapshots.ts`. Writing the plan now.

<details><summary>1 tool call</summary>

- **Wrote** `/Users/[removed]/.claude/plans/i-have-been-slowly-lexical-diffie-of-ad4b19a3-7ba9-4022-a781-05759b522cff.md`

</details>

## 🧑 Sent while Claude was working

> Additionally this plan should identify a Claude model that is best suited for this type of analysis.

<details><summary>1 tool call</summary>

- **Edited** `/Users/[removed]/.claude/plans/i-have-been-slowly-lexical-diffie-of-ad4b19a3-7ba9-4022-a781-05759b522cff.md`

</details>

<details><summary><strong>📋 Plan for approval</strong></summary>

# Beginner play-test: a simulated first-time typist

## Context
The learning side of Inky Keys (Learn to Type / Apprentice course, tips, pacing, nudges) has only been tested by experienced typists and the author's kids. We want an automated "absolute beginner" who has never typed and never seen the game, and a report that answers:
1. Can a new player start learning with minimal outside help?
2. Is there enough information at every stage for it to feel intuitive?
3. Does difficulty stay too easy, or ramp too fast?
4. Are new mechanics introduced at a good pace, or does the start bombard the player?
5. Does the game point to other modes at the right time, and react when the player is doing well or struggling?

## The core problem, and the approach
The game runs in real time, so an LLM can't play it key by key: it is far too slow, and it can't honestly "be bad at typing". So the work is split in two:

- **Hands: a typist model (code, no LLM, no tokens).** It decides which key gets pressed and when, using a learning curve. This makes "error-prone at first, improving at an average rate" measurable and repeatable.
- **Eyes and judgement: an LLM persona (Claude).** It sees only what a child would see (screenshot + visible text), decides what to click, says what it thinks a screen means, and flags confusion. It has no access to the code or docs.

On top of those sit three layers, cheapest first:

### Layer 1: Simulated career (no tokens, run any time)
`scripts/beginner/` (new), reusing the CDP/Chrome/Vite plumbing from `scripts/snapshots.ts` (lift the shared bits into `scripts/lib/cdp.ts`).

- **Typist model** `scripts/beginner/typist.ts`, pure and unit-tested:
  - Per-key skill `s_k` grows with practice, following the power law of practice: `s_k = 1 − (1 − s0)·(1 + n_k/N)^(−α)`. Keys never practised start near zero.
  - Per keystroke: reaction time = hunt-and-peck base (~1.2 s per key at the start, falling toward ~0.25 s) scaled by `1 − s_k`, plus noise. Error chance is `p0·(1 − s_k)`. An error hits a *physical neighbour* key (taken from `src/content/layouts`), or is a doubled key.
  - Behaviours seen in real beginners: hesitation on a new key, fixation (staring at one creature too long), forgetting space, and fatigue across a session.
  - Personas are presets: `slow-learner`, `average` (the user's spec), `quick`, plus a `kid-7yo` variant with slower reading and shorter sessions. Seeded, so runs are repeatable.
- **Driver** `scripts/beginner/career.ts`: starts the game fresh (empty IndexedDB) and answers the welcome "New to typing?" with *new*. It drives the real UI via `window.inkling` (read targets from `world.targets`, send key events), so `src/main.ts` grading, rewards, briefings and nudges all run for real.
- **Accelerated clock**: add a dev-only `?speed=N` URL param in `src/main.ts` (next to `?boss=` etc.) that multiplies dt into `loop.advance`. The typist works in game time, so 10–20× speed is faithful. This is the only change to game code.
- **Telemetry log** (JSONL per run), recorded from `world.events` and the DOM:
  - Every page: chapter, keys, grade, accuracy, wpm, ink lost, game-over or cleared, retries.
  - Every tip/briefing/toast shown (`mechanics.ts` ids), every dialog opened, every unlock/sticker/level-up, every nudge, every mode suggestion.
  - The typist's "true" skill alongside the game's measure of it (`mastery.ts`), to see whether the game reads the player correctly.
- **Metrics that map to the questions**:
  - Q3: **frustration index** (game overs/retries in a row, pages below C), **boredom index** (A+ streaks while true skill is far above the page's demand), and the gap between required wpm and the typist's wpm per chapter.
  - Q4: **new-things-per-minute** in the first 30/60/120 minutes of play (tips + new keys + new creatures + unlocks + dialogs), and the largest cluster.
  - Q5: when (if ever) nudges / other modes / easing appear, compared to when the typist was ready or stuck. Note to verify: `nudges.ts` fires only in Free Write from chapter 5, so a stuck Apprentice player may get no reaction at all. That's a likely early finding.
  - Q1: **dead ends**: points where the scripted beginner can't progress without help (e.g. a page they fail 5+ times running).
- Output: `docs/beginner-study/<date>/runs/*.jsonl` + a generated `summary.md` with charts (time vs chapter, skill vs demand, new-things timeline).

Runtime: a simulated "first 10 hours" at 15× ≈ 40 min wall clock per persona. Run 3 personas × 3 seeds in parallel headless Chrome tabs: ≈ 1 hour on a laptop.

### Layer 2: Persona walkthrough (LLM, run occasionally)
A Claude agent playing the beginner over the same driver, at real or lightly accelerated speed, but **only at decision points**:
- The welcome flow, every dialog/briefing/tip card, every page-end screen, every menu visit, and a "look at the screen" check every ~2 minutes of play.
- At each point it gets: a screenshot (scaled to ~1024×640), the visible text/a11y tree, and a small "memory" (what it has learned so far, written in its own words). Between points, the typist model types.
- Persona prompt: a 7–9-year-old / adult who has never typed. Can't read the code, knows nothing outside the screen, reads slowly, skips long text, and is allowed to "ask a grown-up" (logged as a help event with the reason).
- Each step it returns structured JSON: `{action, understood: yes/partly/no, what_i_think_this_means, confusion, wanted_help, mood}`.
- Runs as a Claude Code subagent / `claude -p` script driving the built-in browser or the CDP driver. Scope: the first ~90 minutes of a career (onboarding through the first boss), which is where Q1/Q2/Q4 matter most. Layer 1 already covers the long tail.

### Layer 3: Synthesis and report
One Opus pass reads the Layer 1 summary + Layer 2 step log and writes the findings: per question, evidence (timestamps, screenshots), severity, and a suggested fix with the file it would touch (`campaign.ts`, `mechanics.ts`, `config.ts` apprentice/recovery/nudges, `onboarding.ts`). Published as a private artifact report. Findings become issues/branches one at a time.

## Which Claude model
Each job needs something different, so use a different model for each:

| Job | Model | Why |
|---|---|---|
| Persona at new screens (Layer 2) | **Claude Sonnet 5.5** (`claude-sonnet-5-5`), effort `low`–`medium` | Strong at reading screenshots and staying in character. Half Opus's price, with $0.10 cache reads for the persona prompt. Each step is a short judgement, so deep reasoning isn't needed. |
| Routine steps: "did anything change?", "which button would a kid press?" | **Claude Haiku 5.5** (`claude-haiku-5-5`) | Around 20× cheaper than Sonnet and fast. It hands off to Sonnet when a screen hash is new or it reports `understood: no`. |
| Synthesis and fix suggestions (Layer 3) | **Claude Opus 5.5** (`claude-opus-5-5`), effort `high` | Reads the whole run plus the code to tie findings to files, and weighs the evidence. Runs once, so its cost barely matters. |
| Not recommended | Claude Fable 5.2 | Twice Opus's price, for a gain that wouldn't show in short persona judgements. Keep it in reserve only if the Opus synthesis misses obvious links. |

Before the full run, check the persona model choice: play the same 20 decision points with Sonnet 5.5 and Opus 5.5 and compare the confusion notes. If Opus finds real problems that Sonnet misses, use Opus for the persona (≈ +$3 per walkthrough). Whichever model plays, the persona must not get code or tool access. Its realism comes from knowing only what's on screen, not from the model being smarter.

## Cost and time
Pricing (API list): Sonnet 5.5 $2 / $10 per M tokens in/out (cache reads $0.10), Opus 5.5 $4 / $20, Haiku 5.5 $0.10 / $0.50. A ~1024×640 screenshot is ~900 tokens.

| Piece | Volume | Tokens | API cost | Wall time |
|---|---|---|---|---|
| Layer 1 (9 careers) | – | 0 | $0 | ~1 h |
| Layer 2, 1 walkthrough, Sonnet 5.5 | ~150 decision points × (~6k cached persona/system + ~3k fresh screenshot/text/memory in, ~400 out) | ~1.4M in (≈0.9M cached), ~60k out | ≈ $1.70 | ~1.5–2 h |
| Layer 2, 3 personas | ×3 | ~4M in, ~0.2M out | ≈ $5 | parallel, ~2 h |
| Layer 3 synthesis, Opus 5.5 | ~150k in, ~15k out | | ≈ $1 | minutes |
| **Full study** | | | **≈ $6–8** | **~3 h** |

Run through Claude Code on the user's plan instead of the API, this is usage quota rather than dollars. It's comparable to a long coding session.

Optimisations:
- **Push everything to Layer 1.** Only ask the LLM about screens, never about gameplay ticks.
- **Event-driven screenshots.** Skip the periodic check when nothing new appeared. Send text only when a screen's text is unchanged since last seen (a dedupe hash).
- **Cache the persona prompt** (stable prefix) and keep a rolling summary memory instead of the full history.
- **Haiku 5.5 for routine "did anything change / which button" steps**, Sonnet only on new screens. That's roughly 3× cheaper.
- **Reuse:** screens seen in a previous run with an unchanged hash reuse that run's verdict, so re-runs only pay for changed screens.

## One-off or recurring?
- **Now: one full study** (all three layers) to get the baseline and the first round of fixes.
- **Then recurring, but cheap:** make Layer 1 a script (`npm run beginner -- <persona>`) and run it before each release, like `npm run snapshots`. Diff its metrics against the last baseline (e.g. "new-things in first 30 min went from 9 to 14", "chapter 6 frustration doubled").
- **Layer 2 only when the beginner path changes** (onboarding, Apprentice, tips, bosses in early chapters), or about once per milestone. No cron.
- **Calibrate once with the kids:** watch one real session, log the same events (an `?log=study` flag reusing the telemetry), and tune the typist's α/p0 so the simulated curve matches.

## Files
- New: `scripts/beginner/{typist.ts,typist.test.ts,career.ts,persona.ts,report.ts}`, `scripts/lib/cdp.ts` (extracted from `scripts/snapshots.ts`), `docs/beginner-study/README.md`.
- Changed: `src/main.ts` (dev-only `?speed=` and optional `?log=study`), `package.json` (`beginner` script), `docs/ARCHITECTURE.md` Scripts section, `CLAUDE.md` "Before calling work done" (mention the beginner run for learning-path changes).
- Reused: `window.inkling` hook (`src/main.ts:2803`), `world.events`, `mechanics.ts` ids, `mastery.ts`, `grade.ts`, `nudges.ts`, layout neighbour data in `src/content/layouts`.
- No network beyond localhost in the scripts. LLM calls happen from Claude Code / the script, never from the game. `PRIVACY.md` is unaffected.

## Verification
- `typist.test.ts`: the curve is monotonic, errors land on neighbouring keys, seeded runs are identical.
- A dry run of one simulated hour at 15× matches a 4-minute real-time slice (same grades within noise), which shows the speed-up is faithful.
- `npm run check` and `npm run build` pass. `?speed` is ignored in production builds.
- Layer 2 smoke test: 10 decision points, then check the JSON log and the screenshots line up.
- Sanity check: the `quick` persona should trigger "Ready for more?"-style reactions sooner than `average`. If neither ever does, that's a finding, not a bug in the harness.


</details>

<details><summary>6 tool calls</summary>

- **Presented the plan** (shown above)
- **Shell:** Create branch and read the snapshot driver

  ```bash
  git checkout -b feat/beginner-study && wc -l scripts/snapshots.ts && sed -n 80,400p scripts/snapshots.ts
  ```
- **Shell:** Read the CDP plumbing at the end of the snapshot script

  ```bash
  sed -n 560,729p scripts/snapshots.ts
  ```
- **Shell:** Find the game loop and dev-param handling

  ```bash
  grep -n "loop.advance\|import.meta.env\|const params\|ticker.add\|new FixedStepLoop\|deltaMS" src/main.ts | head -30 && cat src/core/loop.ts && sed -n 2780,2810p src/main.ts
  ```
- **Shell:** Check for wall-clock use and list world event types

  ```bash
  grep -n "Date.now\|performance.now" src/core/*.ts src/main.ts | grep -v test | head -30; grep -n "events.push\|type: '" src/core/world.ts | grep -o "type: '[a-zA-Z]*'" | sort -u | head -60
  ```
- **Shell:** See how events are cleared and the World fields

  ```bash
  grep -rn "events = \[\]\|events.length = 0\|events.splice" src --include=*.ts | grep -v test | head; grep -n "^export interface World" -A80 src/core/world.ts | head -130
  ```

</details>

### 🤖 Claude

I'm reading the game's event and loop code so the simulated player can hook in. Next I'll write the helpers.

<details><summary>7 tool calls</summary>

- **Shell:** Find event draining, page and stats fields

  ```bash
  grep -rn "events.length = 0\|\.events = \[\]\|events.splice" src | grep -v "test" | head; grep -n "PageState {" -A40 src/core/world.ts | grep -n "chapter\|index\|spawned\|size\|retries\|grade" | head; grep -n "interface Stats" -A20 src/core/stats.ts
  ```
- **Shell:** Check launch config and keyboard listener target

  ```bash
  cat .claude/launch.json 2>/dev/null; ls .claude; grep -n "addEventListener('key" src/input/keyboard.ts | head
  ```
- **preview_start** `{"name":"inky-keys-dev"}`
- **javascript_tool** `{"action":"javascript_exec","text":"localStorage.clear(); const dbs = await indexedDB.databases(); for (const d of dbs) indexedDB.deleteDatabase(d.name); location.reload(); dbs.map(d=>d.name)"}`
- **computer** `{"action":"screenshot","scale":0.5}`
- **read_page** `{"filter":"interactive"}`
- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"left_click","ref":"ref_22","action_summary":"Moves to welcome step 2"}},{"name":"get_page_text","input":{"max_chars":1500}},{"name":"find","input":{"query":"button"}}]}`

</details>

### 🤖 Claude

I'm walking through the first-run welcome by hand to see the screens the simulated beginner will need to get through.

<details><summary>6 tool calls</summary>

- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"left_click","ref":"ref_96","action_summary":"Moves to welcome step 3"}},{"name":"computer","input":{"action":"screenshot","scale":0.6}}]}`
- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"left_click","coordinate":[400,245],"action_summary":"Chooses I'm new to typing"}},{"name":"computer","input":{"action":"wait","duration":1.5}},{"name":"computer","input":{"action":"screenshot","scale":0.6}},{"name":"javascript_tool","input":{"action"
… (272 more characters)`
- **Shell:** Read keyboard layout types and test config

  ```bash
  sed -n 1,80p src/content/layouts/types.ts && grep -n "export" src/content/layouts/index.ts | head && cat src/content/CLAUDE.md | head -40 && cat vitest.config.* 2>/dev/null; grep -n "include\|test" vite.config.ts | head
  ```
- **Shell:** Read test include, tsconfig and context-map test

  ```bash
  sed -n 85,100p vite.config.ts && cat tsconfig.json && sed -n 1,40p src/contextMaps.test.ts
  ```
- **Shell:** Look up grading, save shape, menu tiles and key handling

  ```bash
  grep -n "export function pageGrade" -A12 src/core/grade.ts; grep -n "apprentice:" -A12 src/storage/schema.ts | head -30; grep -n "data-id\|dataset.id" src/ui/menu.ts | head; grep -n "e.key\b\|event.key\|e.code\|shiftKey" src/input/keyboard.ts | head; grep -n "type: 'phase'" src/core/*.ts | head -3; grep -n "'phase'" -B2 -A3 src/core/world.ts | sed -n 1,20p
  ```
- **Shell:** Check page size helper, grade call and phases

  ```bash
  sed -n 240,250p src/core/world.ts; grep -n "pageGrade(" src/main.ts | head -3; grep -n "type GamePhase" -A3 src/core/world.ts; sed -n 60,92p src/input/keyboard.ts
  ```

</details>

### 🤖 Claude

I've worked out how the game handles keys, events and grading. Now I'm writing the shared browser helpers and the `?speed=` clock.

<details><summary>6 tool calls</summary>

- **Wrote** `scripts/lib/cdp.ts`
- **Shell:** Switch the snapshot script to the shared CDP helpers and typecheck

  ```bash
  python3 - <<'EOF'
  p='scripts/snapshots.ts'
  s=open(p).read()
  i=s.index('const sleep = (ms: number)')
  head=s[:i]
  tail='''const server = await createServer({ root, logLevel: 'error', server: { port: 5199, strictPort: false } });
  await server.listen();
  const url = server.resolvedUrls?.local[0] ?? 'http://localhost:5199/';
  const browser = await launchChrome({ width: WIDTH, height: HEIGHT, name: 'inkling-snapshots' });
  const { send, evaluate, press } = browser;

  async function click(label: string): Promise<void> {
    if (!(await browser.click(label))) console.warn(`  (no "${label}" button on screen; 
  … (1615 more characters)
  ```
- **Shell:** Read main.ts around dev params and the loop

  ```bash
  sed -n 155,195p src/main.ts && sed -n 490,497p src/main.ts && sed -n 2530,2540p src/main.ts
  ```
- **Shell:** Add the dev-only speed multiplier to the game loop

  ```bash
  python3 - <<'EOF'
  p='src/main.ts'
  s=open(p).read()
  old="""  const loop = new FixedStepLoop((stepMs) => (game.coop?.follower ? stepFollower(game, stepMs) : stepWorld(game, stepMs)));
  """
  new="""  /**
     * In development, `?speed=N` (1–30) runs the game clock N times faster, for the
     * simulated beginner (scripts/beginner/). Production builds always run at 1.
     */
    const devSpeed = (() => {
      if (!import.meta.env.DEV) return 1;
      const asked = Number(new URLSearchParams(location.search).get('speed'));
      return Number.isFinite(asked) && asked >= 1 ? Math.min(asked, 30) : 1;
    })();
    co
  … (471 more characters)
  ```
- **Shell:** Expose the dev speed on the window.inkling hook

  ```bash
  sed -i '' 's/inkling = { world: game, loop, renderer,/inkling = { world: game, loop, renderer, speed: devSpeed,/' src/main.ts && grep -c "speed: devSpeed" src/main.ts
  ```
- **Wrote** `scripts/beginner/typist.ts`

</details>

### 🤖 Claude

I'm writing the simulated beginner's typing model and its tests.

<details><summary>4 tool calls</summary>

- **Shell:** Check rng and layout exports

  ```bash
  grep -n "export function mulberry32" src/core/rng.ts; grep -n "export const US_QWERTY" src/content/layouts/*.ts
  ```
- **Wrote** `scripts/beginner/typist.test.ts`
- **Shell:** Include script tests in vitest and run the typist tests

  ```bash
  sed -i '' "s#include: \['src/\*\*/\*.test.ts'\]#include: ['src/**/*.test.ts', 'scripts/**/*.test.ts']#" vite.config.ts && grep -n "include:" vite.config.ts && npx vitest run scripts/beginner 2>&1 | tail -20
  ```
- **Shell:** Check typist loads in plain Node

  ```bash
  grep -n "^import" src/core/rng.ts; node -e "import('./scripts/beginner/typist.ts').then(m=>console.log(Object.keys(m.PERSONAS)))"
  ```

</details>

### 🤖 Claude

Node's type-stripping can't handle constructor parameter properties, so I'm switching them to plain fields.

<details><summary>2 tool calls</summary>

- **Edited** `scripts/beginner/typist.ts`
- **Shell:** Recheck typist loads in Node and tests pass

  ```bash
  node -e "import('./scripts/beginner/typist.ts').then(m=>console.log(Object.keys(m.PERSONAS)))" && npx vitest run scripts/beginner 2>&1 | grep -E "Tests|fail"
  ```

</details>

### 🤖 Claude

Tests pass. Next is the in-page bot that types for the beginner and records what the game shows them.

<details><summary>4 tool calls</summary>

- **Wrote** `/Users/[removed]/placeholder`
- **Wrote** `scripts/beginner/bot.ts`
- **Shell:** Typecheck the bot

  ```bash
  sed -n 208,218p src/core/world.ts; npx tsc --noEmit 2>&1 | head
  ```
- **Shell:** Fix the page count field and typecheck

  ```bash
  sed -i '' 's/pages: page.size,/pages: page.pageCount,/' scripts/beginner/bot.ts && npx tsc --noEmit && echo ok
  ```

</details>

### 🤖 Claude

Now I'm trying the bot in the browser pane at 10× speed.

<details><summary>3 tool calls</summary>

- **navigate** `{"url":"http://localhost:5174/?speed=10&season=none"}`
- **javascript_tool** `{"action":"javascript_exec","text":"await new Promise(r=>setTimeout(r,2500)); const m = await import('/scripts/beginner/typist.ts'); const b = await import('/scripts/beginner/bot.ts'); window.__study = b.startBot(m.PERSONAS.average, 1); const w=window.inkling.world; ({phase:w.phase, speed: window.in
… (119 more characters)`
- **computer** `{"action":"screenshot","scale":0.5}`

</details>

### 🤖 Claude

A first finding already: when the new player comes back, the main menu highlights **Free Play**, not Learn to Type. I'll log that. Now starting Learn to Type with the bot running:

<details><summary>7 tool calls</summary>

- **javascript_tool** `{"action":"javascript_exec","text":"const tiles=[...document.querySelectorAll('[data-id]')].filter(e=>e.offsetParent).map(e=>e.dataset.id+'|'+e.className+'|'+e.textContent.trim().slice(0,30)); const menu=document.querySelector('.menu'); ({tiles, menuClass: menu?.className, menuVisible: !!menu?.offse
… (56 more characters)`
- **javascript_tool** `{"action":"javascript_exec","text":"document.querySelector('[data-id=apprentice]').click(); await new Promise(r=>setTimeout(r,1500)); const w=window.inkling.world; const p1=w.phase; window.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true})); await new Promise(r=>setTi
… (294 more characters)`
- **computer** `{"action":"screenshot","scale":0.5}`
- **javascript_tool** `{"action":"javascript_exec","text":"const ids=[...document.querySelectorAll('[data-id]')].filter(e=>e.getClientRects().length).map(e=>e.dataset.id+'|'+e.tagName+'|'+(e.disabled?'dis':'')+'|'+e.textContent.trim().slice(0,25)); ({ids: ids.slice(0,12), active: document.activeElement?.outerHTML.slice(0,
… (8 more characters)`
- **javascript_tool** `{"action":"javascript_exec","text":"document.querySelector('[data-id=chapter-0]').click(); await new Promise(r=>setTimeout(r,1500)); const w=window.inkling.world; const p1=w.phase; window.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true})); await new Promise(r=>setTim
… (325 more characters)`
- **javascript_tool** `{"action":"javascript_exec","text":"const w=window.inkling.world; ({ownPush: Object.prototype.hasOwnProperty.call(w.events,'push'), len: w.events.length})"}`
- **Shell:** Find where the events array is replaced

  ```bash
  grep -n "events = \|events: \[\]" src/core/*.ts src/main.ts | grep -v test
  ```

</details>

### 🤖 Claude

The game swaps out its event list now and then, so the recorder lost its hook. I'm making it re-attach every frame.

<details><summary>6 tool calls</summary>

- **Shell:** Make the event hook re-attach and catch missed phase changes

  ```bash
  python3 - <<'EOF'
  p='scripts/beginner/bot.ts'
  s=open(p).read()
  old="""  // Copy events as the game pushes them (the renderer empties the same array each frame).
    const events = world.events;
    const push = events.push.bind(events);
    events.push = (...items: GameEvent[]) => {
      for (const event of items) {
        counts[event.type] = (counts[event.type] ?? 0) + 1;
        if (event.type === 'phase') onPhase(event.phase);
        else if (DETAILED.has(event.type)) write(event.type, eventFields(event));
      }
      return push(...items);
    };
  """
  new="""  /**
     * Copy events as the game pushes them
  … (1072 more characters)
  ```
- **javascript_tool** `{"action":"javascript_exec","text":"location.reload()"}`
- **javascript_tool** `{"action":"javascript_exec","text":"await new Promise(r=>setTimeout(r,2500)); const m = await import('/scripts/beginner/typist.ts'); const b = await import('/scripts/beginner/bot.ts?v=2'); window.__study = b.startBot(m.PERSONAS.average, 1); const w=window.inkling.world; const enter=()=>window.dispat
… (486 more characters)`
- **computer** `{"action":"screenshot","scale":0.5}`
- **javascript_tool** `{"action":"javascript_exec","text":"const open=[...document.querySelectorAll('.dialog, dialog, [role=dialog], [class*=toast], [class*=card]')].filter(e=>e.getClientRects().length).map(e=>({tag:e.tagName, cls:e.className, text:e.innerText.slice(0,100)})); open"}`
- **javascript_tool** `{"action":"javascript_exec","text":"const w=window.inkling.world; [...document.querySelectorAll('.dialog button')].find(b=>/got it/i.test(b.textContent)).click(); await new Promise(r=>setTimeout(r,30000)); ({now:w.phase, log: window.__study.drain().filter(e=>e.type!=='phase'), skills: window.__study
… (152 more characters)`

</details>

### 🤖 Claude

The bot plays: on page one it got 61% accuracy and an **F**, which a real first-timer would see too. Checking what the end-of-page screen looks like:

<details><summary>2 tool calls</summary>

- **computer** `{"action":"screenshot","scale":0.5}`
- **javascript_tool** `{"action":"javascript_exec","text":"[...document.querySelectorAll('.dialog')].filter(e=>e.getClientRects().length).map(e=>({cls:e.className, text:e.innerText.slice(0,300), buttons:[...e.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>b.className+':'+b.textContent.trim())}))"}`

</details>

### 🤖 Claude

The page-end card is drawn on the canvas, so the driver will move past it with Enter. Writing the career driver now.

<details><summary>6 tool calls</summary>

- **Wrote** `scripts/beginner/driver.ts`
- **Shell:** Click dialog buttons by id or label instead of CSS selectors

  ```bash
  python3 - <<'EOF'
  p='scripts/beginner/driver.ts'
  s=open(p).read()
  s=s.replace("""  | { kind: 'click'; selector: string; label: string }""","""  /** Click a button in the topmost dialog, by its data-id or its label. */
    | { kind: 'click'; id?: string | null; label: string }""")
  old=s[s.index("        const ok = await browser.evaluate(`(() => {"):s.index("        if (!ok) log(")]
  new="""        const ok = await browser.evaluate(`(() => {
            const vis = (e) => e.getClientRects().length > 0;
            const dialog = [...document.querySelectorAll('.dialog')].filter(vis).at(-1);
            if
  … (742 more characters)
  ```
- **Shell:** Remove unused bits and typecheck

  ```bash
  sed -i '' 's/import { type Browser, launchChrome, sleep }/import { launchChrome, sleep }/; s/const context = (screen: Screen, seenBefore: boolean): Context/const context = (seenBefore: boolean): Context/; s/options.decide(screen, context(screen, seenBefore))/options.decide(screen, context(seenBefore))/' scripts/beginner/driver.ts && grep -n 'replace(/' scripts/beginner/driver.ts && npx tsc --noEmit && echo ok
  ```
- **Shell:** Keep browser profiles in a temp folder and remove them after

  ```bash
  python3 - <<'EOF'
  p='scripts/beginner/driver.ts'
  s=open(p).read()
  s=s.replace("""  const profile = join(options.outDir, `.profile-${id}`);""","""  const profile = mkdtempSync(join(tmpdir(), `inkling-beginner-${id}-`));""")
  s=s.replace("""  } finally {
      await browser.close();
    }""","""  } finally {
      await browser.close();
      rmSync(profile, { recursive: true, force: true });
    }""")
  s=s.replace("import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';","import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';\nimport { tmpdir } from 'node:os';"
  … (54 more characters)
  ```
- **Wrote** `scripts/beginner/career.ts`
- **Shell:** Tidy the decision type and look up grade names

  ```bash
  python3 - <<'EOF'
  p='scripts/beginner/career.ts'
  s=open(p).read()
  s=s.replace("function dialogChoice(screen: Screen, top: Screen['dialogs'][number], accepts: boolean): Pick<ReturnType<Decider> extends Promise<infer D> ? D : never, 'action' | 'note'> {","function dialogChoice(screen: Screen, top: Screen['dialogs'][number], accepts: boolean): Omit<Decision, 'readMs'> {")
  s=s.replace("import { type Decider, runCareer, type Screen, wordsOn } from './driver.ts';","import { type Decider, type Decision, runCareer, type Screen, wordsOn } from './driver.ts';")
  open(p,'w').write(s)
  EOF
  grep -n "grades:"
  … (81 more characters)
  ```

</details>

### 🤖 Claude

Writing the report generator. It turns each run's log into the answers to your five questions.

<details><summary>2 tool calls</summary>

- **Wrote** `scripts/beginner/report.ts`
- **Shell:** Typecheck and lint the new scripts

  ```bash
  npx tsc --noEmit && npx eslint scripts/beginner scripts/lib scripts/snapshots.ts 2>&1 | tail -20
  ```

</details>

### 🤖 Claude

Typecheck and lint pass. Now a short trial run: 30 simulated minutes for the average learner.

<details><summary>2 tool calls</summary>

- **Shell:** Add the npm script and run a 30-minute simulated career

  ```bash
  npm pkg set scripts.beginner="node scripts/beginner/career.ts" && timeout 600 node scripts/beginner/career.ts --personas average --hours 0.5 --speed 15 --wall 8 --out <temp file> 2>&1 | grep -v "file extension\|VITE_CONFIG\|without a file" | tail -20
  ```
- **Shell:** Look at the trial run's report and log

  ```bash
  cd <temp file> && cat summary.md | head -60; echo ---; grep -c . runs/average-s1.jsonl; grep '"type":"screen"' runs/average-s1.jsonl | head -12 | cut -c1-400; grep '"harness"\|"end"' runs/average-s1.jsonl | cut -c1-400; ls runs/average-s1 | head
  ```

</details>

### 🤖 Claude

Close to working. It stalled after the "You unlocked something!" card, so I'm checking the end of the log:

<details><summary>1 tool call</summary>

- **Shell:** Read the end of the trial log

  ```bash
  cd <temp file> && tail -8 runs/average-s1.jsonl | cut -c1-600
  ```

</details>

### 🤖 Claude

The bot kept pressing "Use it now", which stays open as "Using it ✓". I'm teaching it to try a different button when a click changes nothing.

<details><summary>3 tool calls</summary>

- **Shell:** Try other buttons when a click leaves the same screen

  ```bash
  python3 - <<'EOF'
  p='scripts/beginner/driver.ts'
  s=open(p).read()
  s=s.replace("""  /** Whether this screen (by its text) has been seen before. */
    seenBefore: boolean;""","""  /** Whether this screen (by its text) has been seen before. */
    seenBefore: boolean;
    /** How many times in a row this same screen has come back (a press that changed nothing). */
    repeats: number;""")
  s=s.replace("""  const context = (seenBefore: boolean): Context => ({
      persona,
      minutes: minutes(),
      fails,
      seenBefore,""","""  const context = (seenBefore: boolean): Context => ({
      persona,
      minute
  … (1437 more characters)
  ```
- **Shell:** Skip unlabeled buttons and run a 90-minute simulated career

  ```bash
  sed -i '' 's/...top.buttons.filter((b) => !\/^(back|main menu)\/i.test(b.label))/...top.buttons.filter((b) => b.label \&\& !\/^(back|main menu)\/i.test(b.label))/' scripts/beginner/career.ts && grep -n "b.label &&" scripts/beginner/career.ts && rm -rf <temp file> && timeout 900 node scripts/beginner/career.ts --personas average --hours 1.5 --speed 15 --wall 12 --out <temp file> 2>&1 | grep -v "file extension\|VITE_CONFIG\|without a file" | tail -5
  ```
- **Shell:** Read the 90-minute run report

  ```bash
  cd <temp file> && sed -n 1,30p summary.md; grep -o '"Struggling.*' summary.md; tail -c 1500 summary.md; grep '"harness"\|"break"\|"sitting"\|"end"\|wantsHelp\|unsure' runs/average-s1.jsonl | cut -c1-300 | head -20
  ```

</details>

### 🤖 Claude

A 90-minute run finished. Chapter 3 looks odd (142 pages, 45 game overs, 77 minutes), and no break between sittings was taken. Digging into both:

<details><summary>4 tool calls</summary>

- **Shell:** Trace chapter 3 events in the run log

  ```bash
  cd <temp file> && python3 - <<'EOF'
  import json
  rows=[json.loads(l) for l in open('runs/average-s1.jsonl')]
  for r in rows:
      if 8<=r.get('minutes',0)<=16 and r['type'] in ('pageEnd','screen','intro','briefing','pageStart'):
          d=r.get('dialog') or {}
          print(r['minutes'], r['type'], r.get('mode'), r.get('chapter'), r.get('page'), r.get('pages'), r.get('result',''), r.get('grade',''), r.get('phase',''), (d.get('text') or '')[:60], r.get('action',''))
  EOF
  ```
- **Shell:** Look at the boss page results in detail

  ```bash
  cd <temp file> && python3 - <<'EOF'
  import json
  rows=[json.loads(l) for l in open('runs/average-s1.jsonl')]
  boss=[r for r in rows if r['type']=='pageEnd' and r.get('chapter')==3 and r.get('page')==3]
  print(len(boss), sum(1 for r in boss if r['result']=='cleared'))
  for r in boss[:3]+boss[-3:]:
      print(r['minutes'], r['result'], r['accuracy'], r['correct'], r['errors'], r['leaks'], r['seconds'], r['typistWpm'], r['counts'])
  starts=[r for r in rows if r['type']=='pageStart' and r.get('chapter')==3 and r.get('page')==3]
  print(starts[0]['params'], star
  … (49 more characters)
  ```
- **Read** `<temp file>`
- **Shell:** Count breaks and sittings in the log

  ```bash
  cd <temp file> && grep -c '"type":"break"' runs/average-s1.jsonl; grep '"type":"sitting"' runs/average-s1.jsonl
  ```

</details>

### 🤖 Claude

Breaks were working; my earlier filter just cut them off. Now the bot fix:

<details><summary>2 tool calls</summary>

- **Edited** `scripts/beginner/bot.ts`
- **Shell:** Typecheck after the bot change

  ```bash
  npx tsc --noEmit 2>&1 | head -5
  ```

</details>

### 🤖 Claude

Next is Layer 2: the Claude persona that reads each new screen. I'm checking the SDK's structured-output format first.

<details><summary>7 tool calls</summary>

- **Shell:** Read the TypeScript structured outputs docs

  ```bash
  cd <temp file> && grep -n "output_config" -A25 typescript/claude-api/tool-use.md | sed -n 1,80p
  ```
- **Shell:** Read the structured output examples

  ```bash
  cd <temp file> && sed -n 540,595p typescript/claude-api/tool-use.md; grep -n "json_schema" -B3 -A12 shared/tool-use-concepts.md | head -50
  ```
- **Shell:** Add the Anthropic SDK as a dev dependency

  ```bash
  npm install --save-dev @anthropic-ai/sdk 2>&1 | tail -3 && grep -n "anthropic" package.json && ls node_modules/@anthropic-ai/sdk/package.json && node -e "console.log(require('./node_modules/@anthropic-ai/sdk/package.json').version)"
  ```
- **Shell:** Check the claude CLI's headless flags

  ```bash
  which claude; claude --help 2>&1 | grep -E "^\s+(-p|--print|--model|--system-prompt|--append-system-prompt|--output-format|--json-schema|--allowedTools|--allowed-tools|--tools|--disallowed|--permission-mode|--max-turns|--add-dir|--no-session|--setting|--strict-mcp|--mcp-config|--effort)" | cut -c1-200
  ```
- **Shell:** Look for a claude CLI install

  ```bash
  ls ~/.claude/local 2>/dev/null; ls /Applications | grep -i claude; ls ~/.local/bin 2>/dev/null | head; ls "/Applications/Claude.app/Contents/Resources" 2>/dev/null | grep -i claude | head; echo $PATH | tr ':' '\n' | head -20
  ```
- **Wrote** `scripts/beginner/persona.ts`
- **Shell:** Let runs name themselves, add the persona script, and check types

  ```bash
  python3 - <<'EOF'
  p='scripts/beginner/driver.ts'
  s=open(p).read()
  s=s.replace("""  /** Stop after this much wall-clock time (minutes). */
    wallMinutes: number;
  }""","""  /** Stop after this much wall-clock time (minutes). */
    wallMinutes: number;
    /** The run's name in file names (default `<persona>-s<seed>`). */
    id?: string;
  }""")
  s=s.replace("  const id = `${persona.id}-s${seed}`;","  const id = options.id ?? `${persona.id}-s${seed}`;")
  open(p,'w').write(s)
  EOF
  npm pkg set scripts.beginner:persona="node scripts/beginner/persona.ts" && npx tsc --noEmit && npx eslint scripts/beginner && e
  … (6 more characters)
  ```

</details>

### 🤖 Claude

Adding the persona's notes (what it understood, what confused it, when it would want help) to the report:

<details><summary>1 tool call</summary>

- **Shell:** Add persona readings to the report and re-run it

  ```bash
  cd /Users/[removed] 2>/dev/null; cd /Users/[removed]/projects/inky-keys && python3 - <<'EOF'
  p='scripts/beginner/report.ts'
  s=open(p).read()
  s=s.replace("""  poorPageShare: number;
    firstPage""","""  poorPageShare: number;
    /** Layer 2 only: what the persona made of each new screen. */
    readings: { minutes: number; screen: string; understood: unknown; thinks: unknown; confusion: unknown; wantsHelp: unknown; mood: unknown; choice: unknown }[];
    firstPage""")
  s=s.replace("""    poorPageShare: pageEnds.length""","""    readings: entries.filter((e) => e.by === 'persona').map((e) => ({
      
  … (1412 more characters)
  ```

</details>

### 🤖 Claude

Now the docs and a record-only mode for calibrating against your kids. Updating the bot first:

<details><summary>5 tool calls</summary>

- **Shell:** Find the bot's entry point and frame hook

  ```bash
  grep -n "export function startBot\|ink.renderer.app.ticker.add\|    if (world.phase !== 'playing') {" scripts/beginner/bot.ts
  ```
- **Shell:** Add a record-only mode to the bot

  ```bash
  python3 - <<'EOF'
  p='scripts/beginner/bot.ts'
  s=open(p).read()
  s=s.replace("export function startBot(persona: Persona, seed: number, saved?: TypistState, playMsBefore = 0): Study {",
  """export function startBot(persona: Persona, seed: number, saved?: TypistState, playMsBefore = 0, typing = true): Study {""")
  old="""    let budget = ticker.deltaMS * ink.speed;
      playMs += budget;
      pageMs += budget;
  """
  assert old in s
  s=s.replace(old,"""    let budget = ticker.deltaMS * ink.speed;
      playMs += budget;
      pageMs += budget;
      if (!typing) return;
  """)
  s=s.rstrip()+"""

  /**
   * Logs a real
  … (712 more characters)
  ```
- **Wrote** `docs/beginner-study/README.md`
- **Shell:** Read gitignore, architecture scripts list and CLAUDE.md checklist

  ```bash
  cat .gitignore && grep -n "Scripts" -A8 docs/ARCHITECTURE.md | head -12 && grep -n "Before calling work done" -A6 CLAUDE.md
  ```
- **Shell:** Update gitignore, architecture map and CLAUDE.md checklist

  ```bash
  python3 - <<'EOF'
  import re
  p='.gitignore'
  s=open(p).read()
  s=s.rstrip()+"\n\n# Beginner study logs, screenshots and persona inboxes (summaries are kept)\ndocs/beginner-study/*/runs/\ndocs/beginner-study/*/inbox/\n"
  open(p,'w').write(s)
  p='docs/ARCHITECTURE.md'
  s=open(p).read()
  s=s.replace("- `scripts/snapshots.ts` (`npm run snapshots`): takes screenshots into `docs/progression/`.\n",
  "- `scripts/snapshots.ts` (`npm run snapshots`): takes screenshots into `docs/progression/`.\n- `scripts/lib/cdp.ts`: headless Chrome over the DevTools Protocol (`launchChrome`: evaluate, press, click, screenshot
  … (1054 more characters)
  ```

</details>

### 🤖 Claude

Running the full check and the production build:

<details><summary>2 tool calls</summary>

- **Shell:** Run typecheck, lint, tests and production build

  ```bash
  npm run check 2>&1 | grep -v "file extension\|VITE_CONFIG\|without a file" | tail -8 && npm run build 2>&1 | tail -4 && grep -c "speed=" dist/assets/*.js | grep -v ":0" | head -3; grep -l "scripts/beginner" dist -r | head -3
  ```
- **Shell:** Show the failing test and check what the build references

  ```bash
  npx vitest run 2>&1 | grep -B5 -A25 "FAIL" | head -60; grep -o ".\{80\}scripts/beginner.\{80\}" dist/assets/index-CMm-DyR0.js | head -3
  ```

</details>

### 🤖 Claude

The architecture doc needs full paths for files. Fixing that:

<details><summary>1 tool call</summary>

- **Shell:** Use full paths in the architecture doc and rerun checks

  ```bash
  python3 - <<'EOF'
  p='docs/ARCHITECTURE.md'
  s=open(p).read()
  for f in ['typist','bot','driver','career','persona','report']:
      s=s.replace(f"`{f}.ts`",f"`scripts/beginner/{f}.ts`")
  open(p,'w').write(s)
  EOF
  npm run check 2>&1 | grep -E "Tests |error|✖" | head
  ```

</details>

### 🤖 Claude

All 798 tests pass and the build succeeds. Checking that the snapshot script still works after the refactor, using its short holiday tour:

<details><summary>1 tool call</summary>

- **Shell:** Run the short snapshot tour, then remove its output

  ```bash
  timeout 300 npm run snapshots -- zz-refactor-check holidays 2>&1 | grep -v "file extension\|VITE_CONFIG\|without a file" | tail -6; ls docs/progression/zz-refactor-check | wc -l; rm -rf docs/progression/zz-refactor-check; git status --short
  ```

</details>

### 🤖 Claude

The snapshot tour still works. Last check from the plan: does the 15× clock give the same results as real time? I'm running the same 6 simulated minutes at 1× and at 15×.

<details><summary>2 tool calls</summary>

- **Shell:** Run the same short career at 1× and 15× speed

  ```bash
  S=<temp file> && (node scripts/beginner/career.ts --personas average --hours 0.1 --speed 1 --wall 12 --no-shots --out $S/speed1 > $S/speed1.log 2>&1 &) ; node scripts/beginner/career.ts --personas average --hours 0.1 --speed 15 --wall 5 --no-shots --out $S/speed15 > $S/speed15.log 2>&1; sleep 1; echo started
  ```
- **Shell:** Wait for the real-time run to finish

  ```bash
  S=<temp file> until [ -f $S/speed1/summary.md ]; do sleep 5; done; echo done
  ```

</details>

### 🤖 Claude

The 1× run takes about 8 minutes. While it runs, here is the 15× result:

<details><summary>1 tool call</summary>

- **Shell:** List page results from the 15× run

  ```bash
  cd <temp file> && python3 - <<'EOF'
  import json
  for r in [json.loads(l) for l in open('speed15/runs/average-s1.jsonl')]:
      if r['type']=='pageEnd': print(r['chapter'],r['page'],r['result'],r['grade'],r['accuracy'],r['correct'],r['errors'],r['leaks'],r['seconds'])
  EOF
  ```

</details>

### 🤖 Claude

The 15× run matches what we saw earlier: chapter 1 graded F three times at 42–68% accuracy, then a D in chapter 2. I'll compare it with the 1× run when that finishes (about 8 minutes). After that I'll start the full baseline study.

## 🧑 Prompt

> go ahead with the full baseline study

<details><summary>2 tool calls</summary>

- **Shell:** Check whether the real-time run has finished

  ```bash
  S=<temp file> ls $S/speed1 2>/dev/null; cat $S/speed1.log | grep -v "extension\|VITE" | tail -3
  ```
- **Shell:** Run the full Layer 1 baseline study

  ```bash
  node scripts/beginner/career.ts --personas average,slow,quick,kid --seeds 2 --hours 4 --speed 15 --parallel 3 --wall 60 --out docs/beginner-study/2026-12-05 2>&1 | grep -v "extension\|VITE\|without a file"
  ```

</details>

### 🤖 Claude

The baseline is running in the background: 8 careers, 4 simulated hours each. I'll be notified when it and the 1× check finish. Then I'll compare speeds, read the summary and write up the findings for your five questions.

## 🧑 Prompt

> let's pause all background studies and continue this tomorrow

<details><summary>2 tool calls</summary>

- **TaskStop** `{"task_id":"bjik031sa"}`
- **TaskStop** `{"task_id":"b70szgbh9"}`

</details>

### 🤖 Claude

Both tracked tasks are stopped. The 1× check was started detached, so I'm finding it and any leftover headless Chrome windows:

<details><summary>5 tool calls</summary>

- **Shell:** List leftover study processes

  ```bash
  pgrep -fl "scripts/beginner/career.ts" ; pgrep -fl "inkling-beginner" | cut -c1-120 | head
  ```
- **Shell:** Stop the real-time run and its headless Chrome

  ```bash
  kill 95479; pkill -f -- "--user-data-dir=.*inkling-beginner" ; sleep 2; pgrep -fl "scripts/beginner|inkling-beginner" | wc -l; ls -d ${TMPDIR:-/tmp}/inkling-beginner-* 2>/dev/null | wc -l; ls /Users/[removed]/projects/inky-keys/docs/beginner-study/
  ```
- **Shell:** Remove leftover temp profiles and show what's left

  ```bash
  rm -rf ${TMPDIR:-/tmp}/inkling-beginner-*; ls /Users/[removed]/projects/inky-keys/docs/beginner-study/2026-12-05/runs | head; cd /Users/[removed]/projects/inky-keys && git status --short
  ```
- **Wrote** `/Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory/beginner-study-paused.md`
- **Shell:** Add the memory to the index

  ```bash
  cd /Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory && printf '%s\n' '- [Beginner study paused](beginner-study-paused.md) — harness on feat/beginner-study, baseline to rerun, early findings' >> MEMORY.md && tail -2 MEMORY.md
  ```

</details>

### 🤖 Claude

All the studies are stopped. The baseline, the 1× speed check and its watcher are no longer running, and I removed the leftover headless Chrome windows and their temporary profiles.

**Where things stand:**
- **The study is built but not committed.** Everything is on `feat/beginner-study`:
  - the code is in `scripts/beginner/` and `scripts/lib/cdp.ts`
  - there's a dev-only `?speed=` setting in `src/main.ts` that runs the game clock faster
  - the docs are in [docs/beginner-study/README.md](docs/beginner-study/README.md)
- **Checks:** `npm run check` passes (798 tests) and `npm run build` succeeds. `npm run snapshots` still works after I moved its browser code into `scripts/lib/cdp.ts`.
- **The baseline was stopped partway**, so `docs/beginner-study/2026-12-05/` only has partial runs and no summary. Tomorrow it should be rerun from scratch rather than resumed.
- **The 1× vs 15× speed check didn't finish**, so it's still unconfirmed that the speed-up doesn't change results. It needs rerunning.
- **The Claude persona walkthrough hasn't been run.** I couldn't install the Anthropic SDK (the install was blocked) and the `claude` command line isn't installed. So the persona works through a file inbox that a Claude Code subagent answers.

**Early findings, from trial runs with the average learner:**
- When a new player comes back, the main menu highlights and focuses **Free Play**, not Learn to Type, so pressing Enter starts Free Play.
- Chapter 1 pages grade **F** at about 60% accuracy. That's normal for a first-time typist, but it's a harsh first result.
- The first boss (the Spill, chapter 3, about 9 minutes in) beat the average learner **45 times in about 75 minutes**, and each loss meant replaying all three pages of the chapter. This run was made before I fixed a bot flaw that made it slower than it should be, so it needs confirming in the rerun.

I saved a note to memory so the next session can pick up from these steps.

## 🧑 Prompt

> commit the work in progress

<details><summary>1 tool call</summary>

- **Shell:** Export the session transcript

  ```bash
  npm run transcript 2>&1 | tail -5 && git status --short docs/transcripts | head
  ```

</details>
