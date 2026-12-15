# Game look, feel, and mechanics

Claude Code session started 2026-11-14. 4 prompts, 3 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> I want you to analyze this game to look for any improvements to the look and feel. Something just feels a bit off and lifeless about it. It lacks some character, but I'm not really sure where to continue. It could use some work with additional abilities maybe, and also just more of a tutorial workflow as well. It's hard to know for new players what the new game mechanics are because they often just appear. There should also be more consequences for mistakes both in scoring, and visually. There should also be a way to recover some health, and these mechanics should adjust as the game progresses (for example, as you get further it should be harder to unlock abilities).

### ❓ Claude asked

- Today a wrong key costs no points and no ink (health); it only resets the combo. How hard should mistakes hit?
  - Points + small ink cost (Recommended)
  - Points only
  - Ink cost only on Hard/Expert
- The only health recovery today is a 30% ink refill at the end of each chapter. How should players win ink back mid-page?
  - Clean streaks + ink bottle (Recommended)
  - Clean streaks only
  - Ink bottle only
  - A refill ability
- The Blotter (clear the page) is the only ability, available from page 1. Which new abilities do you want alongside it? Each would unlock at a set chapter with its own tutorial, and charge costs would rise as the game progresses.
  - Paperweight (slow)
  - Highlighter (reveal + bonus)
  - Eraser (forgive)
  - Blotting paper (shield)
- New mechanics (Blotlings, crimson, ghosts, Run-ons, Misprints, the Spill, combo, abilities) currently appear with no explanation. How should they be introduced?
  - Briefing card + guided first try (Recommended)
  - Briefing card only
  - In-play callouts only

**Answer:** Your questions have been answered: "Today a wrong key costs no points and no ink (health); it only resets the combo. How hard should mistakes hit?"="Points + small ink cost (Recommended)", "The only health recovery today is a 30% ink refill at the end of each chapter. How should players win ink back mid-page?"="Clean streaks + ink bottle (Recommended)", "The Blotter (clear the page) is the only ability, available from page 1. Which new abilities do you want alongside it? Each would unlock at a set chapter with its own tutorial, and charge costs would rise as the game progresses."="Paperweight (slow),Highlighter (reveal + bonus),Eraser (forgive),Blotting paper (shield)", "New mechanics (Blotlings, crimson, ghosts, Run-ons, Misprints, the Spill, combo, abilities) currently appear with no explanation. How should they be introduced?"="Briefing card + guided first try (Recommended)". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Inkling: feel, consequences, abilities and tutorials

## Context

The game plays correctly but feels flat. The exploration found why:

- **Feedback is weightless.** Every effect is a linear dot burst or drifting text. No easing, no real screen shake (only the Nib moves), no flash, no hit reaction on creatures, no combo or game-over feedback. The Nib is a faceless arrow.
- **Mistakes cost nothing.** `registerError` (`src/core/input.ts:54`) only resets the combo. No points, no ink, and almost no visual.
- **No mid-page recovery.** Ink only returns as a 30% refill at chapter end.
- **One ability.** The Blotter, available from page 1, at a fixed 25-key cost forever.
- **Nothing is taught.** Blotlings, combo, Blotter, crimson, ghosts, Run-ons, Misprints, violet and the Spill all appear unannounced. No "seen" tracking exists.

Decisions already made with the owner: mistakes cost points plus a small scaling ink cost; recovery is clean streaks plus an ink-bottle creature; four new abilities (Paperweight, Highlighter, Eraser, Blotting paper); tutorials are a briefing card plus a guided first try.

Delivered as four milestones, each on its own `feat/` branch, fast-forward merged, with `npm run check`, `npm run build`, a browser check and `npm run snapshots -- m<N>` + `-- latest` at the end. Nothing is committed until asked.

All new numbers go in `src/core/config.ts`; all strings through `t()` in `src/i18n/en.ts`; rules stay in `src/core/` with unit tests beside them.

---

## M15: Feel foundation (`feat/m15-feel`)

Render and audio only; no rule changes.

**New helpers**
- `src/render/tween.ts`: easing functions (outBack, outCubic, outElastic) and a small `Tweens` list driven from `renderer.sync`. Export the existing `approach` and `mix` from here (currently private in `renderer.ts:53,132`, `mix` duplicated in `overlay.ts:304`).
- `Effects` (`src/render/effects.ts`): add scale-over-life, rotation, eased motion, a droplet-streak and splash-ring particle, and a simple pool. `popup` and `banner` get an eased pop-in; `banner` uses `DISPLAY_FONT` instead of hard-coded Georgia.

**Screen-level feedback** (`src/render/renderer.ts`)
- Real stage shake (offset the `stage` container, decaying), replacing the Nib-only shake on `marginHit`.
- Damage vignette: red-pen edge flash on `marginHit`; a slow pulse when ink is under 30%.
- All gated by `reducedMotion` and a new `screenEffects: 'full' | 'gentle'` setting (`src/settings.ts`, `src/ui/settingsDialog.ts`).

**Characters**
- The Nib gets a face (eyes on the barrel) with moods reusing the `MoodTracker` idea from `src/render/creatures/common.ts:135`: idle bob and blink, focused when locked, wince on error, alarmed on margin hit, cheer on combo milestones.
- Creatures: entrance pop when they cross onto the page, hit-flash tint on each correct letter, typed letters pop then fade, a smirk mood when the player mistypes on them (needs an `errorAt` signal in `FrameContext`), line-boil jitter on outlines (DESIGN §7), kind-specific defeats promised in `docs/DESIGN.md` (Drip flick, Blotling blot-up).
- Locked highlight tweens in and gains the underline DESIGN §7 promises.

**HUD** (`src/render/hud.ts`)
- Ink bar drains with a trailing ghost bar; score counts up and punches on gain; the ×N label punches on increase and shatters on break.

**Events and sound**
- Add `comboStep{multiplier}` and `comboBroken{was}` to `GameEvent` (`src/core/world.ts:90`), pushed from `registerHit` / `registerError` / margin hit. These are notifications only.
- `src/audio/sfx.ts`: new synthesized sounds for combo up, combo break, blotter charge, blotter fire, boss, split, low ink, game over, notebook complete; key-press pitch rises with combo. Map them in `soundFor` (`src/main.ts:735`).

**Cards and menus**
- End-of-page card (`src/render/overlay.ts`): grade stamps in, stars fill one by one, card eases in. Game over gets its own ink-spill animation.
- Handwriting display font: bundle one OFL font as woff2, set `DISPLAY_FONT` (`src/render/theme.ts:91`), add to `CREDITS.md`.
- CSS animations follow the in-game motion setting via a `data-motion` attribute on the root, not only the OS media query.

---

## M16: Consequences and recovery (`feat/m16-consequences`)

**Mistake penalty** (`registerError`, `src/core/input.ts:54`)
- Config `mistakes: { points, inkByDifficulty, fromApprenticeChapter, rampChapters, minInk: 1 }`.
- Points: deduct a fixed amount per wrong key, score floored at 0. New `Stats.penalty` total.
- Ink: 0 on Relaxed; small on Normal, larger on Hard and Expert; in Apprentice it is 0 for the first chapters then ramps in via `effectiveChapter`. A mistake can never take ink below 1, so only the margin can end a run.
- `error` event gains `pointsLost` and `inkLost`.

**Recovery**
- Clean streak: config `recovery.streak { keys, ink, keysPerChapter, maxKeys }`. Every N consecutive correct keys restores a little ink; N grows with chapter. Emits `inkRestored{amount, source}`.
- Ink bottle: a `bottle` flag on `Target` (a word-payload target reusing the Blotling typing path in `spawnTarget`, `src/core/world.ts:416`). Typing it restores a chunk of ink; if it reaches the margin it leaves with no leak and no ink loss. Spawns at most once per page, only when ink is below a threshold, with chance and speed that get stingier by chapter (`recovery.bottle {...}`). Immune to the Blotter and to variants. New creature view `src/render/creatures/bottle.ts`.

**Feedback**
- Wrong key: the expected letter flashes red on the creature, a red "−N" popup, a small stage shake, the ink bar chips with a red tick when ink is lost, the creature smirks, the Nib winces.
- Recovery: blue ink drops fly from the source to the ink bar, the bar glows, a soft chime.

**Results**
- Page-cleared and game-over cards (`overlayContent`, `src/render/overlay.ts:89`) gain a mistakes line (count, points lost) and best combo.

**Docs and save**
- Update `docs/REQUIREMENTS.md` §2 (mistakes now cost points and, later on, ink) and the stale milestone table.
- No save change; `Stats.penalty` is derived per run.

---

## M17: Abilities (`feat/m17-abilities`)

**Model** (new `src/core/abilities.ts`, replacing the hard-coded Blotter check in `registerHit`, `input.ts:77`)
- One shared charge pool (ink drops in the HUD), max 3. A charge is earned every `chargeKeys(chapter, difficulty)` clean keys: starts at today's 25 and rises with chapter to a cap, so charges get harder to earn as the game progresses.
- Active abilities spend charges:

| Ability | Key | Cost | Effect |
|---|---|---|---|
| Paperweight | 1 | 1 | Creatures crawl at a fraction of speed for a few seconds |
| Highlighter | 2 | 1 | Ghosts revealed and word points doubled for a few seconds |
| Blotter | Enter (or 3) | 2 | Existing page clear (`useBlotter`, `input.ts:89`) |

- Passive abilities are held items (max one each), consumed automatically:
  - Eraser: absorbs the next mistake (no combo break, no penalty). Re-arms after a clean run whose length rises with chapter.
  - Blotting paper: soaks up the next creature to reach the margin. Earned by clearing a page with no leaks.
- Unlocks are derived, not stored: `unlockedAbilities(apprenticeUnlocked, level)`. Each ability unlocks at an Apprentice chapter, with the gaps widening (Blotter early, then Eraser, Paperweight, Highlighter, Blotting paper), or at a player level so Practice-only players get them too. Level XP is already quadratic (`inkForLevel`, `src/core/rewards.ts`).
- `World` gains `charges`, `eraser`, `shield`, `effects` (timed slow / highlight) and `abilities` (the unlocked set, injected at creation like `keys`). `world.blotter` becomes `charges`.
- Events: `charged`, `ability{id}`, `abilityEnded{id}`, `eraserUsed`, `shieldUsed`.

**Input and HUD**
- Bind 1 / 2 / 3 next to the Enter binding in `src/main.ts:198`. Digits are never typing targets.
- HUD shows the charge drops, a slot per unlocked ability with its key and cost (dim when unaffordable), held Eraser / Blotting paper icons, and a timer ring while an effect runs.
- Each ability gets its own effect and sound: Paperweight thuds down and the page ripples; Highlighter sweeps a yellow band; Eraser rubs out the miss with crumbs; Blotting paper slaps onto the margin.

**Save** (`src/storage/schema.ts`)
- `SavedNotebook` gains `charges`, `eraser`, `shield` so Continue keeps them. Bump `SAVE_VERSION` to 7 with a migration (shared with M18's field if both land together; otherwise 7 then 8).
- `StartSnapshot` also records them so restart/retry is consistent (today charges leak across restarts).

**Text**
- Update `how.powers` and add ability strings in `src/i18n/en.ts`; add the abilities to the How to play screen (`src/ui/menu.ts:446`).

---

## M18: Tutorials (`feat/m18-tutorials`)

**Registry** (new `src/core/mechanics.ts`, pure and tested)
- Mechanic ids: `ink`, `combo`, `blotling`, `tab`, `mistakes`, `recovery`, `bottle`, `crimson`, `ghost`, `spill`, `runon`, `misprint`, `violet`, and one per ability.
- `mechanicsForPage(page, mode, abilities)` reads the same sources the spawner uses (`variantChances`, `sprinkleChances`, `hasSpill`, `apprenticePlan`, mistake/recovery config), so tutorials can never drift from the rules.
- `pendingBriefings(world, seen)` returns what is new for the page about to start, capped at two per page; extras roll to the next page.

**Flow**
- New phase `'briefing'` in `GamePhase` (`world.ts:87`), entered from `confirm()`, `startPractice` and `continueNotebook` when briefings are pending; Enter moves on to `playing`. `stepWorld` already idles outside `playing`. `syncMenu` (`main.ts:565`) and the Esc logic treat it like `intro`.
- Briefing card: accessible DOM dialog `src/ui/briefingDialog.ts`, modelled on `src/ui/unlockDialog.ts` (focus trap, Esc, `dialogOpen`). Shows a portrait of the creature or ability (rendered from the real creature view to an image), a two-line explanation, the keys to press, and a "Don't show tips" checkbox.
- Guided first try: `world.guide` makes the spawner send the new thing alone and slowed, holding other spawns until it is cleared or leaves. A handwritten callout with an arrow follows it (Pixi), mirrored to an `aria-live` region since the canvas is `aria-hidden`. For an ability, the player gets one free charge and the HUD slot pulses with its key.
- The mechanic is marked seen when the guided try ends.

**Save and settings**
- `SaveData.tutorials: { enabled: boolean; seen: string[] }`, `SAVE_VERSION` bump with migration, default and sanitizer. Existing players are migrated with mechanics up to their furthest unlocked chapter marked seen, so veterans only get briefings for what is new.
- Per-player "Show tips" toggle and "Reset tips" button on the player edit form (`src/ui/menu.ts:656`).

---

## Verification

Per milestone:
- `npm run check` and `npm run build` pass. New core tests follow the existing pattern (`createWorld({ random: () => 0.5, keys })`, `spawnTarget`, assert on state and events, expected values written from `GAME_CONFIG`): mistake penalties and the ink floor, streak recovery scaling, bottle spawn rules, charge cost growth, each ability's effect and expiry, passive consumption, unlock derivation, `mechanicsForPage` for known chapters, briefing phase transitions, save migration round-trips.
- Run `npm run dev` and play in the browser pane: a wrong key visibly hurts and shows on the graded page; ink recovers on a clean streak and from a bottle; each ability fires from its key with its own effect; a fresh player gets a briefing and guided try at each first appearance, and a migrated save does not get old ones.
- Check reduced motion, the gentle screen-effects setting, and the night and high-contrast themes.
- `npm run snapshots -- m<N>` and `-- latest`, then add the milestone to `docs/progression/README.md`.


</details>

*Claude changed 9 files, ran 31 commands, made 33 other tool calls.*

### 🤖 Claude

All four milestones are implemented, but not everything in the plan made it in, and one thing went wrong during testing that you should know about first.

## Your local dev save was altered
My test script inflated Player 1's save on `localhost:5173` (ink went from 9 to 9,940, plus bogus key stats and a best score). I put ink back to 9 and cleared the saved notebook, but I could not recover the original key stats or best score, so those are now empty. Apprentice progress and stars are as they were.

## What changed

- **Feel:** the page now shakes and its edge flashes red when ink is lost, the Nib has a face that reacts, and the HUD animates (score, multiplier, ink bar). Creatures grin when you mistype at them. There are 11 new sounds and a "Screen effects: Full / Gentle" setting.
- **Mistakes:** a wrong key costs 15 points and shows a red cross and "−15". It also costs ink (1/2/3 on Normal/Hard/Expert, none on Relaxed), starting at Apprentice chapter 5 and ramping up. A mistake can never take the last of the ink. The graded page shows wrong keys and points lost.
- **Recovery:** a clean run of 30 keys (rising to 60) restores 3 ink. When ink is below 60%, an ink bottle may cross the page once; typing it restores 20, and missing it costs nothing.
- **Abilities:** clean runs earn charges (25 keys at first, rising to 50). Paperweight and Highlighter cost one charge, the Blotter two. Eraser and Blotting paper are passive. They unlock at Apprentice chapters 2, 4, 7, 11 and 16, or at player levels 2, 3, 5, 8 and 12.
- **Tutorials:** a "New on this page" card appears before any page with something new, at most two items at a time. New creatures then arrive alone and slowed with a red-pen hint, and new abilities are handed over ready to use. Existing players get credit for chapters they've finished. The save format is now version 7 with a migration.

`npm run check` (294 tests, 41 new) and `npm run build` pass. In the browser I confirmed the briefing cards, penalties, graded page, Paperweight, Highlighter and Eraser.

## Differs from the plan
- **Ability keys:** Paperweight is ↑ and Highlighter is ↓, because number keys can be practice targets. 1/2/3 also work when you aren't practicing digits.
- **One branch:** everything is uncommitted on `feat/m15-feel`, since separate branches would have needed commits.
- **Tips setting:** the "Show tips" toggle and reset are in Settings, not the player edit form.
- **Seen tracking:** a mechanic is marked seen when its card is dismissed, not when the guided try ends.

## Not done
- **Handwriting font:** needs a download, so headings are still Georgia.
- **Creature polish:** line boil, kind-specific defeat animations, typed-letter pop and the locked underline.
- **Star-fill animation** on the graded card.
- **Docs:** milestone snapshots, the `docs/progression/README.md` entry, and the stale milestone table in `REQUIREMENTS.md`.

## Not checked in the browser
The ink bottle, Blotting paper, streak recovery effects, the guided-try callout, the Blotter's effect, reduced motion, Gentle mode, and the night and high-contrast themes. Their rules are covered by tests, but I haven't seen them on screen.

## 🧑 Prompt

> can you continue those changes on Opus?

### 🤖 Claude

I can't switch this session's model myself: the app blocks a session from changing its own model. You can do it in one step, though: pick Opus in the model menu for this session, then send "continue". The conversation carries over, so Opus picks up with everything here, including the uncommitted work on `feat/m15-feel`.

When it resumes, the remaining work is the "Not done" list (handwriting font, creature polish, star-fill animation, the docs and snapshots) and the browser checks I didn't get to (ink bottle, Blotting paper, streak recovery, the guided-try callout, the Blotter's effect, reduced motion, Gentle mode and the other themes).

If you'd rather keep this session as it is, I can instead start a separate Opus session with a brief of that remaining work. It would share this checkout, so the uncommitted changes would be there for it.

*Quick replies: “continue” → “continue”*

## 🧑 Sent while Claude was working

> the arrow pointing to that tutorial target is weird

*Claude ran 12 commands, made 13 other tool calls.*

### 🤖 Claude

The tutorial arrow is fixed, and the rest of the plan is now finished. `npm run check` (294 tests) and `npm run build` both pass, and everything is still uncommitted on `feat/m15-feel`.

**The arrow:** it used to curve from the middle of the note to wherever the creature happened to be, with a fixed downward triangle on the end, so it came out as a squiggle or a crooked swoop. Now it's a short pen stroke from the note to just above the creature, and the arrowhead follows the stroke. On the top line the note moves below the creature and the arrow points up, so it doesn't crowd the HUD. I checked both cases in the browser.

**Also done:**
- **Handwriting font:** headings, grades, banners and notes use Caveat, bundled from npm with no network loading. I added it to `CREDITS.md` and copied its license to `licenses/`. The "Inkling" logo stays in Georgia because it's the brand mark. I also fixed Caveat's last letter getting clipped (the hint read "wora").
- **Creature polish:**
  - Drawings jitter slightly, like hand-drawn animation.
  - Each typed letter pops off the creature.
  - The locked creature gets a red-pen underline that draws in.
  - Drips flick ink when beaten, and Blotlings soak into the page and leave a faint mark.
- **Graded page:** the stars are now drawn shapes that fill in one by one after the grade is stamped.
- **Wording:** the "Mistakes cost ink" tip no longer says "from here on", which read oddly on a Practice notebook's first page.
- **Docs:**
  - M15 shots and a new M15 section in `docs/progression/README.md`; I removed the generated shots the page doesn't use.
  - The snapshot tour now captures the briefing card.
  - The `REQUIREMENTS.md` milestone table now covers M14 and M15.

**Checked in the browser:**
- the ink bottle (ink went from 35 to 55, and the ink bar glows)
- Blotting paper's "Soaked up" sheet
- the Blotter's wave
- the guided-try note
- night theme with reduced motion and Gentle effects
- no console errors

Your save and settings are back exactly as they were before I tested. The two console errors from yesterday were leftovers from mid-edit reloads, not a real bug.

**Not checked:** the high-contrast theme, and the clean-run ink refill on screen (unit tests cover it). The old `latest/page-done.png` is still in git but the gallery no longer uses it, so you may want to delete it.

*Quick reply: “commit this and merge it into main”*

## 🧑 Prompt

> I really want to start adding support for at least two new keyboard layouts now

*Claude ran 2 commands, made 2 other tool calls.*

### 🤖 Claude

Dvorak and Colemak now work alongside US QWERTY, on `feat/m16-layouts` in this checkout. Each player picks a layout in Settings, and the choice is saved per player (save version 8). The report and the files match, and I re-ran `npm run check` myself (331 tests pass). Nothing is committed yet, and your custom-domain stash is untouched.

The [layouts session](#local_fc37916c-a910-4609-bfb8-ca08b2b07fb6) has the full details if you want to review it or ask for changes there.
