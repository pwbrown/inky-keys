# Fair Copy typing-test prototype (M31)

Claude Code session started 2026-11-20. 9 prompts, 10 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

*This session’s log is gone, so it was condensed from its earlier full export.*

---

<details><summary><strong>📨 Task handed over by the session that started this one</strong></summary>

Background (from the session that started this one):
Inky Keys is an offline-first TypeScript + Vite + PixiJS typing game (read CLAUDE.md, docs/REQUIREMENTS.md, docs/DESIGN.md). Players asked for a formal typing-test mode. The agreed direction: a paragraph becomes the page itself, using the space the background manuscript scribbles fill. Text will eventually come from bundled public-domain Gutenberg passages, plus an optional player-triggered Wikipedia paragraph through the already-allowed `VOCAB_API_ORIGIN` in `src/content/vocabApi.ts`. The user wants to see both a plain and a lively layout before choosing, and asked that nothing be polished until they confirm the design. Milestone 30 (capital-letter cue, hit-shake removal) is happening in parallel in another session and touches `src/render/renderer.ts` and `src/render/creatures/*`, so avoid editing those creature files.

Task:
Build a throwaway prototype of "Fair Copy", a typing-speed test mode for Inky Keys, on branch `feat/m31-fair-copy`. Then stop and show screenshots. Don't finalize anything.

Scope:
- Two layouts behind a dev-only URL switch `?fairCopy=plain|lively` that opens the mode directly. No main-menu entry yet, no save changes, no release entry.
  - **plain**: a paragraph laid out on the notebook lines (the area the faint manuscript scribbles fill, see `src/render/manuscript.ts`). Untyped text is pale, typed text is in the scribe's ink, and a caret marks the next letter. The scribe (`src/render/scribe.ts`) follows the caret. The timer starts on the first key. Mistakes show in margin red and must be fixed with Backspace (reuse the Run-on rules in `src/core/bufferInput.ts` / `src/core/editing.ts`). It ends on the last character with a simple result (net WPM, raw WPM, accuracy, time).
  - **lively**: the same, plus a live WPM on the HUD, the scribe reacting to streaks and slips, and a graded result card in the style of the existing page-cleared card, with slowest keys from the per-key stats.
- Use 3 hard-coded short public-domain passages (e.g. Gutenberg: Austen, Dickens, Twain). Put the rules in a new pure `src/core/fairCopy.ts` with a few unit tests, reusing `wpm` from `src/core/stats.ts`. Strings go through `t()` with entries in `src/i18n/en.ts`.
- Run `npm run check`, `npm run dev`, and screenshot both layouts in day and night mode, mid-test and on the result screen, using the in-app browser.

Done = the prototype runs, checks pass, and the screenshots are shown to the user along with these open questions: timed 30s/60s option? strict Backspace vs. leave mistakes with a penalty? all keys vs. the Type Case selection? its own sticker shelf? Do not commit unless asked. Do not do the Wikipedia download, bundled passage library, SAVE_VERSION bump, or release yet: those wait for the user's design sign-off.

Shared notes folder for this group of sessions (outside the repo; read siblings' notes there, leave hand-over notes or large findings there instead of pasting them into messages): /Users/[removed]/Library/Application Support/Claude/side-session-notes/local_6019587e-e06f-4654-a79f-15e860e2c006

</details>

*Claude changed 5 files, ran 24 commands, made 18 other tool calls.*

### 🤖 Claude

I built the Fair Copy prototype on branch `feat/m31-fair-copy`. It isn't committed. `npm run check` passes (446 tests), and I've sent 9 screenshots: plain and lively layouts, day and night, mid-test and on the result screen.

**How to open it:** run `npm run dev` and go to `/?fairCopy=plain` or `/?fairCopy=lively`. Add `&theme=night` for night mode and `&passage=0|1|2` to pick the passage. Esc starts the passage again; Enter on the result moves to the next one.

**What it does:**
- **Both layouts:** the passage is written double-spaced on the notebook lines: text on every other rule, with the scribe following the caret along the empty line below.
  - Untyped text is pale and typed text is in ink.
  - A mistake shows in margin red with a wavy underline, and the wrong letters you typed appear small above it. You have to fix it with Backspace, same as a Run-on.
  - The timer starts on the first key and stops on the last character.
- **Plain:** a timer in the HUD, and a one-line result under the paragraph: net WPM, raw WPM, accuracy and time.
- **Lively:**
  - The HUD shows live WPM, accuracy and the current run of correct keys.
  - The scribe cheers with a "30 in a row!" popup, and on a slip it winces, looks worried and throws a small red splatter.
  - It ends on a graded card styled like the page-cleared card: a big net WPM, five stat boxes, the three slowest keys circled in red with their average times, and a teacher's note.

**Where things are:** the rules are in [src/core/fairCopy.ts](src/core/fairCopy.ts), with 5 tests, and use `wpm` and the Run-on editing helpers. The drawing is in [src/render/fairCopyView.ts](src/render/fairCopyView.ts). The dev-only entry is [src/fairCopyPrototype.ts](src/fairCopyPrototype.ts), reached through an early return in `main.ts` that only runs in dev. I also added a `fairCopy` block to `config.ts`, `fairCopy.*` strings in `en.ts`, and a second dev server on port 5183 in `.claude/launch.json` so it doesn't clash with the M30 session on 5173. I didn't touch `renderer.ts` or `creatures/*`.

**Shortcuts I took, to revisit once you've chosen:**
- The grade reuses the page grade, so it only looks at accuracy, not speed.
- There's no sound yet.
- The card is built by hand, because the existing card reads game state that Fair Copy doesn't have.
- The wrong-letter display above the line is small; it might want to be bigger.

**Open questions:**
1. Should there be a timed 30s/60s option as well as the full passage?
2. Strict Backspace, or let players leave mistakes and take a penalty?
3. All keys, or only the keys picked in the Type Case?
4. Should it have its own sticker shelf?

A hand-over note and the screenshots are in the shared notes folder (`fair-copy-prototype.md` and `fair-copy-screens/`).

## 🧑 Prompt

> Lively

### ❓ Claude asked

- Fair Copy will build on the Lively layout. Should it also offer a timed test, or only full passages?
  - Passage only (Recommended)
  - Add 30s / 60s
- How should mistakes work in Fair Copy?
  - Strict Backspace (Recommended)
  - Leave with penalty
- Which keys should Fair Copy passages use?
  - All keys (Recommended)
  - Type Case selection
- Should Fair Copy get its own sticker shelf?
  - Yes, its own shelf
  - No, not yet

**Answer:** Your questions have been answered: "Fair Copy will build on the Lively layout. Should it also offer a timed test, or only full passages?"="Add 30s / 60s", "How should mistakes work in Fair Copy?"="Leave with penalty", "Which keys should Fair Copy passages use?"="All keys (Recommended)", "Should Fair Copy get its own sticker shelf?"="Yes, its own shelf". You can now continue with these answers in mind.

*Claude ran 1 command.*

### 🤖 Claude

I've added your choices to the shared hand-over note (`fair-copy-prototype.md`), so the session that started this one has them too:

- **Layout:** Lively. Plain gets dropped.
- **Length:** the full passage, plus timed 30s and 60s tests.
- **Mistakes:** players can leave them, with a penalty, instead of having to fix them with Backspace.
- **Keys:** all keys, so passages are real prose with capitals and punctuation.
- **Stickers:** Fair Copy gets its own shelf.

Two of these change how it plays, so they're worth seeing before anything is finalized:

- **Mistakes:** right now the game blocks you until you fix a mistake. With a penalty, a wrong letter stays where it is, you keep typing, and the mistakes lower your net WPM. That changes how mistakes look on the page.
- **Timed tests:** these need a countdown in the HUD and a way to keep feeding text when someone finishes a passage before time is up.

The prototype doesn't do either yet: it still forces Backspace and only runs full passages. Nothing is committed. The full passage library, Wikipedia download, save-format change and release entry are still waiting.

## 🧑 Prompt

> I don't like the streak popping up in the middle of the text while you type. It feels too similar to a mistake and it's also not necessary

*Claude changed 1 file, ran 2 commands, made 2 other tool calls.*

### 🤖 Claude

I've removed the "N in a row!" popup, so nothing appears in the text while you type except your own mistakes, which stay red. A long run now only makes the scribe give a quick cheer (a happy face and a little hop) under the caret, and the run count stays in the HUD at the top left. If you'd rather drop the cheer as well, that's a one-line change.

I also deleted the popup's unused string from `en.ts`. Checks pass, and the new screenshot was taken after 270 correct keys in a row. I've added this change to the hand-over note too. Nothing is committed.

## 🧑 Prompt

> update the prototype with the penalty and timed tests

*Claude changed 4 files, ran 5 commands, made 7 other tool calls.*

### 🤖 Claude

I've updated the prototype so mistakes can be left in at a cost, and added 30-second and 60-second timed tests. `npm run check` passes (449 tests). I've sent 7 screenshots: whole-passage tests and timed tests, in day and night, mid-test and at the end. The Plain layout is gone. The test now opens with `?fairCopy=passage`, `?fairCopy=30` or `?fairCopy=60`, and old `lively`/`plain` links still open the whole-passage test.

**Mistakes left in, with a penalty**
- A wrong key no longer blocks you. It lands on the next letter, shows in red with a wavy underline, and the letter you actually typed appears small above it.
- Backspace is optional. Fixing a mistake removes the penalty, but the wrong key still counts against accuracy.
- Each mistake left on the page costs one word (5 characters) of net speed. The card shows the cost under the big number, for example "−4 WPM for 5 mistakes left in", and has a "Left in" box.
- A passage now ends on its last character, whether it's right or wrong.

**Timed 30s / 60s**
- Passages run one after another, each starting as a new indented paragraph, and the author shown in the heading changes as you move into the next one.
- The page scrolls so the current line is always the second one, with the line you just finished still visible above.
- The HUD counts down, for example "83 WPM · 0:02 left", and turns red for the last 5 seconds.
- At the bell a "Time's up!" card appears showing the test length and how many characters you typed. Keys pressed after the bell don't count.

**The grade is harsh.** Any mistake left in drops the grade a letter, using the same rule as creatures reaching the margin. As the screenshots show, 99% accuracy with two mistakes left in gets a B. The speed penalty alone might be enough.

Hand-over notes and the new screenshots are in the shared notes folder (`fair-copy-prototype.md` and `fair-copy-screens/v2/`). Nothing is committed.

## 🧑 Prompt

> Speed penalty only

*Claude ran 2 commands, made 2 other tool calls.*

### 🤖 Claude

The grade now comes from accuracy alone, and mistakes left in only cost speed. I re-ran the same Dickens test as before (99% accuracy, 2 mistakes left in): it now gets an A+ instead of a B, and the card still shows "−2 WPM for 2 mistakes left in".

I also changed one thing you didn't ask for: the "Neat as print!" note now only shows when nothing is left in. Otherwise an A+ with mistakes still on the page would call it neat. With mistakes left, the note points at the slowest key instead, as in the screenshot.

Checks pass. I've added this decision to the hand-over note and replaced the screenshot in `fair-copy-screens/v2/`. Nothing is committed.

*Quick replies: “commit this” → “merge it into main” → “push it”*

## 🧑 Prompt

> add a main menu entry for Fair Copy

*Claude changed 2 files, ran 12 commands.*

### 🤖 Claude

Now wiring it into `main.ts`: replacing the dev-only early return with an in-app session that the menu starts.

## 🧑 Sent while Claude was working

> why is it called fair copy?

*Claude ran 6 commands, made 7 other tool calls.*

### 🤖 Claude

Fair Copy now has a main-menu entry and runs inside the game. It's on a new branch, `feat/m31-fair-copy-menu`, and not committed yet. Checks (453 tests) and the production build pass. I tried it in the browser: menu, picker, a timed test, the result card, and getting back to the menu, by key and by click. I've sent screenshots of the menu tile, the picker and the result card.

**What players get**
- **Menu tile:** a "Fair Copy" tile with the shortcut O, beside Apprentice. Apprentice went from full width to half width to make room. It has a new icon: a written page with a stopwatch.
- **Picker:** a short intro and three choices: One passage (P), 30 seconds (3), 60 seconds (6), plus Back. Each visit starts on the next passage.
- **During the test:** Esc goes back to the picker. The key that started the test isn't typed into it. Typing makes the game's usual key and error sounds.
- **Result card:**
  - Enter brings another passage, R tries the same one again, and M goes to the menu. These shortcuts wait a moment after the test ends, so stray typing can't trigger them.
  - "Try this one again" and "Main menu" can also be clicked.
  - Screen readers hear the result.

**Behind the scenes**
- Fair Copy now draws on the game's own canvas from a new `src/fairCopySession.ts`. While it's open, it takes over the keyboard from the game. The old separate prototype file is deleted.
- I added release 2.23.0 ("New: Fair Copy, a typing-speed test…") and bumped the version in `package.json`. That's the project's rule for anything players notice.
- The `?fairCopy=passage|30|60` dev link still works. The `&theme=night` part doesn't any more; night mode now comes from Settings, like the rest of the game.

**Not done yet**
- Results aren't saved, so there are no personal bests.
- The Fair Copy sticker shelf you asked for isn't built.

Both need a save-format change, so they'd be a follow-up.

*Quick replies: “Commit and merge” → “Push and tag”*

## 🧑 Prompt

> add the Fair Copy sticker shelf

*Claude ran 10 commands, made 5 other tool calls.*

### 🤖 Claude

Fair Copy now has its own shelf in the sticker book, with six stickers in a new teal. It's on branch `feat/fair-copy-stickers` as release 2.24.0 and isn't committed. Checks (454 tests) and the production build pass.

| Sticker | How to earn it |
|---|---|
| 📝 First Draft | Finish any Fair Copy test |
| ✒️ Neat as Print | Copy out a whole passage without a single wrong key (fixed mistakes count too) |
| 🖊️ Copyist | Type 40 words a minute |
| 🕊️ Swift Quill | Type 60 words a minute |
| 🗞️ Printing Press | Type 80 words a minute |
| ⏰ Beat the Bell | Finish a 60-second test with no mistakes left in |

**Choices I made:**
- **Speeds:** the speed stickers use net speed, so mistakes left in count against you. They're set higher than the game's own speed stickers (30/50/70) because a test is nothing but typing. A test also has to have at least 60 characters typed for its speed to count, the same minimum the game's speed stickers use.
- **Stickers only:** they're awarded when a test ends, through the same system as the game's stickers. So the save format doesn't change and there's no migration.
- **Left out:** a "copy every passage" sticker would need saved progress, and with only three passages it's thin. It's worth adding along with the bigger passage library.

**Tried in the browser:** a clean 85 WPM passage earned five stickers at once, shown together in the usual toast, and the sticker book now reads "5 of 34 collected", with Beat the Bell still to earn. I've sent screenshots of the toast and the new shelf, and noted all this in the hand-over note.

*Quick replies: “Commit and merge” → “Push and tag”*

## 🧑 Prompt

> work on the results save feature

*Claude ran 10 commands, made 5 other tool calls.*

### 🤖 Claude

Fair Copy now saves results. It's on branch `feat/fair-copy-bests` as release 2.25.0 and isn't committed. Checks (457 tests) and the production build pass, and I've sent four screenshots.

**What players see**
- **Result card**, under the big WPM number, one of three things:
  - "Your first best!" or "New best! (was 80 WPM)" in a yellow highlighter pill, like the news on the game's own cards.
  - "Your best: 80 WPM" in quiet text when the run didn't beat it.
- **Picker:** each choice's detail line gets its best added, for example "Copy it out to the last full stop · Best: 103 WPM". Kinds of test you haven't done yet show nothing.

**How it's saved**
- The save keeps one best per kind of test (whole passage, 30 seconds, 60 seconds), plus a count of finished tests. Each best holds net WPM, accuracy and the date.
- A best only counts if it's faster in net WPM. A zero never counts.
- The save format goes up to version 14, as the project's rules ask. Older saves start with no bests. Imported saves are checked: unknown test kinds and impossible numbers are dropped.
- Tests cover the version upgrade, the import checks and the best-keeping rule.

**Tried in the browser:** the preview's existing save upgraded from version 13 to 14 on load. Three runs at 60, 80 and 46 WPM gave the first-best pill, a new best of 80, and "Your best: 80 WPM", in that order. A fourth run at 103 WPM showed "New best! (was 80 WPM)", and the picker then showed "Best: 103 WPM".

**Left out:** there's no history of past results, only the bests. The "copy every passage" sticker could now be added on top of this save. Both are easy follow-ups if you want them.

*Quick replies: “Commit and merge” → “Push and tag”*

## 🧑 Prompt

> add the copy every passage sticker

*Claude ran 4 commands, made 3 other tool calls.*

### 🤖 Claude

I've added the Bookworm sticker 📚 to the Fair Copy shelf: "Copy out every passage in Fair Copy." It's on branch `feat/fair-copy-bookworm` as release 2.26.0 and isn't committed. Checks (460 tests) and the production build pass.

**What counts as copied**
- A passage counts once you finish it in a whole-passage test, even with mistakes left in.
- Timed tests don't count, because they stop at the bell rather than at the end of a passage.
- The sticker checks against the current passage list. Once the bigger passage library lands, Bookworm will want all of those too. A player who already has the sticker keeps it.

**How it's saved**
- The save now also keeps a list of the passages you've copied out, so the save format goes up to version 15, with a migration.
- That list starts empty for everyone, including players who copied passages before this release, because nothing kept track of them until now.
- Imported saves keep only passage names the game knows, without repeats.
- Tests cover the sticker rule, the upgrade from version 14 (bests are kept) and the import checks.

**Tried in the browser:** the preview's save upgraded from version 14 to 15. After each of the three passages the list grew by one, and the "New sticker! Bookworm" toast appeared after the third. I've sent a screenshot of the toast.

*Quick reply: “Commit and merge”*
