# User feedback changes

Claude Code session started 2026-12-01. 8 prompts, 2 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Ok a couple changes based on user feedback.
>
> * Adding a new player does not trigger the same onboarding experience as with the very first visit to the site.
> * Let's see if we can smooth out the caret movement for the typing test a bit. I'm not really sure what that looks like yet.
> * The space bar symbol should be wider and I think the tip during play to show the spacebar is no longer there. I'm guessing an earlier decision removed that. I think we decided that only one tip per page was the standard, but I think during actual play we can allow more than 1
> * Right now pressing tab while typing a creature either doesn't switch or just switches to another creature. I would like going forward that the tab ALWAYS simply releases the lock on the active creature. This means that if you are typing but you need to refocus on a creature closer the margin, you can simply hit tab and it will release the lock allowing you to pick any creature to type.
> * At some point the ghost became a default behavior for replaying passages with no way to turn it off. Someone complained about it being distracting. The default behavior SHOULD ALWAYS be that the ghost is disabled unless it is explicitly requested by clicking the button next to the passage or after finishing a passage with a dedicated ghost option as before.
> * I want to add a button to the free play and typing test game modes that can link to the "L-Ink" menu to promote multiplayer features when they are not in a party. Right now, the only way to know you can play in multiplayer is to hit the "L-Ink" button.
>    * On that note, I've seen the phrasing "an L-Ink party" but to me it would read better as "a L-Ink party". So "a" instead of "an" when referring to "L-Ink".
>    * The menu button for "L-Ink" should be expanded to "L-Ink with Friends"
> * I want to take the demo bots feature that you created to help test the multiplayer feature and turn it into an actual ability. The new ability will be called something like "Release the bots" (let's brainstorm other name options), and when it is enabled other bots will spawn in to help you fight the creatures. The main rule I want to employ is that bots will only help you with creatures that have passed at least a third of the way across the screen from the right hand side. This ensures that they won't immediately grab all the creatures from you.
> * It was also suggested to add some sort of normalized WPM score that is based off your best scores. I think this would only make sense within the context of the typing test mode, and it was suggested that this would be based off consecutive runs, but we can brainstorm that too

### ❓ Claude asked

- Name for the helper-bots feature? (The other abilities are named after desk items: Blotter, Eraser, Paperweight, Highlighter, Blotting paper.)
  - Pen Pals (Recommended)
  - Release the bots
  - Helping Hands
  - Ink Sprites
- How should a player turn the helper bots on? The current abilities are charge-based and can't be toggled; the bots would reuse the existing local co-op code from the dev demo.
  - Free Play start option (Recommended)
  - Timed ability (charges)
  - Settings toggle
- How should the 'normalized' Speed Test WPM work? Right now only best scores are saved, so any option needs a new per-run history (this is a save format bump).
  - Avg of last 5 runs (Recommended)
  - Avg of your best 5
  - Median of last 10
- Speed Test caret smoothing: which do you want me to prototype first? I'll share screenshots or a recording before polishing.
  - Glide + smooth scroll (Recommended)
  - Glide only
  - Smooth scroll only

**Answer:** The user answered: "Name for the helper-bots feature? (The other abilities are named after desk items: Blotter, Eraser, Paperweight, Highlighter, Blotting paper.)"="Pen Pals (Recommended)", "How should a player turn the helper bots on? The current abilities are charge-based and can't be toggled; the bots would reuse the existing local co-op code from the dev demo."="I was thinking more like how the blotter works where you can press a button to trigger it, but maybe it would make more sense to introduce something like an ability wheel that can hold the blotter, highlighter, and the slow down feature. The newest feature would be Pen Pals. So maybe holding down the enter key would open the menu and then each option would get a key, with the default being the blotter if you just let go of the enter key to prevent regression. Let's refine this idea though. Either way I don't really want the bots to be something that is present during the entire run, but rather a temporary ability (like 5 - 10 seconds)", "How should the 'normalized' Speed Test WPM work? Right now only best scores are saved, so any option needs a new per-run history (this is a save format bump)."="Avg of last 5 runs (Recommended)", "Speed Test caret smoothing: which do you want me to prototype first? I'll share screenshots or a recording before polishing."="Glide + smooth scroll (Recommended)". Read the answers carefully — they may request clarification, changes, or that you not proceed — and follow what they actually say.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Player feedback round: onboarding, tips, Tab, ghost, L-Ink promo, Pen Pals, Steady WPM, caret

## Context
This plan covers nine changes from player feedback:
- A newly added player skips the welcome.
- The Speed Test caret feels jumpy.
- The ␣ symbol is too narrow, and its in-play tip disappeared when the tip limit was set to one card per page (2.35.0, `MAX_BRIEFINGS = 1`).
- Tab cycles targets when it should release the lock.
- Since 2.43.0 the ghost turns itself on, and players find it distracting.
- Multiplayer is hard to find.
- "an L-Ink" reads badly.
- The dev-only demo bots become a real ability, Pen Pals.
- The Speed Test gets a normalized "Steady WPM".

Work happens on the branch `feat/feedback-round`, in one release (2.47.0) with one commit per item. Each item below is self-contained.

## 1. Welcome for a newly added player
- **Today:** `welcomeFirst` (`src/main.ts:147`) is worked out once at boot from the shared player list, and `savePlayer` (`main.ts:1278`) only calls `players.add`.
- **Change:**
  - When a player is added (`id === null`), switch to them with `switchPlayer`.
  - Then call `showWelcome`, skipping the name and ink step, because the add form just collected those.
  - Add a `startAt`/`skipName` option to `openWelcomeDialog` (`src/ui/welcomeDialog.ts`).
  - In `finishWelcome`, don't re-save the name when that step was skipped.
- **For added players:** preselect the current layout and words language instead of `guessSetup`. Those are device-wide settings, so the welcome shouldn't flip them for everyone.
- **Leaving early:** Escape on this welcome just keeps the defaults. The player stays switched.

## 2. Space tip in play and a wider space symbol
- **More tips per page:**
  - Set `MAX_BRIEFINGS = 2` in `src/core/mechanics.ts:103`. Page 1 then shows Drips and the spacebar again, as in 2.7–2.34.
  - Update `mechanics.test.ts` (`['basics','space']`).
  - Update the memory note "terse-player-text": the one-popup limit applies to menus and pages, and play may show two.
- **Wider symbol:**
  - Replace the narrow `␣` text on Drips with a drawn spacebar: a wide, rounded bracket about 1.4× the body radius, in the label colour.
  - Add a helper `drawSpaceGlyph()` in `src/render/creatures/common.ts`. Use it in `creatures/drip.ts`, in the card portrait (`renderer.ts:217`) and in shot characters (`renderer.ts:535`).
  - `glyph()` in `theme.ts` stays as the text fallback, for screen readers and the Speed Test.
  - Show a screenshot before polishing it.

## 3. Tab always releases the lock
- **Core:** replace `cycleLock` in `src/core/input.ts:411` with `releaseLock(world)`, which sets `lockedId = null` while playing. The creature keeps its `typed` progress, so typing its next letter picks it up again, as today.
- **Co-op:** `cycleLockAs` becomes `releaseLockAs`. The guest's `{tab:true}` message keeps working. Update `main.ts:2330-2340`.
- **Tests:** update `bosses.test.ts:106`, `variants.test.ts:143`, `coop.test.ts:80`, `bufferInput.test.ts:65`, and add a release test.
- **Strings:** change `tutorial.blotling.body` to "Tab lets go of a word" and `how.control.tab` to "Let go of the current creature", plus the matching es/fr strings.
- **Renderer:** the lock underline already reads `lockedId`, so nothing else changes.

## 4. Ghost off unless asked for
- **Default off:**
  - `src/fairCopySession.ts:66` and `:83`: default `withGhost` to `false`.
  - `main.ts:1585`: `firstWithGhost = false`.
  - `next()` (`:163`): set `withGhost = false`.
  - `again()` keeps the current setting, so a ghost race you asked for continues.
- **Ways to turn it on:**
  - The ghost button on the passage row (already passes `true`).
  - A restored "Race your ghost (G)" link on the result card, next to "Choose a passage (C)". It's shown only when a saved pace exists. It restarts with `withGhost = true`; bring back `raceGhost()`/`onGhost` alongside `choose`.
- **Release note:** update the wording of the 2.43.0 release note ("race your best by default") only if it's shown in-app as current behaviour. Otherwise add a 2.47.0 entry.

## 5. L-Ink promo, wording and label
- **Promo button:**
  - On the Free Play start screen (`newNotebook()`, `src/ui/menu.ts:780`) and the Speed Test mode screen (`fairCopy()`, `menu.ts:1159`), add a secondary button "Play with friends (L-Ink)" when `hooks.party()` is `null`.
  - It calls `hooks.onLInk()`. Both screens are DOM menus in the `ready` phase, so the `openLInkDialog` guard passes.
- **Wording:** "an L-Ink" becomes "a L-Ink" in `en.ts:464, 468, 678, 922`, `PRIVACY.md:5` and the code comments.
- **Label:**
  - `menu.together` becomes "L-Ink with Friends" (`en.ts:482`).
  - Check that the top-bar chip (`menu.ts:578-596`) doesn't wrap on narrow widths. If it does, allow a `.menu-l-ink` max-width rule or a short label under ~420px.
  - Leave the dialog title `together.title` as "L-Ink".

## 6. Ability wheel and Pen Pals
### Ability wheel (on Enter)
- **Tap Enter** (released before `abilities.wheel.holdMs` ≈ 250ms): fires the Blotter, as today. It now fires on key-up, so there's no extra delay beyond the tap.
- **Hold Enter:**
  - Opens a small wheel by the HUD ability slots. It shows each unlocked active ability with its key: 1 Paperweight, 2 Highlighter, 3 Blotter, 4 Pen Pals.
  - Pressing a digit fires that ability and closes the wheel. Releasing Enter with nothing picked fires the Blotter (no regression). Escape closes it without firing.
  - The game keeps running while the wheel is open.
- **Shortcuts:** the direct shortcuts stay: ↑ ↓, digits 1–3, plus a new Digit4/Numpad4 for Pen Pals. The existing rule still applies: a digit fires only when that key isn't in play.
- **Plumbing:**
  - `src/input/keyboard.ts:228` gets Enter key-down/key-up handling (`onConfirmHold`/`onConfirmUp`) and ignores repeats.
  - Wheel state lives in `main.ts` and is passed to the renderer. It's drawn in `src/render/hud.ts` and is instant with reduced motion.
  - Screen readers get the wheel's options announced through the existing live region.
- **Teaching:** add a toast tip "Hold Enter to choose a power". It shows once two or more active abilities are unlocked, as a `TIP_STYLE` toast in `mechanics.ts`.

### Pen Pals (new active ability)
- **Config:** `GAME_CONFIG.abilities.penPals = { cost: 2, durationMs: 8000, pals: 2, wpm: 30, reachFraction: 1/3, mistakeChance: 0.04, fromChapter: 18, fromLevel: 14 }`. Add `'penPals'` to `ABILITIES`/`ACTIVE_ABILITIES` (`src/core/abilities.ts`).
- **Core:** add `src/core/penPals.ts`, which moves the demo-bot driver out of `main.ts:2675-2695` into the core so it can be tested.
  - `useAbility('penPals')` sets `world.palsMs`.
  - `stepPals(world, dtMs)` runs from the world step. For each pal it waits `60000/(wpm*5)` ms ±40% (using the world RNG, not `Math.random`). Then it calls `nextKeyFor(world, palId, canSee)` and then `typeCharAs`.
  - `canSee = t => isRevealed(t) && !t.entering && t.x <= WORLD_WIDTH * (1 - reachFraction)`. That means "past a third of the screen from the right".
  - When the timer ends, the pals leave and their locks drop.
- **Co-op without the co-op rules:** pals use the existing teammate machinery in `coop.ts` (`asPlayer`, `PLAYER_FIELDS`, `mayStart`, so a pal and the player never fight over a word), marked `helper: true`.
  - Helpers are left out of `coopPlayers()` counts, so there's no page scaling, no team words, no team combos and no briefing suppression.
  - In solo, firing Pen Pals creates a minimal `world.coop`; it is removed when they leave.
- **Scoring:** pals' kills clear creatures and count toward page progress. They give the player no points or ink (they land on the pal's discarded stats).
- **Parties:** Pen Pals is not offered during L-Ink party games.
- **Render:** reuse `src/render/teamNibs.ts` for the pal Nibs, in their own colours with a fade in and out. Their shots come from their own Nib; `handleEvent` already handles tagged events with `by`.
- **Rest:** HUD slot, `ability.penPals`/`.key` (`4`), `banner.penPals`, a briefing card and a "How to play" entry; strings in en/es/fr.
- **Tests:** a pal never targets a creature right of the cutoff, never takes the player's locked creature, and leaves after `durationMs`.
- **Dev demo:** the `?coop=demo` dev mode stays as-is.

## 7. Steady WPM (Speed Test)
- **Save format:**
  - `SaveData.fairCopy.recent: Record<key, {wpm, at}[]>`, keyed like `best` by `fairCopyKey`, holding the last 5 runs.
  - Bump `SAVE_VERSION` to 20, with a migration in `src/storage/schema.ts` that adds `recent: {}`.
- **Core:** a pure `steadyWpm(runs)` in `src/core/` that returns the mean net WPM of the last 5, or `null` under 3 runs. `recordFairCopy()` (`src/storage/progress.ts:192`) appends and trims.
- **Display:**
  - A "Steady {wpm} WPM" line on the result card (`buildCard`, `src/render/fairCopyView.ts:571`).
  - Next to the best in the Speed Test menu (`menu.ts:1116`).
- **Tests:** schema migration, `steadyWpm` and the trimming.

## 8. Smoother Speed Test caret (prototype first)
- **Caret glide:** in `src/render/fairCopyView.ts`, the caret eases from its drawn x to its target x over about 60ms, framerate-independent, like `glideX()` for the ghost (`:421`). It jumps at line wraps and on Backspace across a line.
- **Smooth scroll:** in `scroll()` (`:491`), timed tests tween `firstLine` over about 150ms instead of snapping.
- **Reduced motion:** both are instant.
- **Tuning:** the numbers go in `config.ts`.
- **Review:** show a screen recording or screenshots before tuning further.

## Release and housekeeping
- **Release:** a 2.47.0 entry in `src/core/releases.ts` with short player notes:
  - New player welcome
  - Tab lets go
  - Ghost only when asked
  - Pen Pals and the power wheel
  - Steady WPM
  - Smoother caret
  - "L-Ink with Friends"
- **Version:** bump `package.json`.
- **Docs:** update `docs/REQUIREMENTS.md` and `docs/DESIGN.md` where the Tab, ghost and ability descriptions change.
- **When committing:** run `npm run transcript` and scan the export.

## Verification
- `npm run check` and `npm run build`.
- `npm run dev` in the browser preview:
  - Add a player and confirm the welcome opens at the keyboard step.
  - Start a fresh save and check that page 1 shows the Drips and spacebar cards, plus the wider ␣.
  - Press Tab mid-word: the lock clears and another creature can be typed.
  - Pick a passage by its row (no ghost), with the ghost button (ghost), and via "Race your ghost (G)" on the result card.
  - Promo button: it shows when solo and opens L-Ink. The top-bar label reads "L-Ink with Friends" and doesn't wrap.
  - Ability wheel: tap Enter (Blotter), hold Enter then 2 (Highlighter), hold and release (Blotter), and 4 (Pen Pals). Pals only take creatures left of about x=853 and leave after 8s.
  - Steady WPM appears after 3 runs.
  - Caret glide and smooth scroll, with reduced motion on and off.
- Screenshots at each visual step (space symbol, wheel, Pen Pals, caret) before polishing.


</details>

<details><summary><strong>📋 Plan for approval</strong></summary>

# Player feedback round: onboarding, tips, Tab, ghost, L-Ink promo, Pen Pals, Steady WPM, caret

## Context
This plan covers nine changes from player feedback:
- A newly added player skips the welcome.
- The Speed Test caret feels jumpy.
- The ␣ symbol is too narrow, and its in-play tip disappeared when the tip limit was set to one card per page (2.35.0, `MAX_BRIEFINGS = 1`).
- Tab cycles targets when it should release the lock.
- Since 2.43.0 the ghost turns itself on, and players find it distracting.
- Multiplayer is hard to find.
- "an L-Ink" reads badly.
- The dev-only demo bots become a real ability, Pen Pals.
- The Speed Test gets a normalized "Steady WPM".

Work happens on the branch `feat/feedback-round`, in one release (2.47.0) with one commit per item. Each item below is self-contained.

## 1. Welcome for a newly added player
- **Today:** `welcomeFirst` (`src/main.ts:147`) is worked out once at boot from the shared player list, and `savePlayer` (`main.ts:1278`) only calls `players.add`.
- **Change:**
  - When a player is added (`id === null`), switch to them with `switchPlayer`.
  - Then call `showWelcome`, skipping the name and ink step, because the add form just collected those.
  - Add a `startAt`/`skipName` option to `openWelcomeDialog` (`src/ui/welcomeDialog.ts`).
  - In `finishWelcome`, don't re-save the name when that step was skipped.
- **For added players:** preselect the current layout and words language instead of `guessSetup`. Those are device-wide settings, so the welcome shouldn't flip them for everyone.
- **Leaving early:** Escape on this welcome just keeps the defaults. The player stays switched.

## 2. Space tip in play and a wider space symbol
- **More tips per page:**
  - Set `MAX_BRIEFINGS = 2` in `src/core/mechanics.ts:103`. Page 1 then shows Drips and the spacebar again, as in 2.7–2.34.
  - Update `mechanics.test.ts` (`['basics','space']`).
  - Update the memory note "terse-player-text": the one-popup limit applies to menus and pages, and play may show two.
- **Wider symbol:**
  - Replace the narrow `␣` text on Drips with a drawn spacebar: a wide, rounded bracket about 1.4× the body radius, in the label colour.
  - Add a helper `drawSpaceGlyph()` in `src/render/creatures/common.ts`. Use it in `creatures/drip.ts`, in the card portrait (`renderer.ts:217`) and in shot characters (`renderer.ts:535`).
  - `glyph()` in `theme.ts` stays as the text fallback, for screen readers and the Speed Test.
  - Show a screenshot before polishing it.

## 3. Tab always releases the lock
- **Core:** replace `cycleLock` in `src/core/input.ts:411` with `releaseLock(world)`, which sets `lockedId = null` while playing. The creature keeps its `typed` progress, so typing its next letter picks it up again, as today.
- **Co-op:** `cycleLockAs` becomes `releaseLockAs`. The guest's `{tab:true}` message keeps working. Update `main.ts:2330-2340`.
- **Tests:** update `bosses.test.ts:106`, `variants.test.ts:143`, `coop.test.ts:80`, `bufferInput.test.ts:65`, and add a release test.
- **Strings:** change `tutorial.blotling.body` to "Tab lets go of a word" and `how.control.tab` to "Let go of the current creature", plus the matching es/fr strings.
- **Renderer:** the lock underline already reads `lockedId`, so nothing else changes.

## 4. Ghost off unless asked for
- **Default off:**
  - `src/fairCopySession.ts:66` and `:83`: default `withGhost` to `false`.
  - `main.ts:1585`: `firstWithGhost = false`.
  - `next()` (`:163`): set `withGhost = false`.
  - `again()` keeps the current setting, so a ghost race you asked for continues.
- **Ways to turn it on:**
  - The ghost button on the passage row (already passes `true`).
  - A restored "Race your ghost (G)" link on the result card, next to "Choose a passage (C)". It's shown only when a saved pace exists. It restarts with `withGhost = true`; bring back `raceGhost()`/`onGhost` alongside `choose`.
- **Release note:** update the wording of the 2.43.0 release note ("race your best by default") only if it's shown in-app as current behaviour. Otherwise add a 2.47.0 entry.

## 5. L-Ink promo, wording and label
- **Promo button:**
  - On the Free Play start screen (`newNotebook()`, `src/ui/menu.ts:780`) and the Speed Test mode screen (`fairCopy()`, `menu.ts:1159`), add a secondary button "Play with friends (L-Ink)" when `hooks.party()` is `null`.
  - It calls `hooks.onLInk()`. Both screens are DOM menus in the `ready` phase, so the `openLInkDialog` guard passes.
- **Wording:** "an L-Ink" becomes "a L-Ink" in `en.ts:464, 468, 678, 922`, `PRIVACY.md:5` and the code comments.
- **Label:**
  - `menu.together` becomes "L-Ink with Friends" (`en.ts:482`).
  - Check that the top-bar chip (`menu.ts:578-596`) doesn't wrap on narrow widths. If it does, allow a `.menu-l-ink` max-width rule or a short label under ~420px.
  - Leave the dialog title `together.title` as "L-Ink".

## 6. Ability wheel and Pen Pals
### Ability wheel (on Enter)
- **Tap Enter** (released before `abilities.wheel.holdMs` ≈ 250ms): fires the Blotter, as today. It now fires on key-up, so there's no extra delay beyond the tap.
- **Hold Enter:**
  - Opens a small wheel by the HUD ability slots. It shows each unlocked active ability with its key: 1 Paperweight, 2 Highlighter, 3 Blotter, 4 Pen Pals.
  - Pressing a digit fires that ability and closes the wheel. Releasing Enter with nothing picked fires the Blotter (no regression). Escape closes it without firing.
  - The game keeps running while the wheel is open.
- **Shortcuts:** the direct shortcuts stay: ↑ ↓, digits 1–3, plus a new Digit4/Numpad4 for Pen Pals. The existing rule still applies: a digit fires only when that key isn't in play.
- **Plumbing:**
  - `src/input/keyboard.ts:228` gets Enter key-down/key-up handling (`onConfirmHold`/`onConfirmUp`) and ignores repeats.
  - Wheel state lives in `main.ts` and is passed to the renderer. It's drawn in `src/render/hud.ts` and is instant with reduced motion.
  - Screen readers get the wheel's options announced through the existing live region.
- **Teaching:** add a toast tip "Hold Enter to choose a power". It shows once two or more active abilities are unlocked, as a `TIP_STYLE` toast in `mechanics.ts`.

### Pen Pals (new active ability)
- **Config:** `GAME_CONFIG.abilities.penPals = { cost: 2, durationMs: 8000, pals: 2, wpm: 30, reachFraction: 1/3, mistakeChance: 0.04, fromChapter: 18, fromLevel: 14 }`. Add `'penPals'` to `ABILITIES`/`ACTIVE_ABILITIES` (`src/core/abilities.ts`).
- **Core:** add `src/core/penPals.ts`, which moves the demo-bot driver out of `main.ts:2675-2695` into the core so it can be tested.
  - `useAbility('penPals')` sets `world.palsMs`.
  - `stepPals(world, dtMs)` runs from the world step. For each pal it waits `60000/(wpm*5)` ms ±40% (using the world RNG, not `Math.random`). Then it calls `nextKeyFor(world, palId, canSee)` and then `typeCharAs`.
  - `canSee = t => isRevealed(t) && !t.entering && t.x <= WORLD_WIDTH * (1 - reachFraction)`. That means "past a third of the screen from the right".
  - When the timer ends, the pals leave and their locks drop.
- **Co-op without the co-op rules:** pals use the existing teammate machinery in `coop.ts` (`asPlayer`, `PLAYER_FIELDS`, `mayStart`, so a pal and the player never fight over a word), marked `helper: true`.
  - Helpers are left out of `coopPlayers()` counts, so there's no page scaling, no team words, no team combos and no briefing suppression.
  - In solo, firing Pen Pals creates a minimal `world.coop`; it is removed when they leave.
- **Scoring:** pals' kills clear creatures and count toward page progress. They give the player no points or ink (they land on the pal's discarded stats).
- **Parties:** Pen Pals is not offered during L-Ink party games.
- **Render:** reuse `src/render/teamNibs.ts` for the pal Nibs, in their own colours with a fade in and out. Their shots come from their own Nib; `handleEvent` already handles tagged events with `by`.
- **Rest:** HUD slot, `ability.penPals`/`.key` (`4`), `banner.penPals`, a briefing card and a "How to play" entry; strings in en/es/fr.
- **Tests:** a pal never targets a creature right of the cutoff, never takes the player's locked creature, and leaves after `durationMs`.
- **Dev demo:** the `?coop=demo` dev mode stays as-is.

## 7. Steady WPM (Speed Test)
- **Save format:**
  - `SaveData.fairCopy.recent: Record<key, {wpm, at}[]>`, keyed like `best` by `fairCopyKey`, holding the last 5 runs.
  - Bump `SAVE_VERSION` to 20, with a migration in `src/storage/schema.ts` that adds `recent: {}`.
- **Core:** a pure `steadyWpm(runs)` in `src/core/` that returns the mean net WPM of the last 5, or `null` under 3 runs. `recordFairCopy()` (`src/storage/progress.ts:192`) appends and trims.
- **Display:**
  - A "Steady {wpm} WPM" line on the result card (`buildCard`, `src/render/fairCopyView.ts:571`).
  - Next to the best in the Speed Test menu (`menu.ts:1116`).
- **Tests:** schema migration, `steadyWpm` and the trimming.

## 8. Smoother Speed Test caret (prototype first)
- **Caret glide:** in `src/render/fairCopyView.ts`, the caret eases from its drawn x to its target x over about 60ms, framerate-independent, like `glideX()` for the ghost (`:421`). It jumps at line wraps and on Backspace across a line.
- **Smooth scroll:** in `scroll()` (`:491`), timed tests tween `firstLine` over about 150ms instead of snapping.
- **Reduced motion:** both are instant.
- **Tuning:** the numbers go in `config.ts`.
- **Review:** show a screen recording or screenshots before tuning further.

## Release and housekeeping
- **Release:** a 2.47.0 entry in `src/core/releases.ts` with short player notes:
  - New player welcome
  - Tab lets go
  - Ghost only when asked
  - Pen Pals and the power wheel
  - Steady WPM
  - Smoother caret
  - "L-Ink with Friends"
- **Version:** bump `package.json`.
- **Docs:** update `docs/REQUIREMENTS.md` and `docs/DESIGN.md` where the Tab, ghost and ability descriptions change.
- **When committing:** run `npm run transcript` and scan the export.

## Verification
- `npm run check` and `npm run build`.
- `npm run dev` in the browser preview:
  - Add a player and confirm the welcome opens at the keyboard step.
  - Start a fresh save and check that page 1 shows the Drips and spacebar cards, plus the wider ␣.
  - Press Tab mid-word: the lock clears and another creature can be typed.
  - Pick a passage by its row (no ghost), with the ghost button (ghost), and via "Race your ghost (G)" on the result card.
  - Promo button: it shows when solo and opens L-Ink. The top-bar label reads "L-Ink with Friends" and doesn't wrap.
  - Ability wheel: tap Enter (Blotter), hold Enter then 2 (Highlighter), hold and release (Blotter), and 4 (Pen Pals). Pals only take creatures left of about x=853 and leave after 8s.
  - Steady WPM appears after 3 runs.
  - Caret glide and smooth scroll, with reduced motion on and off.
- Screenshots at each visual step (space symbol, wheel, Pen Pals, caret) before polishing.


</details>

*Claude changed 1 file, ran 109 commands, made 43 other tool calls.*

### 🤖 Claude

All nine changes are built on the branch `feat/feedback-round` as version 2.47.0, not committed yet. `npm run check` (732 tests) and `npm run build` pass, and I checked each change in the browser except the caret glide.

**Ability wheel and Pen Pals**
- **The wheel:** once a player has two or more active powers, holding Enter opens a small panel under the power labels, listing each power with its number (1 Paperweight, 2 Highlighter, 3 Blotter, 4 Pen Pals).
  - Pressing a number fires that power.
  - Letting go with nothing picked fires the Blotter, and a quick tap still fires the Blotter. Escape closes the panel without firing or pausing.
  - The first tap shows a one-time tip about holding Enter.
  - A player with one power or none gets the Blotter the instant Enter goes down, as before.
- **Pen Pals:** 4 (or the wheel) brings in two helpers for 8 seconds at about 32 WPM, for 2 charges. Their Nibs show in the margin in teal and gold.
  - They only take creatures that have come a third of the way across from the right edge.
  - They never take a creature you're typing, and never make mistakes.
  - Their kills earn you no points, charges or ink back, and show no "+35" pop-ups.
  - They're not offered during a L-Ink party game.

**The other changes**
- **New players:** adding a player switches to them and opens the welcome at the keyboard step, filled in with the previous player's keyboard settings.
- **Spacebar:** play pages now show up to five tip cards before a page, so the spacebar card is back on page 1 next to Drips. The space on drips is drawn as a wide bracket instead of the thin ␣.
- **Tab:** it now only lets go of the creature you're typing. A half-typed word or Run-on picks up again from its next letter. A mistake left in a Run-on is dropped when you let go, so it can be picked up.
- **Ghost:** it's off unless asked for: the ghost button next to a passage, or a restored "Race your ghost (G)" button on the result card.
- **L-Ink:**
  - The Free Play and Speed Test screens have a line linking to "L-Ink with Friends" when you're not in a party.
  - The menu button has the new name, and it fits at phone width.
  - "an L-Ink" is now "a L-Ink" everywhere.
- **Steady WPM:** the average of your last five runs of the same Speed Test, shown on the result card and in the Speed Test menu once you have three runs. It needed a new save field, so the save version is now 20, with a migration.
- **Caret:** it slides to each new letter, and a timed test's lines scroll smoothly instead of jumping. Both are instant with reduced motion. I only confirmed it renders correctly; I haven't judged how it feels, and screenshots can't show motion.

**Decisions for you**
- **When Pen Pals unlocks:** I put it at chapter 22 or level 17, following the spacing of the other powers. That's late, so most players won't see it soon. The numbers are in `src/core/config.ts`.
- **The wheel's look:** it's a plain list panel, not a round wheel. Tell me if you want something different.

Smaller things:
- The release notes are four lines, the most the release check allows.
- They're English only. French and Spanish fall back to English, as for other recent releases.
- I added a milestone 47 row to `docs/REQUIREMENTS.md`.
- I haven't run `npm run transcript` or the snapshots yet. Those belong with the commit.

Should I commit this on the branch (with the transcript export)?

## 🧑 Prompt

> I want to rethink how the abilities appear in the top bar. Right now they all show up as a flat list (prior to holding enter) with dedicated keyboard shortcuts. I'd almost rather have simply icons just to indicate that an ability is ready to be used, but the only way to access it is through the ability wheel.
>
> I would like the ability wheel to appear as a wheel in the middle of the screen, and when enter is held, it should drastically slow the entire game down. This should feel similar to like a GTA game with a weapon wheel. In that vain, I'd almost rather make the default (keyup) operation just cancel the usage of an ability so you don't accidently use up the blotter.
>
> Also I want something to pop up on the screen almost tutorial style while the player is playing to show them how to use the ability.
>
> Lastly I want to add the ability to disable abilities. It should be grouped into two settings:
>
> * Ability to toggle on/off the passive abilities (eraser, etc.)
> * Ability to toggle on/off the triggered abilities (blotter)
>
>
> Eventually I might add an additional difficulty level to the game that has all abilities disabled by default, but we'll worry about that later

### ❓ Claude asked

- While Enter is held and the wheel is open, how should the player pick a power? (Abilities would no longer have direct shortcut keys.)
  - Highlight, release fires (Recommended)
  - Number fires at once
- The game slows way down while the wheel is open. Should that slow-motion be limited, so holding Enter can't be used to dodge danger?
  - No typing while open (Recommended)
  - Crawl, then time out
  - Typing still allowed
- Where should the two new switches (passive powers on/off, triggered powers on/off) live?
  - Per player, in Settings (Recommended)
  - Whole device, in Settings

**Answer:** Your questions have been answered: "While Enter is held and the wheel is open, how should the player pick a power? (Abilities would no longer have direct shortcut keys.)"="Highlight, release fires (Recommended)", "The game slows way down while the wheel is open. Should that slow-motion be limited, so holding Enter can't be used to dodge danger?"="No typing while open (Recommended)", "Where should the two new switches (passive powers on/off, triggered powers on/off) live?"="Per player, in Settings (Recommended)". You can now continue with these answers in mind.

*Claude ran 27 commands, made 20 other tool calls.*

### 🤖 Claude

The powers rework is done: powers are now icons in the top bar, used only from a round wheel that slows the game, a red-pen note teaches it during play, and Settings can switch powers off. `npm run check` (736 tests) and `npm run build` pass, and I checked each part in the browser. It's still uncommitted on `feat/feedback-round`.

- **Top bar:** each unlocked power is an icon instead of a text label with a key. A ready power is bright with a short underline; one that isn't ready is faint. A bar under the icon runs down while a timed power lasts. I drew six new line icons in the same style as the menu icons.
- **The wheel:** holding Enter while playing opens it in the middle of the page. Behind it the page fades out and the game runs at a tenth of its speed.
  - **Picking:** each power has a fixed place: ↑ Paperweight, ↓ Highlighter, → Blotter, ← Pen Pals. The numbers 1–4 also work. Picking one highlights it, and the centre says "Let go of Enter to use it", or "Not enough charges yet".
  - **Letting go:** releasing Enter uses the highlighted power. Releasing with nothing highlighted, a quick tap, Escape, or switching windows cancels, so a stray Enter never spends the Blotter.
  - **No typing:** letters do nothing while the wheel is open, so the slow motion is a breather, not a way to dodge.
  - **Locked powers** leave an empty slot. Each slot shows its cost as ink drops, filled when you have enough charges.
- **Old shortcuts removed:** ↑, ↓ and 1–4 no longer fire powers by themselves. The power tip cards and How to play now explain the wheel.
- **Teaching it:** once a power is ready, "Hold Enter for your powers" appears in red pen under the icons, with an arrow pointing at them, in the same style as the spacebar note. It goes away for good the first time the player uses a power from the wheel.
- **Settings → Help & hints → Powers:** two switches, one for powers used from the wheel and one for powers that work by themselves (Eraser, Blotting paper). They're saved per player. A switched-off kind disappears completely: no icons, charges, tip cards or Eraser. The switches went into the save version 20 change this branch already makes.

Things that work differently from what you might assume:
- With no wheel powers unlocked, Enter does nothing during play.
- In a L-Ink party game the wheel opens but the game doesn't slow, because the page keeps going for everyone else.
- The release notes and the requirements entry are updated to match.

Should I commit this on the branch (with the transcript export)?

## 🧑 Prompt

> Let's remove the extra instructions in the wheel and make the wheel a bit smaller. Each power should only have a number assigned to it and not a direction.

*Claude ran 4 commands, made 5 other tool calls.*

### 🤖 Claude

The wheel is now smaller, has no instructions, and each power has only a number. `npm run check` (736 tests) and `npm run build` pass, and I checked it in the browser.

- **Smaller:** the ring, slots, icons and centre are all roughly a third smaller.
- **No instructions:** the help text in the centre ("Let go of Enter to use it", the charges warning) is gone. The centre just says "Powers", or the name of the highlighted power.
- **Numbers only:** the arrow keys no longer pick anything while the wheel is open; only 1–4 do. Each slot shows its icon, its number on a small key cap, and its cost as ink drops. The powers sit clockwise from the top in number order: 1 Paperweight, 2 Highlighter, 3 Blotter, 4 Pen Pals.
- **Text to match:** the tip cards now say "Hold Enter, press 3, let go…", and How to play, the screen-reader announcement, the release note and the requirements row all use numbers.

I also took the power names off the slots to save space, so a name only appears in the centre once that power is highlighted. If you'd like names under each slot, that's a quick change.

Should I commit this on the branch (with the transcript export)?

## 🧑 Prompt

> The names of each power should still appear in the wheel when not selected

*Claude ran 2 commands, made 5 other tool calls.*

### 🤖 Claude

Every slot on the wheel now shows its power's name, whether or not it's selected. The top slot's name (Paperweight) sits above it and the other names sit below, so they stay outside the ring and clear of the centre. The centre still shows the name of the selected power. I checked it in the browser, and `npm run check` (736 tests) and `npm run build` pass. The requirements entry is updated to match.

Should I commit this on the branch (with the transcript export)?

*Quick replies: “ship this” → “Yes, push both”*

## 🧑 Prompt

> Can you setup an environment where I can test the smoothness of the typing test cursor now compared to the previous version

*Claude ran 4 commands, made 4 other tool calls.*

### 🤖 Claude

The comparison is set up: the browser pane now has the same 30-second Speed Test open in two tabs, the old version (2.46.0) and the current one (2.47.0). Both start on the Pride and Prejudice passage, so you're typing the same text. I confirmed each tab is running its own version; the old one lacks the Steady WPM save data.

| Tab | Version | Address |
|---|---|---|
| `seed` (in front) | 2.46.0, before the change | http://localhost:5191/?fairCopy=30&passage=0&season=none |
| `tab-1` | 2.47.0, now | http://localhost:5192/?fairCopy=30&passage=0&season=none |

- **Typing:** click into a tab and start typing. In 2.46.0 the caret jumps to each letter and the lines snap when the text scrolls. In 2.47.0 the caret slides to each letter and the lines glide up.
- **Easiest place to see it:** past the second line, where the timed test starts scrolling.
- **For a single passage** instead of a timed test, change `fairCopy=30` to `fairCopy=passage` in either address.
- **Reduced motion:** if your Settings or your computer ask for reduced motion, 2.47.0 turns the glide off and you won't see a difference.
- **Saves:** each version keeps its own save (different ports), so nothing you do here touches the other.
- **Tuning:** the glide speeds are `caretGlideMs` (22) and `scrollGlideMs` (55) in `src/core/config.ts`. Smaller numbers are snappier. The 2.47.0 tab reloads as soon as the file is saved.

To support this I made three changes that are still in place:
- The old version is checked out in a scratch folder at `<temp file>`, sharing the project's `node_modules`. It's registered as a git worktree.
- I added two entries, `caret-before-v2.46.0` and `caret-now-v2.47.0`, to `.claude/launch.json`. That file is tracked and the change isn't committed.
- Both servers are still running.

When you're done, should I stop the servers, remove the worktree and undo the `launch.json` change?

## 🧑 Prompt

> could you record a video of each version and put them side by side

*Claude changed 1 file, ran 7 commands, made 7 other tool calls.*

### 🤖 Claude

I've recorded both versions typing the same keys and put them side by side: 2.46.0 on the left, 2.47.0 on the right. The video is 33 seconds, saved as `caret-comparison.mp4` in the project root. I sent it above.

- **How it was made:** headless Chrome typed the same 235 keys into a 60-second Speed Test in each version, with identical timing. That's about 90 WPM, with small random variations and an occasional short pause. Each version received every key.
- **What to watch:**
  - The caret on each letter: it jumps on the left and slides on the right.
  - The moment the text scrolls, about 20 seconds in: it snaps on the left and glides on the right.
- **Same timing:** I checked still frames, and both sides show the same time left and the same run count throughout.
- **Different later passages:** both start on Pride and Prejudice, but the passages after it are dealt at random, so they differ.
- **Recording quality:** both were captured at up to 60 frames a second at full game size.
- **Files:** the video is untracked, so it isn't part of any commit. The two separate recordings and the recording scripts are in `<temp file>`.
- **Leftovers:** the test setup from before is still in place: both dev servers, the 2.46.0 worktree, and the uncommitted `.claude/launch.json` entries.

Should I clean all that up, including the video?

## 🧑 Prompt

> Yes, clean up

*Claude ran 1 command, made 3 other tool calls.*

### 🤖 Claude

I've stopped both servers, removed the 2.46.0 worktree, deleted the videos and recording scripts, and restored `.claude/launch.json`. The working tree on `main` is clean.

One other worktree is still listed: `.claude/worktrees/m34-espanol-16812e`, on branch `claude/m34-espanol-16812e`. It's from an earlier session, so I didn't touch it.

## 🧑 Prompt

> remove the old m34 worktree too

*Claude ran 2 commands.*

### 🤖 Claude

I removed the m34 worktree and deleted its branch, `claude/m34-espanol-16812e`. Before removing anything I checked that it had no uncommitted changes and that the branch was already merged into `main`, so nothing was lost. The main checkout is now the only worktree, and it's clean.
