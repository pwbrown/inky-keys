# Game competitiveness and sharing

Claude Code session started 2026-11-17. 11 prompts, 7 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Can we brainstorm ways to make the game a little more competitive? Right now there is a concept of a score but it doesn't really mean that much in the gameplay. Ideally we could highlight it a bit more or maybe introduce a system of achievements. The game is currently privacy focuses, but do you have any ideas on a system that would allow players to share their progress or showcase an achievement that still fits within that model. My immediate thought came to the way that Wordle would let you copy and paste a message to share, but maybe there's a more elegant approach. I would also be interested in an optional system for saving data that wouldn't require me to host or pay for any services. I don't know if this is possible using a third party login like google or apple for storing game metadata.

### ❓ Claude asked

- I wrote up ideas for making score matter, achievements, sharing and cloud saves. Which should I plan out in detail first?
  - Score + Daily Page (Recommended)
  - Achievements (stickers)
  - Challenge links
  - Cloud save
- For optional cloud save, how far from 'collects nothing' are you willing to go?
  - Device transfer only
  - Also Google Drive opt-in
  - Undecided, skip for now

**Answer:** Your questions have been answered: "I wrote up ideas for making score matter, achievements, sharing and cloud saves. Which should I plan out in detail first?"="Score + Daily Page (Recommended)", "For optional cloud save, how far from 'collects nothing' are you willing to go?"="Device transfer only". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Making score matter: M20 "Score + Daily Page" (and the roadmap after it)

## Context
Score builds up during a page (`src/core/input.ts`: per char × combo multiplier × `pointsFactor`). Afterwards it only feeds ink (`rewards.inkForPage`) and one `records.bestScore` per difficulty, shown on the menu (`main.ts:597`). Players have no reason to care about it. The goal is to make score feel competitive, still with **no server, no cost and nothing collected** (PRIVACY.md). Decisions so far: build *Score + Daily Page* first; cloud save will be **device transfer only** (no third parties).

## Roadmap
- **M20 (this plan):** score breakdown and new-best moments, per-page bests, a seeded Daily Page with a streak, and Wordle-style share text.
- **M21:** achievements as notebook "stickers" (`src/core/achievements.ts`, sticker book in `src/ui/`, toasts).
- **M22:** a share-card PNG drawn offline on a canvas (`navigator.share` with a copy/download fallback), and **challenge links**. These carry the seed and score in the URL `#fragment`, which is never sent to the host, so a friend replays the exact page with a target line on the HUD.
- **M23:** device-to-device save transfer by QR or copy-paste code, built on the export/import in `src/ui/saveData.ts`.

---

## M20 design

### 1. Seeded randomness (foundation)
- Add `src/core/rng.ts`: `mulberry32(seed)` and `hashSeed(string) → uint32` (FNV-1a). Pure and tested.
- `World` already takes `random` (`world.ts:279, 414`). Split it into two streams so the player's actions can't change which words come up:
  - `random` → content and spawning (words, lanes, speed jitter, wave plan).
  - `eventRandom` → reactive things (ink bottle when low, drops, boss reactions). It defaults to `Math.random` when the page isn't seeded.
  - Check every `world.random` call site in `src/core/` and move the reactive ones over. Word picking (`content/generator.ts`, `wordPool.ts`) must draw from the injected content stream.
- Daily content is fixed so it doesn't depend on the player's setup. It uses the bundled word list, the strictest content level and no downloaded vocab, so everyone gets the same words for a given layout.

### 2. Daily Page (`src/core/daily.ts`)
- `dailyId(date)` = days since a launch epoch (shows as "Daily #142"). Use the player's **local** date.
- `dailySeed(id, layoutId)` = `hashSeed(\`daily:${id}:${layout}\`)`. The difficulty is fixed at Normal, so scores compare like for like.
- One page with a mixed wave plan from `campaign.apprenticePlan`-style helpers (words, characters, phrases). It uses all the keys of the layout, at a mid-chapter difficulty. All numbers go in `config.ts` (`GAME_CONFIG.daily`).
- **One counted attempt per day.** Replays are allowed as practice, but only the first result is recorded and shared.
- Menu entry "Daily Page" with a key shortcut (consistent with B/U/W). It shows today's number, whether it's done, the streak and the best score.

### 3. Score made visible
- **Breakdown:** `Stats` (`src/core/stats.ts`) gains `pointsBase`, `pointsCombo`, `pointsBonus` (difficulty or highlighter) and `pointsLost`, filled in `input.ts` where points are added or lost now. The page summary in `src/render/overlay.ts` shows them as a short tally that counts up into the total (respecting reduced motion).
- **New best moments:** the summary shows "New best!" with an ink-splash, or "N short of your best".
- **Per-page bests:** `records.pageBest: Record<"mode:difficulty:chapter-page", number>` (reuse `starKey`). It's shown next to the stars in the chapter list.
- **Multiplier on the HUD:** `hud.ts` gets clearer combo tiers (×2/×3/×4 label with a punch when a tier is reached), reusing `Punch`.

### 4. Share text (clipboard only, no network)
- `src/core/shareText.ts` (pure) → `Inky Keys · Daily #142 · 4,820 pts · A+ · 62 wpm` plus one glyph per wave grade (e.g. 🟦 A, 🟩 B, 🟨 C, 🟥 D/F) and `🔥 5` for the streak. It ends with `inkykeys.com`.
- A "Copy result" button on the Daily summary (DOM, `src/ui/`) uses `navigator.clipboard.writeText`, with a select-text fallback. Every string goes through `t()` / `en.ts`.

### 5. Save changes
- `SAVE_VERSION` 8 → 9, with a migration in `src/storage/schema.ts`:
  - `records.pageBest: {}`
  - `daily: { lastId: number | null; streak: number; bestStreak: number; results: Record<id, { score; grade; waves: Grade[]; wpm; accuracy }> }`. Keep only the last ~60 results.
- `src/storage/progress.ts`: `recordPageBest()` and `recordDaily()`. The streak continues if `lastId === id - 1` and resets otherwise.

### Critical files
`src/core/rng.ts` (new), `src/core/daily.ts` (new), `src/core/shareText.ts` (new), `src/core/world.ts`, `src/core/input.ts`, `src/core/stats.ts`, `src/content/generator.ts`, `src/content/wordPool.ts`, `src/core/config.ts`, `src/storage/schema.ts`, `src/storage/progress.ts`, `src/render/overlay.ts`, `src/render/hud.ts`, `src/ui/menu.ts`, `src/main.ts`, `src/i18n/en.ts`, `src/core/releases.ts` and `package.json` (2.10.0), `docs/REQUIREMENTS.md` (Daily Page section).

### Verification
- Unit tests:
  - `rng` determinism.
  - **The same seed gives the same word sequence even when the player plays differently.** Simulate two `World`s with the same seed, one making mistakes so the ink bottle appears, and check the targets come out identical.
  - Daily id and streak logic across the end of a day, missed days and time zones.
  - Share text format.
  - Score breakdown sums to `score`.
  - Save migration 8 → 9, including importing an old export.
- `npm run check` and `npm run build`.
- `npm run dev`: play the Daily Page twice in two browser profiles and confirm the same words, then copy the result and paste it. Finish a campaign page, then see the breakdown, the new-best splash and the best score in the chapter list.
- The network panel shows zero requests during Daily play and sharing.
- At the end of the milestone: `npm run snapshots -- m20` and `-- latest`, and update `docs/progression/README.md`.


</details>

*Claude changed 1 file, ran 6 commands.*

### 🤖 Claude

Checked how scoring, records and saves work, and found that the game's randomness can already be seeded. That makes a "same page for everyone" challenge possible. Writing up the ideas now.

## 🧑 Prompt

> One thing to consider is that this is primarily a game for devices with physical keyboards. The QR code may not be viable since most of these devices may not have a camera that is easily accessible for pointing at another device. I could be persuaded though

<details><summary><strong>📋 Plan for approval</strong></summary>

# Making score matter: M20 "Score + Daily Page" (and the roadmap after it)

## Context
Score builds up during a page (`src/core/input.ts`: per char × combo multiplier × `pointsFactor`). Afterwards it only feeds ink (`rewards.inkForPage`) and one `records.bestScore` per difficulty, shown on the menu (`main.ts:597`). Players have no reason to care about it. The goal is to make score feel competitive, still with **no server, no cost and nothing collected** (PRIVACY.md). Decisions so far: build *Score + Daily Page* first; cloud save will be **device transfer only** (no third parties).

## Roadmap
- **M20 (this plan):** score breakdown and new-best moments, per-page bests, a seeded Daily Page with a streak, and Wordle-style share text.
- **M21:** achievements as notebook "stickers" (`src/core/achievements.ts`, sticker book in `src/ui/`, toasts).
- **M22:** a share-card PNG drawn offline on a canvas (`navigator.share` with a copy/download fallback), and **challenge links**. These carry the seed and score in the URL `#fragment`, which is never sent to the host, so a friend replays the exact page with a target line on the HUD.
- **M23:** device-to-device save transfer by QR or copy-paste code, built on the export/import in `src/ui/saveData.ts`.

---

## M20 design

### 1. Seeded randomness (foundation)
- Add `src/core/rng.ts`: `mulberry32(seed)` and `hashSeed(string) → uint32` (FNV-1a). Pure and tested.
- `World` already takes `random` (`world.ts:279, 414`). Split it into two streams so the player's actions can't change which words come up:
  - `random` → content and spawning (words, lanes, speed jitter, wave plan).
  - `eventRandom` → reactive things (ink bottle when low, drops, boss reactions). It defaults to `Math.random` when the page isn't seeded.
  - Check every `world.random` call site in `src/core/` and move the reactive ones over. Word picking (`content/generator.ts`, `wordPool.ts`) must draw from the injected content stream.
- Daily content is fixed so it doesn't depend on the player's setup. It uses the bundled word list, the strictest content level and no downloaded vocab, so everyone gets the same words for a given layout.

### 2. Daily Page (`src/core/daily.ts`)
- `dailyId(date)` = days since a launch epoch (shows as "Daily #142"). Use the player's **local** date.
- `dailySeed(id, layoutId)` = `hashSeed(\`daily:${id}:${layout}\`)`. The difficulty is fixed at Normal, so scores compare like for like.
- One page with a mixed wave plan from `campaign.apprenticePlan`-style helpers (words, characters, phrases). It uses all the keys of the layout, at a mid-chapter difficulty. All numbers go in `config.ts` (`GAME_CONFIG.daily`).
- **One counted attempt per day.** Replays are allowed as practice, but only the first result is recorded and shared.
- Menu entry "Daily Page" with a key shortcut (consistent with B/U/W). It shows today's number, whether it's done, the streak and the best score.

### 3. Score made visible
- **Breakdown:** `Stats` (`src/core/stats.ts`) gains `pointsBase`, `pointsCombo`, `pointsBonus` (difficulty or highlighter) and `pointsLost`, filled in `input.ts` where points are added or lost now. The page summary in `src/render/overlay.ts` shows them as a short tally that counts up into the total (respecting reduced motion).
- **New best moments:** the summary shows "New best!" with an ink-splash, or "N short of your best".
- **Per-page bests:** `records.pageBest: Record<"mode:difficulty:chapter-page", number>` (reuse `starKey`). It's shown next to the stars in the chapter list.
- **Multiplier on the HUD:** `hud.ts` gets clearer combo tiers (×2/×3/×4 label with a punch when a tier is reached), reusing `Punch`.

### 4. Share text (clipboard only, no network)
- `src/core/shareText.ts` (pure) → `Inky Keys · Daily #142 · 4,820 pts · A+ · 62 wpm` plus one glyph per wave grade (e.g. 🟦 A, 🟩 B, 🟨 C, 🟥 D/F) and `🔥 5` for the streak. It ends with `inkykeys.com`.
- A "Copy result" button on the Daily summary (DOM, `src/ui/`) uses `navigator.clipboard.writeText`, with a select-text fallback. Every string goes through `t()` / `en.ts`.

### 5. Save changes
- `SAVE_VERSION` 8 → 9, with a migration in `src/storage/schema.ts`:
  - `records.pageBest: {}`
  - `daily: { lastId: number | null; streak: number; bestStreak: number; results: Record<id, { score; grade; waves: Grade[]; wpm; accuracy }> }`. Keep only the last ~60 results.
- `src/storage/progress.ts`: `recordPageBest()` and `recordDaily()`. The streak continues if `lastId === id - 1` and resets otherwise.

### Critical files
`src/core/rng.ts` (new), `src/core/daily.ts` (new), `src/core/shareText.ts` (new), `src/core/world.ts`, `src/core/input.ts`, `src/core/stats.ts`, `src/content/generator.ts`, `src/content/wordPool.ts`, `src/core/config.ts`, `src/storage/schema.ts`, `src/storage/progress.ts`, `src/render/overlay.ts`, `src/render/hud.ts`, `src/ui/menu.ts`, `src/main.ts`, `src/i18n/en.ts`, `src/core/releases.ts` and `package.json` (2.10.0), `docs/REQUIREMENTS.md` (Daily Page section).

### Verification
- Unit tests:
  - `rng` determinism.
  - **The same seed gives the same word sequence even when the player plays differently.** Simulate two `World`s with the same seed, one making mistakes so the ink bottle appears, and check the targets come out identical.
  - Daily id and streak logic across the end of a day, missed days and time zones.
  - Share text format.
  - Score breakdown sums to `score`.
  - Save migration 8 → 9, including importing an old export.
- `npm run check` and `npm run build`.
- `npm run dev`: play the Daily Page twice in two browser profiles and confirm the same words, then copy the result and paste it. Finish a campaign page, then see the breakdown, the new-best splash and the best score in the chapter list.
- The network panel shows zero requests during Daily play and sharing.
- At the end of the milestone: `npm run snapshots -- m20` and `-- latest`, and update `docs/progression/README.md`.


</details>

*Claude changed 1 file, ran 49 commands, made 41 other tool calls.*

### 🤖 Claude

I built the first milestone from the plan, the Daily Page plus making score visible. It's on `feat/m20-daily-page` as version 2.10.0, with save version 9. `npm run check` and `npm run build` pass, and I played through it in the browser. Nothing is committed yet, and the m20 snapshots and progression notes aren't done.

**What players get**
- **Daily Page** (press **T** on the main menu): a three-page notebook that is the same for everyone on the same keyboard layout each day. It's always on Normal, uses every key the Apprentice course teaches, and ends with a boss that changes daily.
  - Only the first go of the day counts. Leaving part way or running out of ink still uses it up, and Restart page is hidden on that go. Later goes are practice.
  - The game tracks how many days in a row you've played, your longest run and your best score.
  - **Copy result** puts a Wordle-style text on the clipboard: one coloured square per page, the score, WPM, accuracy and the streak. Nothing is sent anywhere.
- **Score breakdown** on graded pages, for example "Points: 1,190 for keys + 1,575 combo". On the Daily's final card it also subtracts what wrong keys cost, so it adds up to the total.
- **Best score per page**: the graded page says "New best for this page!" or "N short of your best". Apprentice chapters show their best in the chapter list.

**How "same page for everyone" works**
Each spawn, extra life and boss word draws from its own seeded stream, keyed by the day, layout, page and spawn number. So what you do (ink bottles, misses) never changes what comes next. The Daily ignores the player's word filter setting, downloaded word lists and weak-key weighting, because those would make content differ between players. The one exception: when two creatures would start with the same letter, the game re-rolls one, and which creatures are still on screen depends on how you play. In practice the words match.

**What I checked**
- 19 new tests cover the seeded spawns, the day number, streaks, the save migration and the score breakdown.
- In the browser I played the Daily through to its result screen, then tried Copy, a practice replay and quitting from the pause menu.
- I confirmed the game made no requests to anything outside localhost.
- Copy put a sample result on your real clipboard, in case you paste and wonder where it came from.

**Decisions and gaps**
- I didn't add combo tiers to the HUD as planned. It already shows the multiplier with a punch and a progress bar.
- Closing the tab mid-Daily doesn't use up the go, only finishing, game over or quitting does. Scores can't be verified anyway, so I kept it simple.
- **Saves between devices:** I dropped the QR idea, since these are keyboard devices without handy cameras. The plan now uses a "transfer link" for that milestone: a compressed save after the `#` in a URL, which the browser never sends to the host. You send the link to yourself however you like (email, notes, Universal Clipboard).
- Next milestones in the plan: stickers (achievements), then a share-card image and challenge links.

## 🧑 Prompt

> So in the copy results I honestly have no idea what the colored blocks are for.... can you clarify that and maybe lets remove them if they don't make sense. I think you took the Wordle idea a little too literally

*Claude ran 3 commands, made 2 other tool calls.*

### 🤖 Claude

The coloured squares were one per Daily page, coloured by that page's grade. That only makes sense if you already know the code, so I took them out. You were right that I copied Wordle too literally.

The copied result now reads:

```
Inky Keys · Daily #1
13,385 points · 41 WPM · 55% accuracy
3 days in a row
inkykeys.com
```

The streak line only shows when you've played two or more days in a row, and it's in words instead of a 🔥.

I also removed the squares from the Daily screen in the menu, plus the code and tests behind them. Each page's grade is still saved, and the screen uses it to say which page you reached if you ran out of ink. `npm run check` and `npm run build` pass, and I checked the new text in the browser. It's all still uncommitted on `feat/m20-daily-page`.

## 🧑 Prompt

> ok I actually like that reasoning, but maybe let's refactor it so it's obvious that each color assigned to a specific page

*Claude ran 2 commands, made 1 other tool call.*

### 🤖 Claude

The colours are back, and each one now has its page number and grade next to it. `npm run check` and `npm run build` pass, and I checked both places in the browser.

**Copied text:**
```
Inky Keys · Daily #1
13,385 points · 41 WPM · 55% accuracy
Page 1 🟩 A+ · Page 2 🟨 B · Page 3 🟥 F
inkykeys.com
```

**Daily screen:** a row of three tiles above the score, each showing "Page N" and its grade, coloured by the grade:
- green for A+ or A
- yellow for B
- orange for C or D
- red for F

A page you didn't reach shows as a dashed, empty tile with a dash, and as ⬜ – in the copied text. Screen readers hear "Page 2: grade B" or "Page 3: not reached", so the meaning doesn't depend on colour.

The four colours are fixed values in `menu.css` rather than theme tokens. They're light enough for the dark text on them to read in both light and dark themes, but I only looked at the light theme.

Everything is still uncommitted on `feat/m20-daily-page`.

## 🧑 Prompt

> Let's visualize the streak a bit more. I saw an idea similar to duolingo or the bible app that doesn't require an entire calendar system. It would show your total streak number, but then it just shows boxes for the week (monday-friday) that are filled in based on your current streak (you could use the fire emoji or maybe the ink drop character on fire... idk?)

*Claude ran 4 commands, made 8 other tool calls.*

### 🤖 Claude

The Daily screen now has a streak strip just under the intro text. `npm run check` and `npm run build` pass, and I looked at it in the browser.

- **Mascot and count:** an ink drop with a flame on its head, next to the streak number and "day streak". If you miss a day, the flame goes out: the drop shows closed eyes with a wisp of smoke, and the number turns grey at 0.
- **This week's boxes:** I used Monday to Sunday rather than Monday to Friday, since a daily game gets played at weekends too.
  - A day you played is filled with a small ink drop, with a warm orange border.
  - A day you missed is an empty box.
  - Today, if you haven't played yet, has a dashed outline.
  - Days later in the week are faded.
- **The boxes show real play, not the streak number.** They come from the days you actually played, so a broken streak earlier in the week still shows the days you did play.
- **Accessibility and language:** each box tells screen readers which day it is and whether you played it. Weekday letters come from the browser's language.
- **Bottom line:** it now reads "Longest streak: N · best score X", since the current streak sits up top.

I checked three states in the browser: your real save (a 1-day streak on Tuesday), a faked 5-day run, and a broken streak. Then I put your save and the clock back. Tests now cover the week layout, including Sunday landing at the end of the week.

Everything is still uncommitted on `feat/m20-daily-page`.

## 🧑 Prompt

> Check the alignment on that streak counter. the number sits too high

*Claude ran 2 commands, made 3 other tool calls.*

### 🤖 Claude

Fixed. The number was centred on the whole drawing, flame included, so it floated above the drop. The "day streak" label was pinned to the bottom a different way, so the two didn't line up either.

Now the number and "day streak" sit on one shared text line, which rests on the bottom of the drop. In the browser, the number now spans the drop's body rather than sitting level with the flame, and the label lines up with it. `npm run check` passes. Everything is still uncommitted on `feat/m20-daily-page`.

## 🧑 Prompt

> could we maybe modify the ink drop to instead of having a flame out of the top, it becomes the flame instead

*Claude ran 2 commands, made 5 other tool calls.*

### 🤖 Claude

The drop is the flame now. `npm run check` passes, and I looked at both states in the browser.

- **Streak going:** a teardrop with three flickering tips on top: orange outside, a yellow core, and the smiling face on the core. The round bottom keeps the ink-drop shape, so it still reads as the same character, just on fire. It's a bit bigger than before and still lines up with the number.
- **Streak broken:** a plain dark ink drop with closed eyes and a small wisp of smoke above it, so the fire has gone out.

To check the broken state I faked old save data in the browser for a moment, then put your real data back.

Everything is still uncommitted on `feat/m20-daily-page`.

## 🧑 Prompt

> commit this and finish the milestone

*Claude ran 16 commands, made 4 other tool calls.*

### 🤖 Claude

Milestone 20 is committed as `9d3156b`, fast-forwarded into `main` and tagged `v2.10.0`, and the feature branch is deleted. Nothing has been pushed. `npm run check` (381 tests) and `npm run build` passed just before the commit.

What went in alongside the code:
- **Release:** version 2.10.0 in `package.json` and `package-lock.json`, with two "What's new" notes: the Daily Page, and the points breakdown with page bests.
- **Snapshots:** I added a Daily screen step to the snapshot tour, filled with a sample 3-day streak so the screenshot shows the streak strip, page tiles and share text. I committed `m20/daily.png` and `m20/page-done.png`, plus the updated `latest/` shots the progression page uses, and deleted the rest.
- **Progression notes:** a new M20 section, an M20 column in "End of a page", and the menu's new Daily Page button noted under the Latest menu screenshot.
- **Transcript:** exported this session and scanned it with general patterns for emails, home-folder paths, keys and names. It was clean; the only "token" hits were about colour tokens in the CSS.

The screenshots turned up one bug, which I fixed before committing: the share-text box was one line too short and cut off `inkykeys.com`. It now sizes itself to the text.

Pushing `v2.10.0` will make the Release workflow publish a GitHub Release.

*Quick reply: “Push both”*

## 🧑 Prompt

> let's start M21 stickers

*Claude ran 15 commands, made 17 other tool calls.*

### 🤖 Claude

M21 stickers are working on `feat/m21-stickers`, as version 2.11.0 with save version 10. `npm run check` (394 tests) and `npm run build` pass, and I played a page in the browser and saw stickers awarded. Nothing is committed yet, and the snapshots and progression notes aren't done.

**What players get**
- **Sticker book** (press **K** on the menu). The menu button shows something like "3 of 26 stickers · 2 new!", and new stickers are highlighted until you open the book.
- **26 stickers on six shelves:**

| Shelf | Stickers |
|---|---|
| Pages | First Page, Gold Star (an A+), runs of 50 / 100 / 200 keys without a slip, 10,000 points in one notebook, a clean margin on Hard or Expert |
| Speed | 30 / 50 / 70 words a minute on a page with at least 60 correct keys, so a tiny page can't win them |
| Bosses | your first boss, a boss page with no wrong keys or leaks, all five kinds of boss |
| Apprentice and ranks | every star in a chapter, halfway through the course, finishing it, and levels 5, 12 and 23 |
| Daily Page | first Daily, A or A+ on every page, and 3-, 7- and 30-day streaks |
| Secrets | finish a page after midnight, or on another keyboard layout. Both show as "?" until earned. |

- **Earning one:** you get a toast in the corner, which doesn't take the keyboard or pause play, plus "New sticker: First Page, Gold Star!" on the page card.
- **Existing players** quietly get stickers for their level and course progress on first load. Page-based stickers like First Page can only be earned by playing, since old saves don't record past pages.

**What I checked in the browser**
- Your level earned "Scribe" at startup, and a Free Write page earned First Page and Gold Star.
- I fixed three problems along the way:
  - The book opened scrolled to the bottom, because the Back button took focus.
  - The toast fell back to a Times font.
  - The toast didn't follow the night and high-contrast themes.
- I didn't look at the night or high-contrast themes themselves after the fix.

All thresholds are in `GAME_CONFIG.stickers`, so they're easy to retune. The sticker pictures are emoji on coloured circles, one colour per shelf. If you'd rather have hand-drawn SVG stickers like the Desk items, that would be a good follow-up.

*Quick replies: “Yes, finish M21” → “Push both”*

## 🧑 Prompt

> let's start M22

*Claude ran 16 commands, made 16 other tool calls.*

### 🤖 Claude

M22 is working on `feat/m22-challenges` as version 2.12.0. `npm run check` (400 tests) and `npm run build` pass, and I tried each part in the browser. Nothing is committed yet, and there are no snapshots.

**Challenge links**
- **Copying a link:** the copied Daily result now ends with "Beat my score:" and a link. Everything after the `#` holds the day, layout, score and page grades. Browsers never send that part to the server.
- **Name:** off by default. A "Sign my challenge link as …" checkbox on the Daily screen adds your player name, and it resets each visit.
- **Opening a link:** you get a challenge screen, for example "Pip scored 900 on Daily Page #1. Can you beat it?", with Pip's page grades.
  - It says whether this go counts. It only counts if it's today's Daily and you haven't played yet; otherwise it's just for fun.
  - It warns you if the sender used a different keyboard layout, since your words will differ.
  - The game removes the link from the address bar so a reload doesn't bring the challenge back.
- **During play:** a red "To beat: 900 (Pip)" sits at the top. Once you pass it, it turns to "Beaten Pip’s 900! ✓". The end card says how much you won by or how far short you were.
- **Safety:** links are checked field by field, so anything malformed is ignored. Names are cut down to letters, numbers and spaces, and dropped if the word filter objects.

**Share picture**
- The Daily screen gets a Share picture button (I). It makes a 1200×630 notebook-page image with the score, WPM, accuracy, page tiles, streak flame and site name, all drawn in the browser.
- It opens your device's share menu where there is one. Otherwise it copies the image to the clipboard, or failing that saves it to your downloads.
- I checked the image by drawing it onto the page. I didn't press the button, because that would have copied to your clipboard or saved a file.

**Fixes along the way**
- The share text box clipped the long link, so it now grows to fit its text.
- The "To beat" target overlapped the ability labels, so I moved it down a line.

**Docs**
- `PRIVACY.md` has a new "Sharing your Daily Page result" section covering exactly what links and pictures contain.
- The requirements doc has an M22 row.

One thing to know: in development the links point at `localhost`. On the live site they'll be `https://inkykeys.com/#c=…`, because they use whatever address the game is running on.

*Quick replies: “Yes, finish M22” → “Push both”*

## 🧑 Prompt

> let's start M23

*Claude ran 13 commands, made 11 other tool calls.*

### 🤖 Claude

M23 is working on `feat/m23-transfer` as version 2.13.0. `npm run check` (407 tests) and `npm run build` pass, and I tried each part in the browser. Nothing is committed yet, and there are no snapshots.

**Sending (Manage saves → Copy transfer link)**
- It copies a link holding the current player's name, badge and save. The save is compressed with the browser's built-in `CompressionStream` and goes after `#t=`, which browsers never send to the server. Your dev save made a 1,433-character link.
- Downloaded word lists are left out to keep links short; they can be downloaded again.
- A warning under the button says anyone with the link can load a copy, so send it only to yourself.
- If the clipboard isn't available, the link shows in a selected box to copy by hand. If a save makes a link over 12,000 characters, you're told to use Export instead.

**Receiving (opening the link)**
- The game reads the link, removes it from the address bar, and shows the player's badge, name, level, course chapter and sticker count.
- **Add as a new player** is the default and changes nothing that's already there. If the name is taken it becomes "Player 1 (2)", for example. The button is disabled if the device already has the 8-player maximum.
- **Replace {current}'s progress** takes a second confirmation that spells out what will be lost and suggests exporting a backup first.
- The save goes through the same checks as importing a backup file. A damaged link or one from a newer version of the game gets a clear message.

**What I checked in the browser:** copy, open, the Replace confirmation (backed out of), Add as a new player, the duplicate-name numbering, and a damaged link. Afterwards I deleted the two test players, so your dev data is back to one player.

**Docs:** `PRIVACY.md` no longer says nothing moves between devices; it has a new "Moving to another device" section. There's also a requirements row and a release note.

There's no merging: saves move whole, either as an extra player or as a replacement. This was the last milestone in the plan we made.

*Quick replies: “Yes, finish M23” → “Push both”*
