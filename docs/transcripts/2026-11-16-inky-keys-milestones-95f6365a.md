# Inky Keys milestones

Claude Code session started 2026-11-16. 3 prompts, 4 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> New Milestones for Inky Keys
>
> * Targets zoom into from right to show the entire word before slowing down to their actual speed. This avoids having to wait for a long time before you see the full word or phrase.
> * I want to make the scrawlers the primary wave type. This was the way that typer shark worked as well. Most of the time you saw sharks (words) and occasionally you got single character piranhas.
> * I also want to rethink the main menu.
>    * Right now the top level item is apprentice mode, but most people I’ll be sending this game to will be wanting to play in practice mode. So I want the practice mode to appear first and then the apprentice mode after.
>    * Since practice mode is now the primary mode I want to brainstorm some new names for it. Something that indicates more of a free play mode (or challenge mode)
>    * When a player starts playing for the first time, I want the default key selection to be the “All Letters + Capitals + the spacebar”.
> * Right now the numbers and symbols are intermixed with single characters, but I’d really like to separate them out.
>    * So for a wave of single character blots, most waves will just be letters (lowercase and/or uppercase).
>    * And then there will be an additional separate wave of only numbers and symbols.
>    * You won’t see symbols and numbers intermixed with letters.
> * Not everyone is familiar with the spacebar symbol, so I want to add a tutorial style guide to the spacebar symbol the first time it appears.
> * When then popup comes up after finishing a page, it should have an option to exit to the menu. You shouldn’t need to enter the next page and then pause the game to do that.
> * Right now, yellow circles appear around the ink bar to draw your attention to damage taken, or ink refilled, but the yellow circles don’t disappear until the next page. They should have a small delay before they disappear.
> * Let’s add a slight cooldown after the eraser has been used, because when you get into the zone of typing and you make a mistake you often keep typing before you realize the mistake is made. I want to transparently add a 1 second cooldown after the eraser is used to prevent immediate errors.
> * The How to Play menu should include visuals. It is all just a bunch of text right now.
> * The blotter skill should be harder to achieve in higher difficulty modes. There are too many blotters and they are too easy to get.
> * I’d like to explore different ideas for “boss battles” in addition to the one that already exists and see if we can add them a bit earlier in the game just to add some more character.

### ❓ Claude asked

- Practice mode is becoming the main mode, so it needs a free-play name. Which name fits best? (They all suit the ink-and-notebook theme. Pick Other to suggest your own.)
  - Free Write (Recommended)
  - Freehand
  - Ink Rush
  - Open Notebook
- Which new boss ideas should we build? (The Spill stays.) Pick any number.
  - Bookworm
  - Inkwell Squid
  - Shuffler
  - Rival Quill
- Should bosses also appear in Practice mode, now that it's the main mode?
  - Yes, end of each chapter (Recommended)
  - Apprentice only, earlier
- For the eraser cooldown: when the Eraser forgives a mistake, what should happen to another wrong key pressed within the next second?
  - Silently ignore it (Recommended)
  - Forgive but count it

**Answer:** Your questions have been answered: "Practice mode is becoming the main mode, so it needs a free-play name. Which name fits best? (They all suit the ink-and-notebook theme. Pick Other to suggest your own.)"="Free Write (Recommended)", "Which new boss ideas should we build? (The Spill stays.) Pick any number."="Bookworm,Inkwell Squid,Shuffler,Rival Quill", "Should bosses also appear in Practice mode, now that it's the main mode?"="Yes, end of each chapter (Recommended)", "For the eraser cooldown: when the Eraser forgives a mistake, what should happen to another wrong key pressed within the next second?"="Silently ignore it (Recommended)". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Inky Keys, Round 3: milestones 17–19

## Context
Most people [removed] shares the game with will play free play (today's "Practice"), not the Apprentice course. They also find a few things rough: waiting for long words to slide fully into view, too few word creatures compared with single letters, numbers and symbols mixed in with letters, an unexplained ␣ glyph, and no way to leave from the page-cleared card. Yellow rings also stay stuck on the ink bar, How to Play is all text, Blotters are too easy, and the only boss (the Spill) appears late and only in Apprentice. This round fixes those problems in three milestones. Each milestone gets its own branch, release and snapshot.

Decisions taken:
- Practice is renamed **Free Write** in the player-facing text only. Internal identifiers stay `practice`, the same way `blotling`/`inkling` stayed.
- All four new bosses get built: **Shuffler, Bookworm, Inkwell Squid, Rival Quill**. Bosses also come to Free Write.
- The eraser grace is 1s, and wrong keys during it are **silently ignored** (no ink lost, combo kept, not counted).
- No `SAVE_VERSION` bump should be needed. The new default keys only affect new saves, and `sanitizeTutorials` already accepts any valid `MechanicId`.

First step: add a "§13c Round 3" table with milestones 17–19 to `docs/REQUIREMENTS.md`.

---

## Milestone 17: First impressions (branch `feat/m17-first-impressions`, release 2.7.0)

1. **Menu order and name.**
   - In `Menu.title()` (`src/ui/menu.ts:235`), put `practice` before `apprentice`. Make Free Write the primary button when there's no Continue.
   - Change the hotkey from P to F.
   - Update these strings in `src/i18n/en.ts`: `menu.practice*`, `newNotebook.title`, `pause.practice*`, `how.modesTitle`/`how.modes`, `about.what`, `players.detail`.
   - Update the README "Apprentice and Practice" section and the docs/DESIGN.md mentions. Close the DESIGN.md:148 open question: Free Write is the default.
2. **Default keys.**
   - Add a `lettersCapitalsSpace` preset ("All letters + capitals + space") to `builtInPresets()` in `src/core/keySelection.ts:110`, with a name string in en.ts.
   - Set `DEFAULT_KEYS` in `src/core/config.ts:19` to that set (a–z, A–Z, space). `defaultSave()` and `createWorld` pick it up automatically.
3. **Main menu from the page-cleared card.**
   - In `overlay.ts:108` `case 'pageCleared'`, add `links: [{id:'mainMenu', …}]`, reusing the game-over link pattern (`overlay.ts:137`).
   - In `main.ts:826`, handle M while `phase === 'pageCleared'`. The existing `onLink('mainMenu')` → `goToMenu()` already works.
   - `onPhase('pageCleared')` already saves the next-page position, so Continue resumes correctly. Check this.
4. **Yellow rings stuck on the ink bar (a bug).**
   - The cause: `Effects.update()` (`src/render/effects.ts:218`) calls `onArrive` inside `particles.filter`, so the ring that `ring()` pushes is lost when the array is replaced, and its Graphics is orphaned.
   - The fix: collect the arrived callbacks during the filter and run them after it.
   - Add the "small delay": a `ringHoldMs` (about 400) before rings fade. Put it with the other render tuning, following existing practice, or in config.ts if similar numbers already live there.
5. **Spacebar tutorial.**
   - Add a `space` `MechanicId` in `src/core/mechanics.ts` (early in `MECHANICS`, after `basics`).
   - `mechanicsForPage()` includes it when the page's keys contain `' '` and the page can show a space drip or a Run-on.
   - `guidedSpawn()` sends a lone space drip.
   - Add `portraitTarget('space')` in `renderer.ts:133`: a drip showing ␣.
   - Add briefing and hint strings, e.g. "␣ means the spacebar, the long key under your thumbs." The briefing dialog can also show `handsArt()` with the spacebar highlighted.
   - This goes through the existing briefing flow and `save.tutorials.seen`.
6. **How to Play with pictures.**
   - Add a `portrait(id)` hook to `MenuHooks`, backed by `renderer.portrait()` (`renderer.ts:783`), which is already used by the briefing dialog.
   - In `Menu.howToPlay()` (`menu.ts:450`), put a portrait beside each creature entry (drip, Scrawler, Run-on, Misprint), the variants (crimson, violet, ghost), the Spill and the ink bottle.
   - Use `handsArt()` for the keys section. Add a small key-cap row (Enter = Blotter, Esc = pause) for controls.
   - Lay it out as a CSS grid that collapses on narrow screens. Use `alt` text from i18n.

## Milestone 18: Waves and pacing (branch `feat/m18-waves`, release 2.8.0)

1. **Zoom-in entry.**
   - In `src/core/world.ts`, add `entering: true` to new targets.
   - In `stepWorld()` (line 747), an entering target moves at `GAME_CONFIG.entry.speed` (about 900 px/s) until its right edge (x + `estimateWidth`) is inside `WORLD_WIDTH`. It then eases to its own speed over `entry.easeMs` (about 250).
   - Check that `freeLanes()` (line 454) measures the leader's right edge, so an entering target can't run into the target ahead of it. If it doesn't, change it to.
   - Paperweight slow does not apply while a target is entering. Guided spawns enter the same way.
2. **Scrawlers as the main wave.**
   - Rewrite `GAME_CONFIG.chapters` (`config.ts:137`) to be mostly `blotling` pages with one letter-drip page per chapter. For example: `[b,d,b]`, `[b,b,d,b]`, `[b,b,d,b,b]`, and so on.
   - In `apprenticePlan()` (`campaign.ts:53`), keep the early few-key plan, because words need enough letters. Make later chapters word-heavy too.
   - Retune `base.size` and the spawn interval so a page of words lasts about as long as now.
3. **Numbers and symbols in their own waves.**
   - Add a page `pool: 'letters' | 'symbols'` to page params. Letters includes space.
   - `nextChar()` in `src/content/contentSource.ts` filters the selected keys by pool.
   - Chapter plans get an `n` entry: a numbers-and-symbols drip page. It's kept only when the selected keys include digits or symbols, and dropped otherwise. For example, one per chapter from chapter 2.
   - If the keys have no letters (the Numbers preset), every drip page uses `symbols`.
   - Trailing sentence punctuation on words (`, . ? !`) stays, because that's part of words, not mixed single characters.
4. **Eraser grace.**
   - When `registerError()` (`src/core/input.ts:65`) uses the eraser, set `world.eraserGraceMs = GAME_CONFIG.abilities.eraser.graceMs` (1000).
   - Count it down in `stepWorld`.
   - While it's above 0, a wrong key returns early: no ink, no combo reset, no `missedKeys`, no `eraserRun` reset, and no error event.
   - Save it in `StartSnapshot` as 0.
5. **Blotters harder on higher difficulties.**
   - Add per-difficulty values under `abilities.blotter` in config: a `chargeKeysFactor` (relaxed 1, normal 1.25, hard 1.6, expert 2) and `maxCharges` (relaxed 3, normal 3, hard 2, expert 1).
   - Apply them in `chargeKeys()` (`src/core/abilities.ts:43`) and in the charge cap in `registerHit()`.

## Milestone 19: Bosses (branch `feat/m19-bosses`, release 2.9.0)

1. **Schedule.**
   - Add `BossKind = 'spill' | 'shuffler' | 'bookworm' | 'squid' | 'quill'`.
   - Rotate bosses by chapter, using a `bossFor(mode, chapter)` in `campaign.ts` next to `hasSpill()` (line 111).
   - Apprentice gets bosses from chapter index 2, down from 6. Free Write gets them from chapter index 1, on the last page of each chapter.
   - Generalize `hasBoss` at `world.ts:301` and `spawnBoss()` (line 684) to dispatch on kind. Shared numbers go under `GAME_CONFIG.boss.<kind>`.
2. **The bosses** (core rules in `src/core/bosses/*.ts`, creatures in `src/render/creatures/*.ts`):
   - **Shuffler:** one word. Every `shuffleMs` (about 2500), its untyped letters reshuffle, and it never reshuffles into the same order. Three lives, like the Spill.
   - **Bookworm:** a chain of 4–6 short-word segments that move together. You type the head segment, it pops, and the worm speeds up by `speedStep`. Rendered as linked body circles.
   - **Inkwell Squid:** a body word plus 3 tentacle targets in nearby lanes. You must clear the tentacles before the body can be typed. A tentacle left alone for `squirtMs` squirts: a smudge layer hides one lane's letters for about 3s (render-only effect driven by core state).
   - **Rival Quill:** a word you race against. The quill "writes" a second copy at `quillCps` characters per second, shown as a progress underline. If the quill finishes first, it splashes you for `inkLoss` and starts the race again with a new word. You win by finishing first.
   - The Spill stays as it is.
3. Each boss gets a `MechanicId`, a portrait, a briefing and a hint, reusing the M15 teaching flow. Add them to the How to Play pictures too.
4. Add a boss banner string for each boss in en.ts, and update the `boss` event in `renderer.ts:432` to show the boss's own name.

---

## Each milestone (per CLAUDE.md)
- Add unit tests in `src/core/*.test.ts`:
  - M17: preset, default keys and the space mechanic.
  - M18: entry movement, the letters/symbols split, eraser grace and charge scaling.
  - M19: each boss's rules and the schedule.
- Add a release entry to `src/core/releases.ts` with en.ts notes (at most four short ones) and run `npm version x.y.z --no-git-tag-version`.
- Run `npm run check` and `npm run build`. Then run `npm run dev` and check in the browser pane:
  - M17: menu order, a new player's default keys, the M link on the cleared card, ink rings clearing, the space briefing, and How to Play.
  - M18: words zoom in, the wave mix, a symbols page, the eraser grace, and Blotter rate on Expert.
  - M19: force each boss, using a dev chapter jump or a test seed.
- Run `npm run snapshots -- m<N>` and `-- latest`, and update `docs/progression/README.md`.
- Commit only when asked. Fast-forward merge, delete the branch with `-d`, and tag with `npm run release:tag`.


</details>

*Claude changed 1 file, ran 19 commands, made 2 other tool calls.*

### 🤖 Claude

Menu order, the Free Write name and the default keys are done, and tests pass. I'm adding the Main menu link to the page-cleared card.

## 🧑 Sent while Claude was working

> I also want to completely remove the misprints target from the game for now. I'll think about other targets in the future, but the misprint is way too out of place to be helpful

*Claude ran 64 commands, made 32 other tool calls.*

### 🤖 Claude

Milestone 17 is done on `feat/m17-first-impressions` as release 2.7.0, and I removed Misprints in it too. `npm run check` (339 tests) and `npm run build` pass, the M17 snapshots are taken, and I played it in the browser. Nothing is committed.

**What changed**
- **Free Write:** Practice is now called Free Write and sits first on the menu (key F). Internally it's still `practice`. New players start with all letters, capitals and space, which is a new "Letters + capitals + space" preset. Existing players keep their keys.
- **Misprints are gone:** the creature, its briefing, its config and the arrow-key editing are all removed. Run-ons still work. Old saves just drop the `misprint` "seen" id when loaded, so no save-version bump was needed.
- **End-of-page card:** now has a "Main menu (M)" link. The next page is already saved, so Continue picks up there.
- **Stuck yellow rings (a real bug):** the ring that marks ink coming back was getting lost from the effects list and stayed on the ink bar until the screen was rebuilt. Fixed. The ink-bar rings now stay up for about 0.4 seconds, then fade.
- **Spacebar briefing:** shows the first time a page can contain a space, followed by a slowed-down space drip with "Press the spacebar". In menu text the ␣ glyph shows up as a flat underscore, so the wording says "the little cup shape" instead and the creature picture shows the glyph.
- **How to Play:** now has pictures of each creature, the tougher inks, the Spill and the ink bottle. It also shows your own keys on the hands-on-keyboard picture, and the controls are drawn as key caps.

**Other things I touched**
- The snapshot script now accepts "Free Write" or "Practice" when it clicks the mode button, so it still works on older builds. Without that fix, the end-of-page snapshot captured the pause menu instead.
- I updated the README, DESIGN.md, REQUIREMENTS.md (added a Round 3 table and marked Misprints removed), CREDITS.md and the progression page.
- To test as a new player, I added a player called "Test" in the browser pane. You may want to delete it.

When you're ready, ask me to commit and merge, or to start M18 (waves and pacing).

## 🧑 Prompt

> commit and merge, then start M18

*Claude ran 49 commands, made 19 other tool calls.*

### 🤖 Claude

M17 is committed, merged into `main` with a fast-forward, tagged `v2.7.0`, and its branch is deleted. Nothing is pushed: run `git push origin v2.7.0` to publish the tag. The build transcript is included in the commit, and I checked it for private details first: only redacted paths, no emails or secrets.

M18 is built on `feat/m18-waves` as release 2.8.0, but not committed yet. `npm run check` (345 tests) and `npm run build` pass, and I checked each change in the browser.

- **Zoom-in:** new creatures rush in until their whole word is on the page, then slow to their own speed. Fifteen frames after a page started, the word "dowel?" was already fully visible. They never run into the creature ahead in their lane; if there isn't room yet, they follow it in.
- **Scrawlers are the main wave:**
  - Free Write chapters are now mostly word pages, with one letter-drip page, and every chapter ends on words.
  - Later Apprentice chapters are one drip page for the new key, then four word pages. They're still five pages long, so stars stay the same.
- **Numbers and symbols:**
  - In Free Write they get their own drip page when the keys include at least three of them. Sampling the live game, letter drips gave only letters and space, and symbol drips gave only digits, `!` and `?`.
  - With just one or two, like the home row's `;`, they stay mixed in. Apprentice keeps teaching `;` with its home row, as before.
- **Eraser grace:** for one second after the Eraser forgives a slip, more wrong keys are ignored. They cost no ink and don't break the combo or count as misses. In a Run-on, the wrong letter isn't even typed.
- **Blotter:** this differs from the approved plan. Charges are shared by all three active powers and the Blotter costs 2, so capping Expert at 1 charge would have made it unusable. Instead:
  - On Hard and Expert the Blotter costs 3 charges (still 2 on Relaxed and Normal).
  - Every charge takes a longer run: ×1.15 on Normal, ×1.35 on Hard, ×1.6 on Expert.
  - On Expert the game correctly handed over 3 charges for the briefing.

I didn't retune page sizes or spawn timing, because a page of words already lasts about as long as a page of drips did.

The M18 progression entry is text only, because the standard snapshots mostly show Apprentice screens and capture none of these changes. RELEASING.md's history table now lists 2.6.0 and 2.7.0. The "Test" player in the browser pane now has custom keys and the quill equipped, and can be deleted.

*Quick replies: “Commit and merge” → “Start M19” → “Commit and merge” → “Push them”*
