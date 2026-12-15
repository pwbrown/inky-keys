# Datamuse alternatives and targets page atmosphere

Claude Code session started 2026-11-18. 5 prompts, 11 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Let's explore 2 more things.
>
> * First off the datamuse API that we have been using says that it will require API keys starting in February.
>    * Can we explore alternatives to this that are still streamlined for the user, and if nothing exists we might need to consider dropping the word lists feature. I don't really want to modify it to a feature that requires uploading files. That is not intuitive for the target audience.
> * The page behind the targets is pretty lifeless. It would be cool if it felt like our nib was actually protecting something. One thought had was to have a little character like our ink drop profile shape or something similar (maybe a quill) physically writing text onto the page. This would need to be very faint and smaller as to not distract the player. One thought was to either pre-curate stories from literate like from the Gutenberg project that can be written in the backround.
>    * Another thought was to use this written text to character to write the Chapter number on the page itself instead of at the bottom, and the text finishing would coincide with the last target appearing on the page. This may not work due to unpredictable timing.
>
>
> The second idea about the background writing is a thought but it's not necessarily a good idea so please give me some alternatives or shoot it down if you think it would be too disruptive to the play experience

### ❓ Claude asked

- Datamuse needs an API key from Feb 1, 2027 (100k requests/day per key, shared across every player). Which way should the Word lists feature go?
  - Wikipedia words (Recommended)
  - Bundled topic packs
  - Datamuse with our key
  - Drop the feature
- Background writing: a legible story written behind word targets would compete with reading the targets (text behind text is the worst distractor for a typing game), so I'd shoot that one down. Which alternative do you want planned?
  - Manuscript you defend (Recommended)
  - Chapter heading only
  - Manuscript, no scribe

**Answer:** Your questions have been answered: "Datamuse needs an API key from Feb 1, 2027 (100k requests/day per key, shared across every player). Which way should the Word lists feature go?"="Wikipedia words (Recommended)", "Background writing: a legible story written behind word targets would compete with reading the targets (text behind text is the worst distractor for a typing game), so I'd shoot that one down. Which alternative do you want planned?"="Manuscript you defend (Recommended)". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Plan: Wikipedia word lists + "the manuscript you defend"

## Context
1. **Datamuse needs an API key from 1 Feb 2027** (100k requests/day per key, shared by every player). Word lists (`src/content/vocabApi.ts`, UI in `src/ui/wordLists.ts`) would stop working. Decision: keep the same "type a topic → Download words" flow, but source words from the topic's **Wikipedia article** (keyless, CORS via `origin=*`).
2. **The page feels lifeless.** A legible story behind word targets would compete with reading the targets, so that idea is dropped. Decision: a **manuscript you defend**. A tiny ink-drop scribe writes faint, *illegible* scribble lines that fill in with page progress. Escaped targets blot it. The chapter heading is written at page start. Tying the writing to progress (cleared / `params.size`), not time, removes the timing problem: the last stroke lands with the last target.

Two independent pieces. Ship them as two branches/releases: `feat/wiki-words` first (it has a deadline), then `feat/manuscript`.

---

## Part A: Wikipedia word lists (`feat/wiki-words`)

**Request** (in `vocabApi.ts`, replacing `topicUrl`):
`https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=extracts&explaintext=1&exsectionformat=plain&generator=search&gsrsearch=<topic>&gsrlimit=1`
- `generator=search` + `redirects` makes "dinosaurs", "outer space" and typos land on the right article. Send the `Api-User-Agent: InkyKeys (+repo URL)` header (Wikimedia's guideline for browsers). Keep `credentials: 'omit'`, `no-referrer`, `no-store`.
- Keep `VocabError` reasons. Map no page / disambiguation (`pageprops.disambiguation`, or a very short extract) to `'empty'`.

**Turn article text into words** (a new pure function `wordsFromArticle(text, dictionary, blocklist)` in `vocabApi.ts`, unit tested):
- Tokenise to lowercase `[a-z]{2,14}`, count occurrences.
- Keep only words in the bundled SCOWL dictionary (`src/content/en/words.json` via `loadPack`). This drops names, foreign words and garbage. Pass the dictionary set in, as the blocklist is now.
- Score each word by how much more often it appears in the article than it would in everyday English. Use the word's SCOWL tier as a commonness proxy (tier 10 = very common, so it scores low). Drop the most common tier entirely ("the", "and"). Also keep the topic word itself.
- Sort by score, take up to `GAME_CONFIG.vocab.maxWords` (new; 300). Require ≥ `vocab.minWords` (new; 20), else `'empty'`.
- Existing `cleanWords` / blocklist still runs last.

**Wiring and docs:**
- `index.html` CSP: `connect-src 'self' https://en.wikipedia.org` (remove datamuse).
- `VOCAB_API_ORIGIN` becomes `https://en.wikipedia.org`. Check any service-worker / fetch allowlist that references it.
- Update `PRIVACY.md`, `README.md` (W section), `CREDITS.md` (Wikipedia, CC BY-SA; we take single words, not text), `docs/REQUIREMENTS.md` (decision line at §6/line 298), and i18n strings in `src/i18n/en.ts` that name Datamuse.
- Saved lists (`VocabList`) are unchanged, so there's no save migration. Old Datamuse lists keep working offline.
- Tests: rewrite `vocabApi.test.ts` with a fixture article extract (ranking, dictionary filter, disambiguation → empty, offline, HTTP error).
- Release: 2.15.0, "Word lists now come from Wikipedia".

## Part B: The manuscript (`feat/manuscript`)

**What the player sees:**
- **Header:** at page start, the scribe (a ~28px ink drop with a face, reusing the badge drop shape from `src/ui/art.ts`, redrawn in Pixi) sits in the top band, centred between the inkwell and the score. It writes "Chapter N · Page M" in faint pencil over about 1.2s. The footer page label in `hud.ts` stays; it carries progress and Apprentice key info.
- **Manuscript:** faint (alpha ~0.10–0.14) handwriting-like squiggles on the ruled lines, right of the margin. They fill left→right, top→bottom as targets are cleared. The revealed length eases toward `done / total` (the same numbers `hud.ts:103` computes). On the last target it reaches the end of the final line, and the scribe gives a little flourish/cheer.
- **Motion stays out of the lanes:** the scribe never walks across the play field. Only the stroke end grows. The scribe "writes" (quill bob) in the header whenever progress ticks.
- **Stakes:** on `marginHit`, drop an ink blot on the manuscript in that lane near its written end, and the scribe winces. Blots persist for the page and clear on `reset` / new page.
- The scribe glances toward the margin when a creature is within the existing "worried" distance, using the same check the creatures use for their worried face.
- **Comfort:** reduced motion means no scribe animation, and the reveal jumps per target instead of easing. A new setting **"Page writing: on / off"** in `src/settings.ts` (localStorage, so no save bump). Off shows the plain page.
- Boss pages: progress counts the boss as the final piece. Check `bossSpawned`/`hasBoss` so the last line waits for the boss.

**Code layout:**
- `src/render/manuscript.ts` (new): `buildManuscript(seed, lines)` is a pure, seeded (`src/core/rng.ts`) generator of squiggle polylines per ruled line: word-length bumps, gaps, an occasional drop-cap at the top-left. `revealPath(paths, fraction)` returns the visible portion. Unit test both, like `aim.test.ts`. A `Manuscript` class owns the Pixi `Graphics` and blot layer.
- `src/render/scribe.ts` (new): draws the scribe and its states (writing, glance, wince, cheer, idle blink).
- `src/render/renderer.ts`: add the manuscript layer right after `drawPage(...)` in the `scene.addChild` list (line ~284), below stains and targets. Feed it progress each frame. Route `marginHit` / `reset` / `phase` events to it next to the existing handlers (~line 553).
- Tuning (alpha, ease rate, heading duration, scribble sizes) goes in `src/core/config.ts`, and strings (setting label, heading text) in `src/i18n/en.ts`.
- Respect themes: draw with `COLORS.ink` / `COLORS.pencil` so night mode and parchment work.
- Release: 2.16.0. If it's treated as a milestone, run snapshots and update `docs/progression/README.md`.

## Verification
- `npm run check` and `npm run build` pass for each branch.
- A: in `npm run dev`, press W and download "ocean", "dinosaurs", "volcano", "mercury" (disambiguation) and nonsense. Check that the words look on-topic and the counts are sensible. Confirm the request goes only to en.wikipedia.org (network panel), with no cookies or referrer. Check that offline shows the offline message.
- B: play a page in the browser. Check that the heading writes at the start and the manuscript finishes as the last target dies (also on a boss page). Let a target through and see the blot and wince. Toggle reduced motion and Page writing off. Check night/parchment/graph paper. Screenshot to judge faintness against targets.


</details>

<details><summary><strong>📋 Plan for approval</strong></summary>

# Plan: Wikipedia word lists + "the manuscript you defend"

## Context
1. **Datamuse needs an API key from 1 Feb 2027** (100k requests/day per key, shared by every player). Word lists (`src/content/vocabApi.ts`, UI in `src/ui/wordLists.ts`) would stop working. Decision: keep the same "type a topic → Download words" flow, but source words from the topic's **Wikipedia article** (keyless, CORS via `origin=*`).
2. **The page feels lifeless.** A legible story behind word targets would compete with reading the targets, so that idea is dropped. Decision: a **manuscript you defend**. A tiny ink-drop scribe writes faint, *illegible* scribble lines that fill in with page progress. Escaped targets blot it. The chapter heading is written at page start. Tying the writing to progress (cleared / `params.size`), not time, removes the timing problem: the last stroke lands with the last target.

Two independent pieces. Ship them as two branches/releases: `feat/wiki-words` first (it has a deadline), then `feat/manuscript`.

---

## Part A: Wikipedia word lists (`feat/wiki-words`)

**Request** (in `vocabApi.ts`, replacing `topicUrl`):
`https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=extracts&explaintext=1&exsectionformat=plain&generator=search&gsrsearch=<topic>&gsrlimit=1`
- `generator=search` + `redirects` makes "dinosaurs", "outer space" and typos land on the right article. Send the `Api-User-Agent: InkyKeys (+repo URL)` header (Wikimedia's guideline for browsers). Keep `credentials: 'omit'`, `no-referrer`, `no-store`.
- Keep `VocabError` reasons. Map no page / disambiguation (`pageprops.disambiguation`, or a very short extract) to `'empty'`.

**Turn article text into words** (a new pure function `wordsFromArticle(text, dictionary, blocklist)` in `vocabApi.ts`, unit tested):
- Tokenise to lowercase `[a-z]{2,14}`, count occurrences.
- Keep only words in the bundled SCOWL dictionary (`src/content/en/words.json` via `loadPack`). This drops names, foreign words and garbage. Pass the dictionary set in, as the blocklist is now.
- Score each word by how much more often it appears in the article than it would in everyday English. Use the word's SCOWL tier as a commonness proxy (tier 10 = very common, so it scores low). Drop the most common tier entirely ("the", "and"). Also keep the topic word itself.
- Sort by score, take up to `GAME_CONFIG.vocab.maxWords` (new; 300). Require ≥ `vocab.minWords` (new; 20), else `'empty'`.
- Existing `cleanWords` / blocklist still runs last.

**Wiring and docs:**
- `index.html` CSP: `connect-src 'self' https://en.wikipedia.org` (remove datamuse).
- `VOCAB_API_ORIGIN` becomes `https://en.wikipedia.org`. Check any service-worker / fetch allowlist that references it.
- Update `PRIVACY.md`, `README.md` (W section), `CREDITS.md` (Wikipedia, CC BY-SA; we take single words, not text), `docs/REQUIREMENTS.md` (decision line at §6/line 298), and i18n strings in `src/i18n/en.ts` that name Datamuse.
- Saved lists (`VocabList`) are unchanged, so there's no save migration. Old Datamuse lists keep working offline.
- Tests: rewrite `vocabApi.test.ts` with a fixture article extract (ranking, dictionary filter, disambiguation → empty, offline, HTTP error).
- Release: 2.15.0, "Word lists now come from Wikipedia".

## Part B: The manuscript (`feat/manuscript`)

**What the player sees:**
- **Header:** at page start, the scribe (a ~28px ink drop with a face, reusing the badge drop shape from `src/ui/art.ts`, redrawn in Pixi) sits in the top band, centred between the inkwell and the score. It writes "Chapter N · Page M" in faint pencil over about 1.2s. The footer page label in `hud.ts` stays; it carries progress and Apprentice key info.
- **Manuscript:** faint (alpha ~0.10–0.14) handwriting-like squiggles on the ruled lines, right of the margin. They fill left→right, top→bottom as targets are cleared. The revealed length eases toward `done / total` (the same numbers `hud.ts:103` computes). On the last target it reaches the end of the final line, and the scribe gives a little flourish/cheer.
- **Motion stays out of the lanes:** the scribe never walks across the play field. Only the stroke end grows. The scribe "writes" (quill bob) in the header whenever progress ticks.
- **Stakes:** on `marginHit`, drop an ink blot on the manuscript in that lane near its written end, and the scribe winces. Blots persist for the page and clear on `reset` / new page.
- The scribe glances toward the margin when a creature is within the existing "worried" distance, using the same check the creatures use for their worried face.
- **Comfort:** reduced motion means no scribe animation, and the reveal jumps per target instead of easing. A new setting **"Page writing: on / off"** in `src/settings.ts` (localStorage, so no save bump). Off shows the plain page.
- Boss pages: progress counts the boss as the final piece. Check `bossSpawned`/`hasBoss` so the last line waits for the boss.

**Code layout:**
- `src/render/manuscript.ts` (new): `buildManuscript(seed, lines)` is a pure, seeded (`src/core/rng.ts`) generator of squiggle polylines per ruled line: word-length bumps, gaps, an occasional drop-cap at the top-left. `revealPath(paths, fraction)` returns the visible portion. Unit test both, like `aim.test.ts`. A `Manuscript` class owns the Pixi `Graphics` and blot layer.
- `src/render/scribe.ts` (new): draws the scribe and its states (writing, glance, wince, cheer, idle blink).
- `src/render/renderer.ts`: add the manuscript layer right after `drawPage(...)` in the `scene.addChild` list (line ~284), below stains and targets. Feed it progress each frame. Route `marginHit` / `reset` / `phase` events to it next to the existing handlers (~line 553).
- Tuning (alpha, ease rate, heading duration, scribble sizes) goes in `src/core/config.ts`, and strings (setting label, heading text) in `src/i18n/en.ts`.
- Respect themes: draw with `COLORS.ink` / `COLORS.pencil` so night mode and parchment work.
- Release: 2.16.0. If it's treated as a milestone, run snapshots and update `docs/progression/README.md`.

## Design check-ins (stop and get feedback before going further)
1. **A, word quality:** once `wordsFromArticle` works, show the word lists for ~6 sample topics before wiring the UI and docs.
2. **B, look prototype:** build the static manuscript + scribe + heading on a page (no events yet). Share screenshots in classic, night and parchment, with live targets on top. Wait for feedback on faintness, scribe look and placement.
3. **B, behaviour prototype:** add the progress reveal, blots, glance/wince/cheer. Share a short play-through (screenshots at start, mid, blot, end). Wait for feedback before the settings toggle, polish and release notes.

## Verification
- `npm run check` and `npm run build` pass for each branch.
- A: in `npm run dev`, press W and download "ocean", "dinosaurs", "volcano", "mercury" (disambiguation) and nonsense. Check that the words look on-topic and the counts are sensible. Confirm the request goes only to en.wikipedia.org (network panel), with no cookies or referrer. Check that offline shows the offline message.
- B: play a page in the browser. Check that the heading writes at the start and the manuscript finishes as the last target dies (also on a boss page). Let a target through and see the blot and wince. Toggle reduced motion and Page writing off. Check night/parchment/graph paper. Screenshot to judge faintness against targets.


</details>

*Claude changed 5 files, ran 23 commands, made 2 other tool calls.*

### 🤖 Claude

This is the first design check-in. Wikipedia is a workable replacement for Datamuse: I ran the new ranking against live Wikipedia articles and the words are on-topic. I've stopped before wiring it into the game so you can look at the results first.

**Why Wikipedia:** Datamuse's own page says an API key will be required from **1 Feb 2027**, with a cap of 100k requests a day per key ([Datamuse API](https://www.datamuse.com/api/)). Every player would share that one key. My search turned up no other free, keyless word service that works from a browser; the ones that fit need an API key ([Zyla](https://zylalabs.com/api-marketplace/nlp/word+association+api/809), Words API).

**How it works now:** the game downloads the topic's Wikipedia article in one request. It keeps only words that are in our bundled dictionary and pass the blocklist. It then scores each word by how often it appears in the article against how common it is in everyday English. Names ("John", "Oxford"), prefixes ("non-", "mid-") and plurals that duplicate a singular are filtered out. The top 300 are kept.

First words for some sample topics:

| Topic | Words | First words |
|---|---|---|
| ocean | 287 | salinity, marine, tidal, pelagic, seabed, coastal, algae, trench, littoral |
| dinosaurs | 300 | avian, herbivore, bipedal, femur, reptile, feathers, carnivorous, crest |
| volcano | 213 | magma, eruption, lava, basalt, dormant, crater, cinder, geysers |
| outer space | 247 | spaceflight, interstellar, galaxies, astronaut, lunar, orbit, celestial |
| soccer | 151 | referee, goalkeeper, offside, crossbar, penalty, relegation |
| cooking | 148 | steaming, grilling, braising, starch, cuisine, culinary, chickpeas |
| horses | 287 | foal, mare, stallion, saddle, trot, hooves, pony |
| planet mercury | 227 | perihelion, crater, orbit, flyby, eccentricity |

**Weak spots:**
- **Ambiguous topics:** "mercury" lands on Wikipedia's list of meanings, so it comes back empty. That shows the existing "no usable words" message; "planet mercury" works.
- **Off-topic words:** a few slip through from the article's tangents ("colonialism" for outer space, "robin" for soccer).
- **Hard words:** the lists lean factual and fairly difficult. The game's existing difficulty weighting decides which of them appear on easy pages.
- **"horses":** the word "horse" itself was missing from that list. I've fixed that but haven't rerun the trial.

**Once you're happy with the words**, the remaining Part A work is:
- Pass the dictionary in from the word-list screen.
- Allow only `en.wikipedia.org` in the CSP.
- Rewrite `vocabApi.test.ts`.
- Update the Privacy, README, Credits and Requirements docs and the in-game strings.
- Release as 2.15.0.

After that comes the manuscript prototype, the second check-in, where I'll show you screenshots before going further. I've also saved a note to check designs with you after each prototype.

Nothing is committed. The changes so far are in [vocabApi.ts](src/content/vocabApi.ts) and a new `vocab` block in [config.ts](src/core/config.ts).

*Quick replies: “Looks good, wire it” → “Commit, merge, go on”*

## 🧑 Prompt

> actually finish that up and then let's pause on the manuscript prototype

*Claude changed 1 file, ran 1 command.*

### 🤖 Claude

I've paused the manuscript prototype; the Wikipedia word lists are finished, merged and tagged.

- **Word lists (2.15.0):** committed with the updated transcripts (checked for private details) and merged into `main`. The branch is deleted, and `npm run release:tag` created `v2.15.0` locally. Nothing is pushed yet: `main` is one commit ahead of `origin`, and the tag is local only.
- **Manuscript:** no code was written. I removed the empty `feat/manuscript` branch, so you're back on a clean `main`. I added a status line and layout notes to the plan file so it's easy to pick up later. The top strip is already busy, so the scribe and heading will most likely go in its left part, after the power labels, or in the space left of the margin above the nib. I'll settle that with screenshots when we resume.

The dev server is still running in the browser pane if you want to try the word lists yourself (press **W**).

*Quick replies: “Push both” → “continue” → “I have tweaks”*

## 🧑 Prompt

> Faitness is fine, I do like the idea of adding more loops to the scribbles. Scribe placement is fine for now, and I think we could remove the Chapter number from the footer as you suggested

*Claude changed 2 files, ran 7 commands, made 8 other tool calls.*

### 🤖 Claude

The scribbles now loop like real cursive, and the footer no longer shows the chapter number.

- **Loops:** tall letters and letters that hang below the line always loop, about a third of the short letters become small "e"-style loops, and the rest stay as open humps. The writing also leans forward slightly. My first try showed up in the game as thin spikes because the loops were under 2px wide. Loop width now grows with letter height, which fixed it. The image I sent is drawn at 60% strength so you can see the shapes; in the game it stays at the 13% you approved.
- **Footer:** it now reads "Page 1 of 4 · 11/20". In Apprentice it reads "Learning … · Page 1 of 4 · …". To keep the total number of chapters on screen there, the Apprentice heading says "Chapter 3 of 27 · Page 1".

`npm run check` passes. I confirmed the shorter footer in the game. I haven't seen the loopy version in the live game: the browser pane was hidden, which pauses the game, so I drew the image straight from the code. Nothing is committed.

Still to build after this check-in: ink blots when a target reaches the margin, the scribe glancing up, wincing and cheering, the Page writing on/off setting, and the boss-page timing.

*Quick replies: “Yes, go on” → “Good, finish it” → “Commit and merge” → “Push both”*

## 🧑 Prompt

> take the snapshots for 2.16.0

*Claude ran 11 commands, made 4 other tool calls.*

### 🤖 Claude

The snapshots for 2.16.0 are taken and added to the progression page as **M25**, the next milestone folder. That section covers both releases from this session (2.15.0 and 2.16.0). Nothing is committed yet; the work is on the branch `chore/m25-snapshots`.

- **New section in [docs/progression/README.md](docs/progression/README.md):** "M25: The manuscript and Wikipedia words". It has three shots and lists what's new or changed.
  - **Playing:** the scribe with "Chapter 1 of 27 · Page 1" and the shorter footer. The tour takes this shot before anything has been cleared, so no writing shows yet.
  - **Page complete:** every line filled with faint cursive behind the card.
  - **Word lists:** the dialog's new Wikipedia wording.
- **Side by side:** I added an M25 column to "End of a page". That table's header row was already a column short, so I fixed it while I was there.
- **Tour change:** [scripts/snapshots.ts](scripts/snapshots.ts) now also captures the Word lists dialog, so later milestones will include it.
- **Shots kept:** following the README, only the shots the page uses are kept. That's three in `m25/`. In `latest/`, the five shots the page already used are updated, and the 18 extra new ones were deleted.
- **"How to update" commands:** the example commands now say `m25`.

`npm run check` passes.

*Quick reply: “Commit, merge, push”*

## 🧑 Prompt

> when I click enter to "use" an unlocked item, the popup behind it also reacts. Can we fix that

*Claude ran 15 commands, made 7 other tool calls.*

### 🤖 Claude

I've fixed it: equipping an item from the unlock card no longer disturbs the Page complete card behind it.

**The cause:** Enter itself wasn't reaching the card behind; the game already ignores keys while the unlock card is open. The problem was that "Use it now" redrew the whole play field to show the new item, and that recreated the Page complete card from scratch, so it replayed its entrance and stars. The redraw also restarted the manuscript, which lost its blots and wrote the heading again.

**The fix:** the redraw has a new mode for pen, ink and paper changes. In that mode the Page complete card, the manuscript and the scribe stay as they are and everything else is redrawn. Equipping from the unlock card uses it. The change is in [renderer.ts](src/render/renderer.ts) and [main.ts](src/main.ts).

**Checked in the game:** I set the test profile 1 ink short of level 4 and finished a page. Pressing Enter on "Use it now: Quill" switched the pen to the quill. After I closed the unlock card, the Page complete card was unchanged and the finished manuscript was still there. I didn't run the old code through the same steps to watch the card replay; the cause is clear from the code.

**Release:** I added 2.16.1 as a bug-fixes-only release (it shows "Bug fixes and small improvements") and bumped the version. `npm run check` and `npm run build` pass.

It's on the branch `fix/unlock-equip-redraw`. Nothing is committed yet; say the word and I'll commit, merge, tag and push it.

*Quick reply: “Commit, merge, push”*
