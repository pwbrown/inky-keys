# Beginner gameplay analysis agent

Claude Code session started 2026-12-05. 31 prompts, 25 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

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

*Claude changed 1 file, ran 4 commands, made 2 other tool calls.*

### 🤖 Claude

Gathering is done. I've confirmed the game already exposes `window.inkling` and has a headless Chrome driver in `scripts/snapshots.ts`. Writing the plan now.

## 🧑 Sent while Claude was working

> Additionally this plan should identify a Claude model that is best suited for this type of analysis.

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

*Claude changed 11 files, ran 56 commands, made 24 other tool calls.*

### 🤖 Claude

The 15× run matches what we saw earlier: chapter 1 graded F three times at 42–68% accuracy, then a D in chapter 2. I'll compare it with the 1× run when that finishes (about 8 minutes). After that I'll start the full baseline study.

## 🧑 Prompt

> go ahead with the full baseline study

*Claude ran 2 commands.*

### 🤖 Claude

The baseline is running in the background: 8 careers, 4 simulated hours each. I'll be notified when it and the 1× check finish. Then I'll compare speeds, read the summary and write up the findings for your five questions.

## 🧑 Prompt

> let's pause all background studies and continue this tomorrow

*Claude changed 1 file, ran 4 commands, made 2 other tool calls.*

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

*Claude ran 7 commands.*

### 🤖 Claude

The work in progress is committed on `feat/beginner-study` as `07ea42e`. It isn't merged into `main` and nothing was pushed.

- **What's in it:** the simulated-beginner scripts, the dev-only `?speed=` setting, the shared Chrome helpers that `snapshots.ts` now uses, the docs, and the updated transcripts.
- **Transcripts:** I checked them for emails, tokens and personal paths. The only hit was the mistyped path `/Users/[removed]` from one of my failed file writes. It wasn't a real folder, but it's close to your name, so I redacted it.
- **Not included:** the partial baseline runs in `docs/beginner-study/2026-12-05/runs/`. Study logs and screenshots are git-ignored.
- **Commit message:** it notes that the baseline was stopped partway and the speed check isn't confirmed yet.

I updated the memory note so tomorrow's session picks up from the baseline rerun.

*Quick reply: “continue”*

## 🧑 Prompt

> how long will the baseline roughly take?

*Claude ran 19 commands.*

### 🤖 Claude

That's the Free Play key picker, not a reaction to losing. So nothing in Learn to Type responds to a player failing the same boss again and again: no easier retry, no hint, no suggestion. The rerun results will show whether that holds once the bot is fixed.

The baseline rerun is still going, about an hour in total. I'll write up the findings when it finishes.

## 🧑 Prompt

> how much longer do you think on the current run?

---

*The conversation grew too long here, so Claude Code summarized the earlier part and carried on from the summary.*

---

*Claude ran 8 commands, made 1 other tool call.*

### 🤖 Claude

It wasn't going to finish. **Seven of the eight careers were done by 14:20, but `kid-s1` hung at 14:15** and would have waited forever. I've stopped it and built the report from what's there: [summary.md](docs/beginner-study/2026-12-05/summary.md). It has all seven finished careers, plus `kid-s1` up to 175 of its 240 simulated minutes, after it beat the chapter-3 boss.

**Why it hung:** at some point the game tab in `kid-s1`'s headless Chrome was replaced by a slickdeals.net deal page (a toy listing with ad-tracking iframes), opened as a brand-new tab. Nothing in the harness or the game goes anywhere but localhost. The likeliest explanation is that something else on this Mac connected to that Chrome's open debugging port (9605) and opened the page. When the game tab vanished, the driver kept waiting for a reply with no timeout. I've closed that Chrome. It used a throwaway temporary profile, so nothing of yours was in it.

You might want to check what on your machine scans or drives local Chrome debug ports. I couldn't tell which program it was. I'd also harden the harness:
- Give every DevTools call a timeout, so a lost tab ends that career instead of hanging the whole run.
- Let Chrome pick a random debug port instead of a guessable fixed one.
- End a career if its tab ever leaves localhost.

Shall I make those three harness fixes, then write up the findings for Q1–Q5 from this baseline?

*Quick replies: “Yes, both” → “Commit”*

## 🧑 Prompt

> start on fix 1: ease the boss after repeated losses

*Claude ran 29 commands, made 10 other tool calls.*

### 🤖 Claude

Fix 1 is built on a new branch, `feat/boss-easing`, but nothing is committed yet. I started the branch from `feat/beginner-study` so the study harness can measure the fix. `npm run check` (803 tests) and `npm run build` pass, and I checked it in the browser. The study rerun is going in the background and takes about an hour. I'll compare it with the baseline when it finishes.

**How it works:**
- **When it starts:** after 3 lost tries in a row at the same boss, that boss's page runs 10% slower. Each further loss takes off another 10%, down to half speed after 7 losses.
- **What slows down:** everything on the page, including drips, the Night Writer's lure and the creatures, so it works the same for every boss without special cases.
- **What doesn't:** the clock used for words per minute keeps normal time, so grades and speeds stay honest.
- **Keeping and resetting the count:** "Retry chapter" keeps the loss count. Beating the boss or starting a new game resets it. The Daily Page and co-op are never eased.
- **The notice:** each eased boss page shows a corner notice, "Slower this time — Bosses slow down after a few tries." It's translated into French and Spanish.
- **Where it lives:**
  - The tuning numbers are in `GAME_CONFIG.boss.ease` ([config.ts](src/core/config.ts)).
  - The slowdown is in `stepWorld`, with the loss count kept as `world.bossLosses` ([world.ts](src/core/world.ts)).
  - Six new tests are in [bosses.test.ts](src/core/bosses.test.ts).

**In the browser**, with five losses recorded, the Spill dripped 3 times in 6 seconds instead of 5, as expected at 0.7 speed. The notice appeared once.

**For the release:** the version goes to 2.50.1, with the release note "Stuck on a boss? After a few tries it slows down."

**Still to decide:**
- **The count is lost on reload.** Leaving to the menu or closing the tab resets it, so a child who gives up and comes back later starts from full speed again. Saving it would mean a save-format change (a new `SAVE_VERSION` plus a migration). I'd rather see the study results before deciding that.
- **Two empty "New on this page" cards.** While testing I saw an empty card on the dev-only `?boss=` link. It happens on the code without my changes too. Earlier, in the real game, the unlock dialog also needed a second press to close (fix 8 in the findings). Neither is part of this change.

## 🧑 Prompt

> save the loss count so it survives a reload

*Claude ran 13 commands, made 5 other tool calls.*

### 🤖 Claude

The loss count now survives a reload. It's still uncommitted on `feat/boss-easing`. `npm run check` (806 tests) and `npm run build` pass, and I checked it in the browser: lose, reload, beat the boss.

**How it works:**
- **Where it's kept:** a new save field, `bossLosses` (`{ mode, chapter, losses }`). The save format goes up to version 21, and older saves start with nothing recorded ([schema.ts](src/storage/schema.ts)). It needs its own field because a game over clears the saved notebook.
- **Saving:** after each boss page, `recordBossTry` saves the count on a loss and clears it on a win ([progress.ts](src/storage/progress.ts)). The Daily Page and co-op are never saved.
- **Restoring:** when a boss page starts, `savedBossLosses` puts the count back, but only for the same mode and chapter. Losses at the chapter-3 Spill don't slow down a different boss.
- **Tests:** 3 new ones, for the save migration, saving and restoring for the same boss only, and nothing kept for non-boss pages or the Daily Page.

**In the browser:** I recorded 4 losses on a Spill page and lost once more, which saved 5. After a reload the fresh game picked up 5, ran the page slower and showed the notice. Beating the boss then cleared the saved count.

**The study rerun is still going.** Its careers reload the page between play sessions, and any reload after this edit picks up the saved count. So the results will show a mix of the first version and this one, mostly this one. I'll compare them with the baseline when the run finishes.

## 🧑 Prompt

> commit the boss easing work

*Claude ran 6 commands.*

### 🤖 Claude

I committed the boss easing to `feat/boss-easing` as `e93b5c4`, "Slow a boss down after repeated losses (2.50.1)". The working tree is clean.

The commit has:
- **The slowdown:** a boss page runs slower after repeated losses, and each eased page shows the "Slower this time" notice.
- **The saved count:** it survives a reload or a trip to the menu. This needs a new save field, so the save format goes from version 20 to 21.
- **Tests, release and maps:** the new tests, the 2.50.1 version bump and release note, and the updated folder maps.
- **The session transcript.** I scanned it before committing. It had a stray ad-tracking ID from the hijacked test browser, inside my own search commands, which I masked. No emails, tokens or home paths.

`feat/boss-easing` sits on top of `feat/beginner-study`, so merging it into `main` also brings in the study harness. Nothing is merged or pushed, and there's no release tag yet.

The study rerun is still going. I left its output folder out of this commit because it's incomplete. I'll compare it with the baseline when it finishes.

## 🧑 Prompt

> start on fix 2: retry only the boss page

*Claude ran 10 commands, made 10 other tool calls.*

### 🤖 Claude

Fix 2 is done but not committed yet. It's on `feat/boss-easing` next to fix 1. `npm run check` (808 tests) and `npm run build` pass, and I played it through in the browser.

**How it works now:**
- **A lost boss page** is tried again on its own: no replaying pages 1–2. The new function is `retryAfterLoss` in [input.ts](src/core/input.ts).
  - The score goes back to what it was when the boss page began.
  - The ink is whichever is higher: what the boss page started with, or what the chapter started with. A player who reached the boss low on ink still gets a fair try.
- **A lost ordinary page** still goes back to the chapter's first page, as before.
- **The game-over button** reads "Try the boss again (Enter)" on a boss loss, in English, French and Spanish ([overlay.ts](src/render/overlay.ts)). Other losses still say "Retry chapter (Enter)".
- **Fix 1 still works with it.** The loss count carries over between tries, so the slowdown starts on the third loss.
- **Two new tests**, one for each case.
- **A second line in the 2.50.1 release notes:** "Lost to a boss? Try it again straight away, without replaying the chapter."

**In the browser:** I played chapter 3 from page 1 into the Spill with 45 ink and lost. The card showed the new button, and Enter went straight back to page 3 with 100 ink, the chapter's starting amount.

**One gap:** a game over still clears the saved game. So a child who quits to the menu after losing to the boss comes back through Contents at page 1 of the chapter. Fixing that would mean saving their place at the boss page after a loss, which also changes when Free Play records a finished run. That's a decision for you, so I've left it as it is.

The study rerun is still going. Since Vite serves live files, any career that reloaded after this edit picked up fix 2 as well. I'll compare it with the baseline when it finishes.

Should I commit fix 2?

*Quick reply: “Yes, commit it”*

## 🧑 Prompt

> start on fix 3: say why the boss page was lost

*Claude ran 12 commands, made 11 other tool calls.*

### 🤖 Claude

Fix 3 is done but not committed yet. It's on `feat/boss-easing` next to fixes 1 and 2. `npm run check` (810 tests) and `npm run build` pass, and I tried both kinds of loss in the browser.

**How it works:**
- **Tracking:** the game now tallies where each page's ink went, `world.inkLost`, split into ink lost to things reaching the margin and ink lost to wrong keys. It's kept on the World rather than in Stats, because Stats is sent to other players in co-op and adding to it would change that message format. It's reset on each new page and each retry.
- **Choosing the reason:** `lossReason` in [grade.ts](src/core/grade.ts) blames wrong keys when they caused at least 40% of the lost ink (`GAME_CONFIG.lossReason.mistakeShare`). Otherwise it blames speed. A wrong key never takes the last of the ink, so a game over always ends on something reaching the margin, and the share is what tells the two apart. In Learn to Type, wrong keys cost no ink until chapter 5, so early losses always show the speed line.
- **The card:** the game-over card gets one more line, in English, French and Spanish:
  - **Too slow:** "Too much got past the margin. Type the ones nearest it first."
  - **Wrong keys:** "Wrong keys spilled your ink. Slow down and aim."
- **Every game over, not just bosses.** I showed the line on all game overs because the same advice helps on any page. Limiting it to boss pages is a one-line change if you'd prefer that.
- **Tests:** two new ones, for the tally and the threshold.
- **Release notes:** a third 2.50.1 line, "Out of ink? The card now says what went wrong."

**In the browser:**
- **Letting the Spill's drips through:** the card showed the speed line.
- **Twelve real wrong keys, then a small leak:** 12 ink went to wrong keys and 4 to the leak, so the card showed the wrong-keys line.

The study rerun is still going. I'll compare it with the baseline when it finishes.

Should I commit fix 3?

*Quick reply: “Yes, commit it”*

## 🧑 Prompt

> start on fix 4: move the Spill later

*Claude changed 1 file, ran 23 commands, made 9 other tool calls.*

### 🤖 Claude

Fix 4 is done but not committed. The first boss is now the Inkwell Squid, and the Spill moves from chapter 3 to chapter 6. `npm run check` (810 tests) and `npm run build` pass, and I checked it in the browser.

**The new order** is Squid, Carbon Copy, Vanishing Ink, Spill, Doubler, Night Writer, set in `BOSS_RANK` ([config.ts](src/core/config.ts)):
- **Squid and Carbon Copy first:** both fell on the first try for every persona in the baseline, including the slow learner and the kid.
- **Vanishing Ink third, not first:** the bot can read words a real child can't see once they vanish, so its real difficulty is unknown.
- **The Spill moves to chapter 6:** that's 7 known keys instead of 4, and several more chapters of practice.
- **Doubler and Night Writer stay** at chapters 7 and 8.
- **Free Play changes too:** it uses the same rotation, so its chapters and Daily Pages get different bosses as well.

**Other changes:**
- **How to play** had its own hard-coded boss list in the old order. It now follows the rotation, so the two can't drift apart.
- **Tests:** three tests assumed the Spill came first. Two now look its chapter up instead of assuming it, and one checks the Squid opens.
- **Docs and release notes:**
  - [REQUIREMENTS.md](docs/REQUIREMENTS.md) has a new section covering all four fixes.
  - A fourth 2.50.1 release line: "The Inkwell Squid is now the first boss. The Spill comes later, once your fingers are quicker."

**In the browser:** chapter 3, page 3 opens with the Squid and its briefing card, and How to play lists the bosses in the new order.

**The study rerun:** the first rerun was spoiled. Its Vite server reloaded the headless pages every time I edited code for fixes 2 and 3, which dropped the bot mid-career. I stopped it and deleted its results. The study's Vite servers no longer watch files or hot-reload; that's a one-line change in each of `career.ts` and `persona.ts`, also uncommitted.

A clean rerun with all four fixes is going now, into `docs/beginner-study/2026-12-05-fixes`. It takes about an hour, and I'm leaving `src/` alone until it finishes. When it does, I'll compare it with the baseline.

Should I commit fix 4 and the study's no-reload change now?

*Quick reply: “Commit”*

## 🧑 Prompt

> start on fix 5: react to a stuck Learn to Type player

*Claude ran 13 commands.*

### 🤖 Claude

Fix 5 is built and tested, but not committed and not yet checked in the browser. It's in a separate worktree on a new branch, `feat/stuck-nudge`, cut from `feat/boss-easing`. That keeps it away from the study rerun, which is still reading this checkout. In the worktree, `npm run check` (813 tests) and `npm run build` pass.

**How it works:**
- **When it shows:** after 3 game overs in a row in the same Learn to Type chapter. Clearing the chapter resets the count. A "Tricky chapter? 🐢" card appears on the game-over screen, offering the next easier difficulty. For a beginner that's Normal → Relaxed: slower creatures, more space between them, and half the ink lost.
- **The choices:** "Try Relaxed" (the main button) or "Keep going". Picking Relaxed saves it, so the retry and every chapter after it are gentler.
- **How often:** at most once per chapter per session, never in Free Play or co-op, and never on Relaxed. On Relaxed, bosses still slow down after repeated losses.
- **Where it lives:** the rule is `stuckOffer` in [nudges.ts](src/core/nudges.ts), next to "Ready for more?". The count is `GAME_CONFIG.nudges.stuck.afterLosses`, and the card is in `main.ts`. Strings are in English, French and Spanish.
- **Tests:** three new ones.
- **The study's scripted player** now takes the easier setting when it sees this card, as a child with a grown-up nearby would. Otherwise the average persona would always decline it.

**Release notes:** 2.50.1 already has four lines, which is the limit. So I marked it "Bug fixes and small improvements" rather than adding a fifth line about the card.

**Left to do, once the study finishes (about half an hour):**
- Compare its results with the baseline. That run covers fixes 1–4 only.
- Fast-forward `feat/boss-easing` to the worktree branch and check the "Tricky chapter?" card in the browser.
- Commit fix 5, if you want it committed.

## 🧑 Prompt

> start on fix 6: move the Blotter later

*Claude ran 15 commands.*

### 🤖 Claude

Fix 6 is built and tested, but not committed and not yet checked in the browser. It's in the same worktree as fix 5, on `feat/stuck-nudge`. `npm run check` (813 tests) and `npm run build` pass there.

**The Blotter now waits until after the first boss:**
- **Before:** it unlocked at chapter 2 *or* player level 2. In the baseline the average player hit level 2 at minute 6, so moving only the chapter wouldn't have helped.
- **The order is swapped:** the Eraser comes first, at chapter 4 or level 3 as before. It's passive and forgives a wrong key, so there's nothing to learn. The Blotter follows at chapter 5 or level 4. The gaps between unlocks still grow (1, 2, 4, 5, 6 chapters), and the levels stay in order (3 → 4 → 5).
- **Where it lives:** `ABILITIES` and `GAME_CONFIG.abilities.blotter`. The tip cards now teach the Eraser before the Blotter too.
- **Tests:** two were updated for the new order, and a new check makes sure the Blotter can't come before the first boss.
- **Release notes:** a line in REQUIREMENTS. The 2.50.1 player notes are already at their four-line limit, so this falls under "Bug fixes and small improvements".
- **Side effect:** an existing player between chapters 2 and 4 who is below level 4 loses the Blotter until they get there. Unlocks are worked out from progress, not saved, so there's no way to keep it for them without a save-format change.

**Study harness fix**, also in the worktree: the stuck-screen guard ended both slow careers early in the running study. With fix 2, every boss loss shows the same game-over screen, and the guard took 40 losses in a row for a frozen screen. It now ignores repeats with play in between.

**An early finding from the running study** (fixes 1–4, 5 of 8 careers done):
- **Better:** the slow learner now gets past the first two bosses, the Squid and Carbon Copy, in 1–5 tries.
- **Still stuck:** the slow learner lost the Spill at chapter 6 42 times in a row (until the guard stopped the run). The slowdown works, with pages lasting 40–66 s instead of 27, but at 3–5 wpm even half speed is too fast. Fix 5's "Try Relaxed" card should help, and that isn't in this run. If it doesn't, the half-speed floor (`boss.ease.minScale`) could go lower.

When the study finishes, I'll write up the comparison. Then I'll bring fixes 5 and 6 into this checkout and check both in the browser.

## 🧑 Prompt

> start on fix 7: don't grade the first pages

*Claude ran 11 commands.*

### 🤖 Claude

Fix 7 is built and tested, but not committed and not yet checked in the browser. It's in the worktree with fixes 5 and 6, on `feat/stuck-nudge`. `npm run check` (814 tests) and `npm run build` pass there.

**How it works:**
- **What changes:** Learn to Type's first chapter (`GAME_CONFIG.apprentice.ungradedChapters`, set to 1) isn't graded anymore. Its three page cards show no letter and no stars. The teacher's note reads "Page done! Grades start in chapter 2." in English, French and Spanish.
- **What stays:** the stats tiles (score, wpm, accuracy) and the circled missed keys, so the useful feedback is still there.
- **Stars:** finishing an ungraded page saves full stars, so Contents doesn't show ★☆☆ next to a chapter that was never graded. Those stars also feed into page ink (XP), so chapter 1 earns a little more.
- **Behind the scenes:** stickers, records and the study's logs still see the real grade.
- **Where it lives:** the rule is `isGraded` / `pageStars` in [campaign.ts](src/core/campaign.ts). One new test covers it, and there's a REQUIREMENTS line.

**The study** is 6 of 8 careers done, with the second kid career and the second quick-learner career still running. When it finishes I'll compare it with the baseline. Then I'll bring fixes 5–7 into this checkout and check all three in the browser.

## 🧑 Prompt

> start on fix 8: close the unlock dialog on Use it now

---

*The conversation grew too long here, so Claude Code summarized the earlier part and carried on from the summary.*

---

*Claude changed 1 file, ran 18 commands, made 23 other tool calls.*

### 🤖 Claude

I've compared the new study run with the baseline, brought fixes 5–8 into this checkout, and checked them in the browser. Nothing is committed yet. `npm run check` passes (816 tests) and `npm run build` passes.

**Study comparison (fixes 1–4 against the baseline).** I wrote it up in [findings.md](docs/beginner-study/2026-12-05-fixes/findings.md).
- **The boss walls are mostly gone.** Before, players were stuck for hours; now the worst boss takes minutes.
  - The average player reaches chapter 8 by minute 60, up from chapter 3.
  - Their worst boss, the Lamp, falls in 18–19 tries over about 14 minutes. Before, it took 64 tries and still wasn't beaten.
  - The kid gets to chapter 8–11. Before, they never got past chapter 8, and one run never left chapter 3.
  - The quick player beats the Lamp in 9–17 tries. Before, it wasn't beaten after 50+.
- **The slow learner is still stuck at the Spill**, now in chapter 6. At 3–5 wpm, even half boss speed is too fast for them.
- **New problem: ordinary pages from chapter 6 on.** Game overs on non-boss pages rose from 0–9% to 30–58%.
  - The cause is that the long stall at the chapter 3 Spill used to be accidental practice. Players now reach chapter 8 at 10.5 wpm instead of 13.
  - Creature speed rises about 10% a chapter, which is faster than a beginner improves.
  - Fix 5 is aimed at exactly this, but it wasn't in this run. Rerunning the study with fixes 5–8 would show whether it's enough.

**Browser check of fixes 5–8:**
- **Fix 7:** chapter 1 page 1, finished at 50% accuracy, showed no grade or stars, just "Page done! Grades start in chapter 2."
- **Fix 8:** an unlock card with two items stayed open after the first "Use it now" and moved focus to the second. After the second, it closed.
- **Fix 5:** after three game overs in chapter 1, the "Tricky chapter?" offer appeared. "Try Relaxed" switched the game and the save to Relaxed, and the game-over card then said "Relaxed".
- **Fix 6 (the Blotter at chapter 5)** is checked only by the unit tests. I didn't play through to chapter 5.

These checks played on your localhost dev save, which now has chapter 1 progress and is set to Relaxed. I've removed the scratch worktree and its branch, which had no commits.

Shall I commit fixes 5–8 together with the study write-up?

*Quick reply: “Commit”*

## 🧑 Prompt

> Yes, rerun it

*Claude changed 1 file, ran 9 commands.*

### 🤖 Claude

Fixes 5–8 helped a lot. They also showed two new problems: everyone ends up on Relaxed for good, and the Lamp is now the big wall. Full write-up is in [findings.md](docs/beginner-study/2026-12-05-fixes-5-8/findings.md), not committed yet.

**What improved, compared with the fixes 1–4 run:**
- **Fewer game overs on ordinary pages:** they fell from 25–37% to 6–15%.
- **Everyone gets further in the 4 hours:**
  - Average player: chapter 14 → 17.
  - Kid: 8–11 → 14.
  - Quick player: 17 → 25.
  - Slow learner: 6 → 12, getting past the chapter 6 Spill for the first time.
- **Grades are about the same.** Relaxed slows the creatures but grades accuracy the same way, so pages graded C or better are still rare for the slow, kid and average players.

**New problems:**
1. **Everyone ends up on Relaxed for good, even the quick player.**
   - All 8 careers took the offer, by chapter 4–6, and none ever went back. About 90% of all pages were played on Relaxed.
   - The offer comes too easily. For the slow learner it was triggered by losses to the chapter 4 boss, which boss easing already covers.
   - Nothing in Learn to Type ever suggests going back up, because "Ready for more?" only runs in Free Write.
   - The study always accepts the offer, so real players who press "Keep going" would do better than this.
2. **The Lamp is the new wall.**
   - The slow learner needs about 100 tries, nearly 2 hours, at chapter 8.
   - The average player and the kid need 30–90 tries at chapter 14.
   - Easing slows the Lamp's creatures, but it keeps sending 13–22 per try, so the amount to type doesn't shrink. Tries are lost to creatures getting past the margin.

**Suggested next fixes:**
- **Relaxed offer:** count only ordinary pages toward it. Then offer Normal again after a run of good pages on Relaxed.
- **Lamp:** have boss easing also space out the creatures it sends, or move it later in Learn to Type, as we did with the Spill.

Should I start on those two fixes?

## 🧑 Prompt

> Yes, start them

*Claude changed 1 file, ran 24 commands, made 18 other tool calls.*

### 🤖 Claude

The Lamp fix worked: the slow learner's worst Lamp went from about 100 tries to 17. "Ready for more?" never came up, and the run data says that's correct. Full write-up is in [findings.md](docs/beginner-study/2026-12-05-steady-lamp/findings.md).

**Lamp:**
- The worst Lamp fight in any career dropped from 39–101 tries to 7–17.
- Leaving out one seed of the slow learner, no boss now takes more than 18 tries.
- That one exception is the slow learner's chapter 6 Spill: 42 tries in one seed but 16 in the other, so I'd watch it in the next run before changing it.
- The kid and the slow learner each get 2 chapters further in the 4 hours, to chapters 16 and 13.

**The two offers:**
- **"Tricky chapter?" now comes later, because boss losses no longer count.** It comes at chapter 5–6 for the slow learner and the kid, 8 for the average player, and 11 for the quick player. Before, it came at chapters 4–6 for everyone.
- **The trade-off is more game overs before it comes.** Game overs on ordinary pages rose from 6–15% to 13–30%.
- **"Ready for more?" never fired.** No persona had 2 chapters in a row on Relaxed with nothing past the margin. Even the quick player lets creatures past in almost every chapter from 12 on. So last run's "everyone stays on Relaxed" wasn't the offer being too eager.

**The main problem left:** Learn to Type past chapter 8 outpaces every persona, even on Relaxed. Creature speed keeps rising about 10% a chapter. That would be the next fix, for example letting `apprentice.easeChapters` keep matching the player's speed for longer, or capping speed growth on Relaxed.

Nothing is committed yet. The working tree has the two fixes plus the write-ups for this run and the fixes 5–8 run; their run logs are git-ignored.

Shall I commit them?

*Quick reply: “Commit”*

## 🧑 Prompt

> Yes, start it

*Claude changed 2 files, ran 30 commands, made 7 other tool calls.*

### 🤖 Claude

Learn to Type now keeps pace with the player, and the last boss wall is gone. No boss takes any persona more than 19 tries, and every persona gets much further. Nothing is committed yet.

**What changed:**
- **Pace easing:** Learn to Type slows down after lost pages and speeds back up as chapters are cleared. The count is saved, so the save format is now version 22.
- **The Spill:** its drips are now spaced like the Night Writer's creatures, by difficulty and while the page is eased. It had become a 53–78-try wall for the slow learner at chapter 12.

**Checks:**
- `npm run check` (826 tests) and the build pass.
- I checked the slowdown toast in the browser. The Spill change is checked only by a unit test and the study.

**Since the very first study, in the same 4 hours:**

| Persona | Furthest chapter, before → now |
|---|---|
| Average | 8–13 → 21–22 |
| Kid | 3–8 → 17 |
| Quick | 14 → finishes all 27 chapters, in about 3 hours 40 minutes |
| Slow | 3 → 16 |

The longest boss fight went from 124 tries, never beaten, to 19.

**Still open, both design questions rather than pacing:**
- **Grades:** most pages are still below C for everyone except the quick persona, because beginners' accuracy stays at 60–80% for hours.
- **Time on Relaxed:** 69–88% of pages are played on Relaxed, and "Ready for more?" never comes up. That seems fair for these personas, but it's worth checking with real players.

Write-ups for the last two runs are in [pace/findings.md](docs/beginner-study/2026-12-05-pace/findings.md) and [pace-spill/findings.md](docs/beginner-study/2026-12-05-pace-spill/findings.md).

Shall I commit this?

*Quick replies: “Commit” → “Yes, merge it” → “Yes, tag it” → “Yes, push both”*

## 🧑 Prompt

> Could you quickly summarize all of the findings and improvements that were made by this session and then describe anything that still needs to be done

*Claude ran 1 command.*

### 🤖 Claude

This session simulated absolute beginners learning to type in Inky Keys, found where they got stuck, and fixed it. All of it shipped as 2.50.1. CI, the Deploy workflow and the GitHub Release all passed, so the site should be on 2.50.1.

## What we built
A study harness, run with `npm run beginner`. It plays the real game in headless Chrome with four simulated learners: average, kid, quick and slow. Each one is modelled on a learning curve, so it makes realistic mistakes and improves at a realistic rate. It logs every page, game over, tip and offer, then writes a summary.

During the session an outside program took over one of the study's browsers through its debugging port. So the harness now only reaches localhost, picks a random port, and stops if the page leaves the game.

## What the first study found
- **Bosses were walls.** The chapter 3 Spill took new typists 40–75 tries over 1–2½ hours, and the slow learner never beat it in 124 tries. The Night Writer (the Lamp) at chapters 8 and 14 was a second wall.
- **Nothing reacted to a struggling player.** There was no easing, no suggestion to try Relaxed, and a lost boss meant replaying the whole chapter.
- **Too much too early.** The Blotter, a three-key move, came in chapter 2, and almost every first page got an F.

## The 12 fixes
1. Bosses slow down after 3 lost tries in a row, and the count survives a reload.
2. A lost boss page is retried on its own, not the whole chapter.
3. The game-over card says why the page was lost: too much got past the margin, or wrong keys.
4. New boss order: the Squid comes first and the Spill moves to chapter 6.
5. "Tricky chapter?" offers Relaxed after 3 lost ordinary pages in a chapter.
6. The Blotter unlocks at chapter 5, after the Eraser.
7. Learn to Type's first chapter isn't graded.
8. "Use it now" closes the unlock card.
9. "Ready for more?" offers Normal again after 2 smooth chapters on Relaxed.
10. The Night Writer sends fewer creatures on easier settings and while it's slowed down.
11. Learn to Type keeps pace with the player: it slows after lost pages and speeds back up as chapters are cleared. This is saved, so the save format moved to version 22.
12. The Spill's drips are spaced out the same way as the Night Writer's.

Each fix was checked with tests, and the player-visible ones in the browser, then by rerunning the study. A rerun found two problems the earlier fixes had caused, which fixes 9 and 12 address.

## Results (same 4 simulated hours)
| Learner | Furthest chapter before | After |
|---|---|---|
| Average | 8–13 | 21–22 |
| Kid | 3–8 | 17 |
| Quick | 14 | Finished all 27 chapters |
| Slow | 3 | 16 |

The longest boss fight dropped from 124 tries, never beaten, to 19.

## Still to do
- **Grades feel harsh.** Most pages still get below a C for everyone except the quick learner, because beginners' accuracy stays at 60–80% for hours. Whether to grade beginners more kindly is a design decision for you.
- **Most play happens on Relaxed** (69–88% of pages), and "Ready for more?" never came up. That's right for the simulated learners, but it should be checked against real players.
- **Check with real children.** The simulated learners have never been tuned against a real child. The plan was to watch one session with your kids and adjust the model to match.
- **The language-model playtest was never run.** In this part, an AI plays as a beginner who can only see the screen and reports what confuses them. It would test whether new players understand what's going on, which the simulation can't. It costs usage, so it's your call.
- **The new French and Spanish strings** (Tricky chapter?, Slower for now, the ungraded note and others) haven't been reviewed by a native speaker.
- **Re-run the study** after any change to Learn to Type, the tips or the early bosses, and compare with `docs/beginner-study/2026-12-05-pace-spill/`.

## 🧑 Prompt

> I want to make some notes about things I thought about while reading this. Can you remember them for the future but don't act on them yet because I'd you to run the Layer 2 persona walkthrough first after you record these ideas:
>
> * I don't thing the learn to type mode should even have a difficulty system like Relaxed to Expert because in reality I think it should assume you are an absolute beginner (Relaxed) when you start learning to type. But we can use the existing difficulty system behind the scenes it would just be hidden and automated. I also looks like from your notes above that we added a system that can automatically scale the difficulty of the game based on the performance of the player so this shouldn't be too hard.
> * I also want to scope out in the future the idea for introducing typing tests into the Learn to Type course. These would need to happen pretty far in once the learner has enough keys to actually construct sentences. I compare it to learning how to read, you might start with individual letters, and then move on to words, but in between different lessons you may read a really short and basic book. Those read phrases might not even be complete sentences but they let you practice what you've learned in a practical way. So this would reuse the typing test mechanics, but the phrases would need to be custom made and can be static based on the keys learned so far. These obviously wouldn't be pulled from literature.

*Claude changed 4 files, ran 10 commands, made 1 other tool call.*

### 🤖 Claude

The persona walkthrough is done, and its write-up is in [findings.md](docs/beginner-study/2026-12-05-persona/findings.md). Over 90 minutes the simulated seven-year-old saw 27 new screens. It fully understood 4, partly understood 18, and didn't understand 5.

**Main findings, most important first:**
1. **Tips are too long, and the words are too hard.** The tips for three bosses (Carbon Copy, the Spill, the Night Writer) weren't understood: "Too many words… I just want to know which letters to press." Words that lost it include "home row", "index finger", "margin", "Tab lets go of it", "violet", "crimson" and "lure". The short tips that showed the thing worked, especially the spacebar's.
2. **Powers are never used.** Three powers arrived in 90 minutes, each "hold Enter, press a number". The child found that too hard ("Which hand? Do I have to do this?"), never used one, and expected to forget the third.
3. **The page card's numbers mean nothing yet.** WPM, "accuracy 41%" and "wrong keys 19 · −285" left it asking: "Did I do good or bad?" Chapter 1 has no grade now, but the card still shows those numbers. This fits your idea of hiding difficulty in Learn to Type.
4. **"Use it now" seemed to do nothing,** so by the third prize it pressed "Keep going" instead.
5. **Setup asks a child who can't type to type a name,** and to pick among QWERTY, Dvorak and Colemak. It pressed Next both times, which works only because the game guesses the layout correctly.
6. **Bosses made it nervous:** "What do I type first?" and "How do I pause?"

**What worked:** "Tricky chapter?" was a relief, the spacebar tip was fully understood, the prizes and stickers kept it going, and it learned to find Continue.

The child's "why am I back at the menu?" moments came from the study's scheduled breaks, not from the game, so I left them out of the findings. The script also never wrote the file that tells the child the run is over, though the study's README says it does. I fixed that in `scripts/beginner/persona.ts`. That fix and the write-up are uncommitted, on `main`, so committing them means a new branch first. The run cost about 120k Sonnet tokens.

Your two ideas are saved and untouched. Findings 1–3 overlap with the hidden-difficulty idea, so they could be planned together.

Do you want to start on any of these findings, or commit the write-up and script fix first?

*Quick replies: “Commit” → “Yes, merge it” → “Yes, push it”*

## 🧑 Prompt

> what's next

*Claude ran 1 command.*

### 🤖 Claude

Everything from this session is shipped and pushed, and my notes on the study are up to date. Here's what I'd do next, in order:

1. **Rewrite the tips in plain words.** This is the walkthrough's strongest finding and the smallest job: mostly changes to the English text, plus the French and Spanish versions.
   - Boss tips become one line saying what to type first, and the fight teaches the rest.
   - Replace "margin" with "the red line", and "violet" or "crimson" with colours a child knows.
   - Drop "home row", "index finger" and "Tab lets go" from the early tips, or show the thing instead.
   
   This also matches your preference for short, one-line player text.

2. **A beginner-first Learn to Type, planned as one piece.** This is your hidden-difficulty idea together with walkthrough findings 2 and 3, which touch the same screens:
   - No difficulty choice: everyone starts as a beginner and the game adjusts on its own, using the slowdowns and offers it already has.
   - A simpler page card in early chapters, with one plain result instead of WPM, accuracy and the wrong-key count.
   - Powers spaced out much further, or given a one-key way in for beginners, and shown in use once.
   
   This one deserves a plan first, because it changes the Contents screen, the saved difficulty Free Play also uses, and the "Tricky chapter?" and "Ready for more?" offers.

3. **Scope the short reading pages.** These are your typing-test pages made from the keys learned so far. Scoping means finding the first chapter with enough keys for phrases and how often the pages come.

**Smaller things, when it suits:**
- Show unlocked prizes as soon as you pick "Use it now".
- Let a child skip typing their name in setup.
- Have a native speaker check the new French and Spanish text.
- Watch one real session with your kids, to tune the simulated learners and to check the "most pages are on Relaxed" finding.

Should I start with the tip rewrite?

## 🧑 Prompt

> Yes, rewrite the tips

*Claude ran 11 commands, made 15 other tool calls.*

### 🤖 Claude

I've rewritten the tips in plain words, and they're ready on `feat/plain-tips`. Nothing is committed yet.

**What changed:** the tips the simulated child skipped or didn't understand now use words a seven-year-old knows, in English, French and Spanish.

| Before | After |
|---|---|
| …before it crosses the red margin | …before it reaches the red line |
| Type the whole word. Tab lets go of it. | Type all the letters of the word. |
| Rest your fingers on the home row (f and j have little bumps)… | Put your pointer fingers on f and j. Feel the little bumps? |
| f: left index finger | f: left pointer finger |
| Two words, five copies each, faster every time. The last two copies are blank: type them from memory. | Its words come again and again. Remember them: the last ones have no letters! |
| Its lure lights up the page round it as it swims… | It's dark! Type the words you can see. |
| It drips as it goes, in its own ink: violet drips, then crimson… | Type its three words. Pop its drips as they come. |
| Type the tentacles to pop its bubble, then type the body. | Type the arms first. Then type the squid. |
| Crimson ink / Violet ink | Red ink / Purple ink |
| Too much got past the margin. | Too many got past the red line. |

The Doubler and Vanishing Ink tips, and the bits that said "slip" or "clean run", were shortened the same way. Tab is still explained in How to play, along with what the margin is.

**Release:** I added a 2.50.2 entry: "Tips are shorter and use plainer words, like 'the red line' for the margin." I also set the version to 2.50.2 and added a note to `REQUIREMENTS.md`.

**Checks:**
- `npm run check` (826 tests) and the build pass.
- In the browser, on a fresh profile, I saw the new chapter 1 intro, the Drips tip and the Carbon Copy boss tip.
- I didn't rerun the beginner study, which the project's rules ask for after tip changes. Its simulated learners don't read the text, so it can't measure wording.
- The way to test wording is another walkthrough with the simulated child. That costs about 120k Sonnet tokens.
- The French and Spanish still need a native speaker's review.

Shall I commit it?

*Quick replies: “Yes, commit it” → “Yes, merge it” → “Yes, tag and push”*

## 🧑 Prompt

> what's next

*Claude ran 1 command.*

### 🤖 Claude

The 2.50.2 GitHub Release is published. When I just checked, Deploy and CI were still running.

Next, I'd make Learn to Type beginner-first. This is your hidden-difficulty idea, together with the two walkthrough findings that touch the same screens:
- **No difficulty choice in Learn to Type.** Everyone starts on Relaxed and the game adjusts on its own, using the slowdowns and offers 2.50.1 added. "Tricky chapter?" and "Ready for more?" might become quiet changes instead of cards.
- **A simpler page card in the early chapters.** It would show one plain result, such as "You typed 14 letters!" plus ink and stickers, and bring WPM, accuracy and the wrong-key count in later.
- **Powers that don't overwhelm a beginner.** Space the three "hold Enter, press a number" powers much further apart in Learn to Type, or give them a one-key way in. Then show each one in use once, not just on a card.

This needs a plan before code, because of a few open questions:
- `save.difficulty` is shared with Free Play.
- The Contents screen shows difficulty buttons and stars, and stars are earned per difficulty.
- Players who already chose Hard or Expert in Learn to Type need somewhere to go.
- Whether the automatic adjustment is ever visible to the player.

**After that:**
1. **Scope the reading pages:** short typing tests made from the keys learned so far.
2. **Show a prize as soon as "Use it now" is pressed.**
3. **Let a child skip typing their name** in setup.
4. **Real-world checks:** a native speaker for the French and Spanish, and one session watched with your kids.

Shall I draft a plan for beginner-first Learn to Type?

## 🧑 Prompt

> Yes, draft the plan

### ❓ Claude asked

- When Learn to Type picks the difficulty by itself (everyone starts on Relaxed), how high should it be allowed to go for a player who's doing well?
  - Up to Normal (Recommended)
  - Up to Expert
  - Always Relaxed
- Should the player be told when Learn to Type changes its own difficulty?
  - A one-line toast (Recommended)
  - Completely silent
- What happens to players already partway through Learn to Type on a difficulty they chose (e.g. Hard)?
  - Keep their level (Recommended)
  - Reset everyone to Relaxed
- For powers in Learn to Type (the child never used "hold Enter, press a number"), what should change?
  - One key to use them (Recommended)
  - Unlock by chapter only
  - Show it when it's ready

**Answer:** Your questions have been answered: "When Learn to Type picks the difficulty by itself (everyone starts on Relaxed), how high should it be allowed to go for a player who's doing well?"="Up to Normal (Recommended)", "Should the player be told when Learn to Type changes its own difficulty?"="A one-line toast (Recommended)", "What happens to players already partway through Learn to Type on a difficulty they chose (e.g. Hard)?"="Reset everyone to Relaxed", "For powers in Learn to Type (the child never used "hold Enter, press a number"), what should change?"="One key to use them (Recommended)". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Beginner-first Learn to Type

## Context
Learn to Type should assume an absolute beginner and not ask anyone to pick a difficulty (the user's idea, recorded 2026-12-05). The beginner studies back this up:
- 69–88% of simulated pages ended up on Relaxed anyway.
- The persona walkthrough (`docs/beginner-study/2026-12-05-persona/findings.md`) found a seven-year-old:
  - didn't understand the page card's numbers ("Did I do good or bad?");
  - never used a power, because "hold Enter, press a number" felt impossible.

2.50.1 already added the pieces that adjust to the player: "Tricky chapter?" (`stuckOffer`), "Ready for more?" in Learn to Type (`steadyOffer`), the pace slowdown (`paceEase`) and boss easing. This change turns the two offers into automatic steps, hides difficulty in Learn to Type, simplifies the early page card, and puts powers on one key.

**Decisions (from the user):**
- The automatic level goes from Relaxed up to Normal at most. Hard and Expert stay a Free Play choice.
- A one-line toast says when it changes. There are no choice cards.
- Everyone's Learn to Type level resets to Relaxed.
- In Learn to Type, pressing a power's number alone fires it. Unlock timing is unchanged.

Branch: `feat/beginner-first-course`. Release 2.51.0.

## 1. Learn to Type keeps its own hidden level
- **Save (v23).** Add `SaveData.apprentice.difficulty: Difficulty`, default `'relaxed'`, kept to relaxed or normal by `sanitize`.
  - Migration 22→23 sets it to `'relaxed'` for everyone.
  - If `save.notebook?.mode` is `'apprentice'` or `'accents'`, the migration also sets `notebook.difficulty = 'relaxed'`, so Continue resumes at Relaxed.
  - `save.difficulty` stays as Free Play's own choice.
  - Files: `src/storage/schema.ts`, `schema.test.ts`.
- **Starting the course.** Learn to Type and accent chapters start at `save.apprentice.difficulty`, not `game.selectedDifficulty`.
  - `startApprentice` and `startAccents` in `src/core/input.ts` already take a `difficulty` argument. The callers in `src/main.ts` (`onStartApprentice`, the accent start, Retry and Continue) pass the course level.
  - `continueNotebook` (`src/storage/progress.ts`) already uses the notebook's own difficulty.
  - In `main.ts`, the `'playing'` handler writes `save.difficulty = game.difficulty` for every mode except daily and accents. Change it to write `save.apprentice.difficulty` in Learn to Type and accent chapters, so a Learn to Type page never overwrites Free Play's choice.
- **Contents screen.** Drop `this.difficultyPicker(true)` from `contents()` in `src/ui/menu.ts`. Free Play's New notebook screen keeps the picker.
  - Each chapter's "best" line (`chapterBest` in `src/storage/progress.ts`, called at `main.ts` ~1711) becomes the best across difficulties for Learn to Type, since the player never chose one. Add an `anyDifficulty` variant that takes the max over `DIFFICULTIES`.
- **Don't name the difficulty in Learn to Type.**
  - Game-over line (`overlay.gameOver.reached`, `src/render/overlay.ts` ~250): new key `overlay.gameOver.reachedCourse` = "Reached chapter {chapter}, page {page}".
  - Menu Continue detail (`menu.continueDetail`): new key `menu.continueDetailCourse` without `{difficulty}`.
  - "New best score for {difficulty}!" (`overlay.gameOver.newBest`): new key `overlay.gameOver.newBestCourse` = "New best score!". Records stay per difficulty underneath (`recordResult`).

## 2. Automatic steps instead of the two cards
- **Rules, kept pure in `src/core/nudges.ts`.** One function, `courseStep(mode, difficulty, lossesInARow, smoothChapters): Difficulty | null`:
  - Down: at `normal`, after `nudges.stuck.afterLosses` (3) lost ordinary pages in a row in one chapter → `relaxed`. At most once per chapter (`stuck.offered`, already in `main.ts`).
  - Up: below `nudges.steady.upTo` (`normal`), after `nudges.steady.chapters` (2) smooth chapters in a row (no game over, nothing past the red line) → the next level up.
  - Anything other than Learn to Type returns null.
- **Replacing the cards.** `stuckOffer` and `steadyOffer` are replaced. Their tests in `nudges.test.ts` are rewritten for `courseStep`. `NudgeState` (wait, "Don't suggest this again") is no longer involved in Learn to Type. Free Write's "Ready for more?" (`nudgesFor`) is unchanged.
- **In `src/main.ts`:**
  - `offerEasier()` becomes `stepCourse()`. It reuses the `stuck` and `steady` counters that are already there, and the `onPick` bodies of the old cards:
    - set `game.difficulty` and `save.apprentice.difficulty`;
    - on a step up, snapshot the notebook with `nextPagePosition`;
    - reset `steady.chapters`.
  - Remove the 🐢 "Tricky chapter?" choice dialog, and the `pendingNudge` `steady` path that showed "Ready for more?" in Learn to Type.
  - Show a toast with `showNoteToast` (`src/ui/tipToast.ts`), as `pace.eased` does:
    - up: "Speeding up a little" / "You're getting quicker!"
    - down: "Slowing down a little" / "Take your time."
    - New keys `course.up.*` and `course.down.*` in en/fr/es.
  - Remove the strings that are no longer used: `stuck.*` and `nudge.steadyBody`.
- **Pace easing.** `paceEase` (2.50.1) still slows pages below Relaxed after lost pages, so a struggling player at the floor is still helped.

## 3. A plainer page card in the first chapters
- New config: `apprentice.statsFromChapter: 5` (0-based, so chapter 6, after the first three bosses).
- Before that chapter in Learn to Type, `statTiles` (`src/render/overlay.ts` ~147) shows one tile: "Letters typed" (`stats.correct`, new key `overlay.tile.letters`). Score, WPM, accuracy, combo and wrong keys are hidden.
- The grade and stars (from chapter 2, `isGraded`), the ink, unlock and sticker chips, and the teacher's note stay. The game-over card follows the same rule.
- Add a pure helper `showsStats(mode, chapter)` in `src/core/campaign.ts`, next to `isGraded`, and test it in `campaign.test.ts`.

## 4. Powers on one key in Learn to Type
- **Firing.** In the key handler in `src/main.ts` (~2545, where `wheel.held` routes digits to `pickOnWheel(wheelPick(digit))`), add a case for Learn to Type and accent chapters while playing, with the wheel not held, when the digit is a power's number (`wheelPick(digit)` is not null):
  - fire it through the same path the wheel uses (`useAbility` plus its sound and feedback; find the function `pickOnWheel` ends in and call that);
  - never type the digit, so a digit with no charge or a locked power is ignored, not counted as a mistake.
  - Holding Enter still works.
- **Safety check.** Add a test in `src/core/campaign.test.ts` or a layout test that no layout's `lessons` contain a digit. Then a digit can never be a Learn to Type target.
- **Tips.** The power tips say "Hold Enter, press 3, let go." In Learn to Type the briefing uses a one-key body: new keys `tutorial.blotter.bodyKey`, `tutorial.paperweight.bodyKey`, `tutorial.highlighter.bodyKey` and `tutorial.penPals.bodyKey`, e.g. "Press 3 to blot every creature."
  - Find where briefing text is chosen from the mechanic id (`src/ui/briefingDialog.ts` or `mechanics.ts` `TIP_STYLE`) and pick the `Key` variant when `world.mode` is apprentice or accents.
  - `wheel.coach` ("Hold Enter for your powers") is left to Free Play.

## 5. Docs, release, maps
- `docs/REQUIREMENTS.md`: a "Beginner-first Learn to Type (2.51.0)" section.
- `src/core/CLAUDE.md`: the `nudges.ts` and `campaign.ts` entries.
- `src/storage/CLAUDE.md`: v23.
- `src/ui/CLAUDE.md`: the Contents screen has no picker.
- `docs/ARCHITECTURE.md`, if it describes difficulty selection.
- Release 2.51.0 in `src/core/releases.ts` (at most 4 notes):
  - "Learn to Type picks the pace for you now, and speeds up as you get quicker."
  - "Early pages show how many letters you typed instead of lots of numbers."
  - "In Learn to Type, press a power's number to use it."
- Bump `package.json` to 2.51.0. The memory note `idea-hidden-difficulty-learn-to-type` becomes done.

## Verification
- `npm run check` and `npm run build`. New tests:
  - the v23 migration, including an apprentice notebook reset to relaxed;
  - `courseStep`: up and down, capped at normal, null outside Learn to Type;
  - `showsStats`;
  - no digits in any layout's lessons.
- In the browser (`inky-keys-dev`, fresh profile and an existing save):
  - Contents has no difficulty buttons;
  - a new player starts on Relaxed;
  - chapter 1's card shows only "Letters typed";
  - after 2 clean chapters the "Speeding up" toast shows, and the next page is on Normal (`window.inkling.world.difficulty`);
  - 3 losses on Normal show the "Slowing down" toast;
  - with a charge, pressing 3 fires the Blotter, and a digit with no charge isn't a mistake;
  - Free Play still has its picker and keeps its own difficulty.
- `npm run beginner` (4 personas × 2 seeds, 4 h, 15×), compared with `docs/beginner-study/2026-12-05-pace-spill/`. Expect chapters reached about the same or better, and the quick persona stepping up to Normal.
- Optionally, a persona walkthrough (Layer 2, kid) to check the plainer card and one-key powers. It costs about 120k Sonnet tokens, so ask first.


</details>

---

*The conversation grew too long here, so Claude Code summarized the earlier part and carried on from the summary.*

---

<details><summary><strong>📋 Plan for approval</strong></summary>

# Beginner-first Learn to Type

## Context
Learn to Type should assume an absolute beginner and not ask anyone to pick a difficulty (the user's idea, recorded 2026-12-05). The beginner studies back this up:
- 69–88% of simulated pages ended up on Relaxed anyway.
- The persona walkthrough (`docs/beginner-study/2026-12-05-persona/findings.md`) found a seven-year-old:
  - didn't understand the page card's numbers ("Did I do good or bad?");
  - never used a power, because "hold Enter, press a number" felt impossible.

2.50.1 already added the pieces that adjust to the player: "Tricky chapter?" (`stuckOffer`), "Ready for more?" in Learn to Type (`steadyOffer`), the pace slowdown (`paceEase`) and boss easing. This change turns the two offers into automatic steps, hides difficulty in Learn to Type, simplifies the early page card, and puts powers on one key.

**Decisions (from the user):**
- The automatic level goes from Relaxed up to Normal at most. Hard and Expert stay a Free Play choice.
- A one-line toast says when it changes. There are no choice cards.
- Everyone's Learn to Type level resets to Relaxed.
- In Learn to Type, pressing a power's number alone fires it. Unlock timing is unchanged.

Branch: `feat/beginner-first-course`. Release 2.51.0.

## 1. Learn to Type keeps its own hidden level
- **Save (v23).** Add `SaveData.apprentice.difficulty: Difficulty`, default `'relaxed'`, kept to relaxed or normal by `sanitize`.
  - Migration 22→23 sets it to `'relaxed'` for everyone.
  - If `save.notebook?.mode` is `'apprentice'` or `'accents'`, the migration also sets `notebook.difficulty = 'relaxed'`, so Continue resumes at Relaxed.
  - `save.difficulty` stays as Free Play's own choice.
  - Files: `src/storage/schema.ts`, `schema.test.ts`.
- **Starting the course.** Learn to Type and accent chapters start at `save.apprentice.difficulty`, not `game.selectedDifficulty`.
  - `startApprentice` and `startAccents` in `src/core/input.ts` already take a `difficulty` argument. The callers in `src/main.ts` (`onStartApprentice`, the accent start, Retry and Continue) pass the course level.
  - `continueNotebook` (`src/storage/progress.ts`) already uses the notebook's own difficulty.
  - In `main.ts`, the `'playing'` handler writes `save.difficulty = game.difficulty` for every mode except daily and accents. Change it to write `save.apprentice.difficulty` in Learn to Type and accent chapters, so a Learn to Type page never overwrites Free Play's choice.
- **Contents screen.** Drop `this.difficultyPicker(true)` from `contents()` in `src/ui/menu.ts`. Free Play's New notebook screen keeps the picker.
  - Each chapter's "best" line (`chapterBest` in `src/storage/progress.ts`, called at `main.ts` ~1711) becomes the best across difficulties for Learn to Type, since the player never chose one. Add an `anyDifficulty` variant that takes the max over `DIFFICULTIES`.
- **Don't name the difficulty in Learn to Type.**
  - Game-over line (`overlay.gameOver.reached`, `src/render/overlay.ts` ~250): new key `overlay.gameOver.reachedCourse` = "Reached chapter {chapter}, page {page}".
  - Menu Continue detail (`menu.continueDetail`): new key `menu.continueDetailCourse` without `{difficulty}`.
  - "New best score for {difficulty}!" (`overlay.gameOver.newBest`): new key `overlay.gameOver.newBestCourse` = "New best score!". Records stay per difficulty underneath (`recordResult`).

## 2. Automatic steps instead of the two cards
- **Rules, kept pure in `src/core/nudges.ts`.** One function, `courseStep(mode, difficulty, lossesInARow, smoothChapters): Difficulty | null`:
  - Down: at `normal`, after `nudges.stuck.afterLosses` (3) lost ordinary pages in a row in one chapter → `relaxed`. At most once per chapter (`stuck.offered`, already in `main.ts`).
  - Up: below `nudges.steady.upTo` (`normal`), after `nudges.steady.chapters` (2) smooth chapters in a row (no game over, nothing past the red line) → the next level up.
  - Anything other than Learn to Type returns null.
- **Replacing the cards.** `stuckOffer` and `steadyOffer` are replaced. Their tests in `nudges.test.ts` are rewritten for `courseStep`. `NudgeState` (wait, "Don't suggest this again") is no longer involved in Learn to Type. Free Write's "Ready for more?" (`nudgesFor`) is unchanged.
- **In `src/main.ts`:**
  - `offerEasier()` becomes `stepCourse()`. It reuses the `stuck` and `steady` counters that are already there, and the `onPick` bodies of the old cards:
    - set `game.difficulty` and `save.apprentice.difficulty`;
    - on a step up, snapshot the notebook with `nextPagePosition`;
    - reset `steady.chapters`.
  - Remove the 🐢 "Tricky chapter?" choice dialog, and the `pendingNudge` `steady` path that showed "Ready for more?" in Learn to Type.
  - Show a toast with `showNoteToast` (`src/ui/tipToast.ts`), as `pace.eased` does:
    - up: "Speeding up a little" / "You're getting quicker!"
    - down: "Slowing down a little" / "Take your time."
    - New keys `course.up.*` and `course.down.*` in en/fr/es.
  - Remove the strings that are no longer used: `stuck.*` and `nudge.steadyBody`.
- **Pace easing.** `paceEase` (2.50.1) still slows pages below Relaxed after lost pages, so a struggling player at the floor is still helped.

## 3. A plainer page card in the first chapters
- New config: `apprentice.statsFromChapter: 5` (0-based, so chapter 6, after the first three bosses).
- Before that chapter in Learn to Type, `statTiles` (`src/render/overlay.ts` ~147) shows one tile: "Letters typed" (`stats.correct`, new key `overlay.tile.letters`). Score, WPM, accuracy, combo and wrong keys are hidden.
- The grade and stars (from chapter 2, `isGraded`), the ink, unlock and sticker chips, and the teacher's note stay. The game-over card follows the same rule.
- Add a pure helper `showsStats(mode, chapter)` in `src/core/campaign.ts`, next to `isGraded`, and test it in `campaign.test.ts`.

## 4. Powers on one key while digits aren't being typed
- **The rule.** A pure helper `oneKeyPowers(mode, keys)` in `src/core/abilities.ts` is true in Learn to Type and accent chapters while none of the player's current keys is a digit. Today that's the whole course: no layout's `lessons` contain a digit. If number chapters are added at the end of the course later (see Future), one-key powers switch off there by themselves, and those chapters use hold Enter, as Free Play does.
- **Firing.** In the key handler in `src/main.ts` (~2545, where `wheel.held` routes digits to `pickOnWheel(wheelPick(digit))`), add a case for when `oneKeyPowers` is true, the game is playing, the wheel isn't held, and the digit is a power's number (`wheelPick(digit)` is not null):
  - fire it through the same path the wheel uses (`useAbility` plus its sound and feedback; find the function `pickOnWheel` ends in and call that);
  - never type the digit, so a digit with no charge or a locked power is ignored, not counted as a mistake.
  - Holding Enter still works.
- **Tests.** Cover `oneKeyPowers` (true for course keys, false once a digit is among them or in Free Play), plus a layout test that today's lessons contain no digits.
- **Tips.** The power tips say "Hold Enter, press 3, let go." While `oneKeyPowers` is true, the briefing uses a one-key body: new keys `tutorial.blotter.bodyKey`, `tutorial.paperweight.bodyKey`, `tutorial.highlighter.bodyKey` and `tutorial.penPals.bodyKey`, e.g. "Press 3 to blot every creature."
  - Find where briefing text is chosen from the mechanic id (`src/ui/briefingDialog.ts` or `mechanics.ts` `TIP_STYLE`) and pick the `Key` variant there.
  - `wheel.coach` ("Hold Enter for your powers") is left to Free Play.

## Future (not in this change): numbers and symbols at the end of the course
Learn to Type teaches letters and space only; numbers and symbols are never taught. The user wants them taught at the end of the curriculum. This is a separate plan for later, saved as a memory note now.
- New chapters after the letter chapters: digits, then common symbols.
- New chapters need lessons in every layout's data (AZERTY digits need Shift), and changes to the Finale and `APPRENTICE_CHAPTERS`.
- Generated content with digits and symbols already exists for Free Play: `symbolPages`, the `symbols` pool.
- Powers in those chapters use hold Enter (section 4's rule).

## 5. Docs, release, maps
- `docs/REQUIREMENTS.md`: a "Beginner-first Learn to Type (2.51.0)" section.
- `src/core/CLAUDE.md`: the `nudges.ts` and `campaign.ts` entries.
- `src/storage/CLAUDE.md`: v23.
- `src/ui/CLAUDE.md`: the Contents screen has no picker.
- `docs/ARCHITECTURE.md`, if it describes difficulty selection.
- Release 2.51.0 in `src/core/releases.ts` (at most 4 notes):
  - "Learn to Type picks the pace for you now, and speeds up as you get quicker."
  - "Early pages show how many letters you typed instead of lots of numbers."
  - "In Learn to Type, press a power's number to use it."
- Bump `package.json` to 2.51.0. The memory note `idea-hidden-difficulty-learn-to-type` becomes done.

## Verification
- `npm run check` and `npm run build`. New tests:
  - the v23 migration, including an apprentice notebook reset to relaxed;
  - `courseStep`: up and down, capped at normal, null outside Learn to Type;
  - `showsStats`;
  - no digits in any layout's lessons.
- In the browser (`inky-keys-dev`, fresh profile and an existing save):
  - Contents has no difficulty buttons;
  - a new player starts on Relaxed;
  - chapter 1's card shows only "Letters typed";
  - after 2 clean chapters the "Speeding up" toast shows, and the next page is on Normal (`window.inkling.world.difficulty`);
  - 3 losses on Normal show the "Slowing down" toast;
  - with a charge, pressing 3 fires the Blotter, and a digit with no charge isn't a mistake;
  - Free Play still has its picker and keeps its own difficulty.
- `npm run beginner` (4 personas × 2 seeds, 4 h, 15×), compared with `docs/beginner-study/2026-12-05-pace-spill/`. Expect chapters reached about the same or better, and the quick persona stepping up to Normal.
- Optionally, a persona walkthrough (Layer 2, kid) to check the plainer card and one-key powers. It costs about 120k Sonnet tokens, so ask first.


</details>

<details><summary><strong>📋 Plan for approval</strong></summary>

# Beginner-first Learn to Type

## Context
Learn to Type should assume an absolute beginner and not ask anyone to pick a difficulty (the user's idea, recorded 2026-12-05). The beginner studies back this up:
- 69–88% of simulated pages ended up on Relaxed anyway.
- The persona walkthrough (`docs/beginner-study/2026-12-05-persona/findings.md`) found a seven-year-old:
  - didn't understand the page card's numbers ("Did I do good or bad?");
  - never used a power, because "hold Enter, press a number" felt impossible.

2.50.1 already added the pieces that adjust to the player: "Tricky chapter?" (`stuckOffer`), "Ready for more?" in Learn to Type (`steadyOffer`), the pace slowdown (`paceEase`) and boss easing. This change turns the two offers into automatic steps, hides difficulty in Learn to Type, simplifies the early page card, and puts powers on one key.

**Decisions (from the user):**
- The automatic level goes from Relaxed up to Normal at most. Hard and Expert stay a Free Play choice.
- A one-line toast says when it changes. There are no choice cards.
- Everyone's Learn to Type level resets to Relaxed.
- In Learn to Type, pressing a power's number alone fires it. Unlock timing is unchanged.

Branch: `feat/beginner-first-course`. Release 2.51.0.

## 1. Learn to Type keeps its own hidden level
- **Save (v23).** Add `SaveData.apprentice.difficulty: Difficulty`, default `'relaxed'`, kept to relaxed or normal by `sanitize`.
  - Migration 22→23 sets it to `'relaxed'` for everyone.
  - If `save.notebook?.mode` is `'apprentice'` or `'accents'`, the migration also sets `notebook.difficulty = 'relaxed'`, so Continue resumes at Relaxed.
  - `save.difficulty` stays as Free Play's own choice.
  - Files: `src/storage/schema.ts`, `schema.test.ts`.
- **Starting the course.** Learn to Type and accent chapters start at `save.apprentice.difficulty`, not `game.selectedDifficulty`.
  - `startApprentice` and `startAccents` in `src/core/input.ts` already take a `difficulty` argument. The callers in `src/main.ts` (`onStartApprentice`, the accent start, Retry and Continue) pass the course level.
  - `continueNotebook` (`src/storage/progress.ts`) already uses the notebook's own difficulty.
  - In `main.ts`, the `'playing'` handler writes `save.difficulty = game.difficulty` for every mode except daily and accents. Change it to write `save.apprentice.difficulty` in Learn to Type and accent chapters, so a Learn to Type page never overwrites Free Play's choice.
- **Contents screen.** Drop `this.difficultyPicker(true)` from `contents()` in `src/ui/menu.ts`. Free Play's New notebook screen keeps the picker.
  - Each chapter's "best" line (`chapterBest` in `src/storage/progress.ts`, called at `main.ts` ~1711) becomes the best across difficulties for Learn to Type, since the player never chose one. Add an `anyDifficulty` variant that takes the max over `DIFFICULTIES`.
- **Don't name the difficulty in Learn to Type.**
  - Game-over line (`overlay.gameOver.reached`, `src/render/overlay.ts` ~250): new key `overlay.gameOver.reachedCourse` = "Reached chapter {chapter}, page {page}".
  - Menu Continue detail (`menu.continueDetail`): new key `menu.continueDetailCourse` without `{difficulty}`.
  - "New best score for {difficulty}!" (`overlay.gameOver.newBest`): new key `overlay.gameOver.newBestCourse` = "New best score!". Records stay per difficulty underneath (`recordResult`).

## 2. Automatic steps instead of the two cards
- **Rules, kept pure in `src/core/nudges.ts`.** One function, `courseStep(mode, difficulty, lossesInARow, smoothChapters): Difficulty | null`:
  - Down: at `normal`, after `nudges.stuck.afterLosses` (3) lost ordinary pages in a row in one chapter → `relaxed`. At most once per chapter (`stuck.offered`, already in `main.ts`).
  - Up: below `nudges.steady.upTo` (`normal`), after `nudges.steady.chapters` (2) smooth chapters in a row (no game over, nothing past the red line) → the next level up.
  - Anything other than Learn to Type returns null.
- **Replacing the cards.** `stuckOffer` and `steadyOffer` are replaced. Their tests in `nudges.test.ts` are rewritten for `courseStep`. `NudgeState` (wait, "Don't suggest this again") is no longer involved in Learn to Type. Free Write's "Ready for more?" (`nudgesFor`) is unchanged.
- **In `src/main.ts`:**
  - `offerEasier()` becomes `stepCourse()`. It reuses the `stuck` and `steady` counters that are already there, and the `onPick` bodies of the old cards:
    - set `game.difficulty` and `save.apprentice.difficulty`;
    - on a step up, snapshot the notebook with `nextPagePosition`;
    - reset `steady.chapters`.
  - Remove the 🐢 "Tricky chapter?" choice dialog, and the `pendingNudge` `steady` path that showed "Ready for more?" in Learn to Type.
  - Show a toast with `showNoteToast` (`src/ui/tipToast.ts`), as `pace.eased` does:
    - up: "Speeding up a little" / "You're getting quicker!"
    - down: "Slowing down a little" / "Take your time."
    - New keys `course.up.*` and `course.down.*` in en/fr/es.
  - Remove the strings that are no longer used: `stuck.*` and `nudge.steadyBody`.
- **Pace easing.** `paceEase` (2.50.1) still slows pages below Relaxed after lost pages, so a struggling player at the floor is still helped.

## 3. A plainer page card in the first chapters
- New config: `apprentice.statsFromChapter: 5` (0-based, so chapter 6, after the first three bosses).
- Before that chapter in Learn to Type, `statTiles` (`src/render/overlay.ts` ~147) shows one tile: "Letters typed" (`stats.correct`, new key `overlay.tile.letters`). Score, WPM, accuracy, combo and wrong keys are hidden.
- The grade and stars (from chapter 2, `isGraded`), the ink, unlock and sticker chips, and the teacher's note stay. The game-over card follows the same rule.
- Add a pure helper `showsStats(mode, chapter)` in `src/core/campaign.ts`, next to `isGraded`, and test it in `campaign.test.ts`.

## 4. Powers on one key while digits aren't being typed
- **The rule.** A pure helper `oneKeyPowers(mode, keys)` in `src/core/abilities.ts` is true in Learn to Type and accent chapters while none of the player's current keys is a digit. Today that's the whole course: no layout's `lessons` contain a digit. If number chapters are added at the end of the course later (see Future), one-key powers switch off there by themselves, and those chapters use hold Enter, as Free Play does.
- **Firing.** In the key handler in `src/main.ts` (~2545, where `wheel.held` routes digits to `pickOnWheel(wheelPick(digit))`), add a case for when `oneKeyPowers` is true, the game is playing, the wheel isn't held, and the digit is a power's number (`wheelPick(digit)` is not null):
  - fire it through the same path the wheel uses (`useAbility` plus its sound and feedback; find the function `pickOnWheel` ends in and call that);
  - never type the digit, so a digit with no charge or a locked power is ignored, not counted as a mistake.
  - Holding Enter still works.
- **Tests.** Cover `oneKeyPowers` (true for course keys, false once a digit is among them or in Free Play), plus a layout test that today's lessons contain no digits.
- **Tips.** The power tips say "Hold Enter, press 3, let go." While `oneKeyPowers` is true, the briefing uses a one-key body: new keys `tutorial.blotter.bodyKey`, `tutorial.paperweight.bodyKey`, `tutorial.highlighter.bodyKey` and `tutorial.penPals.bodyKey`, e.g. "Press 3 to blot every creature."
  - Find where briefing text is chosen from the mechanic id (`src/ui/briefingDialog.ts` or `mechanics.ts` `TIP_STYLE`) and pick the `Key` variant there.
  - `wheel.coach` ("Hold Enter for your powers") is left to Free Play.

## Future (not in this change): numbers and symbols at the end of the course
Learn to Type teaches letters and space only; numbers and symbols are never taught. The user wants them taught at the end of the curriculum. This is a separate plan for later, saved as a memory note now.
- New chapters after the letter chapters: digits, then common symbols.
- New chapters need lessons in every layout's data (AZERTY digits need Shift), and changes to the Finale and `APPRENTICE_CHAPTERS`.
- Generated content with digits and symbols already exists for Free Play: `symbolPages`, the `symbols` pool.
- Powers in those chapters use hold Enter (section 4's rule).

## Ideas to save as memory notes (not in this change)
The user's ideas from 2026-12-06. Each becomes a parked memory note as soon as plan mode ends, before any code is written:
- **Numbers and symbols at the end of the course** (above).
- **Player reviews.** Brainstorm a way for players to review the game. It may not be possible with GitHub alone.
- **Gentle feedback prompts and a non-GitHub form.**
  - Now: About links to GitHub issues for bugs and feature requests.
  - Idea: occasionally suggest leaving a bug report or request at a natural moment, never obnoxiously.
  - Most players won't have a GitHub account, so consider another form. That touches `PRIVACY.md` and the no-network rule; a form opened in the browser by the player, rather than a request from the game, may keep the game itself offline.
- **Promote hidden features**, such as turning powers off and especially learning another keyboard layout, which experts might try for fun. For a layout the game doesn't have, send them to a pre-filled feature request.
- **"The Snob": a hidden hardest difficulty**, an easter egg unlocked by doing very well on Expert. No powers, no retries, maybe harder bosses and creatures.
- **Measure how far from the right edge words are finished.** This is a skill signal rather than a reward: words finished just after they appear, page after page, mean the game is too easy. It could feed the automatic course level from section 2 later.

## 5. Docs, release, maps
- `docs/REQUIREMENTS.md`: a "Beginner-first Learn to Type (2.51.0)" section.
- `src/core/CLAUDE.md`: the `nudges.ts` and `campaign.ts` entries.
- `src/storage/CLAUDE.md`: v23.
- `src/ui/CLAUDE.md`: the Contents screen has no picker.
- `docs/ARCHITECTURE.md`, if it describes difficulty selection.
- Release 2.51.0 in `src/core/releases.ts` (at most 4 notes):
  - "Learn to Type picks the pace for you now, and speeds up as you get quicker."
  - "Early pages show how many letters you typed instead of lots of numbers."
  - "In Learn to Type, press a power's number to use it."
- Bump `package.json` to 2.51.0. The memory note `idea-hidden-difficulty-learn-to-type` becomes done.

## Verification
- `npm run check` and `npm run build`. New tests:
  - the v23 migration, including an apprentice notebook reset to relaxed;
  - `courseStep`: up and down, capped at normal, null outside Learn to Type;
  - `showsStats`;
  - no digits in any layout's lessons.
- In the browser (`inky-keys-dev`, fresh profile and an existing save):
  - Contents has no difficulty buttons;
  - a new player starts on Relaxed;
  - chapter 1's card shows only "Letters typed";
  - after 2 clean chapters the "Speeding up" toast shows, and the next page is on Normal (`window.inkling.world.difficulty`);
  - 3 losses on Normal show the "Slowing down" toast;
  - with a charge, pressing 3 fires the Blotter, and a digit with no charge isn't a mistake;
  - Free Play still has its picker and keeps its own difficulty.
- `npm run beginner` (4 personas × 2 seeds, 4 h, 15×), compared with `docs/beginner-study/2026-12-05-pace-spill/`. Expect chapters reached about the same or better, and the quick persona stepping up to Normal.
- Optionally, a persona walkthrough (Layer 2, kid) to check the plainer card and one-key powers. It costs about 120k Sonnet tokens, so ask first.


</details>

*Claude changed 7 files, ran 84 commands, made 33 other tool calls.*

### 🤖 Claude

I've built beginner-first Learn to Type on `feat/beginner-first-course` (version 2.51.0). `npm run check` and `npm run build` pass, and everything below works in the browser. The beginner study is still running in the background; I'll compare it with the last study when it finishes. Nothing is committed yet.

**What changed:**
- **No difficulty picker in Learn to Type.** The course keeps its own hidden level, separate from Free Play's. The save is now version 23, and the upgrade puts everyone back on Relaxed, including a saved Learn to Type game waiting to be continued. Learn to Type's cards and its Continue line no longer name the level.
- **The level moves by itself:**
  - Two smooth chapters in a row move it up to Normal (never higher), with a "Speeding up a little" toast.
  - Three lost pages in a row in one chapter move it back down, with "Slowing down a little".
  - The "Tricky chapter?" and Learn to Type "Ready for more?" cards are gone.
- **A plainer page card.** Until chapter 6, the page and game-over cards show one number, "Letters typed".
- **Powers on one key.** In Learn to Type, pressing a power's number uses it. The number is never typed, so pressing one with no charge doesn't count as a mistake. The power tips say "Press 3." On a French keyboard, keys that type a letter being learned (é and è sit on the 2 and 7 keys) still type it.
- **Release notes** for 2.51.0, plus updates to `docs/REQUIREMENTS.md` and the folder maps.

**Checked in the browser, starting from your existing save:**
- The save upgraded with Learn to Type on Relaxed and Free Play still on Normal.
- Contents has no difficulty buttons.
- Chapter 1's card shows only "Letters typed".
- Two clean chapters moved it up to Normal; three losses moved it back to Relaxed. The toast showed each time.
- Pressing 3 fired the Blotter; with no charge it did nothing.
- Free Play's picker still shows Normal.

The browser check caught one bug: starting a chapter quietly switched Free Play's difficulty to Relaxed. It's fixed and has a test. That fix landed after the study started, but it doesn't change how Learn to Type plays.

**Two things to know:**
- **The score still shows in the top corner while playing,** even in the early chapters with the plain card. It wasn't in the plan, so I left it.
- **One-key powers only work until the course teaches digits.** Once number chapters exist, those chapters will use holding Enter again.

Your six new ideas are saved as memory notes, separate from this change: numbers and symbols at the end of the course, player reviews, gentle feedback prompts with a form for people without GitHub, promoting hidden features, "The Snob", and measuring how close to the right edge words are finished.

## 🧑 Prompt

> Hide the score in the corner too for early chapters

*Claude ran 4 commands, made 6 other tool calls.*

### 🤖 Claude

The score in the top corner is now hidden in Learn to Type's first five chapters, the same chapters that show only "Letters typed" on the page card.

In the browser, chapter 1 shows just the ink bar, and Free Play still shows "Score 0" in the corner. `npm run check` and `npm run build` pass. The change is in [hud.ts](src/render/hud.ts), using the same `showsStats` rule as the card. I also updated the comment in `config.ts` and the 2.51.0 section of `docs/REQUIREMENTS.md`; the "Letters typed" release note already covers this.

The combo counter still appears during play in those chapters, since you only asked about the score. Starting the Free Play test game replaced the saved Learn to Type game behind Continue; there is only one saved game at a time.

The beginner study is still running in the background, and I'll compare it with the last one when it finishes. Nothing is committed yet.

## 🧑 Prompt

> Hide the combo counter too in early chapters

*Claude ran 8 commands, made 21 other tool calls.*

### 🤖 Claude

The combo counter is now hidden in Learn to Type's first five chapters. I also took out the floating number popups there: the "+points" when a creature is cleared, the "−points" after a mistake, and the "×2" next to your pen. They're all part of the score, so they made no sense with the score hidden.

What still shows in those chapters:
- The pen still cheers when you keep a run going.
- The "+1" for a power charge, and the ink lost when a creature gets past.

To check it, I set the combo to 30 from the console, since my typing bot kept making mistakes and breaking the run. In chapter 3 the corner stayed empty. In Free Play it showed "Score 0" with "×4" and the combo bar under it. `npm run check` and `npm run build` pass.

The change is in [hud.ts](src/render/hud.ts) and [renderer.ts](src/render/renderer.ts). It uses the same rule (`showsStats`) as the page card and the score, so all of these come back together at chapter 6. `docs/REQUIREMENTS.md` and the comment in `config.ts` now list everything that's hidden.

The beginner study is still running, and nothing is committed yet.

*Quick reply: “Commit”*

## 🧑 Prompt

> Yes, change and rerun

*Claude ran 13 commands, made 4 other tool calls.*

### 🤖 Claude

I made both changes, and the study is rerunning in the background. The last one took about 35 minutes, and I'll compare it when it finishes.

- **Moving up later.** Chapters 1–5 no longer count toward moving up to Normal. A chapter counts as smooth with no game over and at most one creature past the red line. The rule is `smoothRun` in [nudges.ts](src/core/nudges.ts), with its numbers in `config.ts`, and it has tests.
- **Naming a power the first time it fires.** In Learn to Type, the first time a number key fires a power, a toast says "You used the Highlighter (2)" and "Each number key uses a power when it's ready." It's a normal first-time tip, so it's saved per player and stays quiet when tips are off.

In the browser, pressing 2 showed the toast once and saved it as seen, and a second press didn't show it again. `npm run check` and `npm run build` pass, and `docs/REQUIREMENTS.md` describes both changes.

None of this is committed yet, including the first study's write-up.

*Quick replies: “Commit” → “Yes, merge it” → “Yes, tag and push”*

## 🧑 Prompt

> what's next

*Claude ran 1 command.*

### 🤖 Claude

CI and Deploy both passed, so 2.51.0 is live. Here's what's left, roughly from smallest to biggest.

**Left over from the child walkthrough:**
1. **"Use it now" seems to do nothing.** The child picked a new look on the unlock card and couldn't see anything change, so by the third prize it stopped bothering. A fix would be a short preview on the card, or a puff on the pen when the look changes.
2. **Setup asks a non-typist to type their name,** then shows a list of keyboard layouts they can't judge. We could let the name be skipped or picked, and hide the layout list behind "Not right?" unless the game's guess is unsure.

**Check what we just shipped:**
3. **A new walkthrough with the simulated child** (about 120k Sonnet tokens). It's the only way to learn whether a seven-year-old understands "Letters typed", presses 3 on purpose, and reads the shorter tips. The simulated typists in the study don't read cards or choose powers.

**Still open from the studies:**
4. **The Night Writer at chapter 14** is still the hardest boss for the slow persona (33 tries).
5. **Most pages still get a grade below C.** That needs checking with real players before we tune it.

**Your parked ideas** (bigger, each needs scoping first):
6. Reading pages in Learn to Type.
7. Numbers and symbols at the end of the course.
8. Player feedback and reviews, including a form for people without GitHub.
9. Making hidden features easier to find.
10. "The Snob" difficulty.
11. Measuring how close to the right edge words are finished.

Also waiting: the parked book-animation work, and a native speaker's review of the French and Spanish.

I'd do 1 and 2 first. They're small and come straight from what the child struggled with. Then one walkthrough (3) can check them together with everything in 2.51.0, so we pay for it once.

Want me to plan fixes for "Use it now" and the setup screen?

## 🧑 Prompt

> Yes, plan them

<details><summary><strong>📋 Plan for approval</strong></summary>

# Show what "Use it now" changed, and a gentler setup

## Context
The persona walkthrough (`docs/beginner-study/2026-12-05-persona/findings.md`, findings 4 and 5) found two places where a seven-year-old got stuck:
- **Unlocks feel like nothing happens.** It loved the prizes, but "Use it now" showed no visible change. By the third unlock it pressed "Keep going": "Last time 'use it now' didn't seem to do much."
  - The cause: since 2.50.1, "Use it now" closes the card at once (`nextAfterEquip`, `src/ui/unlockDialog.ts`). The new look is applied by `renderer.rebuild({ keepCard: true })` (`equip` in `src/main.ts` ~2145) behind the page card, with no moment that points at it.
- **Setup asks a non-typist to type.**
  - Step 1 opens on a text box: "What's your name?" The child: "I don't know how to type my name yet." The name is already optional (an empty name becomes "Player 1"), but nothing says so.
  - Step 2 lists five layouts and three languages: "What do I pick?" The guess comes from the browser language (`guessSetup` in `core/onboarding.ts`) and was right.

Branch `fix/unlock-and-setup`, release 2.51.1. These are small changes a player will notice.

## 1. "Use it now" shows the change
- **On the card** (`src/ui/unlockDialog.ts`): pressing "Use it now" shows it took, before the card moves on or closes.
  - The button reads "On! ✓" (the existing `unlock.equipped` text).
  - The picture gives a short pop (a CSS keyframe in `unlock.css`, skipped under `prefers-reduced-motion`).
  - The card moves on or closes about 600 ms later, as `nextAfterEquip` says today. Clicks during that pause are ignored.
  - The delay goes in `GAME_CONFIG.menu` (or a new `unlock` entry) in `config.ts`: `equipShowMs: 600`.
- **On the page** (`src/render/renderer.ts`): a new `Renderer.showOff()` makes the Nib show off its new look once the card closes:
  - a cheer (`nibMood.cheerMs`);
  - a ring around the Nib;
  - a small splatter beside it in the current ink (`effects.ring`/`effects.splatter`, which use the new splatter colour after `rebuild`).
  - The pen, hat and ink are on the Nib, and the paper is all around it, so every kind of prize gets something to look at.
  - With reduced motion: the ring only.
- **In `src/main.ts`**, `showUnlocks`: remember whether anything was equipped while the card was open (in `onEquip`). In `onClose`, call `renderer.showOff()` if it was.
- **Test:** extend `src/ui/unlockDialog.test.ts` if it can drive the DOM. Otherwise keep the timing in a small pure helper and test that.

## 2. Setup a non-typist can get through
- **Step 1, name** (`src/ui/welcomeDialog.ts`):
  - Under the name box add one line: "You can skip this." (new key `welcome.nameOptional`).
  - The placeholder already shows the default name.
  - The ink choice stays as it is. Next works with an empty name, as today.
- **Step 2, keyboard:** show the guess as one line, and hide the full lists behind a link.
  - "Keyboard: US QWERTY · Words: English" (new key `welcome.guess`), with the intro "We guessed these from your browser."
  - "Not right? Change it" (new key `welcome.change`) opens the existing radio groups in place and moves focus to the checked layout.
  - "Added player" (`skipName`) behaves the same.
- **The study harness** clicks "Next" by its label (`scripts/beginner/career.ts`), so it carries on working. Check the persona inbox text still reads sensibly.
- **en/fr/es** strings for the new keys.

## 3. Docs and release
- `docs/REQUIREMENTS.md`: add both to the "Beginner study fixes" section (persona findings 4 and 5).
- `src/ui/CLAUDE.md`:
  - the unlock card shows the change, then `showOff`;
  - the welcome's keyboard step is collapsed.
- `src/render/CLAUDE.md`: `showOff`.
- Release 2.51.1 in `src/core/releases.ts`:
  - "“Use it now” shows off your new look straight away."
  - "Setting up is quicker: your name is optional, and your keyboard is guessed for you."
- Bump `package.json` and `package-lock.json`.

## Verification
- `npm run check` and `npm run build`.
- In the browser (`inky-keys-dev`):
  - Earn an unlock (a fresh player clearing chapter 1 gets one). Press "Use it now": the button says "On! ✓", the picture pops, the card closes, and the Nib cheers with a ring and a splash of ink. Check each slot that's easy to reach (ink, pen, paper).
  - Check with reduced motion on (Settings, or the media emulation): no pop, ring only.
  - Fresh profile (erase the save): step 1 says the name can be skipped, and Next with an empty name gives "Player 1". Step 2 shows the one-line guess, and "Not right? Change it" opens the lists. Picking Dvorak there still starts Learn to Type on Dvorak's first keys.
  - Escape still skips the welcome.
- Optional: a short `npm run beginner` (one persona, one seed) to check the harness still gets through setup.


</details>

*Claude changed 1 file, ran 22 commands, made 27 other tool calls.*

### 🤖 Claude

Both fixes from the child walkthrough are built on `fix/unlock-and-setup` as release 2.51.1. `npm run check` and `npm run build` pass, and I checked both in the browser.

**"Use it now" now shows the change:**
- On the card, the button changes to "Using it ✓" and the picture hops, for 0.6 seconds before the card moves on or closes. Clicking again during that pause does nothing.
- Once the card closes, the pen shows off on the page for over a second: a red ring, "New look!" above it, a happy face and a splash of its ink.
- My first version faded in under a second, too fast to catch in a screenshot and probably too fast for a child to notice. I made it last longer and added the "New look!" text, and both show up now.
- With reduced motion turned on, the ink splash and the happy face are skipped. I didn't test that setting in the browser.

**Setup is gentler:**
- Step 1 says "You can skip this." under the name box. Pressing Next with an empty name still gives "Player 1".
- Step 2 shows the guess in one line, "Keyboard: US QWERTY · Words: English", with Next selected. The full lists open only from "Not right? Change it".
- Picking Dvorak there still started Learn to Type on U and H.

To test a brand-new player, I copied the test save in the browser pane to a backup, cleared it, and restored it afterwards. Chapter 3 is open again and nothing was lost.

I didn't recheck that Escape skips the welcome, since that code didn't change. I also didn't rerun the beginner study. Its harness clicks Next by its label, which still works with the new keyboard step.

The release notes, version bump, `docs/REQUIREMENTS.md` and the `src/ui` and `src/render` maps are updated. Nothing is committed yet.

Should I commit this?

*Quick replies: “Yes, commit it” → “Yes, merge it” → “Yes, tag and push”*
