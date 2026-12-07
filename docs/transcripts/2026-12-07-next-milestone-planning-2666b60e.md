# Next milestone planning

Claude Code session started 2026-12-07. 4 prompts.

Exported with `npm run transcript`. Tool output, hidden reasoning and system prompts are left out; commands are cut short when long. Private details (email, home folder) are removed.

---

## 🧑 Prompt

> Let's start planning the next milestone based on the ideas I previously gave. I want to take a short break from the Learn to Type improvments

<details><summary>4 tool calls</summary>

- **Shell:** Read saved idea memories

  ```bash
  cd /Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory/ && for f in idea-*.md book-menus-paused.md; do echo "=== $f"; cat "$f"; done
  ```
- **Shell:** List requirements headings and docs

  ```bash
  grep -n "^#" docs/REQUIREMENTS.md | head -80; ls docs
  ```
- **Shell:** Read milestone list, open questions, and relevant code spots

  ```bash
  sed -n 329,345p docs/REQUIREMENTS.md; sed -n 519,600p docs/REQUIREMENTS.md; grep -n "DIFFICULTY_PROFILES\|expert" src/core/config.ts | head -20; grep -rn "issues" src/ui/*.ts src/i18n/en.ts | head; grep -n "SAVE_VERSION =" -r src/storage; grep -n '"version"' package.json; ls src/core/layouts* src/core/ 2>/dev/null | head -80
  ```
- **Shell:** Gauge difficulty spread, issue templates, layout UI

  ```bash
  grep -rn "Record<Difficulty" src | wc -l; ls .github/ISSUE_TEMPLATE 2>/dev/null; ls src/keyboard* src/content 2>/dev/null | head -30; grep -rln "layout" src/ui | head; grep -n "ISSUES_URL" -r src | head
  ```

</details>

### 🤖 Claude

Your saved ideas that aren't about Learn to Type fall into two groups. I'd make each one its own milestone.

## Option A: "Found and heard" (players find features and can send feedback)

These ideas are about discovery and feedback, and they fit together:

1. **Hidden features shown at the right moment.** One gentle line, at most once each. For example:
   - "You can turn powers off in Settings" after a player clears a page on Hard or Expert without using any.
   - "Learn another keyboard layout" after someone finishes Learn to Type, or for a strong Free Play typist.
2. **Asking for a missing layout.** Settings gets a "My layout isn't here" link. It opens a GitHub feature request with the details already filled in (`feature_request.yml` already exists, and GitHub accepts template fields in the URL).
3. **Gentle feedback prompts at natural moments.** For example, after a best score, or after a Learn to Type chapter is done. They'd be rare and easy to dismiss.
4. **Feedback without a GitHub account.** This is the one real decision, because of the no-network rule. I'd go with **(a)**:
   - **(a) A `mailto:` link.** No service is involved and nothing changes in `PRIVACY.md`. It's clunky on machines without a mail app set up.
   - **(b) A hosted form** (Tally, Google Forms, etc.) that the player opens in their browser. The game itself still makes no requests, but `PRIVACY.md` would need a section on the form's service.
   - **(c) GitHub Discussions only.** It covers reviews, but players still need an account.

On reviews: GitHub can't do star ratings. Discussions with a "Reviews" category is the closest it gets.

## Option B: The Snob (a hidden difficulty above Expert)

- **The difficulty itself:** no powers, no retries, and maybe tougher bosses and creatures. It's a new entry in `DIFFICULTY_PROFILES`, plus about 11 `Record<Difficulty, …>` tables in the code. Records are kept per difficulty, and the save format version goes up to 24.
- **Unlocking it** is where your **finish distance** idea fits. Today the game only notices when it's too hard (lost pages, words reaching the red line). Finish distance would show that a page is too easy. "Very well on Expert" could mean several Expert pages cleared with no ink lost and words finished soon after they appear. The same signal could later feed Free Play's "Ready for more?" and the automatic Learn to Type level.

## My recommendation

Do **B first, as milestone 46.** It's self-contained, fun to build, and gives finish distance a real use. Then do **A as milestone 47**, once you've chosen a feedback route. A needs that privacy decision and some careful wording; B needs neither.

Not included: the book menus on `feat/book-animations`. They're still paused.

Which should come first: The Snob (with finish distance), or the discovery and feedback work?

## 🧑 Prompt

> The Snob first

<details><summary>6 tool calls</summary>

- **Shell:** Size up architecture docs

  ```bash
  wc -l docs/ARCHITECTURE.md src/*/CLAUDE.md; grep -n "^#" docs/ARCHITECTURE.md
  ```
- **Shell:** Read architecture and folder CLAUDE.md files

  ```bash
  cat docs/ARCHITECTURE.md src/core/CLAUDE.md src/storage/CLAUDE.md src/ui/CLAUDE.md
  ```
- **Shell:** Read difficulty formula and per-difficulty tables

  ```bash
  sed -n 1,25p src/core/config.ts; sed -n 75,115p src/core/config.ts; grep -rn "Record<Difficulty\|DIFFICULTIES\b" src --include=*.ts | grep -v test | grep -v "^src/core/config.ts:8[03]"
  ```
- **Shell:** Read per-difficulty config and retry rules

  ```bash
  sed -n 280,295p src/core/config.ts; sed -n 325,345p src/core/config.ts; sed -n 438,447p src/core/config.ts; sed -n 748,756p src/core/config.ts; grep -n "export function retriesPage\|export function retryAfterLoss\|export function retryChapter\|export function restartPage" -A14 src/core/input.ts | head -80
  ```
- **Shell:** Read difficulty picker and power switches

  ```bash
  sed -n 640,720p src/ui/menu.ts; grep -n "enabledAbilities\|PowerSwitches" -A8 src/core/abilities.ts | head -40; sed -n 365,380p src/core/input.ts
  ```
- **Shell:** Check grading, target positions and Expert references

  ```bash
  grep -n "export function pageGrade" -A25 src/core/grade.ts | head -40; grep -n "function destroyTarget" -A12 src/core/*.ts | head -20; grep -n "marginX\|spawnX\|fieldWidth\|  x:" src/core/world.ts | head -15; grep -rn "expert" src/core/stickers.ts src/core/nudges.ts | head
  ```

</details>

### 🤖 Claude

I've read through how difficulty, retries, powers and records work, so I can now lay out The Snob as a milestone.

# Milestone 46: The Snob (draft)

## How it fits the current code

- **Records are easy.** The best score and furthest chapter are already kept per difficulty, and a new difficulty slots in automatically.
- **Some code assumes every difficulty can be picked.** That includes the 1–4 keys and arrow-key cycling (`input.ts`), Free Play's "Ready for more?" step up (`nudges.ts`), and party messages (`protocol.ts`). I'd add a list of difficulties shown in the picker and keep The Snob out of it until it's unlocked.
- **There are 6 per-difficulty tables in `config.ts`.** The Snob needs a value in each: speed and spawning, mistake ink, push-back stall, the Vanish pause, power cost and charge length.
- **"No retries" is a new rule.** Right now a lost page sends you back to the chapter's first page, and a boss page is tried again on its own. On The Snob, losing ends the notebook.

## What makes it harder

- **Faster and busier than Expert.** For example, about 1.5× speed and one more creature on screen.
- **More ink lost per mistake.**
- **No powers at all**, including the passive ones.
- **No retries and no Restart page.** Game over goes to the card, and the run ends.
- **Tougher bosses.** They don't slow down after lost tries (there are no lost tries anyway), and their timers are shorter.
- **The usual rewards still apply.** Records and grades count, and there's a sticker for reaching chapter N on The Snob.

## Finish distance (it decides the unlock)

- **Measured in `src/core/`.** For each finished word, the game records how far it got from the right edge, as a share of the way to the margin.
- **Averaged per page and kept per chapter.**
- **Unlock rule, for example:** three Expert chapters in a row with no ink lost to the margin, and words finished on average in the first third of the page.
- **Tuning the numbers.** There's no real data yet. I'd add a dev readout first and set the thresholds from your own play and a quick bot run.

## Built in four parts

| Part | What ships |
|---|---|
| **46a** | Finish distance in core, with tests and a dev-only readout. Not released. |
| **46b** | The Snob's rules, playable only through a dev link (`?difficulty=snob`). I'd send you screenshots and get your feedback before any polish. |
| **46c** | The unlock rule and the save change (save version 24). A fifth picker button and key 5 appear once it's unlocked, with a one-line toast at that moment, plus the sticker. |
| **46d** | How to play, the site pages, fr/es text ("Le Snob", "El Esnob"), the release entry and the m46 snapshots. |

## Decisions I'd make unless you say otherwise

1. **Solo Free Play only.** The Snob isn't offered in co-op, the Daily or Learn to Type. That keeps the party message format unchanged.
2. **Once it's unlocked, it stays unlocked.**
3. **The name is a character.** The descriptions read like a sniffy critic: "No powers. No second tries. Do try to keep up." Each stays one line.

Should I write this into `docs/REQUIREMENTS.md` as milestone 46 and start on 46a?

## 🧑 Prompt

> Yes, start 46a

<details><summary>6 tool calls</summary>

- **Shell:** Create branch and view end of milestones

  ```bash
  git checkout -b feat/m46-snob && sed -n 500,520p docs/REQUIREMENTS.md
  ```
- **Edited** `docs/REQUIREMENTS.md`
- **Shell:** Look at target positions and page state

  ```bash
  grep -n "SPAWN_X\|MARGIN_X\|marginX" src/core/world.ts | head -20; sed -n 35,70p src/core/world.ts; grep -n "export interface PageState" -A40 src/core/world.ts | head -60
  ```
- **Shell:** Read destroyTarget and inkLost resets

  ```bash
  sed -n 222,275p src/core/input.ts; grep -n "inkLost" src/core/*.ts | grep -v test | head -20
  ```
- **Shell:** See where per-page state resets

  ```bash
  sed -n 280,290p src/core/world.ts; sed -n 465,476p src/core/input.ts; sed -n 598,612p src/core/input.ts; grep -n "pageStats" src/core/world.ts | head; grep -n "export function beginPage" -A25 src/core/world.ts
  ```
- **Shell:** Read Stats shape and where it's serialized

  ```bash
  sed -n 1,60p src/core/stats.ts; grep -rn "Stats\b" src/storage/schema.ts src/core/coopSync.ts src/core/net/protocol.ts | head
  ```

</details>

### 🤖 Claude

I'm looking at where to keep the finish-distance numbers so they reset with each page; next I'll check whether party snapshots validate the stats shape.

<details><summary>5 tool calls</summary>

- **Shell:** Check co-op snapshot handling of stats

  ```bash
  grep -n "createStats\|function readStats\|function stats" -A3 src/core/coopSync.ts | head -40; grep -rn "Stats\b" src/storage/progress.ts src/core/runLog.ts | head -5
  ```
- **Shell:** Read readStats and bothStats

  ```bash
  sed -n 303,316p src/core/coopSync.ts; grep -n "bothStats" -A8 src/core/input.ts | head -12
  ```
- **Shell:** Find dev URL params and page-cleared handling

  ```bash
  grep -n "import.meta.env.DEV\|params.get(\|searchParams" src/main.ts | head -40; grep -n "'pageCleared'" src/main.ts | head
  ```
- **Shell:** Read dev params block and page-cleared event code

  ```bash
  sed -n 2800,2812p src/main.ts; sed -n 2255,2275p src/main.ts; sed -n 160,172p src/main.ts; grep -n "dev-\|devOverlay\|className: 'dev" src/main.ts src/style.css | head
  ```
- **Shell:** Find inkling dev handle and ticker

  ```bash
  grep -n "inkling = \|\.inkling\b\|inkling:" src/main.ts | head; grep -n "ticker.add\|app.ticker" src/main.ts | head -3
  ```

</details>

### 🤖 Claude

Now writing the core module and its tests.

<details><summary>4 tool calls</summary>

- **Wrote** `src/core/finishDistance.ts`
- **Shell:** Add finish fields to Stats and record in destroyTarget

  ```bash
  grep -n "bottle?\|boss?\|  bottle\|  boss" src/core/world.ts | sed -n 1,8p; python3 - <<'EOF'
  import re
  p='src/core/stats.ts'
  s=open(p).read()
  s=s.replace("""  /** Time spent actually playing (not paused or on menus). */
    playMs: number;""","""  /** Time spent actually playing (not paused or on menus). */
    playMs: number;
    /**
     * Finish distance (finishDistance.ts): the sum of finish points of the words
     * that count, and how many there were. Their mean is how far words get
     * before the player finishes them.
     */
    finishSum: number;
    finishCount: number;""")
  s=s.replace("leaks: 0,
  … (563 more characters)
  ```
- **Shell:** Import finish helpers and look at input tests

  ```bash
  sed -i '' "s#^import { needsKeySteps, plainLetter } from './accents';#import { needsKeySteps, plainLetter } from './accents';\nimport { countsForFinish, recordFinish } from './finishDistance';#" src/core/input.ts && grep -n "finishDistance" src/core/input.ts; ls src/core/stats.test.ts src/core/input.test.ts 2>&1; grep -n "^import\|createWorld(" src/core/input.test.ts | head -15
  ```
- **Shell:** Read input test helpers

  ```bash
  sed -n 22,60p src/core/input.test.ts; sed -n 240,275p src/core/input.test.ts
  ```

</details>

### 🤖 Claude

Now the tests: a unit file for the module, and a couple of `typeChar` cases.

<details><summary>3 tool calls</summary>

- **Wrote** `src/core/finishDistance.test.ts`
- **Edited** `src/core/input.test.ts`
- **Shell:** Run the new and affected tests

  ```bash
  npx vitest run src/core/finishDistance.test.ts src/core/input.test.ts src/core/coopSync.test.ts 2>&1 | tail -15
  ```

</details>

### 🤖 Claude

Core tests pass. Now the dev-only readout in `main.ts`.

<details><summary>3 tool calls</summary>

- **Shell:** Read ticker and dev handle code

  ```bash
  sed -n 2625,2650p src/main.ts; sed -n 2900,2910p src/main.ts
  ```
- **Shell:** Add finish log and readout element to main.ts

  ```bash
  python3 - <<'EOF'
  p='src/main.ts'
  s=open(p).read()
  anchor="""  renderer.app.ticker.add((ticker) => {
      const alpha = loop.advance(ticker.deltaMS * devSpeed);
      // Look at events before the renderer consumes them: saving and sound.
      for (const event of game.events) {
        if (event.type === 'phase') {
          onPhase(event.phase);"""
  assert s.count(anchor)==1
  new="""  /**
     * Finish distance (core/finishDistance.ts) in development builds, for setting
     * The Snob's unlock (milestone 46): each page's mean goes in `inkling.finishLog`,
     * and `?finish` shows it in a corner as the page 
  … (1951 more characters)
  ```
- **Shell:** Update readout each frame and typecheck

  ```bash
  python3 - <<'EOF'
  p='src/main.ts'
  s=open(p).read()
  a="    renderer.sync(game, alpha, ticker.deltaMS);"
  s=s.replace(a,"""    if (finishReadout) {
        const recent = finishLog.slice(-5).map((p) => `${p.chapter + 1}.${p.page + 1}${p.cleared ? '' : '✗'} ${finishText(p.mean)}`);
        const text = `finish ${finishText(meanFinish(game.pageStats))} (${game.pageStats.finishCount} words)\\nnotebook ${finishText(meanFinish(game.stats))}\\n${recent.join('  ')}`;
        if (finishReadout.textContent !== text) finishReadout.textContent = text;
      }
  """+a,1)
  s=s.replace("import { accuracy, wpm } from './c
  … (173 more characters)
  ```

</details>

### 🤖 Claude

Typecheck is clean. Updating the folder map and architecture doc, then running the full checks.

<details><summary>2 tool calls</summary>

- **Shell:** Update core map and architecture doc

  ```bash
  python3 - <<'EOF'
  p='src/core/CLAUDE.md'
  s=open(p).read()
  a="- `stats.ts`: `Stats`, `accuracy`, `wpm`, `topMissedKeys`, `earnPoints`.\n"
  s=s.replace(a,"- `stats.ts`: `Stats` (including `finishSum`/`finishCount`), `accuracy`, `wpm`, `topMissedKeys`, `earnPoints`.\n- `finishDistance.ts`: how far a word had come when it was finished, from the right edge (0) to the margin (1), a sign a page is too easy; it will decide The Snob's unlock (milestone 46). `finishPoint`, `countsForFinish` (not bottles or bosses), `recordFinish` (called by `destroyTarget` on the page and notebook stats), `meanFinish`.\n
  … (510 more characters)
  ```
- **Shell:** Run typecheck, lint, tests and build

  ```bash
  npm run check 2>&1 | grep -v "without a file extension" | tail -15 && npm run build 2>&1 | grep -v "without a file extension" | tail -5
  ```

</details>

### 🤖 Claude

Check and build both pass. Next I'll open the game in the browser to check the readout.

<details><summary>3 tool calls</summary>

- **Shell:** Read dev server launch config

  ```bash
  cat .claude/launch.json 2>/dev/null
  ```
- **preview_start** `{"name":"inky-keys-dev"}`
- **browser_batch** `{"actions":[{"name":"navigate","input":{"url":"http://localhost:5173/?finish"}},{"name":"computer","input":{"action":"wait","duration":2}},{"name":"computer","input":{"action":"screenshot","scale":0.5}}]}`

</details>

### 🤖 Claude

The readout shows in the corner. Now I'll start Free Play and have a script type the words, to see the numbers fill in.

<details><summary>8 tool calls</summary>

- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"left_click","coordinate":[300,362],"action_summary":"Opens Free Play"}},{"name":"computer","input":{"action":"wait","duration":1}},{"name":"computer","input":{"action":"screenshot","scale":0.5}}]}`
- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"left_click","coordinate":[546,510],"action_summary":"Starts a Normal Free Play notebook"}},{"name":"computer","input":{"action":"wait","duration":1}},{"name":"computer","input":{"action":"screenshot","scale":0.5}}]}`
- **Shell:** See how keyboard input is bound

  ```bash
  grep -n "addEventListener" src/input/keyboard.ts | head
  ```
- **javascript_tool** `{"action":"javascript_exec","text":"const w = window.inkling.world;\nwindow.__bot = setInterval(() => {\n  if (w.phase !== 'playing') return;\n  const locked = w.targets.find(t => t.id === w.lockedId);\n  const t = locked ?? w.targets.filter(t => t.x < 1100 && !t.entering).sort((a, b) => a.x - b.x)[
… (580 more characters)`
- **javascript_tool** `{"action":"javascript_exec","text":"const w = window.inkling.world;\nfor (let i = 0; i < 40 && w.phase !== 'pageCleared'; i++) await new Promise(r => setTimeout(r, 500));\n({ phase: w.phase, log: window.inkling.finishLog })"}`
- **computer** `{"action":"zoom","region":[0,540,300,600],"scale":0.6}`
- **javascript_tool** `{"action":"javascript_exec","text":"clearInterval(window.__bot); 'stopped'"}`
- **read_console_messages** `{"onlyErrors":true}`

</details>

### 🤖 Claude

Part 46a is built and working on the new branch `feat/m46-snob`. Nothing is committed yet.

**What finish distance measures:** for each word you finish, how far it had come across the page. 0 means it had just appeared at the right edge, and 1 means it was at the red margin. The game averages this per page and for the whole notebook.
- Ink bottles and bosses don't count, because bosses move by their own rules.
- Words from creatures that take several words each count one by one.
- New: [finishDistance.ts](src/core/finishDistance.ts). It's called from `destroyTarget` in [input.ts](src/core/input.ts), and the two counters live in `Stats` ([stats.ts](src/core/stats.ts)).
- Party play is unaffected: a guest's game already ignores stats fields it doesn't know, so the party message version stays as it is.

**Dev-only readout:** open a development build with `?finish` and a small box in the bottom-left corner shows:
- the current page's mean and word count,
- the notebook's mean,
- the last five pages (marked ✗ if lost).

Every page's result is also saved in `inkling.finishLog`, so scripts can read it.

**Docs:** milestone 46 is added to [REQUIREMENTS.md](docs/REQUIREMENTS.md), with the core folder map and [ARCHITECTURE.md](docs/ARCHITECTURE.md) updated to match.

**Checks:** `npm run check` and `npm run build` both pass. In the browser, a script played a Normal Free Play page by typing each word as soon as it was well on screen. The page ended at a mean of 0.21 over 20 words, the corner box showed that, and there were no console errors.

So "words finished early" probably sits somewhere under 0.25, but that comes from a script, not a person. Before part 46c sets the unlock threshold, it would help if you played a few Expert chapters with `?finish` on, so the numbers come from real play.

Should I commit 46a now, with the transcript export?

## 🧑 Prompt

> Commit the working tree changes with a sensible message.

<details><summary>1 tool call</summary>

- **Shell:** Export session transcript and show changed files

  ```bash
  npm run transcript 2>&1 | tail -5 && git status --short
  ```

</details>
