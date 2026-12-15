# Menu redesign and content streamlining

Claude Code session started 2026-11-18. 6 prompts, 8 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Let's start another round of improvements and bug fixes, but this time when you make a visual change, I want you do first get approval for the plan, but then also when you prototype and implement that plan, ask for approval so I can make tweaks before the end of the milestone.
>
> Visual Improvements:
>
> * I want to restructure the main menu to use a tile grid with each tile getting an "on theme" icon as well.
>    * First row: The continue tile which will take up the whole width and will be hidden initially as it already is
>    * Second row: This will have the Free Write and Daily Page
>    * Third row: The apprentice button will take up the whole row
>    * Fourth row: The Desk and Sticker Book should go here
>    * Remaining: Find a logical way to group them and even consider more than 2 to a row with smaller logic icons.
>    * Please confirm the design with me.
> * Remove all the red circles from the "Your Keys" section of the how to play menu. It's too clustered and looks bad.
> * Let's go through each of the menus and just reduce the amount of text overall. There's way too much text and less visuals like icons or grids.
>    * For example, on the Page Complete popup, there is so much text, but i'd like it to be a series of grid boxes that each have a title like "Score" and then the content is the score. Or WPM, accuracy, Points, best run, etc.
>
>
> Content Improvements:
>
> * Remove the additional levels of content filtering from the game and from the profile selection. I just want the safest level to be applied by default everywhere
> * On the Type Case selector lets drastically reduce the number of presets and groups. It's too much. Let's just keep Apprentice Preset, Home Row, Home + Top Row, All Lowercase letters, All letters including uppercase, Sentences, Numbers, Number row symbols, All symbols, and then everything. On top of that, the Space bar should be included by default as part of EVERY preset except for the apprentice track which will introduce it at its own time.
> * Let's refine the squid boss. It's not intuitive that the boss can't be attacked until the tentacles are destroyed first. It's also not obvious that the tentacles are attached to the boss. Let's make it obvious that the tentacles are protecting the boss someone and that each time a tentacle is destroyed the protection is partially removed. Let's also make sure that the tentacles are actually attached to the squid.
> * Let's completely remove the feature to share an image. There's not a good use for it and copying and pasting the text with the challenge link is way more useful.
>
>
> Bug fixes:
>
> * Double check the keyboard shortcuts for menu items, because in certain cases they either didn't work, or didn't go to the menu I expected.
> * On the share sheet, when you go to copy and paste it sometimes copies the entire text twice or in the case of the image it copies the image twice. This may have happened after I checked the box to add my name to the shared content.

### ❓ Claude asked

- Main menu: rows 1–4 will follow your spec. Five items are left: Word lists, Settings, Manage saves, How to play and About. How should I group them?
  - 3 + 2 small tiles (Recommended)
  - One row of 5 mini tiles
  - Two rows of 3 (incl. player)
- Squid boss: how should it show that the tentacles are protecting the body?
  - Ink bubble that cracks (Recommended)
  - Arms wrap the body
  - Pips + tether lines
- What style should the menu tile icons use?
  - Hand-drawn ink SVG (Recommended)
  - Emoji

**Answer:** Your questions have been answered: "Main menu: rows 1–4 will follow your spec. Five items are left: Word lists, Settings, Manage saves, How to play and About. How should I group them?"="3 + 2 small tiles (Recommended)" selected preview:
> ┌───────────── Continue ─────────────┐
> ├──── Free Write ──┬── Daily Page ────┤
> ├──────────── Apprentice ────────────┤
> ├────── Desk ──────┬── Sticker Book ──┤
> ├─ Word lists ┬ How to play ┬ Settings┤
> ├──── Saves ──────┴──── About ───────┤, "Squid boss: how should it show that the tentacles are protecting the body?"="Ink bubble that cracks (Recommended)" selected preview:
>    ~~~~~(tentacle 'mop')
>   /
>  (( O_O ))  ← bubble, 3 segments
>   \        body word greyed + 🔒
>    ~~~~~(tentacle 'ink')
>
> Tentacle typed → its arm snaps,
> one bubble segment shatters., "What style should the menu tile icons use?"="Hand-drawn ink SVG (Recommended)" selected preview:
> Inline SVG, stroke = ink colour,
> slight wobble, red-pen accent.
> Recolours for the contrast and night themes.. You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Milestone 24: Tidy-up round (2.14.0)

## Context
A round of polish from playtesting:
- The menus are text-heavy, and the main menu is a flat list.
- The word-filter levels and the many Type Case presets add choices nobody needs.
- The squid boss's protection rule isn't readable on screen.
- The share picture adds little.
- Two bugs: keyboard shortcuts misfire, and the share copy sometimes duplicates.

**Approval rule for this milestone:** every visual change stops twice for your approval:
1. this plan;
2. a working prototype in the browser (with a screenshot) before I finish and polish it.

Non-visual changes go straight through.

Branch: `feat/m24-tidy-up`. Release entry plus version bump to 2.14.0. Snapshots `m24` and `latest` at the end.

---

## Part A: Non-visual changes (done first, no checkpoint)

### A1. One word filter (always "family")
- `src/content/contentFilter.ts`: keep only the family level. Remove the level type, `LEVEL_ALLOWS` and the olderKids/grownUps groups. All blocked terms are always blocked.
- `src/content/en/index.ts` and `scripts/build-words.ts`: build only the family list and drop `levels` from `words.json`. That shrinks the bundle.
- `src/storage/schema.ts`: `SAVE_VERSION` 11. Migration 10→11 drops `contentLevel`. Remove it from `SaveData`, `defaultSave` and `sanitize`. Update `schema.test.ts`.
- `src/main.ts`:
  - Remove `contentLevel` uses (:238, 241, 513, 618, plus `playerLevels`, `setContentLevel`, the `savePlayer` param and the players hook).
- `src/ui/menu.ts`:
  - Remove `wordFilter()`, `GrownUpCheck`, and the edit-state fields.
  - Remove the `filter.*` i18n keys and `.menu-filter*` / `.menu-grown-up*` CSS.
- Update `pack.test.ts`, README.md:52–58 and REQUIREMENTS.md.

### A2. Fewer Type Case presets; space in every preset
- `src/core/keySelection.ts` `builtInPresets`, final list in this order:
  1. Apprentice (unchanged: space arrives at its own chapter)
  2. Home row
  3. Home + top row
  4. All lowercase
  5. All letters (lower + upper)
  6. Sentences
  7. Numbers
  8. Number-row symbols
  9. All symbols (symbols + shifted symbols)
  10. Everything

  Every one except Apprentice includes `' '`.
- Removed presets: `homeRowPlus`, `lettersCapitalsSpace` (merged into All letters), `leftHand`, `rightHand`, `code`.
- Groups (`REGIONS`): cut to Lowercase, Uppercase, Digits, Symbols (merged with shifted symbols) and Space. Drop the row and hand groups.
- `DEFAULT_KEYS` equals the new All letters.
- No save migration is needed: built-in preset ids are never saved. Old selections just show as "Custom".
- Update `keySelection.test.ts` and the `preset.*` / `region.*` i18n keys.

### A3. Remove the share picture
- Delete `src/ui/shareCard.ts`.
- `main.ts`: remove the import and the `onShareImage` hook (:79, :980–994).
- `menu.ts`: remove the hook type (:212) and the button (:891–903).
- i18n: remove `daily.shareImage*`, `daily.image*` and `shareCard.*`.
- Docs: PRIVACY.md:29/33 and REQUIREMENTS.md:282. Keep the old release note as history.

### A4. Bug: share copy duplicates
- Reproduce in the browser first: Daily Page, tick "add my name", Copy, then read the clipboard.
- Look for:
  - text built twice (the name line plus the body repeating);
  - the textarea select fallback plus a manual ⌘C;
  - a link unfurl that repeats the first line.
- Fix the actual cause and add a unit test on `dailyShareText` (signed and unsigned).

### A5. Bug: keyboard shortcuts
Known issues to fix:
- **Title focus:** no item has `data-autofocus`, so Enter opens Players. Autofocus Continue, or Free Write when Continue is hidden.
- **Pause menu:** letters (r/f/s/q) fire from carried-over typing. Ignore shortcut letters for about 400ms after a menu screen opens; Esc and arrows are not affected. The number goes in `config.ts`.
- **Daily checkbox:** with the "sign" checkbox focused, c/p and arrows do nothing. Only skip text inputs.
- **Lost focus:** the listener is on the menu root, so keys are lost when focus drops to `body`. Listen on `document` while the menu is visible.
- **Hard-coded label:** the player button's "U" label is hard-coded. Derive it from `data-key`.
- **Missing docs:** add the 1/2/3 powers and R/M card keys to How to play's Controls.

Then walk every screen in the browser, pressing each shown key, and report a key → destination table.

---

## Part B: Visual changes (prototype → your approval → finish)

### B1. Main menu tile grid *(checkpoint)*
- `title()` in `src/ui/menu.ts:375` becomes a CSS grid (`.menu-tiles`, 6 columns so rows can be 1, 2 or 3 wide):
  - Row 1: Continue (full width, hidden as now)
  - Row 2: Free Write | Daily Page
  - Row 3: Apprentice (full width)
  - Row 4: Desk | Sticker Book
  - Row 5: Word lists | How to play | Settings (smaller tiles)
  - Row 6: Saves | About (smaller)
- Each tile: an icon on top, a short label, and the shortcut `kbd` in the corner. Remove the `.menu-detail` sentences. Continue keeps a one-line detail ("Page 3, Chapter 2").
- Icons: new `src/ui/icons.ts` with hand-drawn inline SVG line icons (`stroke="currentColor"`, red-pen accent via a CSS var), so they follow the classic/contrast/night themes:
  - quill (Free Write)
  - calendar page (Daily)
  - mortarboard (Apprentice)
  - desk lamp (Desk)
  - star sticker (Sticker Book)
  - continue arrow / bookmark
  - list (Word lists)
  - question mark (How to play)
  - gear (Settings)
  - floppy/box (Saves)
  - "i" (About)
- Narrow screens: collapse to 2 columns.
- Keyboard: arrows move between tiles in reading order (current behaviour).

### B2. How to play, "Your keys" *(checkpoint)*
- `src/render/handsArt.ts:226–231`: add an option to skip the red target rings, the filled circles and the dashed finger arrows. The How to play picture passes it. Keys keep only the finger-colour fill.

### B3. Page Complete as a stat grid *(checkpoint)*
- `src/render/overlay.ts` (Pixi card, `pageCleared` :142–173, layout :390–455).
- Replace the body text lines with a grid of small boxes, each with a label over a big value:
  - Score
  - WPM
  - Accuracy
  - Points
  - Best run
  - Mistakes
- Boxes whose value is empty are skipped.
- The grade stamp and stars stay.
- Extra lines (new best, mastered, level up, sticker, shield earned) become a row of compact chips under the grid.
- "Keys to watch" and the teacher's note stay as short lines.
- Apply the same box style to Game Over and Notebook Complete.
- The values move into a structured `stats` field on the overlay content, kept separate from the text, so it stays testable.

### B4. Text trim across menus *(checkpoint, one batch)*
Per screen, cut copy to labels, icons and grids:
- **How to play**: section paragraphs become an icon plus one line each. Controls become a kbd grid.
- **About**: three paragraphs become one line plus links.
- **Saves**: short labels; move the privacy text behind a "Why?" disclosure.
- **Settings**: drop help lines that only repeat the label.
- **Word lists**: one-line intro.
- **Daily**: the status line becomes tiles (already partly done).
- **Stickers**: show the "how to get it" text on hover or focus only.
- **Briefing / What's new**: lighter trims.

The prototype shows before/after screenshots of each screen. Strings are edited in `src/i18n/en.ts`.

### B5. Squid boss: tentacles visibly protect the body *(checkpoint)*

Core (`src/core/bosses.ts`):
- Tentacles hold a fixed offset from the body: their `x` follows `body.x` each step, so they stay attached as it moves.
- Lane offsets move closer (±1, ±2 first) so the arms are short.
- Expose `guardsLeft(world, body)`, a pure helper that the renderer reads.
- Tests: tentacles keep their offset while moving; the guard count drops as tentacles are destroyed.

Render (`src/render/creatures/blotling.ts`, `renderer.ts`):
- **Arms:** curved, tapering ink arms are drawn from the body's edge to each living tentacle, read via `partOf`.
- **Bubble:** the body sits in an ink bubble drawn as N arc segments, one per tentacle originally spawned.
- **Tentacle destroyed:** its arm snaps (a short splatter) and one bubble segment shatters.
- **Body word:** greyed, with a small lock glyph, while any guard remains. When the last segment breaks, a pop effect plays and the word switches to normal ink.
- Reduced motion: no shatter animation, the segments simply disappear.
- Update the squid tutorial and How to play line to match ("Break the tentacles to pop its bubble").

---

## Order of work
1. Part A (A1–A5): run `npm run check` after each.
2. B1 prototype, then checkpoint.
3. B2 + B3 prototypes, then checkpoint.
4. B5 prototype, then checkpoint.
5. B4 trims, then checkpoint.
6. Polish whatever you asked to change.
7. Release entry and snapshots.

## Files touched (main)
- Menu, Type Case and save code:
  - `src/ui/menu.ts`, `src/ui/menu.css`
  - new `src/ui/icons.ts`
  - `src/ui/typeCase.ts`
  - `src/core/keySelection.ts`
  - `src/storage/schema.ts`
- Content and boss rules:
  - `src/content/contentFilter.ts`, `src/content/en/index.ts`, `scripts/build-words.ts`
  - `src/core/bosses.ts`, `src/core/config.ts`
- Rendering:
  - `src/render/overlay.ts`, `src/render/handsArt.ts`
  - `src/render/creatures/blotling.ts`, `src/render/renderer.ts`
- App wiring and strings:
  - `src/main.ts`
  - `src/i18n/en.ts`
  - `src/core/releases.ts`, `package.json`
- Docs:
  - `PRIVACY.md`, `README.md`, `docs/REQUIREMENTS.md`, `docs/progression/README.md`

## Verification
- `npm run check` and `npm run build` pass.
- `npm run dev` in the browser pane:
  - Main menu grid in all three themes and at mobile width.
  - Each shortcut key on each screen.
  - How to play hands picture.
  - Page Complete card after a page.
  - Squid boss: use a dev or debug spawn if one exists, otherwise play to it.
  - Daily copy with and without a name, with the clipboard read back.
  - Type Case preset list.
  - A player's add/edit screen with no filter section.
- An old v10 save loads (migration test, plus manual import of an exported save).
- Run `npm run snapshots -- m24` and `-- latest`, and add the section to `docs/progression/README.md`.


</details>

<details><summary><strong>📋 Plan for approval</strong></summary>

# Milestone 24: Tidy-up round (2.14.0)

## Context
A round of polish from playtesting:
- The menus are text-heavy, and the main menu is a flat list.
- The word-filter levels and the many Type Case presets add choices nobody needs.
- The squid boss's protection rule isn't readable on screen.
- The share picture adds little.
- Two bugs: keyboard shortcuts misfire, and the share copy sometimes duplicates.

**Approval rule for this milestone:** every visual change stops twice for your approval:
1. this plan;
2. a working prototype in the browser (with a screenshot) before I finish and polish it.

Non-visual changes go straight through.

Branch: `feat/m24-tidy-up`. Release entry plus version bump to 2.14.0. Snapshots `m24` and `latest` at the end.

---

## Part A: Non-visual changes (done first, no checkpoint)

### A1. One word filter (always "family")
- `src/content/contentFilter.ts`: keep only the family level. Remove the level type, `LEVEL_ALLOWS` and the olderKids/grownUps groups. All blocked terms are always blocked.
- `src/content/en/index.ts` and `scripts/build-words.ts`: build only the family list and drop `levels` from `words.json`. That shrinks the bundle.
- `src/storage/schema.ts`: `SAVE_VERSION` 11. Migration 10→11 drops `contentLevel`. Remove it from `SaveData`, `defaultSave` and `sanitize`. Update `schema.test.ts`.
- `src/main.ts`:
  - Remove `contentLevel` uses (:238, 241, 513, 618, plus `playerLevels`, `setContentLevel`, the `savePlayer` param and the players hook).
- `src/ui/menu.ts`:
  - Remove `wordFilter()`, `GrownUpCheck`, and the edit-state fields.
  - Remove the `filter.*` i18n keys and `.menu-filter*` / `.menu-grown-up*` CSS.
- Update `pack.test.ts`, README.md:52–58 and REQUIREMENTS.md.

### A2. Fewer Type Case presets; space in every preset
- `src/core/keySelection.ts` `builtInPresets`, final list in this order:
  1. Apprentice (unchanged: space arrives at its own chapter)
  2. Home row
  3. Home + top row
  4. All lowercase
  5. All letters (lower + upper)
  6. Sentences
  7. Numbers
  8. Number-row symbols
  9. All symbols (symbols + shifted symbols)
  10. Everything

  Every one except Apprentice includes `' '`.
- Removed presets: `homeRowPlus`, `lettersCapitalsSpace` (merged into All letters), `leftHand`, `rightHand`, `code`.
- Groups (`REGIONS`): cut to Lowercase, Uppercase, Digits, Symbols (merged with shifted symbols) and Space. Drop the row and hand groups.
- `DEFAULT_KEYS` equals the new All letters.
- No save migration is needed: built-in preset ids are never saved. Old selections just show as "Custom".
- Update `keySelection.test.ts` and the `preset.*` / `region.*` i18n keys.

### A3. Remove the share picture
- Delete `src/ui/shareCard.ts`.
- `main.ts`: remove the import and the `onShareImage` hook (:79, :980–994).
- `menu.ts`: remove the hook type (:212) and the button (:891–903).
- i18n: remove `daily.shareImage*`, `daily.image*` and `shareCard.*`.
- Docs: PRIVACY.md:29/33 and REQUIREMENTS.md:282. Keep the old release note as history.

### A4. Bug: share copy duplicates
- Reproduce in the browser first: Daily Page, tick "add my name", Copy, then read the clipboard.
- Look for:
  - text built twice (the name line plus the body repeating);
  - the textarea select fallback plus a manual ⌘C;
  - a link unfurl that repeats the first line.
- Fix the actual cause and add a unit test on `dailyShareText` (signed and unsigned).

### A5. Bug: keyboard shortcuts
Known issues to fix:
- **Title focus:** no item has `data-autofocus`, so Enter opens Players. Autofocus Continue, or Free Write when Continue is hidden.
- **Pause menu:** letters (r/f/s/q) fire from carried-over typing. Ignore shortcut letters for about 400ms after a menu screen opens; Esc and arrows are not affected. The number goes in `config.ts`.
- **Daily checkbox:** with the "sign" checkbox focused, c/p and arrows do nothing. Only skip text inputs.
- **Lost focus:** the listener is on the menu root, so keys are lost when focus drops to `body`. Listen on `document` while the menu is visible.
- **Hard-coded label:** the player button's "U" label is hard-coded. Derive it from `data-key`.
- **Missing docs:** add the 1/2/3 powers and R/M card keys to How to play's Controls.

Then walk every screen in the browser, pressing each shown key, and report a key → destination table.

---

## Part B: Visual changes (prototype → your approval → finish)

### B1. Main menu tile grid *(checkpoint)*
- `title()` in `src/ui/menu.ts:375` becomes a CSS grid (`.menu-tiles`, 6 columns so rows can be 1, 2 or 3 wide):
  - Row 1: Continue (full width, hidden as now)
  - Row 2: Free Write | Daily Page
  - Row 3: Apprentice (full width)
  - Row 4: Desk | Sticker Book
  - Row 5: Word lists | How to play | Settings (smaller tiles)
  - Row 6: Saves | About (smaller)
- Each tile: an icon on top, a short label, and the shortcut `kbd` in the corner. Remove the `.menu-detail` sentences. Continue keeps a one-line detail ("Page 3, Chapter 2").
- Icons: new `src/ui/icons.ts` with hand-drawn inline SVG line icons (`stroke="currentColor"`, red-pen accent via a CSS var), so they follow the classic/contrast/night themes:
  - quill (Free Write)
  - calendar page (Daily)
  - mortarboard (Apprentice)
  - desk lamp (Desk)
  - star sticker (Sticker Book)
  - continue arrow / bookmark
  - list (Word lists)
  - question mark (How to play)
  - gear (Settings)
  - floppy/box (Saves)
  - "i" (About)
- Narrow screens: collapse to 2 columns.
- Keyboard: arrows move between tiles in reading order (current behaviour).

### B2. How to play, "Your keys" *(checkpoint)*
- `src/render/handsArt.ts:226–231`: add an option to skip the red target rings, the filled circles and the dashed finger arrows. The How to play picture passes it. Keys keep only the finger-colour fill.

### B3. Page Complete as a stat grid *(checkpoint)*
- `src/render/overlay.ts` (Pixi card, `pageCleared` :142–173, layout :390–455).
- Replace the body text lines with a grid of small boxes, each with a label over a big value:
  - Score
  - WPM
  - Accuracy
  - Points
  - Best run
  - Mistakes
- Boxes whose value is empty are skipped.
- The grade stamp and stars stay.
- Extra lines (new best, mastered, level up, sticker, shield earned) become a row of compact chips under the grid.
- "Keys to watch" and the teacher's note stay as short lines.
- Apply the same box style to Game Over and Notebook Complete.
- The values move into a structured `stats` field on the overlay content, kept separate from the text, so it stays testable.

### B4. Text trim across menus *(checkpoint, one batch)*
Per screen, cut copy to labels, icons and grids:
- **How to play**: section paragraphs become an icon plus one line each. Controls become a kbd grid.
- **About**: three paragraphs become one line plus links.
- **Saves**: short labels; move the privacy text behind a "Why?" disclosure.
- **Settings**: drop help lines that only repeat the label.
- **Word lists**: one-line intro.
- **Daily**: the status line becomes tiles (already partly done).
- **Stickers**: show the "how to get it" text on hover or focus only.
- **Briefing / What's new**: lighter trims.

The prototype shows before/after screenshots of each screen. Strings are edited in `src/i18n/en.ts`.

### B5. Squid boss: tentacles visibly protect the body *(checkpoint)*

Core (`src/core/bosses.ts`):
- Tentacles hold a fixed offset from the body: their `x` follows `body.x` each step, so they stay attached as it moves.
- Lane offsets move closer (±1, ±2 first) so the arms are short.
- Expose `guardsLeft(world, body)`, a pure helper that the renderer reads.
- Tests: tentacles keep their offset while moving; the guard count drops as tentacles are destroyed.

Render (`src/render/creatures/blotling.ts`, `renderer.ts`):
- **Arms:** curved, tapering ink arms are drawn from the body's edge to each living tentacle, read via `partOf`.
- **Bubble:** the body sits in an ink bubble drawn as N arc segments, one per tentacle originally spawned.
- **Tentacle destroyed:** its arm snaps (a short splatter) and one bubble segment shatters.
- **Body word:** greyed, with a small lock glyph, while any guard remains. When the last segment breaks, a pop effect plays and the word switches to normal ink.
- Reduced motion: no shatter animation, the segments simply disappear.
- Update the squid tutorial and How to play line to match ("Break the tentacles to pop its bubble").

---

## Order of work
1. Part A (A1–A5): run `npm run check` after each.
2. B1 prototype, then checkpoint.
3. B2 + B3 prototypes, then checkpoint.
4. B5 prototype, then checkpoint.
5. B4 trims, then checkpoint.
6. Polish whatever you asked to change.
7. Release entry and snapshots.

## Files touched (main)
- Menu, Type Case and save code:
  - `src/ui/menu.ts`, `src/ui/menu.css`
  - new `src/ui/icons.ts`
  - `src/ui/typeCase.ts`
  - `src/core/keySelection.ts`
  - `src/storage/schema.ts`
- Content and boss rules:
  - `src/content/contentFilter.ts`, `src/content/en/index.ts`, `scripts/build-words.ts`
  - `src/core/bosses.ts`, `src/core/config.ts`
- Rendering:
  - `src/render/overlay.ts`, `src/render/handsArt.ts`
  - `src/render/creatures/blotling.ts`, `src/render/renderer.ts`
- App wiring and strings:
  - `src/main.ts`
  - `src/i18n/en.ts`
  - `src/core/releases.ts`, `package.json`
- Docs:
  - `PRIVACY.md`, `README.md`, `docs/REQUIREMENTS.md`, `docs/progression/README.md`

## Verification
- `npm run check` and `npm run build` pass.
- `npm run dev` in the browser pane:
  - Main menu grid in all three themes and at mobile width.
  - Each shortcut key on each screen.
  - How to play hands picture.
  - Page Complete card after a page.
  - Squid boss: use a dev or debug spawn if one exists, otherwise play to it.
  - Daily copy with and without a name, with the clipboard read back.
  - Type Case preset list.
  - A player's add/edit screen with no filter section.
- An old v10 save loads (migration test, plus manual import of an exported save).
- Run `npm run snapshots -- m24` and `-- latest`, and add the section to `docs/progression/README.md`.


</details>

*Claude changed 2 files, ran 50 commands, made 26 other tool calls.*

### 🤖 Claude

The non-visual changes are done on `feat/m24-tidy-up`, and the first visual checkpoint, the main-menu tile grid, is ready for you to look at. `npm run check` passes (407 tests); nothing is committed.

**Main menu tile grid (checkpoint 1)**
- The rows follow your layout:
  1. Continue (only shown when there's a notebook to continue)
  2. Free Write and Daily Page
  3. Apprentice
  4. Desk and Sticker Book
  5. Word lists, How to play and Settings
  6. Saves and About
- Each tile has a hand-drawn line icon in ink with a red-pen accent, and the shortcut key in its corner.
- The long description sentences are gone. Tiles keep at most a short status line, such as "#12 · new today" or "Chapter 4 of 27 · ★ 9".
- I checked it in the classic and night themes and at phone width. On a phone, the two-up tiles put the icon above the words so labels don't wrap.
- The prototype is open in the browser pane, so you can click around it.

**Done without a checkpoint**
- **Word filter:** every player now gets the family-friendly filter. I removed the filter choice and the times-table check from the player editor. Old saves load fine and just drop the setting. The word list itself is exactly the same as before.
- **Type Case:**
  - The presets are now Apprentice, Home row, Home + top row, All lowercase, All letters, Sentences, Numbers, Number-row symbols, All symbols and Everything.
  - The groups are Lowercase, Capitals, Digits, Symbols and Space.
  - Every preset except Apprentice includes Space.
  - A brand-new player starts on Everything; existing players keep the keys they have.
- **Share picture:** removed, including the button, its code, its strings and its mention in the privacy note.
- **Shortcut fixes:**
  - Enter on the title screen now goes to Continue, or Free Write when Continue is hidden, instead of opening the player switcher.
  - For 0.4s after any menu screen opens, letter shortcuts are ignored, so typing carried over from play can't restart or quit from the pause menu.
  - Shortcuts work again after you tick the "Sign my challenge link" box.
  - Shortcuts also work when nothing in the menu has focus.
  - I pressed every shortcut on the title screen and each one opened the right screen.

**Copy-twice bug:** I couldn't reproduce it yet. The copied text is built and written to the clipboard exactly once, with or without your name ticked. The one real bug nearby was the dead C key after ticking the name box, which is now fixed. If it still happens, I need your browser, the app you pasted into, and whether you used the button, the C key or ⌘C on the text box.

Once you've approved the grid or sent tweaks, I'll prototype the next two together: How to play without the red circles, and the Page Complete stat grid.

*Quick reply: “I have tweaks”*

## 🧑 Prompt

> The settings icon looks more like a sun than a typical gear. Could you refine it a little otherwise I like everything else

*Claude changed 2 files, ran 12 commands, made 11 other tool calls.*

### 🤖 Claude

The Settings icon is now a proper toothed cog, so I'm treating the menu grid as approved. The next two visual prototypes are ready to review. `npm run check` passes (408 tests); nothing is committed yet.

**How to play, "Your keys" (prototype)**
- The red rings around each key and the dashed red arrows from the fingers are gone from this picture. The keys you've chosen still show in yellow over the hands.
- The Apprentice chapter-intro card keeps its red rings and arrows, since it only ever shows one or two new keys. Say if you want those gone too.

**Page Complete as stat boxes (prototype)**
- The block of text is replaced by a grid of labelled boxes, three to a row.
- **Score**, **WPM** and **Accuracy** always appear.
- **Combo**, **Highlighter**, **Best run**, **Wrong keys** and **Reached margin** appear only when there's something to show.
- News such as a new best, level up, a sticker or earning Blotting paper now appears as small yellow pills under the boxes.
- The red grade, the stars, "Keys to watch", the teacher's note and the Main menu link are unchanged.
- Game Over and Notebook Complete use the same boxes. Game Over now also circles the keys to watch, instead of listing them in a sentence.

In the screenshot I took, the card fit on screen without scrolling.

One thing you may want to tweak: Wrong keys reads like "2 · −40" (the count, then the points lost). It could also be "2 (−40 pts)", or just the count.

The How to play text is still long; cutting it back comes later with the other text trims.

*Quick reply: “I have tweaks”*

## 🧑 Prompt

> Can you just completely drop the hands from the keyboard image. Also on the menu, the icon for the Stickers has a splotch of red at the bottom, not sure what that is.

*Claude changed 1 file, ran 3 commands, made 7 other tool calls.*

### 🤖 Claude

I made both tweaks and checked each one in the browser, and `npm run check` passes (409 tests).

- **How to play keyboard:** the hands are gone, so the picture is just the keyboard with your chosen keys in yellow. It's also shorter, since there's no room left below the space bar for hands. The Apprentice chapter-intro card still shows the hands, because that's where they teach which finger to use.
- **Sticker book icon:** the red splotch was meant to be a sticker's peeled corner, but it didn't read that way. The icon is now a square sticker sheet with a red star in the middle.

The Page Complete stat boxes are as I showed you last time; you didn't mention them, so I've left them alone. Wrong keys still reads like "2 · −40".

Next up is the squid boss prototype: the ink bubble, tentacles attached by arms, and cracking segments.

*Quick replies: “Yes, on to the squid” → “I have tweaks”*

## 🧑 Prompt

> During the playtest I noticed a large line of bubbles across the screen during the bossfight. What is that?

### 🤖 Claude

That's the squid's **ink squirt**, which was already in the game before this round. When a tentacle is left alone for about 6.5 seconds, it squirts ink across one line of the page. For about 3 seconds, the words on that line are hidden under a row of dark ink blots, then they fade away.

It's drawn as overlapping dark ovals stretched from the margin to the right edge, which is why it looks like "a line of bubbles". Now that the boss has an actual bubble, it's easy to mix the two up.

Some options:

1. **Make it look like ink:** draw it as a messy splat, thickest near the squirting tentacle and trailing off, with drips. Show a squirt from the tentacle's tip landing on the line, so it's clear where it came from.
2. **Keep it, but warn first:** the tentacle swells or flashes red just before it squirts, so the hidden line doesn't come as a surprise.
3. **Remove the squirt:** the bubble becomes the squid's only trick.

I'd go with 1 plus 2 together. What would you like?

## 🧑 Prompt

> Do 1 and 2 together

*Claude ran 9 commands, made 6 other tool calls.*

### 🤖 Claude

The squid now warns before it squirts, and the squirt looks like ink instead of a row of bubbles. I checked both in the browser, and `npm run check` passes (411 tests, including new ones for the warning and where the ink lands).

**The warning:** for 1.2 seconds before a tentacle squirts, it's ringed in red pen with a red **!** above it, and its curl swells and pulses. A tentacle you're in the middle of typing never warns, because it can't squirt. With reduced motion turned on, the warning shows without the pulsing.

**The squirt:**
1. A thick stream of ink shoots from the tentacle to the line it's aiming at.
2. A splat lands there, in line with the tentacle.
3. The splat spreads into one continuous smear with ragged edges, fattest where it hit and running off both ways. Drips run down below it.

The smear still covers the whole line, so the words stay hidden for the same 2.8 seconds as before, and then it fades.

In my test, the only line with a creature on it was the squid's own, so the ink landed over its body. That's how the squid has always picked its target: it only squirts lines that have words on them. On a normal page the smear usually lands on another creature's line.

*Quick replies: “Approve squid” → “I have tweaks”*

## 🧑 Prompt

> I thought I would like the one liners but now it feels too brief. I would say add just a bit more detail all over. Before it felt like paragraphs, now it just feels a bit too empty

*Claude ran 1 command, made 3 other tool calls.*

### 🤖 Claude

I added a bit more detail everywhere: each spot now has a sentence or two, roughly halfway between the old paragraphs and the one-liners. The icon tiles and grids are unchanged, and `npm run check` passes. I checked How to play in the browser; the other screens' new text I haven't viewed there yet.

- **How to play:**
  - **Goal:** one sentence, and each of the three goal tiles gets a small line under it, such as "Each one that reaches it drains your ink".
  - **Free Write and Apprentice:** the tiles say a bit more ("A beginner course: starts with F and J, then adds one key per chapter").
  - **Creatures, bosses and tougher ink:** these get a full sentence each again, for example "The Inkwell Squid: its body hides in a bubble. Type the tentacles to pop it, before they squirt ink."
  - **Powers:** the grid now says what each power does, such as "Highlighter: shows ghost text and doubles your points".
- **About:** two short paragraphs again. One says what the game is; the other says who made it and why, and that it's free, offline and has no tracking.
- **Settings:** each help line is a full short sentence, for example "Larger sizes use every other line, so there are fewer lanes."
- **Saves:** the privacy line, the export, import and transfer notes, and the transfer warning each say a little more.
- **Word lists:** the intro and the privacy note are back to a sentence or two each.
- **Daily:** "A short notebook that's the same for everyone today, on Normal…" plus a note to copy your result to compare with friends.
- **Sticker book:** the intro is back, and it now mentions you can hover a sticker to see how you got it.

*Quick replies: “Approve” → “commit, merge, and push”*
