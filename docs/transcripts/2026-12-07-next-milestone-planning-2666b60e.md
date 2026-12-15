# Next milestone planning

Claude Code session started 2026-12-07. 10 prompts, 7 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Let's start planning the next milestone based on the ideas I previously gave. I want to take a short break from the Learn to Type improvments

*Claude ran 4 commands.*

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

*Claude ran 6 commands.*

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

*Claude changed 4 files, ran 21 commands, made 9 other tool calls.*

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

*Quick reply: “Commit”*

## 🧑 Prompt

> Start 46b

*Claude ran 42 commands, made 12 other tool calls.*

### 🤖 Claude

Part 48b is built: The Snob is playable through a dev link. Checks and build pass, and I played it in the browser. Nothing is committed yet.

**One correction first.** Milestone numbers 46 (Choose a passage) and 47 (the 2.47.0 feedback round) were already taken, so I'd numbered The Snob wrong. It's now **milestone 48**, with parts 48a–48d. I fixed the requirements, comments and folder map, and renamed the local branch to `feat/m48-snob`. The part 1 commit message still says "46a".

**What The Snob does now**
- **The numbers:** 1.5× speed, two more creatures on screen than Normal (Expert has one more), 4 ink per wrong key, and a shorter push-back from correct keys. Boss timers come sooner, since they're spaced by the same spawn setting.
- **No powers at all,** passive ones included. A notebook on another difficulty afterwards gets its powers back before its first page.
- **No second tries:**
  - The pause menu has no Restart page.
  - The game-over card adds "The Snob doesn't do second tries." Its button is "Start a new notebook", which begins again at chapter 1 with a score of 0.
  - There's no Continue afterwards.
- **No boss slowdown** after lost tries.
- **Kept out of other modes:**
  - The picker and its number keys only offer The Snob when allowed. Today that means `?difficulty=snob` in a development build; 48c ties it to the unlock.
  - "Ready for more?" never suggests it.
  - A party plays it on Expert, so the party message format is unchanged.
  - A saved Snob pick falls back to Expert while it isn't unlocked.
- **Records and stickers:** the best score and furthest chapter are kept for The Snob like any other difficulty. The no-leak Hard/Expert sticker counts it too.
- **Text:** "The Snob — No powers. No second tries. Do try to keep up." French and Spanish ("Le Snob", "El Esnob") are drafts for 48d's review.

**What I checked in the browser**
- The picker shows The Snob as choice 5.
- During play the HUD has no power slots.
- The finish-distance box read 0.12 with the script typing.
- Pause offers only Resume, Settings and Quit.
- The game-over card and Enter starting a fresh notebook both worked, and the record saved under `snob`.
- There were no console errors.

I haven't sent you the screenshots yet. I'd like your feedback on the look before polishing, so open `/?difficulty=snob&finish` on the dev server to see it yourself.

**A gap in "no second tries":** a notebook is saved at the start of each page. Quitting partway through a page and pressing Continue replays that page, which is effectively a retry. The strict fix is that leaving a Snob page counts as losing it, but then an accidental reload would also end the run.

Should quitting partway through a Snob page end the notebook, or keep Continue working?

## 🧑 Prompt

> Keep Continue working

*Claude changed 1 file.*

### 🤖 Claude

Done. Continue keeps working: if you leave partway through a Snob page, Continue starts that page over, and only losing a page ends the notebook. That's how it already behaved, so the code is unchanged. I added the rule and the reason (so an accidental reload doesn't end a run) to The Snob's section in [REQUIREMENTS.md](docs/REQUIREMENTS.md).

Part 48b is still uncommitted on `feat/m48-snob`.

*Quick reply: “Commit”*

## 🧑 Prompt

> Start 48c

*Claude ran 30 commands, made 20 other tool calls.*

### 🤖 Claude

The transcript export fix is done in [Make transcript export keep manual redactions](#local_51438b83-9661-4dbf-853d-1afb7807c5d0). It's committed as `d971075` on its own branch, `claude/silly-mendel-d87bb5`. That branch isn't merged into this checkout, and nothing is pushed.

- **What changed:** the export now removes any `/Users/<name>` home path, the mistyped name wherever it appears, and the tracking ids.
- **Old transcript:** it also removed the mistyped path from the 2026-11-12 transcript, which had never been redacted by hand.
- **Left as is:** your public GitHub username comes back in the 2026-12-05 transcript's repo links. It's already in nine other committed transcripts and in the repo URL, and redacting it would break the links.

48c is still uncommitted on `feat/m48-snob`.

*Quick reply: “Commit”*

## 🧑 Prompt

> Start 48d

*Claude ran 23 commands, made 11 other tool calls.*

### 🤖 Claude

Part 48d is done, and with it all of The Snob as release 2.55.0. Check (868 tests) and build pass. Nothing is committed yet.

**Hints, not spoilers**
- The site's How to play pages (English, French and Spanish) now say "Do very well on Expert, and someone may take notice."
- The in-game How to play doesn't mention The Snob.
- The release note doesn't name it either: "Someone is watching the best Expert typists. Do very well on Expert to meet them."

**Release:** 2.55.0 has its entry in [releases.ts](src/core/releases.ts), and `package.json` is bumped. In the browser, What's new showed 2.55.0 with that line.

**French and Spanish** (the toast, the sticker and the descriptions) are still my drafts. They're marked in [REQUIREMENTS.md](docs/REQUIREMENTS.md) as waiting for a native speaker, like the earlier translations.

**Snapshots**
- `m48` and `latest` are both taken.
- `docs/progression/m48/` keeps just the three Snob shots: the picker with its fifth choice, the unlock toast over a page, and the game-over card with "Start a new notebook". All three look right.
- [the progression README](docs/progression/README.md) has a new M48 section.
- The tour now captures these three screens in future runs.

**A snapshot problem I fixed on the way:** the co-op card step stalled at the script's 60-second limit, because the host never types in the demo. Snapshots hadn't been run in 40 commits, so it isn't clear when that started. The step now runs the ink low so the page ends sooner.

**Still open:** the unlock numbers are placeholders until someone plays real Expert chapters with `?finish` on. The transcript export fix is still on its own branch, `claude/silly-mendel-d87bb5`.

After committing, the release steps are: fast-forward `feat/m48-snob` into `main`, tag it with `npm run release:tag`, and push the tag only when you say. Should I commit 48d?

*Quick replies: “Yes, commit” → “Yes, merge and tag” → “Yes, push both”*

## 🧑 Prompt

> merge the transcript export fix into main

*Claude ran 9 commands.*

### 🤖 Claude

The transcript export fix is merged into `main` (fast-forward to `8254a04`). It isn't pushed: `main` is one commit ahead of GitHub.

- **Rebase first:** `main` had moved on with The Snob, so I rebased the fix onto it. The only conflicts were transcripts that both sides had re-exported, so I kept `main`'s copies.
- **The fix works:** re-exporting every transcript with the fixed script left the old ones unchanged, including the beginner-study one, so no hand cleanup was needed this time. Only today's transcript got new content, and a new index line was added for the export session's transcript. A scan found nothing private, and I folded those into the fix commit.
- **Checks:** `npm run check` passes (872 tests, including the script's new tests).
- **Branch cleanup:** `claude/silly-mendel-d87bb5` is deleted. Git won't delete a branch that's checked out, so first I detached the export session's worktree at the same commit. That worktree is still on disk.

Should I push `main`?

*Quick reply: “Yes, push main”*

## 🧑 Prompt

> remove the old worktree

*Claude ran 2 commands.*

### 🤖 Claude

I removed the old worktree at `.claude/worktrees/silly-mendel-d87bb5`. Nothing was lost: it had no uncommitted changes, and its only commit (`8254a04`) is already on `main`. The main checkout is now the only one left.

The export session itself is still listed in the sidebar, with its transcript. Its folder is gone, so it can't do more work; you can archive it.

## 🧑 Prompt

> archive the export session

*Claude made 2 other tool calls.*

### 🤖 Claude

I've archived [Make transcript export keep manual redactions](#local_51438b83-9661-4dbf-853d-1afb7807c5d0), so it's off the sidebar now. You can still reopen it from the Archived list if you want to see what it did.
