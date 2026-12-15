# Next Milestone

Claude Code session started 2026-12-11. 6 prompts, 4 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Next Milestone

### ❓ Claude asked

- Milestone 56 (Course loose ends) shipped as 2.62.0, and REQUIREMENTS.md doesn't define milestone 57 yet. Which should milestone 57 be?
  - Promote hidden features
  - Player feedback
  - The Snob's unlock thresholds
  - Hands picture edit

**Answer:** Your questions have been answered: "Milestone 56 (Course loose ends) shipped as 2.62.0, and REQUIREMENTS.md doesn't define milestone 57 yet. Which should milestone 57 be?"="Promote hidden features". You can now continue with these answers in mind.

### ❓ Claude asked

- Where should hidden features be pointed out to players?
  - One-line note after a chapter (Recommended)
  - A 'Did you know?' line on the main menu
  - Both
- When an expert takes up a new layout for fun (say Dvorak), what happens to their Learn to Type progress?
  - Suggest a new player (Recommended)
  - Progress per layout
  - Keep as today
- Should the game spot when the computer's keyboard doesn't match the picked layout?
  - Yes, with a gentle note (Recommended)
  - No, just explain it
- The Snob is a secret goal above Expert. Should milestone 57 hint that it exists?
  - Keep it secret (Recommended)
  - Tease it

**Answer:** Your questions have been answered: "Where should hidden features be pointed out to players?"="Both", "When an expert takes up a new layout for fun (say Dvorak), what happens to their Learn to Type progress?"="Suggest a new player (Recommended)", "Should the game spot when the computer's keyboard doesn't match the picked layout?"="Yes, with a gentle note (Recommended)", "The Snob is a secret goal above Expert. Should milestone 57 hint that it exists?"="Keep it secret (Recommended)". You can now continue with these answers in mind.

*Claude changed 2 files, ran 10 commands.*

### 🤖 Claude

Milestone 57 is **Hidden features**. I've written it up in [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) under "Hidden features (milestone 57)", on a new branch `feat/m57-hidden-features`. Only that document has changed so far, and nothing is committed.

**What it does, from your answers:**
- **Two gentle places.** A one-line note on a chapter's end card (at most one per chapter), and a "Did you know?" line on the main menu. Each names a feature and opens the right setting. Each feature is shown only once, and "Show a tip" turns both off.
- **The features named:**
  - Turning powers off: after a Free Play chapter on Hard or Expert.
  - Learning another layout: once Learn to Type is finished, or after a Free Play chapter on Expert.
  - "My layout isn't here": on the menu line only.
- **The Snob stays secret.**
- **Learning a layout for fun** offers to make a new player for it, such as "Sam · Dvorak". That player starts Learn to Type at chapter 1, and the player's own progress stays as it is. The card also says the computer's keyboard has to be switched too.
- **Mismatch note.** If the keys arriving look like another layout's characters, a note says so once a visit. It offers to switch the computer or pick that layout in the game.
- **Layout request.** A quiet link under the layout picker opens a GitHub issue already filled in, using a new issue template. The game itself sends nothing.

It's built in four parts:
1. **57a:** the layout-request link and the mismatch note.
2. **57b:** the chapter-card note and the save change (save version 30).
3. **57c:** the menu line and the "learn another layout" card.
4. **57d:** release, docs and snapshots.

I also saved these decisions to memory. Separately, the untracked `hands-edit.svg` in the repo root is still there; I left it alone.

Shall I start building 57a?

## 🧑 Prompt

> Start 57a

*Claude changed 2 files, ran 29 commands, made 25 other tool calls.*

### 🤖 Claude

57a is built on `feat/m57-hidden-features`, not committed yet. `npm run check` and `npm run build` pass, and I tested both features in the browser.

**My layout isn't here**
- A quiet link now sits under the layout list in Settings and in the welcome's "Change it" lists. It's in the ink colour with a red underline, like the other quiet links.
- It opens GitHub's new-issue page in a new tab, using a new template, [layout_request.yml](.github/ISSUE_TEMPLATE/layout_request.yml). The "What you use in Inky Keys now" field is filled in, for example `dvorak, words in en, Mac`. That always matches the layout ticked at the moment of clicking.
- It's only a link, so the game sends nothing.
- The template only works on GitHub once it's on `main`, so the link leads nowhere useful until then.

**The mismatch note**
- The rules are in [layoutMismatch.ts](src/core/layoutMismatch.ts), with tests.
- Each key typed counts towards another layout when that layout explains the character on that physical key and the player's picked layout doesn't. Six such keys in a row (`GAME_CONFIG.layoutMismatch.keys`) bring the note. A key only the picked layout explains starts the count again. Keys both layouts type the same, and accented letters from dead keys, count for nothing.
- It only watches solo play, and shows at most once a visit.
- It pauses the page and says, for example, "Your computer is typing Dvorak", with two choices:
  - **Play with Dvorak** goes back to the menu and switches the player's layout, with a short "Keyboard: Dvorak" note in the corner. The page in progress is dropped, because layouts can only change from the menu.
  - **Keep US QWERTY** (also Escape) resumes the page.

The French and Spanish strings are my own drafts. They join the others waiting for a native speaker.

Shall I commit 57a?

*Quick reply: “Commit”*

## 🧑 Prompt

> Start 57b

*Claude ran 21 commands, made 21 other tool calls.*

### 🤖 Claude

57b is built on `feat/m57-hidden-features`, not committed yet. `npm run check` (1032 tests) and `npm run build` pass, and I tried both notes in the browser.

**When a note shows** (rules in [discoveries.ts](src/core/discoveries.ts), with tests):
- At most one note, only when a chapter's last page clears.
- Only in solo play, and only with "Show a tip" on.
- Each feature is named once per player, and never if the player has already used it.
- **Powers off:** after a Free Play chapter on Hard or Expert, while powers are on.
- **Another layout:** after a Free Play chapter on Expert, or any chapter once Learn to Type is finished.
- There's no note on a card that's already showing "Ready for more?", so the card only asks one thing.

**On the card**, the note is a yellow chip ("Want a plainer game? Powers can be turned off.") with a button next to Next chapter. **S** on the keyboard does the same as the button:
- **Settings (S)** opens Settings › Help & hints over the card. Switching a power off, there or any other time, counts as found.
- **Show me (S)** goes back to the menu with Settings open on Language & keyboard. The next page is already saved. Layouts can't change while a page's card is up. 57c replaces this with the "learn another layout" card.

**Save version 30:** the new `discoveries` field holds which features were named, which were used, and whether the player ever changed layout. That last part is for 57c's menu line, so 57c needs no further save change. My Dvorak save from earlier testing moved to version 30 with nothing named.

One detail in the screenshots: "Know your keys by heart? Try learning another layout." is long enough that the chip shrinks its text a little. It's readable, but a shorter line would avoid that.

The new French and Spanish lines are drafts, like 57a's.

Shall I commit 57b?

## 🧑 Prompt

> Commit 57b

*Claude ran 2 commands.*

### 🤖 Claude

I committed 57b as `0e0af23` on `feat/m57-hidden-features`, after 57a. Nothing is pushed.

The commit includes the updated transcript. I checked it first: no emails, tokens or home paths. `hands-edit.svg` is still left out.

Next is 57c: the "Did you know?" line on the main menu, and the "learn another layout" card with "Make a player for it".

## 🧑 Prompt

> Start 57c

*Claude changed 1 file, ran 23 commands, made 14 other tool calls.*

### 🤖 Claude

57c is built on `feat/m57-hidden-features`, not committed yet. `npm run check` (1036 tests) and `npm run build` pass, and I went through all of it in the browser. There's no save change: 57b's field already covers it.

**"Did you know?" line on the main menu**
- It's one highlighted line under the tiles, with **Show me** and a quiet **×**. Either one counts the feature as named, so the line moves on to the next.
- What it names, depending on what the player has done (`menuDiscovery`, with tests):
  - **Powers off:** once they've played Hard or Expert with powers on. Show me opens Settings › Help & hints.
  - **Another layout:** once they've played Expert or finished the course. Show me opens the new card.
  - **Layout request:** once they've changed layout. Show me opens Settings › Language & keyboard, where the link is.
- In the browser, × on "powers off" brought up "another layout", and that one's Show me opened the card. Once that was used, the line moved on to the layout request.

**"Learn another layout" card** (`src/ui/anotherLayout.ts`)
- It offers every other layout, with Dvorak and Colemak first, and says which player it will make.
- It shows how to switch the computer's keyboard: the Mac steps on a Mac, Windows and Chromebook steps otherwise. The layout request link is there too.
- **Make a player for it** made "Player 1 · Colemak". The new player is on Colemak, starts Learn to Type at chapter 1, and keeps the words language, tips already seen and power switches. A corner note says to switch the computer's keyboard. The name gets shortened before the layout does, to fit 20 characters.
- The original player was left on Dvorak with their progress as it was. Only the feature was noted as used.
- The chapter card's "Show me" (from 57b) now opens this card from the menu.

**Before you rely on it:**
- I wrote the menu paths for switching keyboards from memory: macOS System Settings › Keyboard › Text Input, Windows › Time & language. Neither was checked against a real machine, so they're worth a glance.
- The French and Spanish strings are drafts, like before.

Shall I commit 57c?

*Quick reply: “Commit”*

## 🧑 Prompt

> Start 57d

*Claude ran 22 commands, made 7 other tool calls.*

### 🤖 Claude

57d is ready on `feat/m57-hidden-features`, not committed yet. `npm run check` (1036 tests) and `npm run build` pass.

- **Release 2.63.0:** a new entry in `src/core/releases.ts` with four player notes:
  - the "Did you know?" hints
  - learning another layout as a new player
  - the mismatch note
  - "My layout isn't here"

  `package.json` and `package-lock.json` are bumped to 2.63.0.
- **How to play** (English, French and Spanish site pages): one line saying powers can be turned off in Settings › Help & hints, and a short paragraph on learning a layout for fun, matching the computer's keyboard, and asking for a missing layout. The French and Spanish lines are drafts, like the others.
- **Snapshots:**
  - The tour has a new `hidden` part, so later milestones capture the four new screens: the menu line, the learn-another-layout card, the chapter card's note and the mismatch note.
  - The full `m57` run and the `latest` run both finished cleanly. I kept only the four shots the progression README uses in `docs/progression/m57/`, and `latest/` is refreshed (51 files).
  - The README has an M57 section, and its instructions now say `m57`.
  - Side by side has no new column, since the menu line only shows for some players.
- **Small fix from the snapshots:** on the menu line, "Show me" and × now stay together instead of × dropping onto its own line.

Still to do, each when you ask: commit (with the transcript), fast-forward merge into `main`, delete the branch, and run `npm run release:tag` on `main`. Nothing gets pushed.

Shall I commit 57d and merge the branch into `main`?

*Quick replies: “Commit and merge” → “Push both”*
