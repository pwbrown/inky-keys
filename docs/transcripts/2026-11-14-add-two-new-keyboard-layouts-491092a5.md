# Add two new keyboard layouts

Claude Code session started 2026-11-14. 1 prompt.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

<details><summary><strong>📨 Task handed over by the session that started this one</strong></summary>

Task (from the session that started this one):
Background (from the session that started this one):
Inkling is an offline-first, open-source browser typing game (TypeScript + Vite + PixiJS). Follow `CLAUDE.md`:
- Game rules live in `src/core/`, free of DOM and PixiJS, with tests beside them.
- Every user-facing string goes through `t()` with an entry in `src/i18n/en.ts`.
- Tuning numbers go in `src/core/config.ts`.
- No network requests.
- Changing the save format means bumping the version and adding a migration.
- Work on a `feat/` branch; when merging into `main`, fast-forward only, then delete the branch with `git branch -d`.

The previous session just shipped milestone M15 (commit `c34334c` on `main`, not yet pushed to origin):
- Game feel.
- Mistake penalties and ink recovery.
- Five abilities (Paperweight on ↑/1, Highlighter on ↓/2, Blotter on Enter/3).
- Tutorial briefings.
- The Caveat display font.
- Save version 7.

The ability shortcuts 1/2/3 only fire when the digit isn't one of the player's practice keys, so check they still behave on layouts whose digit row differs (for example AZERTY needs Shift for digits). Extra layouts were left as future work in M8.

The user has a git stash for a parked custom-domain change: leave it alone. At the end of the milestone, `npm run snapshots -- m16` and `-- latest` update the gallery in `docs/progression/README.md`.

Task:
Add support for at least two new keyboard layouts to Inkling, alongside the existing US QWERTY. Ask the user which two before building: likely candidates are Dvorak, Colemak, UK QWERTY, German QWERTZ and French AZERTY. Each choice has different consequences for the Apprentice course and for characters outside a–z.

Start by reading `docs/REQUIREMENTS.md` §11 (Internationalization) and `src/content/layouts/us-qwerty.ts` (`US_QWERTY`, `findKey`, and the key/hand/finger data). Then trace everything that assumes US QWERTY:
- `src/main.ts`: `const layout = US_QWERTY`.
- `src/core/keySelection.ts`: `builtInPresets(layout)` and `apprenticePreset`.
- The Type Case keyboard in `src/ui/typeCase.ts`.
- The hands guide in `src/render/handsArt.ts`.
- The chapter intro card in `src/render/overlay.ts`, which uses `findKey(US_QWERTY, …)` for finger hints.
- The Apprentice key order in `src/core/campaign.ts` (`LESSONS`, `SPACE_CHAPTER`, home row F/J first), which is QWERTY-specific and probably needs a per-layout lesson order.
- Word and drip content built from keys in `src/content/`.

Done means:
- The player can choose a layout, and the choice is remembered. Decide whether it belongs per player in the save (that means a `SAVE_VERSION` bump to 8 plus a migration in `src/storage/schema.ts`) or in device Settings. Recommend one to the user.
- The Type Case, hands guide, finger hints, presets and the Apprentice course all follow the chosen layout.
- Typing works, since input is matched on `event.key`.
- Unit tests are added for the layout data and lesson orders.
- `npm run check` and `npm run build` pass, and the game is checked in the browser on each layout.

Work on a `feat/` branch and don't commit unless asked.

Shared notes folder for this group of sessions (outside the repo; read siblings' notes there, leave hand-over notes or large findings there instead of pasting them into messages): /Users/[removed]/Library/Application Support/Claude/side-session-notes/local_4e99b989-7090-4515-9e6b-d1930a78bf7b

</details>

### ❓ Claude asked

- Which keyboard layouts should Inkling add alongside US QWERTY? (Pick at least two.) Dvorak and Colemak use only the US symbols, so they mainly need a new Apprentice key order. UK QWERTY keeps the US lessons and changes a few symbols (£, @ and " swapped, # key). German QWERTZ and French AZERTY bring umlauts or accents, dead keys (^ ´ ¨) that need special handling, and AZERTY needs Shift for digits, which changes the 1/2/3 ability shortcuts.
  - Dvorak (Recommended)
  - Colemak (Recommended)
  - UK QWERTY
  - German QWERTZ / French AZERTY
- Where should the chosen keyboard layout be remembered?
  - Per player save (Recommended)
  - Device Settings

**Answer:** Your questions have been answered: "Which keyboard layouts should Inkling add alongside US QWERTY? (Pick at least two.) Dvorak and Colemak use only the US symbols, so they mainly need a new Apprentice key order. UK QWERTY keeps the US lessons and changes a few symbols (£, @ and " swapped, # key). German QWERTZ and French AZERTY bring umlauts or accents, dead keys (^ ´ ¨) that need special handling, and AZERTY needs Shift for digits, which changes the 1/2/3 ability shortcuts."="Dvorak (Recommended),Colemak (Recommended)", "Where should the chosen keyboard layout be remembered?"="Per player save (Recommended)". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# M16: Dvorak and Colemak keyboard layouts

## Context
Inkling only knows US QWERTY. `docs/REQUIREMENTS.md` §11 says layouts are data files and that Dvorak, Colemak and others can be added later. The user chose **Dvorak and Colemak**, with the choice stored **per player in the save** (save version 8). Both layouts use the same physical ANSI keys and the same symbols as US QWERTY. Typing works on `event.key`, so the OS layout already produces the right characters. What is QWERTY-specific is everything that *teaches* or *draws* keys: the Type Case, the hands guide, the finger hints, the presets, the "suggest next keys" order and the Apprentice key order.

Branch: `feat/m16-layouts`. Do not commit unless asked. Leave the git stash alone.

## 1. Layout data (`src/content/layouts/`)
- `types.ts`: add to `LayoutKey` an optional `home?: true` (the 8 resting keys). Add to `KeyboardLayout`:
  - `lessons: readonly (readonly string[])[]`, the Apprentice key order (moved out of campaign.ts).
  - A `LayoutId` union: `'us-qwerty' | 'dvorak' | 'colemak'`.
- New `ansi.ts`: one builder for the shared ANSI geometry. It holds the physical `code`, hand and finger for each position (taken from today's `US_QWERTY`), the home flags on A S D F / J K L ;, and the space bar. Each layout passes per-row base and shift strings. Letters get their uppercase automatically. `findKey` moves here.
- `us-qwerty.ts`: rebuild with the builder. Lessons = today's `LESSONS` (`fj`, `d k s l a ; g h`, space, `e i r u t y o w n m c v b x p q z`).
- `dvorak.ts`: rows `` `1234567890[] `` / `',.pyfgcrl/=\` / `aoeuidhtns-` / `;qjkxbmwvz`, with US Dvorak shifts.
  - Lessons: `u h`, then `e t o n a s i d`, space, then `r l c g p y f m w b v k . j x q z`.
  - Dvorak has no non-letter on the home row, so `.` stands in for QWERTY's `;` to keep 27 chapters.
- `colemak.ts`: rows: number row as US / `qwfpgjluy;[]\` / `arstdhneio'` / `zxcvbkm,./`.
  - Lessons: `t n`, then `s e r i a o d h`, space, then `u l f p y w g m c v b k ; j x q z`.
- New `index.ts`: `LAYOUTS`, `LAYOUT_IDS`, `DEFAULT_LAYOUT_ID = 'us-qwerty'`, `layoutById(id)` (falls back to US), `isLayoutId`.
- The home-row pattern is the same in all three: index pair, middle, ring, pinky, stretch. So `APPRENTICE_CHAPTERS` stays 27 and stars and unlocks stay valid when a player switches.

## 2. Core rules take a layout
- `src/core/campaign.ts`:
  - `LESSONS` becomes `lessonsFor(layout)`.
  - `apprenticeKeys(layout, chapter)` and `newKeysFor(layout, chapter)` take the layout.
  - `SPACE_CHAPTER` and `APPRENTICE_CHAPTERS` stay constants, enforced by tests on every layout.
- `src/core/keySelection.ts`:
  - `HOME_ROW_LESSON` becomes `homeRowLesson(layout)`: the first 10 base keys of row 2.
  - The `homeRowEI` preset becomes "home row + first two keys after space". QWERTY gives E I, as now; Dvorak gives R L; Colemak gives U L.
  - Its name is interpolated as `'Home row + {keys}'`.
  - `apprenticePreset(layout, …)`.
  - New `remapSelection(oldLayout, newLayout, keys, unlocked)`: if the keys match a built-in or Apprentice preset of the old layout, return the same preset on the new layout. Otherwise keep the keys as they are.
- `src/core/mastery.ts`: `LESSON_ORDER` becomes `lessonOrder(layout)`, which is the flattened lessons minus space, then the rest of rows 1–3. `suggestNextKeys` takes it.
- `src/core/world.ts`: add `layout: KeyboardLayout` to `World` (option in `WorldOptions`, default US). `useApprenticeKeys` passes `world.layout`.
- `src/core/config.ts`: `DEFAULT_KEYS` stays the QWERTY home row, because new players start on US.

## 3. Save (version 8)
`src/storage/schema.ts`:
- `SAVE_VERSION = 8`, with `layout: LayoutId` on `SaveData` and in the default save.
- Validation falls back to US for unknown ids.
- `MIGRATIONS[7]` adds `layout: 'us-qwerty'`.
- Add tests in `schema.test.ts` for the migration from version 7 and for an unknown id.

## 4. Rendering and UI follow the player's layout
- `src/render/handsArt.ts`: replace the `HOME` char map with the layout's `home` keys, looked up by hand and finger.
- `src/render/overlay.ts`: `findKey(world.layout, …)` for finger hints, `handsArt(world.layout, …)`, `newKeysFor(world.layout, …)`.
- `src/render/hud.ts`: `newKeysFor(world.layout, …)`.
- `src/ui/typeCase.ts`: already takes `layout`. Pass `lessonOrder(layout)` to `suggestNextKeys`. Show the layout name in the keyboard group label.
- `src/ui/settingsDialog.ts`: new per-player "Keyboard layout" radio group, next to Tips (optional `layout?: { current; onPick }`). The help text explains:
  - It must match the layout set on the computer.
  - Apprentice chapters will teach this layout's keys.
- `src/main.ts`:
  - `layout` becomes `() => layoutById(store.data.layout)`. Presets are computed from it on each call.
  - Set `game.layout` at startup, in `switchPlayer` and on layout change.
  - On layout change: write `save.layout`, run `remapSelection` on `save.keys`, then refresh the menu.
  - Chapter list in the menu: `lessonsFor(layout())`.
  - Ability digits 1/2/3 are unchanged: Dvorak and Colemak keep digits unshifted.
- `src/i18n/en.ts`: `layout.us-qwerty` / `layout.dvorak` / `layout.colemak`, `settings.layout`, `settings.layout.help`, and the new `preset.homeRowPlus`.

## 5. Tests
- New `src/content/layouts/layouts.test.ts`, run over every layout:
  - Every row has the same codes as US, and the codes are unique.
  - The 26 letters each appear once, with uppercase shifts.
  - There are exactly 8 home keys, one per finger.
  - US output equals the old hand-written data (fingers, codes, chars).
  - Spot checks: Dvorak `findKey('e')` = left middle, KeyD. Colemak `findKey('t')` = left index, KeyF.
- Lesson orders, for every layout:
  - 27 chapters, and the first has 2 keys, both home index keys.
  - Chapters 1–8 cover the rest of the home row.
  - Chapter 9 is space.
  - No duplicates, and every key exists on the layout.
  - All 26 letters are covered.
- Update `campaign.test.ts`, `keySelection.test.ts` (per-layout presets, `remapSelection`), mastery, `handsArt.test.ts` (Dvorak/Colemak render) and `progress.test.ts` for the new signatures.

## 6. Docs and milestone
- REQUIREMENTS §11 / §13b: Dvorak and Colemak have shipped.
- Add CREDITS only if needed (none expected).
- At the end: `npm run snapshots -- m16` and `-- latest`, plus a section in `docs/progression/README.md`.

## Verification
- `npm run check` and `npm run build` pass.
- `npm run dev`, then in the browser for each layout (US, Dvorak, Colemak):
  - Switch it in Settings. Check that the Type Case keyboard and presets change, and that the hands guide rests on the right home keys.
  - Start Apprentice. The chapter 1 intro card shows the right keys (F J / U H / T N) and finger hints. The chapter list shows the new order.
  - Type in the game with simulated `keydown` events for the layout's characters.
  - Switch player and confirm each keeps its own layout.
  - Reload and confirm the choice persists.
- Load an old v7 save export and check that it migrates to US QWERTY.


</details>

*Claude changed 1 file, ran 63 commands, made 43 other tool calls.*

### 🤖 Claude

I've added Dvorak and Colemak alongside US QWERTY on branch `feat/m16-layouts`. Nothing is committed; your git stash is untouched. `npm run check` (331 tests) and `npm run build` pass.

**What players see**
- **Choosing a layout:** a new "Keyboard layout" choice in Settings, saved per player. That's save version 8; older saves migrate to US QWERTY. It's hidden while a page is in play, so the keys can't change mid-page.
- **The course and screens follow the layout:** the Apprentice course, Type Case keyboard, hands guide, chapter-card finger hints and "bump" keys, presets and "ready to learn" suggestions.
- **Course order:** the first chapter teaches F J on QWERTY, U H on Dvorak and T N on Colemak. Every layout has the same 27 chapters, so stars and progress stay valid when a player switches.
- **Switching keeps presets:** if a player's keys match a preset (e.g. Home row), they become the same preset on the new layout. Custom selections are left as they are.

**Behaviour changes to know about**
- **Dvorak's extra key:** its home row is all letters, so `.` takes the place QWERTY gives `;` to keep 27 chapters.
- **QWERTY suggestions:** "ready to learn" now follows the course order, so after the home row it suggests E I instead of R U.
- **Preset renamed:** "Home row + E I" became "Home row + {keys}" (R L on Dvorak, U L on Colemak).

**Bug fixed during the browser check:** on Dvorak, the chapter-1 card still taught F/J, because starting a notebook rebuilt the game state without the layout. I fixed it and added a test for it.

**Checked in the browser:**
- Switched to Dvorak and Colemak in Settings and saw the Type Case and presets change.
- Saw the chapter cards and chapter list on each layout.
- Typed drips with simulated key presses on Dvorak and Colemak.
- Reloaded and saw the layout stick.
- Added a second player, who started on QWERTY while Player 1 stayed on Colemak. That "Tester" player is still in the dev server's local storage.

**Gallery:** the snapshot tour now also captures a Dvorak Settings, Type Case and chapter-card shot. There's an M16 section in `docs/progression/README.md`, and `latest/` is refreshed. REQUIREMENTS §11, §13b and §14 are updated.

**Not done:**
- **AZERTY, QWERTZ and UK:** not added. These need dead keys and accented letters, and on AZERTY digits need Shift, which affects the 1/2/3 ability shortcuts.
- **Tip-card picture:** the "New on this page" card still shows a generic `f` drip on every layout.

I left a hand-over note in the shared notes folder (`m16-layouts.md`).

## 🧑 Prompt

> commit it and merge into main and then push all

*Claude ran 7 commands.*

### 🤖 Claude

M16 is committed as `f88d488` (Dvorak and Colemak keyboard layouts) and pushed. `origin/main` was still at `dc358f4`, so this push sent both M15 (`c34334c`) and M16.

- **Transcript:** I ran `npm run transcript` and checked it before committing. Home folder paths are already removed. The only username that appears is the project's public GitHub URL, and there are no emails or tokens.
- **Merge:** fast-forward only into `main`, then I deleted `feat/m16-layouts` with `git branch -d`.
- **Not pushed:** the custom-domain stash (inklingtyping.com) is still parked, since it's meant to wait until the DNS works.
