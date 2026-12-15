# Apprentice mode improvements

Claude Code session started 2026-11-13. 7 prompts, 8 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> I want to start the next round of improvements:
>
> * The chapter list in the apprentice menu has some height inconsistencies where some boxes only have 1 sub line and others have 2. This should be uniform
> * It would be nice to slightly increase letter spacing for blotlings to ensure they are easy to read
> * This game may be used by multiple people in the same browser. It would be cool to introduce a profile system to allow multiple players to keep track of their gameplay from the same browser.
> * During apprentice mode it would be nice if the player could exit the campaign to enter practice mode. When this happens, practice mode should automatically match the campaign difficulty and use a key selection that matches the progress of that campaign chapter.
> * It would be nice if there was a permanent key selection that was always associated with the highest apprentice chapter that the user is currently on. So they can just select practice mode and then select their current skill level.
> * There is a delay between when the last character of a target is hit and when the animate ink blob hits it. This can be a little distracting it makes it hard in the moment to know if you've actually finished the target especially while muted. It would be nice to include some sort of animation or final state to indicate that the target is defeated before the animated blob hits it.
> * Let's move the ghost reveal to any random value between the first quarter of the screen and the first half.
> * Some difficulty scaling improvements:
>    * The crimson and violet difficulties should use smaller word sizes to help compensate for their increased difficulty. I cannot even make it passed chapter 3 of expert... that's a bit too hard.
>    * One of the original requirements was that each wave would be a single type, but I want to deviate from that a little. Let's make the 2 primary waves the ink blots (single character) and the blotlings (full word), and later on for added difficulty we can add the buffered phrases and corrections sporadically to increase difficulty, but not to completely overwhelm.
>    * Let's delay the tripple word target (violet) until a little further in the game)
> * Some design changes
>    * Let's use slightly different shapes between the black, crimson, and violet targets. The color is useful but it would be more fun if they had slightly unique shapes between them. Or more menacing personalities.
>    * When a player unlocks a new character, let's display that shape on the screen so they know what they unlocked. right now the game relies too much on text to indicate status or rewards, but this is a game for kids so it should be a bit more visual.
>    * On that note when a player unlocks a new character or visual improvement they should be given the option to equip it immediately
> * There should be an about this game section in the main menu where they can learn about what the game is and why it was made, and also include a link to the GitHub repo using the GitHub logo so they can view the open source code:
>    * It would also be cool if there was a form or at least a link to the form that would take them to GitHub where they can suggest features, improvements, or bug fixes.

### ❓ Claude asked

- For profiles, what should each player get their own copy of? (Today the save — keys, stats, Apprentice stars, ink/level, cosmetics, notebook — lives in IndexedDB, and display settings like theme/text size/volume live separately in localStorage.)
  - Save per profile (Recommended)
  - Save + settings per profile
- On 'crimson and violet should use smaller words / I can't get past chapter 3 of expert': crimson/violet are the 2- and 3-life creatures, which don't appear until Apprentice chapter 5 — so chapter 3 on Expert is hard because of the Expert profile itself (1.5× speed, +2 on screen, longer words). What should I change?
  - Both (Recommended)
  - Only crimson/violet words
  - Only soften Expert
- Mixed pages: drips and blotlings become the two main page types, with run-ons (phrases) and misprints (corrections) sprinkled in later. Should the dedicated run-on and misprint pages go away?
  - Sprinkle only (Recommended)
  - Keep a few dedicated
- When you say 'unlocks a new character', do you mean the cosmetic unlocks (pen nib styles like Quill/Brush/Gold, splatter colours, paper styles), or new letters/keys learned in an Apprentice chapter?
  - Cosmetics (Recommended)
  - Both

**Answer:** Your questions have been answered: "For profiles, what should each player get their own copy of? (Today the save — keys, stats, Apprentice stars, ink/level, cosmetics, notebook — lives in IndexedDB, and display settings like theme/text size/volume live separately in localStorage.)"="Save per profile (Recommended)", "On 'crimson and violet should use smaller words / I can't get past chapter 3 of expert': crimson/violet are the 2- and 3-life creatures, which don't appear until Apprentice chapter 5 — so chapter 3 on Expert is hard because of the Expert profile itself (1.5× speed, +2 on screen, longer words). What should I change?"="Both (Recommended)", "Mixed pages: drips and blotlings become the two main page types, with run-ons (phrases) and misprints (corrections) sprinkled in later. Should the dedicated run-on and misprint pages go away?"="Sprinkle only (Recommended)", "When you say 'unlocks a new character', do you mean the cosmetic unlocks (pen nib styles like Quill/Brush/Gold, splatter colours, paper styles), or new letters/keys learned in an Apprentice chapter?"="Cosmetics (Recommended)". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Inkling: next round of improvements

## Context
Playtesting turned up a list of polish, balance and feature requests: uneven chapter cards, hard-to-read blotling text, no way for siblings to share a browser, no bridge from Apprentice into Practice, an unclear "did I finish it?" moment while ink is in flight, Expert being brutal early, single-kind pages feeling samey, variants that only differ by colour, text-only unlock rewards, and no About page. Decisions confirmed with the user:
- **Profiles:** one full save per profile; display/audio settings stay shared per browser.
- **Difficulty:** shorter words on crimson/violet creatures *and* ease Expert/Hard early on.
- **Wave mix:** no more dedicated run-on/misprint pages; drip and blotling pages, with run-ons/misprints sprinkled in later.
- **Unlocks:** "character" = cosmetics (nib, splatter, paper); show them visually with an "Equip now" option.

Work on branch `feat/m14-profiles-and-polish`, in the order below (each group is a natural commit). Every new string goes through `t()`/`en.ts`; every tuning number goes in `src/core/config.ts`.

## 1. Quick polish
- **Uniform chapter cards** (`src/ui/menu.ts:287-327`, `src/ui/menu.css:220-255`): the locked text "Clear the chapter before to open it" wraps to two lines. Shorten it to "Locked" (the 🔒 already explains), give `.menu-detail` `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`, and give `.menu-chapter` a fixed `min-height` so every card matches.
- **Blotling letter spacing** (`src/render/creatures/common.ts:37-51`, `blotling.ts`): add a `letterSpacing` option (about 0.08em, as a named constant) to the blotling text style, and pass the same style to `measure`/`letterCenter` so shots still land on the right letter. The body pill already sizes from `measure`.
- **Ghost reveal range:** replace `variants.revealAt: 0.55` with `revealAt: { min: 0.25, max: 0.5 }`. Roll a per-target `revealX` at spawn in `spawnTarget` (`src/core/world.ts:381-411`) using `world.random`, and have `isRevealed` (`world.ts:334-340`) and `applyGhost` (`common.ts:202-215`) use `target.revealX` instead of `GHOST_REVEAL_X`. Change "halfway" in the help text (`en.ts:238`) and comments.

## 2. Difficulty and wave mix (`src/core/config.ts`, `world.ts`, `campaign.ts`, `content/contentSource.ts`)
- **Cap drips by distinct keys:** this is the main reason early Expert feels impossible. With 2-5 keys and up to 8 drips on screen, many drips share a first letter. Cap `maxOnScreen` on drip pages at `max(2, keys − 1)` in `pageParams`/`updateSpawner`.
- **Soften Expert and Hard:** retune `DIFFICULTY_PROFILES` (for example Expert speed 1.5→1.35, spawn 0.65→0.75, maxOnScreen +2→+1, complexity +0.3→+0.2). In Apprentice, blend the profile toward Normal over the first chapters (a new `apprentice.profileEaseChapters`, applied next to `easeForBeginners` in `campaign.ts:70-81`).
- **Shorter words on variants:** add `variants.complexityScale: { 2: 0.6, 3: 0.4 }`. In `payloadFor` (`world.ts:355-375`) and `nextLife` (`world.ts:437-455`), scale the complexity used to pick each word by the creature's lives.
- **Delay violet:** change `variants.violet.fromChapter` from 2 to 4 (Apprentice effective chapter, so violets first appear around chapter 17; Practice chapter 4).
- **Sprinkles instead of dedicated pages:**
  - Page plans (`apprenticePlan` in `campaign.ts:48-55`, `GAME_CONFIG.chapters`) only use `drip` and `blotling`.
  - Add `GAME_CONFIG.sprinkles = { runon: { fromApprenticeChapter, fromChapter, chance, perChapter, max }, misprint: {…}, maxPerPage, maxOnScreen: 1 }`.
  - `pageParams` returns per-page sprinkle chances; `spawnTarget` rolls on blotling pages to spawn a run-on (only when space is in the keys, as `canUse` checks) or a misprint, using that kind's base speed and ink loss.
  - In Apprentice, run-ons come from about chapter 11 and misprints from about chapter 16, at most 1 on screen and about 2-3 per page.
  - **Risk to check:** input routing with mixed kinds on one page. `typeChar`/`editBuffer` in `src/core/input.ts` must route by the *locked target's* kind, and Backspace must only edit a locked run-on or misprint. Add tests.
- Update tests in `campaign.test.ts`, `variants.test.ts`, `config.test.ts` and `world.test.ts`, plus the README sentence that says "each page is either all drips or all Blotlings".

## 3. Target visuals (`src/render/creatures/`, `renderer.ts`)
- **Distinct variant shapes**, so lives no longer show by colour alone (DESIGN.md colour-blind rule):
  - Black, 1 life: today's soft blob.
  - Crimson, 2 lives: a jagged or spiky outline, two little horns, angry brows by default, a smirk.
  - Violet, 3 lives: a larger, lumpier body with a wavy tentacle hem, a third eye and a drippy crown.
  - Put this in `drip.ts` and `blotling.ts` via shared helpers in `common.ts` (`drawHorns`, `drawCrown`, outline jitter). As lives drop, the creature visibly transforms (violet → crimson → black).
- **Defeated state before the ink lands:**
  - Add `defeat()` to creature views.
  - In the `'destroyed'` handler (`renderer.ts:291-310`), call it the moment the ghost view is created. It switches to an `x x` face, turns all text `inkFaded` with a strike line, and briefly squashes or shudders the body (skipped under reduced motion).
  - The `dying` loop keeps animating that pose until `onLand` splatters it.
  - For `'hit'` (a life lost), flash a quick ring and pop the pip immediately.

## 4. Profiles (`src/storage/`, `src/ui/`, `src/main.ts`)
- **Storage** (`src/storage/store.ts`):
  - Keep the IndexedDB `saves` store. Add a `profiles` record holding `{ activeId, profiles: [{ id, name, badge, createdAt }] }`. Each profile's `SaveData` lives under its own key.
  - On first load, the existing `main` save becomes profile 1 ("Player 1", id `main`), so no data moves.
  - Add `SaveStore.switchTo(id)`, which flushes and then loads the other profile, and `ProfileStore` helpers to create, rename and delete profiles.
  - Rename the existing `Profile` TS interface (ink and cosmetics) to `Progression` to avoid confusion. The `profile` field name is unchanged, so `SAVE_VERSION` does not change.
  - The profiles record has its own small `version` and sanitizer, kept apart from `SaveData`.
- **UI:**
  - New `MenuScreen` `'profiles'` in `menu.ts`: a list of profile cards (name plus badge), Add (name input and a pick of colour badges), Rename, and Delete (confirm; refused for the last profile).
  - The title screen shows "Writing as **Name** · Switch (P)". Practice moves to a different key if needed; check current `data-key` shortcuts first.
  - On launch, if there are 2 or more profiles, open on the "Who's writing?" picker.
  - Save data export, import and erase act on the active profile.
- **Docs:** update `PRIVACY.md` to cover profiles, mention the localStorage settings, and fix the wrong "B on new-notebook" note.
- **Tests:** profile index sanitizer, migration from a single save, switching keeps each profile's data apart (with `MemoryBackend`).

## 5. Apprentice ↔ Practice
- **"Practice these keys" in the pause menu**, Apprentice only (`menu.ts:372-384`):
  - Use a new hook. It sets `store.data.keys = apprenticeKeys(chapter)` and `store.data.difficulty = world.difficulty`, then runs the same path as `actions.start` (`main.ts:174-193`) with `setContent(contentFor(keys))` and `startPractice`.
  - Apprentice stars are already saved per page, so nothing is lost.
- **Permanent "My Apprentice keys" preset:**
  - Add a dynamic built-in preset to the Type Case (`src/core/keySelection.ts` `builtInPresets`, `src/ui/typeCase.ts`). Its label is "My Apprentice keys (Chapter N)" and its keys are `apprenticeKeys(unlocked − 1)` for the active profile.
  - Add a one-click "Use my Apprentice keys" button on the Practice (`newNotebook`) screen.

## 6. Visual unlocks with "Equip now"
- **New `src/ui/cosmeticArt.ts`:** inline SVG for each cosmetic, following the `LOGO_SVG` pattern (`menu.ts:59-67`).
  - Nibs are ported from the `drawNib` polygons (`renderer.ts:99-129`).
  - Splatters are a splat shape in the `splatterColor` hex.
  - Papers are a small ruled, graph or parchment swatch.
  - The SVGs read the palette from `theme.ts`.
- **New `src/ui/unlockDialog.ts`**, opened from `main.ts` after `earnInk()` (`main.ts:427-436`) whenever `unlocked` is non-empty, on both `pageCleared` and `notebookComplete` (the latter currently drops unlocks).
  - For each new item: a big SVG, its name, and an **Equip now** button that calls the existing `onEquip` (`main.ts:370-375`). There is also a **Later** button.
  - A level-up shows the rank name with the nib art.
  - It uses the `dialogOpen` guard so game keys don't leak through.
  - Check that `renderer.rebuild()` is safe during the `pageCleared` phase. If it isn't, defer equipping to the next page.
- **The Desk screen** (`menu.ts:198-252`) also shows the SVG preview next to each radio option. Locked items appear as greyed silhouettes.

## 7. About screen
- **New `MenuScreen` `'about'`**, with an "About" button in the title screen's 3-column row (key `i`). It covers:
  - what Inkling is (a cozy typing game where you choose your keys; offline, private, free)
  - why it was made: for the author's kids, built with an AI coding assistant, with the transcripts public. Adapt this from the README note.
  - a GitHub mark link to `https://github.com/pwbrown/inkling` ("View the source")
  - a "Suggest an idea or report a bug" link to `https://github.com/pwbrown/inkling/issues/new/choose`
- Links are plain `<a target="_blank" rel="noopener noreferrer">`. They are player-triggered navigation, not fetches, so the CSP is unchanged. Note this in `PRIVACY.md`.
- The GitHub mark is inline SVG, used per GitHub's logo guidelines. Credit it in `CREDITS.md`.
- **Add `.github/ISSUE_TEMPLATE/`:**
  - `bug_report.yml`, `feature_request.yml`, and `config.yml`
  - kid-friendly fields: what happened, what you expected, browser, and chapter or difficulty

## Verification
- `npm run check` and `npm run build` pass. New and updated unit tests cover drip caps, variant complexity scaling, the reveal range, sprinkles and input routing, profile storage and switching, and the Apprentice preset.
- `npm run dev`, checked in the browser pane:
  - Contents cards are equal height, and stay so on a narrow viewport.
  - Blotling spacing looks right and shots hit the right letters.
  - A defeated creature shows `x x` before the splat, including with sound muted.
  - Variant shapes look distinct in the classic, contrast and night themes.
  - Ghosts reveal between 25% and 50% of the page width.
  - Expert chapters 1-4 are playable.
  - A run-on or misprint sprinkle appears on a late Practice chapter.
  - Create, switch, rename and delete profiles; each keeps its own progress.
  - "Practice these keys" from the pause menu carries over keys and difficulty.
  - The Apprentice preset matches the current chapter.
  - The unlock dialog shows art and "Equip now" changes the nib in game.
  - The About links open GitHub in a new tab.
- `npm run build && npm run preview` to confirm the service worker still loads offline.


</details>

*Claude changed 10 files, ran 67 commands, made 57 other tool calls.*

### 🤖 Claude

Everything on your list is built on `feat/m14-profiles-and-polish`. `npm run check` and `npm run build` pass (242 tests), and I tried most of it in the browser. Nothing is committed yet.

**Quick polish**
- **Chapter cards:** every card is now the same height. The locked ones had a long message that wrapped to two lines; it now just says "Locked".
- **Letter spacing:** Blotling words have a little more space between letters. The ink shots still hit the right letter.
- **Ghosts:** each ghost now shows its text at a random point between a quarter and half way across the page.

**Difficulty and wave mix**
- **Why Expert felt impossible:** early drip pages could have up to 8 drips on screen while you only knew 2–5 keys. Many drips shared a letter, so typing one could hit the wrong drip. Drip pages now never show more drips than your keys can tell apart.
- **Expert and Hard toned down:** both are softer overall. In Apprentice they also start close to Normal and build up to full strength by chapter 10. Expert chapter 3 now runs at about speed 73 and 3 drips on screen; Normal is 63 and 3.
- **Shorter words:** crimson creatures get shorter words for every life, and violet ones shorter still.
- **Violet comes later:** violet creatures now first appear around Apprentice chapter 17 (chapter 5 in Practice).
- **Mixed pages:** every page is now drips or Blotlings. Run-ons (from chapter 11 in Apprentice) and Misprints (from chapter 16) sneak onto word pages now and then: at most one on screen and three per page. Star totals per chapter don't change.
  - One rule change came with this: if you mistype on a word page, the key no longer lands in a nearby Misprint by accident. You start a Misprint with Backspace, Delete, the arrow keys or Tab.

**How the creatures look**
- **Own shapes:** crimson creatures are spiky, with horns and a scowl. Violet ones are lumpy, with a crown, a third eye and a wavy edge along the bottom. A creature changes shape as it loses lives.
- **Finished targets:** the moment you type the last letter, the creature gets `x x` eyes, a red-pen tick and a quick squash, before the ink lands. It works with the sound off.

**Players**
- **"Who's writing?":** each player has a name and a coloured ink-drop badge, and their own notebook, stars, ink, desk and key stats. Theme, text size and sound settings stay shared.
- **Switching:** press U on the main menu (or click "Writing as…") to switch, add, rename or delete players. With more than one player, this screen opens when the game starts.
- **Existing progress:** today's save simply becomes "Player 1", so no progress is lost and the save format doesn't change.

**Apprentice to Practice**
- **From the pause menu:** pausing an Apprentice chapter offers "Practice these keys" (P). It starts Practice with that chapter's keys at the same difficulty.
- **"My Apprentice keys":** a permanent choice on the Practice screen and in the Type Case. It always matches the furthest chapter you've reached.

**Unlocks**
- **Unlock card:** when you unlock something, a card pops up with a picture of it and a "Use it now" button.
- **Desk pictures:** the Desk now shows a picture of every pen, ink and paper. Locked ones are greyed out.

**About screen**
- **Content:** press I on the main menu. It explains what Inkling is and why it was made, with a GitHub-logo link to the code and a "Suggest an idea or report a bug" link. I wrote the "why" text from your README note, so adjust it if you'd like it in your own words.
- **Issue forms:** I added kid-friendly bug and idea forms in `.github/ISSUE_TEMPLATE/`.
- **Docs:** `PRIVACY.md` and `CREDITS.md` now cover players and the GitHub links.

Not tried yet:
- I didn't watch a ghost reveal or a Run-on/Misprint sneak in during a real game; only the unit tests cover those.
- I didn't run the production build in preview to confirm it still works offline.
- My test players ("Sam", plus ink and a violet splatter on Player 1) are left in the dev browser's local storage.

When you commit, I'll also run `npm run transcript` and include the updated transcripts.

*Quick replies: “Commit” → “Merge to main” → “Push main”*

## 🧑 Prompt

> check the deploy finished

*Claude ran 1 command, made 2 other tool calls.*

### 🤖 Claude

The deploy finished and the update is live.

- **GitHub Actions:** the Deploy and CI runs for `bd874fa` both passed.
- **Live site:** I loaded https://pwbrown.github.io/inkling/ and the main menu shows the new build, with the "Writing as Player 1" chip and the About button.

## 🧑 Prompt

> The deploy finished and the update is live.

### 🤖 Claude

Yes, this round is done. It's merged, pushed and live, and the working tree is clean on `main`.

Things worth checking in a real playtest, since tests cover them but I didn't watch them in a game:
- A ghost appearing somewhere between a quarter and halfway across the page.
- A Run-on or Misprint sneaking onto a later word page.
- Whether early Expert chapters now feel fair to your kids.

If you have more changes, send them over.

## 🧑 Prompt

> Another round of changes:
>
> * The checkmark animation on defeat should be removed. It's too much and the other animation is enough
> * The Ghost reveal is the opposite of what I want, it's appearing between a quarter and half of the screen closest to the nib, but it should be a quarter to a half from the right side of the screen.
> * When you select some nibs like the fountain pen, the whole UI shifts. It should be static.
> * It is way to easy to unlock new items. A little delayed gratification would be nice.
> * I've seen some questionable words pop up like Jackass, Sperms, and other reproduction/sexual terms that may not be expletives, but are not kid friendly. Can you review the list

*Claude changed 1 file, ran 22 commands, made 5 other tool calls.*

### 🤖 Claude

All five fixes are in on `fix/m14-feedback`. `npm run check` and the build pass (244 tests, including a new one for the word list). Nothing is committed yet.

1. **Red tick removed.** A finished creature now just gets `x x` eyes, a quick squash and a slight fade until the ink lands.
2. **Ghosts reveal from the right side.** Each ghost now shows its text somewhere between a quarter and half of the way in from the right edge. One test ghost revealed at x=856, inside that range (640–960).
3. **The Desk no longer shifts.** Two things caused it:
   - **The check mark:** it was added to the item's name, which changed the card's width and pushed the others around. Cards are now a fixed size and the check sits in a corner.
   - **Scrolling:** every click redrew the screen and jumped it back to the top. Scroll position and focus now stay put.

   I clicked through pens, inks and papers on a scrolled Desk, and nothing moved.
4. **Unlocks take longer.**
   - **Ink per level:** each level now needs twice as much ink. Level 2 takes about 2 pages and level 8 about 50.
   - **Spacing:** unlocks are spread over more levels, with nothing in between. Crimson ink comes at level 2, quill 4, violet 5, graph paper 6, brush 8, teal 10, parchment 12, gold nib 14 and gold ink 16.
   - **Notebook bonus:** finishing Apprentice now gives 500 ink.
   - **Existing players:** they will drop a few levels under the new curve. Anything they currently use stays usable, so nobody loses the item they picked, but they'll see the unlock card again when they re-reach those levels.
5. **Word list cleaned.** I scanned all ~56,000 words by category, read every match, and removed 527:
   - **Sexual and reproductive:** sperm, pregnant, erection, seduce, lust, virgin, breast and their forms.
   - **Crude insults and slurs:** jackass, idiot, moron, stupid, queer, midget, gypsy.
   - **Drugs, alcohol and tobacco:** including beer, wine and cigarette.
   - **Graphic violence:** murder, torture, massacre, kidnap, gunshot.

   Harmless words that contain one of these stay in, like butter, grape, wombat, abreast, scrapped, psychology and condominium. The new test checks for both kinds.

Two calls in the word list you may want to change:
- **Kept:** gay and lesbian (identity words, not insults), plus toilet humour (poop, fart) and everyday words like gun, bomb and kill. These are easy to add if you'd rather drop them.
- **Removed:** rare but harmless words that start with "sex", like sexton and sextant, to avoid giggles.

The term lists are in `scripts/build-words.ts`.

## 🧑 Prompt

> This is making me think that we want a more fluid filtering system. Maybe we can flesh this out later, but for now let's filter out the identify words and toilet humor, but we may also want an adjustable content filter. So family friendly would be the default experience, but then there could be two more levels above that that allow for less filtering.

*Claude ran 3 commands.*

### 🤖 Claude

Identity words and toilet humour are now blocked, which removes 49 more words. `npm run check` (244 tests) and the build pass, and nothing is committed yet.

- **Identity words:** gay (and gayer, gayest, gayness), lesbian, lesbians, lesbianism. Bisexual, homosexual and heterosexual were already blocked by the original blocklist.
- **Toilet humour:** poop, fart, pee, burp, belch, puke, vomit and snot (with their other forms), plus nincompoop, flatulence, potty, tush, fanny and weeing.
- **Kept:** harmless look-alikes like farther, speed, spotty, nosegay and shampoo, and plain words like toilet and diaper. The word-list test now checks both sides.

**Adjustable content filter:** this fits well later. The terms in `scripts/build-words.ts` are already grouped by category, so each group could get a level:
- **Family friendly (default):** everything blocked, as now.
- **Middle level:** brings back mild groups like identity words, toilet humour and alcohol.
- **Least filtered:** also allows things like body and reproduction words. Slurs and swearing stay blocked at every level.

It would need a setting in Settings, a word pack that records each word's group, and probably a grown-up check before lowering the filter.

*Quick replies: “Commit, then filter” → “Commit and merge”*

## 🧑 Prompt

> Not yet, I want to add one more thing. I want to add blotlings a bit earlier in the apprentice journey. Even in Chapter one where it's only j and f. In situations where words cannot be generated just generate gibberish using the keys that are available so far

*Claude ran 7 commands, made 5 other tool calls.*

### 🤖 Claude

Blotlings now appear from chapter 1. It's on `feat/early-blotlings`, and `npm run check` (247 tests) and the build pass. It isn't committed yet, and `main` is still unpushed.

- **Chapters 1–4** (2 to 5 keys) used to be three drip pages. They're now drip, drip, then a Blotling page, the same as chapters 5–7. Each chapter keeps the same number of pages, so stars earned so far still line up.
- **Made-up words:** when there aren't enough real words for the keys learned so far, Blotlings carry short strings made of those keys, like `fjf` or `jffj`. Early chapters get 2–4 letters, and the same letter never comes three times in a row. Once a few real words fit, they're mixed in, and from 25 words on only real words appear.
- **One at a time:** the rule that keeps drips from crowding a beginner now covers Blotlings too. With only `f` and `j` there's at most one Blotling on screen in chapter 1, and never more than two while you know few keys.

I played chapter 1 through to page 3 in the browser. It shows a single "fjjf" Blotling, as in the screenshot. A new test checks that chapter 1's Blotlings only use `f` and `j`, at 2–4 letters. I also updated the README.

*Quick replies: “Commit and merge” → “Push main”*

## 🧑 Prompt

> On the main menu, one player was confused by the "Save data" button and was afraid to click it even though it goes to a sub menu. Let's rename it to something like "Manage Save Data" (or something else if you have a suggestion)

*Claude ran 3 commands, made 4 other tool calls.*

### 🤖 Claude

The **Save data** button is now **Manage saves**, and the dialog it opens has the same title. "Manage" makes it clearer that the button opens a set of choices rather than doing something right away. It also fits on the half-width button without wrapping, as the screenshot shows.

The B shortcut still works, and `README.md` and `PRIVACY.md` use the new name. `npm run check` passes (247 tests). The change is on `fix/manage-saves-label` and isn't committed yet.

If you'd like a friendlier name for kids, "My saves" would fit just as well.

*Quick reply: “Commit, merge, push”*
