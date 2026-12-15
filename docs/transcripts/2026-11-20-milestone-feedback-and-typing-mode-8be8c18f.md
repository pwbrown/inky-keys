# Milestone feedback and typing mode

Claude Code session started 2026-11-20. 1 prompt, 3 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Let's start the next Milestone to address feedback from people who have started playing it. Here's the feedback:
>
> * It can sometimes be hard to tell the difference between lowercase and uppercase letters. We should look into some subtle visual change to help distinguish. I don't think this would need to be done for numbers vs symbols
> * Feedback was given that because of the shaking on each keypress and can sometimes seem like the player is pressing the wrong keys. The player said they noticed this on longer words, so it's happening when the target reacts to getting hit by the ink. I'd say let's remove the shaking animation from every hit, and only keep the shake when they are finally defeated.
> * Let's also brainstorm a different mileston to add a more formal mode that can be used for typing speed tests. Maybe this leverages the design we already have in place for the background text, but instead this would be the primary part of the mode. It would consist of loading a paragraph of text (maybe pulled in from wikipedia or gutenberg project) and the player would then type it as quickly as possible before getting a final score. I will need to confirm the specific design ideas of this one before you commit to finalizing the prototype

### ❓ Claude asked

- Creature letters are drawn as one text run each. Which cue should mark a capital letter (uppercase only; numbers and symbols left alone)?
  - Underline tick (Recommended)
  - Bolder capitals
  - Tinted capitals
  - Prototype all three
- Hits shake: right now every correct letter squashes the creature, and crimson/violet creatures also wobble sideways when they lose a life. What should stay?
  - Only the final blow (Recommended)
  - Final blow + lost life
- For the typing test milestone, where should the paragraphs come from?
  - Bundled + optional Wiki (Recommended)
  - Bundled only
  - Wikipedia only
- How should the typing test be laid out?
  - Paragraph on the page
  - Page + light game feel
  - Sketch both first

**Answer:** Your questions have been answered: "Creature letters are drawn as one text run each. Which cue should mark a capital letter (uppercase only; numbers and symbols left alone)?"="Prototype all three", "Hits shake: right now every correct letter squashes the creature, and crimson/violet creatures also wobble sideways when they lose a life. What should stay?"="Only the final blow (Recommended)", "For the typing test milestone, where should the paragraphs come from?"="Bundled + optional Wiki (Recommended)", "How should the typing test be laid out?"="Sketch both first". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Milestones 30 (playtest feedback) and 31 (typing test)

## Context
Early players reported two problems: lowercase and uppercase letters are hard to tell apart (c/C, o/O, s/S, v/V, w/W, x/X, z/Z, especially on one-letter Drips), and creatures squash on every correct letter, so on longer words it can look as if the player pressed the wrong key. Milestone 30 fixes both. Milestone 31 is a new, more formal mode for typing-speed tests. It needs your sign-off on the design before it's finished, so it stops at a prototype.

Decisions so far: prototype all three capital cues and pick from screenshots; the hit reaction stays only on the final blow; test text is bundled public-domain passages plus an optional Wikipedia download; both test layouts get sketched before either is built.

---

## Milestone 30: Readable hits (branch `feat/m30-readable-hits`, v2.22.0)

### A. Hit reactions: only the final blow
- `src/render/renderer.ts` ~L500 (`'keystroke'`/letter-hit shot callback): drop `reactionFor(id).punch.hit()`. Keep `effects.splatter` and `effects.letterPop`.
- `'destroyed'` handler: hit the dying ghost's punch when the final shot lands. Ghosts aren't in `reactions`, so give the `dying` entry its own `Punch` and apply the same scale in the ghost update loop.
- Lost-life sideways wobble (`hurtMs` shake): remove the offset in `src/render/creatures/blotling.ts:194` and `drip.ts:66`. The `hurt` mood and face stay, so a lost life still reads.
- Keep as they are: the screen shake on mistakes and margin hits, the `bossShuffled` shudder, the taunt hop after a mistake, and the constant "boil" jitter (it's ±0.7°, but I'll check it doesn't read as a shake once the squash is gone).
- If the punch duration or scale becomes a named tuning value, it goes in `src/core/config.ts`.

### B. Capital cue: prototype, then pick
- New helper in `src/render/creatures/common.ts`: `capitalMarks(text, left, style)` returns the x-ranges of the uppercase letters (`/\p{Lu}/u`; digits and symbols are skipped), built on the existing `letterCenter`/`measure`.
- Three styles behind a temporary dev-only setting (`?caps=tick|bold|tint`, removed after the pick):
  1. **Tick**: a short rounded ink bar under each capital, drawn into a `Graphics` beside the labels and redrawn when `text`/`typed` changes.
  2. **Bold**: capitals in weight 700, lowercase stays at 600. The single Text run gets split into runs whenever the weight changes, and `letterX` uses the split widths.
  3. **Tint**: capitals in a deeper ink color, which needs new `COLORS` tokens for day and night in `theme.ts`. On its own this relies on color alone, so if picked it would be paired with the tick.
- Applies to `blotling.ts` (typed and rest labels), `drip.ts`, `bottle.ts` and `runon.ts`. Typed letters keep the cue in faded ink.
- Prototype step: run `npm run dev` and screenshot each style in day and night mode on a capitals page (Drips and Scrawlers). **Stop and show you. No polish until you pick.**
- After the pick: delete the switch and the losing styles, and add a Settings switch only if you want one (default on). New strings go through `t()` in `src/i18n/en.ts`.

### Wrap-up
- Release entry in `src/core/releases.ts`, bump `package.json` to 2.22.0, add a REQUIREMENTS §13c row for 30, add a DESIGN §5 note on the capital cue and the final-blow-only reaction.
- `npm run snapshots -- m30` and `-- latest`, plus an entry in `docs/progression/README.md`.

---

## Milestone 31: Fair Copy, a typing test (brainstorm → prototype → your sign-off)

The working name is "Fair Copy", a scribe's clean final copy of a manuscript. The paragraph becomes the page itself, using the space the background scribbles already fill.

### Shape of the mode (to confirm)
- **Menu**: a new main-menu entry. Choose a length (short ~150 chars / medium ~300 / long ~600) and a source: *Bundled passage* or *Fetch from Wikipedia*.
- **Typing**: the paragraph is laid out on the notebook lines. Untyped text is pale, typed text turns to the scribe's ink, and a caret marks the next letter. The timer starts on the first key. Mistakes show in margin red and must be fixed with Backspace (reusing `src/core/bufferInput.ts`/`editing.ts`, the same rules as Run-ons). It ends on the last character.
- **Result card**: net WPM, raw WPM, accuracy, time, slowest keys (reusing `src/core/stats.ts` `wpm` and the per-key stats), and the personal best for that length. Copy a plain-text result like the Daily Page does. No leaderboards.
- **Rules live in** a new `src/core/fairCopy.ts` (pure and unit tested): passage state, the error buffer, scoring. Rendering goes in `src/render/` and the menu in `src/ui/`.
- **Save**: personal bests per length and source, which means bumping `SAVE_VERSION` to 14 with a migration in `src/storage/schema.ts`.

### Text sources
- **Bundled**: about 40 to 60 curated public-domain passages from Project Gutenberg, split by length, in `src/content/passages/`. Each passage is credited (title, author) in-game and in `CREDITS.md`, and run through the family-friendly blocklist.
- **Wikipedia (optional, player-triggered)**: the intro of a random article via the existing `VOCAB_API_ORIGIN` (`list=random` + `extracts&exintro`), so the CSP doesn't change. The text is cleaned (see below), rejected and re-drawn if the blocklist objects or it's too short, and shown with "From Wikipedia: <title>, CC BY-SA" plus a link. It falls back to a bundled passage when offline. `PRIVACY.md` gets a line for it.
- **Cleaning** (shared and tested): curly quotes and dashes become ASCII, letters the player's layout can't type are folded or removed, citations and brackets are stripped, whitespace is collapsed, and the text is cut at a sentence boundary near the target length.

### Prototype (stop here for your design decisions)
- Two layouts behind a dev-only `?fairCopy=plain|lively`, using 3 hard-coded passages and no save changes yet:
  - **plain**: the paragraph on the page with the scribe following the caret, nothing else.
  - **lively**: the same, plus a live WPM on the HUD, the scribe reacting to streaks and slips, and a graded result card.
- Screenshot both, day and night, mid-test and on the result card. **Show you and wait** before the passages, the Wikipedia download, the save bump or the release.

### Open questions to settle at the prototype
Should there be a timed option (30s / 60s) alongside the passage lengths? Strict Backspace-to-fix, or can mistakes be left with a penalty? Does the test use all keys, or respect the player's Type Case selection? Should Fair Copy be its own sticker shelf?

---

## Verification
- `npm run check` and `npm run build` pass. Add unit tests for `capitalMarks` and, in M31, for `fairCopy.ts` and the text cleaning.
- `npm run dev` in the browser pane: type a long word and confirm there's no squash until the last letter; take a lost life on a crimson creature and confirm the hurt face shows without a wobble; screenshot the capital cues (day and night) on Drips, Scrawlers, bottles and Run-ons; turn on reduced motion and confirm nothing regresses.
- M31: `npm run build && npm run preview` to check that the Wikipedia fetch passes the CSP and that the offline fallback works with the network off.


</details>

*Claude changed 1 file, ran 39 commands, made 22 other tool calls.*

### 🤖 Claude

Milestone 30 is started on `feat/m30-readable-hits`. Both fixes are in, and the capital cue is ready for you to choose from the screenshots above.

**Hit shake**
- Creatures no longer squash on every correct letter. That was the "shake" the player saw on longer words (`src/render/renderer.ts`).
- The sideways wobble when a crimson or violet creature loses a life is gone too. The hurt face stays, so a lost life still shows.
- The squash when a creature is defeated was already there and is unchanged, so only the final blow gets a shake.
- I haven't watched this during live typing yet. It's only a deletion, but I'll check it before calling the milestone done.

**Capital cue prototype** (dev builds only, `?caps=tick|bold|tint`; shared helpers in `src/render/creatures/common.ts`)
- **Tick:** a short bar under each capital, in the label's own color. It reads clearly on single-letter Drips (C/c, S/s), words, bottles and Run-ons, in day and night mode. This is my pick.
- **Bold:** barely visible. The labels are already semibold, and bold is the heaviest weight bundled, so there's almost no difference.
- **Tint:** capitals in a warm yellow-cream. It stands out, but it relies on color alone, so it would need the tick as well. I also left the dark text on bottles untinted.
- Numbers and symbols get no cue.
- Fixed while testing: the first tint version showed raw `<cap>` markup on labels that weren't tinted.

`npm run check` passes (441 tests). Nothing is committed. Once you pick a cue I'll remove the switch and the other two styles, add tests, and do the release work (2.22.0, release notes, docs, snapshots).

The typing-test prototype ("Fair Copy") is on a **New task** card. It doesn't depend on this work, so it can run in its own session. It stops at plain and lively layout sketches for your design decisions.

*Quick replies: “Tick” → “Commit and merge” → “Tag and push”*
