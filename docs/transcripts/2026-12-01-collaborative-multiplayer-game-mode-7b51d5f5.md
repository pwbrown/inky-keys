# Collaborative multiplayer game mode

Claude Code session started 2026-12-01. 13 prompts, 10 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Let's start the next milestone to brainstorm and plan the collaborative multiplayer game mode.

### ❓ Claude asked

- Inkwell Watch arena shape: how should creatures approach the central inkwell? (Today everything walks right-to-left along ruled lanes toward the red margin.)
  - Four arms of lanes (Recommended)
  - Free 360° approach
- Whose keys and words do the creatures use in a party? (Each player has their own key selection, layout and words language.)
  - Host picks for everyone (Recommended)
  - Keys everyone has
  - Per side, by whoever stands there
- How should a game of Inkwell Watch be structured?
  - Endless watch, team score (Recommended)
  - Fixed night of pages
- How should the milestone be split?
  - Solo first, then party (Recommended)
  - Solo and party together
  - Design doc only for now

**Answer:** Your questions have been answered: "Inkwell Watch arena shape: how should creatures approach the central inkwell? (Today everything walks right-to-left along ruled lanes toward the red margin.)"="Four arms of lanes (Recommended)", "Whose keys and words do the creatures use in a party? (Each player has their own key selection, layout and words language.)"="Host picks for everyone (Recommended)", "How should a game of Inkwell Watch be structured?"="Endless watch, team score (Recommended)", "How should the milestone be split?"="Solo first, then party (Recommended)". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Milestone 45: Inkwell Watch (co-op defense)

## Context
REQUIREMENTS §13e lists milestone 45 as a co-op defense mode, still to be designed: a central inkwell with four sides, one player per side, creatures from every direction, **Tab** to move to a free side, 1–4 players in an L-Ink party or solo offline. Round 6 is done (up to 2.43.0), so this is next. Every creature mode today assumes one typist and creatures walking right-to-left along `x` toward `MARGIN_X`. The L-Ink netcode only knows how to run a Race. This plan settles the design and splits the work into three parts.

**Decisions (from the user):** four arms of straight lanes; the host picks keys, difficulty and words language for everyone; endless watch with a team score; solo first, then party.

## Design

**Arena.** The page has a plus shape. An inkwell sits in the middle, and each side (N/E/S/W) is an arm of straight lanes running into it: 3 lanes on E/W, and 2 or 3 on N/S (the prototype decides). Labels always stay horizontal (legibility first). Creatures face the inkwell: the W arm flips them, and N/S keep facing sideways (the prototype decides). N/S arms are shorter (about 280 px against 560), so each arm's speed is scaled by its length and a creature takes the same time to arrive from any side.

**Players and sides.**
- Each player's Nib stands at their side's rim, in their ink colour, and everyone sees the whole arena.
- Typing only locks onto creatures on your own side, which keeps players from fighting over a lock.
- **Tab** moves clockwise to the next free side, and **Shift+Tab** moves the other way. **Arrow keys** jump straight to that side if it's free; arrows are never typed characters in creature modes.
- Moving drops your lock but keeps your progress on the creature. Only one player can stand on a side.
- Sides nobody is defending get a warning mark when a creature is close.

**Pressure.** Spawns come in **gusts**: the busiest side changes over time, so with fewer than four players people must move. With four players, gusts overload one side for a while. Each wave is one creature type (§2 rule), alternating Drips, Scrawlers and later Run-ons. A boss comes every 5 waves, starting with the Spill, whose Inkmites split onto different sides. The other bosses come in 45c.

**Ink and score.**
- The inkwell's ink is shared: a creature reaching the rim drains it, and the watch ends when it runs dry.
- Each player has their own combo, per-key stats and saves.
- The result card shows the team's waves and score, then a row per player: keys, WPM, accuracy and creatures stopped.
- The team's best watch is kept per save, solo and party separately.

**Naming.** "Inkwell Watch" is a working name, but milestone 37 wants plain names. Proposed: **Defend the Inkwell**, under **Play**. To confirm before strings land; French and Spanish get their own plain names.

## Part 45a: solo arena (offline)
A new mode on the main menu that stands alone and doesn't touch `World` or the existing modes.

- **`src/core/watch.ts`** (+ tests) holds the pure rules:
  - **State:** `WatchState` with `players[]` (`id`, `side`, `lockedId`, `combo`, `stats`, `pendingAccent`) and targets on paths (`side`, `lane`, `dist` to the rim, `prevDist`, `speed`, `stallMs`, `knockPx`, `lives`, payload/progress).
  - **Waves and spawns:** wave/boss schedule and gust spawner.
  - **Turns from `world.ts`/`input.ts`:**
    - "x decreasing" becomes "dist decreasing", so `mostUrgent` means the smallest `dist` on your side.
    - Knockback and `heldBack` work along `dist`.
    - `pastMargin` becomes `dist <= 0`.
  - **Typing:** `typeChar(state, playerId, ch)`, `moveSide(state, playerId, dir | side)`.
- **Reuse, don't copy:**
  - `rng.ts` (`seeded`, salt with side), `FixedStepLoop` (`src/core/loop.ts`), `ContentSource`/content packs, `stats.ts` and `grade.ts`, and `aim.ts` `intercept`.
  - Push-back `stall()` (`src/core/pushBack.ts`), the accent forgiving/compose helpers, and the distinct-first-letter rule from `payloadFor` (per side).
  - Where a helper in `input.ts`/`world.ts` takes `World` only for a few fields (e.g. `startsWith`, `editBuffer`, `forgiven`), narrow its parameter type so both can call it instead of duplicating.
- **Config:** `GAME_CONFIG.watch` in `src/core/config.ts` holds arm lanes and lengths, rim radius, gust timing, waves, the boss interval and ink loss.
- **Session and rendering:**
  - **`src/watchSession.ts`** follows `fairCopySession.ts`: its own container, keyboard binding, `FixedStepLoop`, `update`/`destroy`, and a result card with buttons (milestone 44 style).
  - **`src/render/watchView.ts`** draws the plus-shaped ruled page, the inkwell and rim, and a Nib per player. It reuses the creature views from `src/render/` (flipping them by side) and the shot/splatter effects with a real velocity vector. It adds a `prevDist` interpolation and draws the HUD: shared ink, team score, wave and a corner Pause button.
- **Wiring:**
  - A menu tile in `src/ui/menu.ts` (Play group) through a new `MenuHooks.onWatch`, wired in `src/main.ts` like Fair Copy (`let watch: WatchSession | null`, and the keyboard suspend check at ~line 2172).
  - `myStatus()` reports `playing watch` (add the activity to `ACTIVITIES` in `src/core/net/lobby.ts`).
- **Teaching:** one-line tips, at most one popup (memory: terse player text). The first popup is "Tab moves you to the next side." Unguarded sides and the first gust get a toast.
- **Save:** add `watchBest` to `SaveData`, bump `SAVE_VERSION` (18 → 19) and add a migration in `src/storage/schema.ts`.
- **Strings:** add every string to `src/i18n/en.ts`, `fr.ts` and `es.ts` (drafted, for native review), and add a How to play entry.
- **Demo:** `?watch=demo&bots=…` runs bot players on other sides for screenshots.
- **Checkpoint:** prototype the arena first (geometry, one wave of Scrawlers, Tab) and **show screenshots for feedback before polishing visuals** (memory: verify designs after prototyping).
- **Release:** a release entry in `src/core/releases.ts` (Beta) and a minor version bump.

## Part 45b: L-Ink co-op
- **Protocol** (`src/core/net/protocol.ts`): bump `PROTOCOL_VERSION` 4 → 5. Add `PlayerStatus` `{s:'inGame', game:'race'|'watch'}`, replacing `{s:'racing'}`. New messages:
  - host → guests:
    - `watch{seed, keys, lang, difficulty, startAt, seats:{id,side}[]}`
    - `watchState{…}`, a compact snapshot at 20 Hz: targets as arrays, players' sides/locks/progress, ink, score, wave
    - `watchOver{results}`
  - guests → host: `watchKey{seq, ch}`, `watchMove{seq, dir|side}`, `leaveWatch`
  - Add reader branches with validation and size checks, plus tests.
- **Authority:** the host runs the only simulation and applies guests' keys to their players. Results come from the host's own counts, never from what guests report.
- **What guests see:** guests interpolate snapshots. A guest's own typing is shown at once (optimistic letters on their lock) and corrected by the next snapshot. LAN round trips are a few ms.
- **Host runtime** (`src/net/host.ts`): generalise the race-only paths:
  - `drop()` tells the active game, so a dropped guest's side becomes free.
  - A game-agnostic `startAt + seat.offsetMs` start.
  - A state broadcast timer alongside `standingsTimer`.
- **Guest runtime** (`src/net/guest.ts`) gets matching `onWatch`/`onWatchState`.
- **Party dialog** (`src/ui/lInk.ts`):
  - `onHostRace(game)` becomes `onHostStart(choice)`, with a game picker (**Race** / **Defend the Inkwell**).
  - The Watch choice offers a key preset (default All letters), difficulty, and the host's words language.
  - Start-when-free and the join prompt (`src/ui/joinPrompt.ts`) work for either game.
  - `main.ts` dispatches by game.
- **Leaving:** a guest's Esc/Leave frees their side and they become a spectator in the lobby. If the host leaves, everyone goes back to the lobby. The party best is saved on every device.

## Part 45c: bosses, teaching, tuning
- Arena versions of the Bookworm (segments along an arm), Squid (tentacles in neighbouring lanes, ink squirts on a side), Shuffler and Quill (text-only, so they carry over).
- Tune gusts, speeds and waves after playtests.
- Update How to play and the site pages (`site/<locale>/how-to-play`).
- Snapshots: `npm run snapshots -- m45` and `-- latest`, plus a `docs/progression/README.md` entry.

## Docs (start of 45a)
- In REQUIREMENTS §13e, replace milestone 45's "to be designed" with the scope above. Add an "### Inkwell Watch (milestone 45)" subsection holding the design rules.
- Add a DESIGN.md §6 entry for the arena look.
- Work on branch `feat/m45-inkwell-watch` (45b/45c on their own branches).

## Verification
- `npm run check` and `npm run build` pass. Unit tests in `src/core/watch.test.ts` cover:
  - arm-length speed scaling, `dist` ordering and per-side lock
  - Tab/arrow moves skipping taken sides
  - knockback along `dist`, shared ink, gust rotation
  - seeded determinism
  - plus protocol reader tests in 45b
- `npm run dev`, then play solo in the browser pane, and use `?watch=demo` for screenshots at desktop and phone width and in Night mode.
- 45b: a host and a guest in two browser windows on this Mac. WebRTC on local addresses works with no ICE servers. Check typing feel, a guest dropping mid-watch, and the version refusal.
- Production check: `npm run build && npm run preview`, so the service worker precaches the new chunk.


</details>

### ❓ Claude asked

- Which co-op format feels right as the opposite of Race? All of them use shared ink and a team score.
  - Same page, team creatures (Recommended)
  - Split lanes
  - Boss raid
  - Relay passage
- What should the mode be called? Mode names are plain since milestone 37 (Race, Free Play, Daily Challenge, Speed Test).
  - Team Up
  - Defend Together
  - Co-op
  - Play Together

**Answer:** The user answered: "Which co-op format feels right as the opposite of Race? All of them use shared ink and a team score."="Same page, team creatures (Recommended)", "What should the mode be called? Mode names are plain since milestone 37 (Race, Free Play, Daily Challenge, Speed Test)."="It would be nice if we could just reuse the main menu items for Free Play and The Typing Race. Those options would now be capable of being 1-4 players. So instead of selecting the game from the L-Ink menu, you would build the party there, and then in a sub menu for each game mode, you can select if the game should be played solo or with others. On the main menu there can be an indicator like "1-4" with a link icon on the Free Play and Race items so it's obvious that they can be played with multiple people. Maybe the names would need to be changed to reflect that?". Read the answers carefully — they may request clarification, changes, or that you not proceed — and follow what they actually say.

### ❓ Claude asked

- With Race on the main menu, what should Race do for someone not in a party?
  - Race ink bots (Recommended)
  - Opens L-Ink to build a party
- When a guest plays co-op Free Play with the host's keys, what should count on the guest's own save?
  - Key stats and ink (XP) (Recommended)
  - Nothing, just the team best
- Keep the names Free Play and Race, with the "1–4 🔗" badge showing they can be played together?
  - Keep names, add badge (Recommended)
  - Rename for multiplayer

**Answer:** The user answered: "With Race on the main menu, what should Race do for someone not in a party?"="No race is not its own mode, it is a variant of the typing test. So in solo mode you are just taking a typing test, in multiplayer mode you are still just typing a passage or doing a timed passage except that you are doing it along with others.", "When a guest plays co-op Free Play with the host's keys, what should count on the guest's own save?"="Key stats and ink (XP) (Recommended)", "Keep the names Free Play and Race, with the "1–4 🔗" badge showing they can be played together?"="Keep names, add badge (Recommended)". Read the answers carefully — they may request clarification, changes, or that you not proceed — and follow what they actually say.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Milestone 45: Play together (co-op Free Play, Speed Test for 1–4)

## Context
REQUIREMENTS §13e had milestone 45 as **Inkwell Watch**, a four-sided arena. After brainstorming, the user dropped that format. They still want a **collaborative** game as the opposite of the competitive race, and plainer names. Today party play is a separate thing: L-Ink's dialog has a Start button that only launches a Race, and Race isn't on the main menu.

**New direction (from the user):**
- **L-Ink only builds the party.** Games start from the normal main-menu modes, and each mode's submenu offers **Solo** or **With party**.
- **Free Play** becomes 1–4 players: a co-op defense of the same page with shared ink.
- **Race is not its own mode.** It is the **Speed Test** played together: a passage (random or chosen) or a timed test (30/60 s), typed alongside others.
- Names stay **Free Play** and **Speed Test**. Both main-menu tiles get a **"1–4 🔗" badge** (link icon) so it's obvious they can be played together.
- In co-op, everyone uses the **host's** keys, difficulty and words language. Each player's own key stats and ink (XP) still count on their own save.
- Co-op Free Play is endless with a team score: chapters and pages as usual, until the shared ink runs dry.

## Design rules

**Party and menus**
- The L-Ink dialog keeps everything to do with joining, the party list, busy/free status, removing players and leaving. Its Start/Start-anyway buttons move to the mode submenus.
- **Host's submenus:** with at least one guest, the Free Play submenu (the new-notebook screen) and the Speed Test submenu get a **Solo / With party (N)** choice. It defaults to With party while in a party.
- **Busy guests:** "Start when everyone's free" and "Start anyway" now appear on the host's start button in the submenu, using the same wait logic.
- **Guests' submenus:** guests see Solo only, plus a quiet line: "The host starts party games."
- **Starting a party game:** guests get the existing join prompt, generalised ("Free Play starting, join?" / "Speed Test starting, join?").
- **Unchanged:** Learn to Type and the Daily Challenge stay solo.

**Speed Test together** (the current Race, generalised)
- **One passage** (Random passage / Choose a passage): this is today's Race. The host's chosen or random passage, mistakes must be fixed, and the first to finish wins.
- **Timed (30/60 s):** new. The host sends a seed, so everyone types the same random text. When time runs out, players are ranked by net WPM, and the track strip shows progress as it happens.
- Ghosts are off in party tests. Solo Speed Test is unchanged, including your best as a ghost.
- **Results:** solo bests aren't recorded from party runs. This matches the Race beta's "nothing saved"; revisit later if wanted.

**Co-op Free Play**
- Everyone sees the same page on their own device.
- **Nibs and locks:**
  - Each player has their own Nib in the margin, in their ink colour, sliding to their own lock.
  - Each player has their own lock, so typing a first letter locks the most urgent match *not already locked by a teammate*.
  - A teammate's lock shows in their colour, with their initial beside the highlight, so it never relies on colour alone.
- **Team creatures** (Scrawler pages, only with 2+ players):
  - One short word per player, each marked with that player's colour and initial. You can only type your own word.
  - The creature goes down once every word is done. Its chance is set in `GAME_CONFIG.coop`.
  - If a player leaves, their word is handed to the host.
- **Shared and per player:**
  - Shared: ink (mistake costs, recovery and bottles as usual), the team score (the sum), and the pages/chapters/bosses of Free Play.
  - Per player: combo, clean/charge/Eraser runs, accents waiting on a dead key, and per-key stats.
- **Powers:** only the host's powers.
  - Simpler to start with.
  - Per-player powers can come later.
- **Pause:**
  - The host's Pause pauses everyone.
  - A guest's Pause button opens Leave / Resume and doesn't stop the game.
- **End of a page:** the page-cleared card shows the team score and a row per player (WPM, accuracy, creatures). The host presses Next.
- **Game over:** the team's best is kept on each device (save field `coopBest`).
- **What counts on each save:** for every player, the host included, co-op updates key stats and ink (XP). It never touches their solo Free Play notebook or Continue.

## Parts

### 45a: party-aware menus + Speed Test together
- **Docs:**
  - REQUIREMENTS §13e: rewrite milestone 45 (Inkwell Watch dropped) and add an "### Playing together (milestone 45)" subsection with the rules above.
  - Update §13f's L-Ink notes, since Start moves to the submenus.
  - Add a DESIGN.md §6 note for the badge and the team creature.
- **`src/ui/menu.ts`:**
  - Badge on the Free Play and Speed Test tiles (with an accessible label, e.g. "1 to 4 players").
  - Solo/With party choice and start button on the Speed Test submenu; a guest note.
  - New `MenuHooks` for party starts.
- **`src/ui/lInk.ts`:**
  - Remove Start, `startRace` and `onHostRace`.
  - Move the `waitForEveryone`/`checkWaiting` logic into a small shared helper used by the submenus, e.g. a new `src/ui/partyStart.ts`.
- **`src/core/net/protocol.ts`** (bump `PROTOCOL_VERSION` 4 → 5):
  - `race` gains `test: {kind:'passage', passageId} | {kind:'timed', seconds, seed}`.
  - `PlayerStatus` `{s:'racing'}` becomes `{s:'inGame', game:'speedTest'|'freePlay'}`.
  - Update the readers and tests.
- **`src/core/race.ts`:** timed races end at `seconds` on the host's clock and are ranked by net WPM; passage races are unchanged.
- **`src/raceSession.ts`:**
  - Timed text: generate it from the seed using the same generator as the solo timed test in `src/core/fairCopy.ts`.
  - Add a countdown clock.
- **`src/main.ts`:**
  - `startHostRace` takes the chosen test.
  - Generalise the guest join prompt (`src/ui/joinPrompt.ts`).
- **i18n:** add en/fr/es strings, plus How to play and the site pages (`site/<locale>/`).
- **Release:** a release entry in `src/core/releases.ts` and a minor version bump.

### 45b: co-op Free Play core (offline, with bot teammates)
- **Per-player state in `World`** (`src/core/world.ts`):
  - Add `players: PlayerSlot[]` (`id`, `badge`, `lockedId`, combo and runs, `pendingAccent`, `accentHint`, `pageStats`) and `localId`.
  - Solo is one slot, behind a `me(world)` helper, so existing modes and tests keep working.
  - The Daily Challenge's seeded streams don't change.
- **`src/core/input.ts`:**
  - `typeChar(world, ch, playerId = localId)`; `mostUrgent`/`startsWith` skip targets locked by others; `cycleLock` per player.
  - `registerHit`/`registerError`/`destroyTarget` credit the player who typed.
- **Team creature:** a new variant on `Target` (`team: {playerId, word, progress}[]`). Include it in `spawnTarget` when `players.length > 1`, and add a renderer view with colour + initial marks.
- **`src/render/renderer.ts`:** one Nib per player (`NIB_HOME` stacked and spaced), lock highlights in each owner's colour, and HUD rows.
- **Demo:** `?coop=demo&bots=40,30` runs bot teammates that type real targets, for screenshots.
- **Checkpoint:** show screenshots for feedback before polishing visuals (memory: verify designs after prototyping).
- **Tests:** add tests for per-player locks, lock skipping, team creatures, credit and solo equivalence (the existing suites pass unchanged).

### 45c: co-op Free Play over L-Ink
- **Authority:** the host runs the only simulation.
  - Guests send `playKey{seq, ch}` / `playControl{seq, action}`.
  - The host broadcasts `playState` (a compact snapshot at about 20 Hz: targets, locks, team-word progress, ink, score, page/phase) and `playEvents` (hits, destroys, margin hits, for sounds and effects).
- **Guests:**
  - A guest builds a render-only `World` from snapshots and uses the existing renderer with interpolation.
  - The guest's own letters show at once (optimistic) and are corrected by the next snapshot.
- **Messages:** `play{startAt, keys, difficulty, lang, layoutHints, seats}`, `playOver{team, players}`, `leavePlay`.
  - Add them to `src/core/net/protocol.ts` (same v5 bump if it ships with 45a, otherwise v6).
  - Add matching paths in `src/net/host.ts` and `src/net/guest.ts`.
  - The `drop()` path tells the active game.
- **Leaving:**
  - A guest leaving frees their Nib, and their team words go to the host.
  - The host leaving sends everyone back to the menu.
  - Guests joining mid-game wait for the next page.
- **Saves:** each guest's own key stats and ink go into their own save; `coopBest` (`SaveData`, bump `SAVE_VERSION` 18 → 19, migration in `src/storage/schema.ts`).

### 45d: polish
- **Tips:** one line each, at most one popup.
  - "Type your own word on team creatures."
  - A toast the first time a teammate locks your target.
- Tune team-creature chances and speeds for 2–4 players.
- **Snapshots:** `npm run snapshots -- m45` and `-- latest`, plus a `docs/progression/README.md` entry.

## Verification
- `npm run check` and `npm run build` pass after every part.
- Protocol reader tests for the new messages.
- `src/core/race.test.ts` covers timed ranking.
- World tests cover per-player locks and team creatures, plus solo equivalence.
- **In the browser** (`npm run dev`):
  - The badges on the menu.
  - Solo flows unchanged.
  - `?coop=demo` and `?race=demo` for screenshots at desktop and phone width and in Night mode.
- **Party:** a host and a guest in two browser windows on this Mac (WebRTC on local addresses, no ICE servers).
  - Speed Test passage and timed.
  - Co-op Free Play: typing feel, a guest leaving mid-page, the version refusal from an old build.
- **Production check:** `npm run build && npm run preview` (service worker precache).


</details>

<details><summary><strong>📋 Plan for approval</strong></summary>

# Milestone 45: Play together (co-op Free Play, Speed Test for 1–4)

## Context
REQUIREMENTS §13e had milestone 45 as **Inkwell Watch**, a four-sided arena. After brainstorming, the user dropped that format. They still want a **collaborative** game as the opposite of the competitive race, and plainer names. Today party play is a separate thing: L-Ink's dialog has a Start button that only launches a Race, and Race isn't on the main menu.

**New direction (from the user):**
- **L-Ink only builds the party.** Games start from the normal main-menu modes, and each mode's submenu offers **Solo** or **With party**.
- **Free Play** becomes 1–4 players: a co-op defense of the same page with shared ink.
- **Race is not its own mode.** It is the **Speed Test** played together: a passage (random or chosen) or a timed test (30/60 s), typed alongside others. Teammates show up in the passage as smooth ghost-style carets, not on a race track.
- Names stay **Free Play** and **Speed Test**. Both main-menu tiles get a **"1–4 🔗" badge** (link icon) so it's obvious they can be played together.
- In co-op, everyone uses the **host's** keys, difficulty and words language. Each player's own key stats and ink (XP) still count on their own save.
- Co-op Free Play is endless with a team score: chapters and pages as usual, until the shared ink runs dry.

## Design rules

**Party and menus**
- The L-Ink dialog keeps everything to do with joining, the party list, busy/free status, removing players and leaving. Its Start/Start-anyway buttons move to the mode submenus.
- **Host's submenus:** with at least one guest, the Free Play submenu (the new-notebook screen) and the Speed Test submenu get a **Solo / With party (N)** choice. It defaults to With party while in a party.
- **Busy guests:** "Start when everyone's free" and "Start anyway" now appear on the host's start button in the submenu, using the same wait logic.
- **Guests' submenus:** guests see Solo only, plus a quiet line: "The host starts party games."
- **Starting a party game:** guests get the existing join prompt, generalised ("Free Play starting, join?" / "Speed Test starting, join?").
- **Unchanged:** Learn to Type and the Daily Challenge stay solo.

**Speed Test together** (replaces the Race screen; built on the ghost design from milestones 40/46)
- **Same screen for both kinds.** Party tests use the Speed Test screen (`src/render/fairCopyView.ts`), not the race track. The track strip is dropped: it made no sense for timed tests.
- **Teammate carets:** each teammate shows in the passage as a ghost-style caret in their ink colour, with a small drop and their initial on top so it doesn't rely on colour alone. Your own caret stays as it is.
- **Carets are exact:** mistakes must be fixed in party tests, both passage and timed. So a teammate's caret is always at their last correct character.
- **Kinds:**
  - **One passage** (Random passage / Choose a passage): the host's chosen or random passage. Finishing order gives places.
  - **Timed (30/60 s):** the host sends a seed, so everyone types the same random text. Players are ranked by net WPM when time runs out.
  - **Off the page:** a teammate on a line that has scrolled away gets a small edge marker (↑/↓ with their initial).
- **Smooth movement:**
  - Guests send `progress` with their own timestamps (still ≤10 Hz). The host forwards each sample with its time converted to the receiver's clock (`seat.offsetMs`).
  - Each device draws a teammate's caret about 200 ms behind real time, interpolating between samples, so it glides across characters with fractional positions. The solo ghost works the same way since 2.42.1.
  - If samples stop arriving, the caret eases to a stop and never jumps back.
- **Your own ghost is off** in party tests. Solo Speed Test is unchanged.
- **Results:** a card lists every player with place (passage) or rank (timed), net WPM, accuracy and time. Solo bests aren't recorded from party runs, matching the Race beta.

**Co-op Free Play**
- Everyone sees the same page on their own device.
- **Nibs and locks:**
  - Each player has their own Nib in the margin, in their ink colour, sliding to their own lock.
  - Each player has their own lock, so typing a first letter locks the most urgent match *not already locked by a teammate*.
  - A teammate's lock shows in their colour, with their initial beside the highlight, so it never relies on colour alone.
- **Team creatures** (Scrawler pages, only with 2+ players):
  - One short word per player, each marked with that player's colour and initial. You can only type your own word.
  - The creature goes down once every word is done. Its chance is set in `GAME_CONFIG.coop`.
  - If a player leaves, their word is handed to the host.
- **Shared and per player:**
  - Shared: ink (mistake costs, recovery and bottles as usual), the team score (the sum), and the pages/chapters/bosses of Free Play.
  - Per player: combo, clean/charge/Eraser runs, accents waiting on a dead key, and per-key stats.
- **Powers:** only the host's powers.
  - Simpler to start with.
  - Per-player powers can come later.
- **Pause:**
  - The host's Pause pauses everyone.
  - A guest's Pause button opens Leave / Resume and doesn't stop the game.
- **End of a page:** the page-cleared card shows the team score and a row per player (WPM, accuracy, creatures). The host presses Next.
- **Game over:** the team's best is kept on each device (save field `coopBest`).
- **What counts on each save:** for every player, the host included, co-op updates key stats and ink (XP). It never touches their solo Free Play notebook or Continue.

## Parts

### 45a: party-aware menus + Speed Test together
- **Docs:**
  - REQUIREMENTS §13e: rewrite milestone 45 (Inkwell Watch dropped) and add an "### Playing together (milestone 45)" subsection with the rules above.
  - Update §13f's L-Ink notes, since Start moves to the submenus.
  - Add a DESIGN.md §6 note for the badge and the team creature.
- **`src/ui/menu.ts`:**
  - Badge on the Free Play and Speed Test tiles (with an accessible label, e.g. "1 to 4 players").
  - Solo/With party choice and start button on the Speed Test submenu; a guest note.
  - New `MenuHooks` for party starts.
- **`src/ui/lInk.ts`:**
  - Remove Start, `startRace` and `onHostRace`.
  - Move the `waitForEveryone`/`checkWaiting` logic into a small shared helper used by the submenus, e.g. a new `src/ui/partyStart.ts`.
- **`src/core/net/protocol.ts`** (bump `PROTOCOL_VERSION` 4 → 5):
  - `race` gains `test: {kind:'passage', passageId} | {kind:'timed', seconds, seed}`.
  - `PlayerStatus` `{s:'racing'}` becomes `{s:'inGame', game:'speedTest'|'freePlay'}`.
  - Update the readers and tests.
- **`src/core/race.ts`:**
  - Racers keep timestamped samples.
  - Timed races end at `seconds` on the host's clock and are ranked by net WPM.
  - Passage races keep finishing order.
- **New `src/core/teamCarets.ts`** (pure, tested): a per-teammate sample buffer, delayed interpolation (`GAME_CONFIG.race.caretDelayMs`), and easing to a stop when samples go quiet.
- **Screen:**
  - `src/render/fairCopyView.ts`: the single ghost caret becomes a list of carets (style, colour, initial), plus edge markers for teammates off the page.
  - `src/raceSession.ts` is rebuilt on `FairCopySession`'s view and must-fix typing, with the synced countdown kept.
  - Timed text comes from the seed, using the same generator as the solo timed test in `src/core/fairCopy.ts`.
  - Retire `src/render/raceView.ts`.
  - `?race=demo` bots appear as carets.
- **`src/main.ts`:**
  - `startHostRace` takes the chosen test.
  - Generalise the guest join prompt (`src/ui/joinPrompt.ts`).
- **i18n:** add en/fr/es strings, plus How to play and the site pages (`site/<locale>/`).
- **Release:** a release entry in `src/core/releases.ts` and a minor version bump.

### 45b: co-op Free Play core (offline, with bot teammates)
- **Per-player state in `World`** (`src/core/world.ts`):
  - Add `players: PlayerSlot[]` (`id`, `badge`, `lockedId`, combo and runs, `pendingAccent`, `accentHint`, `pageStats`) and `localId`.
  - Solo is one slot, behind a `me(world)` helper, so existing modes and tests keep working.
  - The Daily Challenge's seeded streams don't change.
- **`src/core/input.ts`:**
  - `typeChar(world, ch, playerId = localId)`; `mostUrgent`/`startsWith` skip targets locked by others; `cycleLock` per player.
  - `registerHit`/`registerError`/`destroyTarget` credit the player who typed.
- **Team creature:** a new variant on `Target` (`team: {playerId, word, progress}[]`). Include it in `spawnTarget` when `players.length > 1`, and add a renderer view with colour + initial marks.
- **`src/render/renderer.ts`:** one Nib per player (`NIB_HOME` stacked and spaced), lock highlights in each owner's colour, and HUD rows.
- **Demo:** `?coop=demo&bots=40,30` runs bot teammates that type real targets, for screenshots.
- **Checkpoint:** show screenshots for feedback before polishing visuals (memory: verify designs after prototyping).
- **Tests:** add tests for per-player locks, lock skipping, team creatures, credit and solo equivalence (the existing suites pass unchanged).

### 45c: co-op Free Play over L-Ink
- **Authority:** the host runs the only simulation.
  - Guests send `playKey{seq, ch}` / `playControl{seq, action}`.
  - The host broadcasts `playState` (a compact snapshot at about 20 Hz: targets, locks, team-word progress, ink, score, page/phase) and `playEvents` (hits, destroys, margin hits, for sounds and effects).
- **Guests:**
  - A guest builds a render-only `World` from snapshots and uses the existing renderer with interpolation.
  - The guest's own letters show at once (optimistic) and are corrected by the next snapshot.
- **Messages:** `play{startAt, keys, difficulty, lang, layoutHints, seats}`, `playOver{team, players}`, `leavePlay`.
  - Add them to `src/core/net/protocol.ts` (same v5 bump if it ships with 45a, otherwise v6).
  - Add matching paths in `src/net/host.ts` and `src/net/guest.ts`.
  - The `drop()` path tells the active game.
- **Leaving:**
  - A guest leaving frees their Nib, and their team words go to the host.
  - The host leaving sends everyone back to the menu.
  - Guests joining mid-game wait for the next page.
- **Saves:** each guest's own key stats and ink go into their own save; `coopBest` (`SaveData`, bump `SAVE_VERSION` 18 → 19, migration in `src/storage/schema.ts`).

### 45d: polish
- **Tips:** one line each, at most one popup.
  - "Type your own word on team creatures."
  - A toast the first time a teammate locks your target.
- Tune team-creature chances and speeds for 2–4 players.
- **Snapshots:** `npm run snapshots -- m45` and `-- latest`, plus a `docs/progression/README.md` entry.

## Verification
- `npm run check` and `npm run build` pass after every part.
- Protocol reader tests for the new messages.
- `src/core/race.test.ts` covers timed ranking.
- World tests cover per-player locks and team creatures, plus solo equivalence.
- **In the browser** (`npm run dev`):
  - The badges on the menu.
  - Solo flows unchanged.
  - `?coop=demo` and `?race=demo` for screenshots at desktop and phone width and in Night mode.
- **Party:** a host and a guest in two browser windows on this Mac (WebRTC on local addresses, no ICE servers).
  - Speed Test passage and timed.
  - Co-op Free Play: typing feel, a guest leaving mid-page, the version refusal from an old build.
- **Production check:** `npm run build && npm run preview` (service worker precache).


</details>

*Claude changed 6 files, ran 51 commands, made 29 other tool calls.*

### 🤖 Claude

Now a real party between two tabs (host and guest), connected over WebRTC with pasted codes. Host first:

## 🧑 Sent while Claude was working

> Make sure the icon for the "1-4" badge matches the icon for the "L-Ink" button on the main menu

*Claude ran 6 commands, made 16 other tool calls.*

### 🤖 Claude

Milestone 45 is planned, and part 45a is built on the branch `feat/m45-play-together` (version 2.44.0, not committed). Checks, tests and the production build pass, and I tested it in the browser with a real host and guest in two tabs.

**The plan**
- **Inkwell Watch is dropped**, as you decided. The milestone is now "Playing together", with your rules written into `docs/REQUIREMENTS.md` and `docs/DESIGN.md`.
- **L-Ink only builds the party.** The host starts a game from the mode's own menu by picking Solo or With party.
- **Speed Test together replaces the Race screen.** It works for one passage or a timed test. Teammates show up as ghost-style carets in the text instead of on a race track.
- **Co-op Free Play** comes in 45b (offline, with bot teammates, screenshots for your feedback first) and 45c (over L-Ink). 45d is tips, tuning and snapshots.

**What 45a does**
- **Badge:** the Speed Test tile has a "1–4" badge using the same ink-drop icon as the L-Ink button, as you asked. Free Play gets its badge in 45b, once it can actually be played together.
- **Speed Test menu:** a host with guests sees Solo / With party, defaulting to With party. A guest sees a note that the host starts party games.
- **Busy guests:** if a guest is busy, the host gets Start when everyone's free / Start anyway in a small dialog (`src/ui/partyStart.ts`). The L-Ink dialog no longer has a Start button.
- **Timed tests together:** both devices get the same text, the clock runs from "Go", and the card ranks by net speed.
- **Carets:** each teammate's caret is in their ink colour with their initial on it. Off-page teammates get an edge arrow, and a roster sits top right.
- **Smoothness:** each device draws teammates about 220 ms behind real time, gliding between their position updates (`src/core/teamCarets.ts`). I replayed realistic updates (10 a second, network jitter, pauses) at 30, 60 and 90 WPM: no frame moved a caret more than 0.17 characters (about 2 px), and none moved it backwards.
- **Protocol version 5:** players on 2.43.0 or older can't join a 2.44.0 party; they're asked to update.

**Checked in the browser:** the bot demo (`?race=demo&bots=60,40,85`, plus `&seconds=30` for timed), and a real two-tab party through a timed test, the result card on both sides, Again, and the host's Esc sending both tabs to the Speed Test menu.

**Not checked:** the Start when everyone's free path with a busy guest, and the version refusal from an old build.

**Changes beyond the plan:**
- Progress updates carry each player's time since "Go", so no clock conversion is needed.
- Race wording on the card changed to Again / Speed Test menu, in English, French and Spanish.
- I kept `raceView.ts` (now without the track strip) rather than deleting it.

Should I commit 45a (with the transcript export) before starting 45b?

*Quick replies: “Commit” → “Merge and tag now” → “Push both”*

## 🧑 Prompt

> Start 45b

*Claude changed 3 files, ran 31 commands, made 12 other tool calls.*

### 🤖 Claude

The 45b co-op Free Play prototype runs, and it's ready for your feedback before I polish anything. It's on `feat/m45b-coop`, not committed. Checks and all 707 tests pass, including the existing solo tests.

To try it, open `localhost:5173/?coop=demo&bots=14,10` in the browser pane. You play with two bot teammates, Ada and Sam, typing at about 14 and 10 WPM. Change `bots=` for faster ones.

**What's in it**
- **Own locks:** each player has their own lock, combo and stats. A first letter skips any creature a teammate has already locked, and Tab does the same.
- **Shared:** the ink well and the page. The HUD shows the team score, which is everyone's points added up.
- **Teammates on the page:** each has a Nib in the margin in their ink colour with their initial, and it glides to the creature they're typing. Their lock is an underline in their colour, and their ink is flicked from their own Nib. Their keys don't trigger your sounds or tips.
- **Team creatures:** on Scrawler pages, one short word per player arrives on lanes side by side, each tagged with its owner's drop and initial and joined by a dotted thread. Only the owner can type each word, and the words move and hold still together. Whoever types the last word gets "Together! +60".

**Still to come in 45b**
- **Saves:** your key stats and ink only come from your own typing in the rules, but I haven't checked that's what gets saved on your device.
- **Page-cleared card:** there's no row per player yet.
- **Bots on your save:** the demo bots earn page stickers on your save.

**Where I'd like your eye**
1. **Crowding:** a three-word team creature on lanes side by side looks crowded, since the Scrawlers and their holiday hats overlap. One fix is every other lane, which spreads it over five lanes. The other is one taller creature carrying all the words.
2. **Teammates' Nibs:** I stood them further left in the margin than yours. They're clear of your Nib now, but they're small.
3. **Ownership marks:** do the initial drops on team words and on teammates' locks read clearly enough, or do you want the whole creature tinted in the owner's colour?

## 🧑 Prompt

> Every other lane

*Claude ran 2 commands, made 3 other tool calls.*

### 🤖 Claude

Team words now go on every other lane, and nothing overlaps any more. The screenshot shows "produced" (P), "storing" (A) and "Mislay" (S) on lanes 5, 7 and 9, joined by the dotted thread. Ada and Sam are mid-word with their teal and crimson underlines, and their Nibs sit in the margin across from those lanes.

The other two P words on the page ("halest", "radish") are my words from earlier team creatures. The bots finished their halves and I wasn't typing in the demo, so mine were left over.

On a page with 13 lanes, a team of four players spans 7 of them. When there's no room for that, the creature simply waits for room (spawns as soon as enough lanes are free, otherwise an ordinary creature comes).

The spacing is one setting (`GAME_CONFIG.coop.laneGap`, now 2). Checks and all 707 tests pass. Still uncommitted on `feat/m45b-coop`, and the demo is live in the browser pane at `localhost:5173/?coop=demo&bots=14,10`.

Your other two questions are still open: the teammates' Nibs being small and further left, and whether the initial drops are enough or whole creatures should be tinted. Are both fine as they are?

## 🧑 Prompt

> the nibs are fine, but let's try the tinting and see what it looks like

*Claude ran 4 commands, made 11 other tool calls.*

### 🤖 Claude

Team words are now drawn in their owner's ink colour. In the last screenshot, Ada's "wandering" is a teal creature and Sam's "pebbles" is crimson. My "harbour" stays the usual blue-black, because my player's colour is plain ink. Checks and all 707 tests pass, still uncommitted on `feat/m45b-coop`.

That screenshot shows two team creatures overlapping. That's my doing: I placed one by hand from the console to catch it before the bots typed it, and it landed on top of one the game had just sent. The game itself doesn't stack them.

Things I noticed:
- **Ownership reads at a glance.** With the colour, the initial drop and the thread, it's obvious whose word is whose, even from across the page.
- **Crimson clashes.** A crimson player's word is the same colour as a crimson creature, the tougher kind that needs two words. The body shape still differs (a smooth blob, no horns or spikes), but colour is the first thing you notice.
- **Blue-black owners don't stand out.** Their words look like ordinary creatures, so only the initial drop marks them.
- **Gold might be hard to read.** White letters on gold have less contrast. I didn't get a gold team word on screen to check, and I didn't check Night mode.

One way round the crimson clash and the low-contrast gold is to tint only a band or outline in the owner's colour, rather than the whole body.

The change is small: the colour is passed in when the renderer creates the creature (`src/render/creatures/blotling.ts`, `src/render/renderer.ts`). It's easy to keep, change or revert.

Keep full-body tinting, or try the band or outline instead?

## 🧑 Prompt

> Try a band

*Claude ran 2 commands, made 4 other tool calls.*

### 🤖 Claude

Now checking it in the demo:

## 🧑 Sent while Claude was working

> I'm also debating completely dropping the single character waves from multiplayer. What do you think? I think the players will just end up typing the same characters over eachother, vs with full words there will be some clash but the resolution is easier. Do you have any ideas for that?

### 🤖 Claude

The band is in. Each team word keeps its normal body and gets a band in the owner's colour just under the letters, edged in paper so a blue-black owner's band still shows on a blue-black body. That avoids the crimson clash and the gold contrast problem. Checks and all 707 tests pass, uncommitted on `feat/m45b-coop`. In the screenshot the bands on "harbour" (P), "wandering" (A) and "pebbles" (S) read clearly. The catch is that a teammate's lock underline sits just below the band, so a locked team word gets two coloured lines. Since the band and initial already say whose word it is, I'd drop the lock underline on team words; that's a small change.

**Drip pages in multiplayer**

You're right that drips are the worst case, and it's worse than players typing over each other. A drip takes one key, so my lock rule can't protect it: the lock and the kill happen on the same keystroke. Two players who see the same `f` both press `f`. The first one gets it, and the second player's `f` either hits another `f` drip they weren't looking at, or counts as a mistake and costs shared ink. So the slower player gets punished for being slower, which is the wrong feeling for co-op. Words don't have this problem, because once someone locks a word it's theirs and the others' first letters go elsewhere.

Ideas, in the order I'd pick them:

1. **Owned drips (my pick).** In co-op, every drip carries a band like a team word: each drip belongs to one player and only they can pop it, with drips dealt round the players in turn. There's no racing, everyone gets their share, and it reuses the band you just saw. Drip pages stay, which matters in Free Play when someone has picked only a few keys and words are scarce.
2. **A "just taken" grace, as well as 1.** A key that matches something a teammate finished in the last ~300 ms isn't counted as a mistake and costs nothing. That covers near-ties on Scrawler first letters too.
3. **Drop drip pages in co-op.** It's the simplest, and Scrawler pages take their place. But the page plan gets less varied, and with a small key set the "words" are mostly made-up strings of your keys.
4. **Split the lanes for drips.** Each player gets a band of lanes on drip pages. It works, but it's the four-sides idea again and feels less shared than owned drips.

Should I build owned drips (1) with the grace (2), or drop drip pages from co-op (3)?

## 🧑 Prompt

> Let's drop the drip pages, but I want to add the grace feature for all other waves to avoid penalties for clashes

*Claude ran 11 commands, made 1 other tool call.*

### 🤖 Claude

Drip pages are gone from co-op, and the clash grace is in. Checks and all 711 tests pass, still uncommitted on `feat/m45b-coop`.

- **No drip pages together:** co-op Free Play turns drip pages into Scrawler pages and leaves out the symbol pages. A co-op chapter 1 is three Scrawler pages instead of drips, Scrawlers, symbols, Scrawlers. The demo now opens on Scrawlers. Solo Free Play, Learn to Type and the Daily Challenge don't change.
- **Clash grace:** sometimes two players go for the same creature and one locks it first. If the other player's first letter then finds nothing else to start, it isn't a mistake: no points or ink lost, and it doesn't count against accuracy. The window is 400 ms, set as `GAME_CONFIG.coop.clashGraceMs`. It only covers a letter a teammate just used, so your own repeated key is still a slip. If the letter matches another creature, you simply lock that one, as before. It works the same on every page type and on team words.
- **Team words:** a teammate's lock no longer adds a second underline under their own team word, since the band already shows whose it is.

New tests cover the page swap, a forgiven clash, the grace running out, a different letter not being forgiven, and your own repeated key still counting.

The bots' mistakes in the demo are on purpose (about 1 key in 25 is a slip).

Still to do in 45b:
- A row per teammate on the page-cleared card, which still shows only your own numbers.
- Checking what gets saved on your device.
- Keeping the demo bots from earning stickers on your save.

## 🧑 Prompt

> Add the per-player rows to the page card

*Claude ran 5 commands, made 4 other tool calls.*

### 🤖 Claude

The page card now has a row for every player, and it works in the demo. Checks and all 711 tests pass, still uncommitted on `feat/m45b-coop`.

- **Team score box:** in co-op, the first box is the team's score for the page, everyone's points added up. In the demo that was 760 (you) + 805 (Ada) + 915 (Sam) = 2,480, which matches the box.
- **Your own boxes:** speed, accuracy, combo, best run and the grade are still yours alone.
- **A row per player:** under the boxes, one row each with their ink drop, name ("Pip (you)" first), points, WPM, accuracy and creatures caught. Long names shrink so the numbers keep their room.
- **Solo is unchanged:** the score box stays and there are no rows.
- **Strings:** added in English, French and Spanish.

There are no automated tests for the rows: the card's code needs PixiJS to run, and none of the existing card code has tests either. I checked it on screen instead.

The game-over card still shows only your own numbers. Want the same rows there?

## 🧑 Prompt

> Yes, add them

*Claude ran 5 commands, made 1 other tool call.*

### 🤖 Claude

The game-over card now has a row per player too. It shows the team's score for the whole notebook in the first box, then a row each with points, WPM, accuracy and creatures caught, counted from the start of the notebook rather than one page. The rows add up to the box: 245 + 295 + 240 = 780.

Your own speed, accuracy, wrong keys and keys to watch stay on the card as before. Solo play and the Daily Challenge's game-over card are unchanged.

Checks and all 711 tests pass, still uncommitted on `feat/m45b-coop`.

Still left in 45b:
- Making sure only your own key stats and ink get saved on your device.
- Stopping the demo bots from earning stickers on your save.

Should I do those two next?

*Quick replies: “Yes, do both” → “Commit and release” → “Push both”*

## 🧑 Prompt

> Start 45c

*Claude changed 2 files, ran 40 commands, made 30 other tool calls.*

### 🤖 Claude

Co-op Free Play now works over L-Ink. I played a full page in two tabs on this Mac (one host, one guest) over a real WebRTC connection. Checks, all 723 tests and the production build pass; it's all uncommitted on `feat/m45c-coop-net`.

**What I saw work in the two-tab game**
- **Starting:** with a party, the host's Free Play menu offers Solo / With party (2), and Free Play now has the "1–4" badge too.
- **Both screens:** the guest's tab followed the host's page live, team creatures included.
- **Guest typing:** a guest's letter inked in at once, and the host's game applied it. Finishing a word scored for the guest on both sides.
- **Page cards:** after a page cleared together, the guest's card showed the team score, both rows, "Waiting for the host…" and only a Leave button. When the host pressed Next, both tabs moved to page 2.
- **Guest's save:** it gained exactly its own 18 keys and +58 ink, nothing from the host's typing.
- **Pausing:** the host's pause gave the guest a "Paused · The host paused the game" card.
- **Leaving:** a guest's Esc asks "Leave the game?" first. When the guest left, the host's game carried on alone, with the guest's team word handed to the host. When the host quit, the guest went back to its menu with "The host ended the game."

**How it works**
- **Who runs the game:** the host runs the only game. Guests send their keys, and the host sends a snapshot of the page to everyone 20 times a second (`src/core/coopSync.ts`).
- **On a guest's screen:** creatures keep moving between snapshots, and a guest's own letters are shown straight away, until the host confirms them.
- **Safety:** every snapshot is checked when it arrives, and unknown fields or events are dropped. The protocol is now version 6.
- **Team best:** the team's best score, chapter reached and number of players is saved on every device. That's a new save version (19) with a migration, and the game-over card shows a new best or the best to beat.

**Changes I made along the way**
- **No briefing cards in co-op:** one player's briefing would stop everyone's page. Short tip toasts still show.
- **No pause on focus loss:** the host's game no longer pauses when its window loses focus, since the others are still playing. A hidden tab still pauses, because it can't run the game.

**Not done or not checked**
- **Team best on screen:** I didn't play a co-op game to game over in the browser, so the team best line on that card is only covered by tests.
- **Joining late:** a game already going can't be joined, and busy guests sit the game out.
- **Offline service worker check:** the production preview with the service worker isn't checked.
- **Release entry:** there's no release entry yet. This is the first co-op players can actually use, so I'd make it 2.45.0 with player notes.
- **Left for 45d:** How to play and the site pages.

Should I commit 45c and release it as 2.45.0?

*Quick replies: “Commit and release” → “Push both”*

## 🧑 Prompt

> Start 45d

*Claude ran 29 commands, made 5 other tool calls.*

### 🤖 Claude

The menu's "Latest" column updates itself from the `latest` run, so no new side-by-side column is needed. Waiting for that run to finish.

*Quick replies: “Commit and release” → “Push both”*

## 🧑 Prompt

> Is there another milestone already planned?

*Claude ran 1 command.*

### 🤖 Claude

No new milestone is planned yet. Milestone 45 was the last one written into `docs/REQUIREMENTS.md`, and the only planned work still open is the second half of an earlier one:

- **Milestone 43, part 2: the difficulty retune.** Part 1 (2.41.0) added a run log so testers can copy where their runs end. The plan says not to change any numbers until those logs come back, so this is waiting on testers rather than on code.

Beyond that, the open questions at the end of the requirements make a loose backlog, not milestones:
- **More keyboard layouts:** Latin American Spanish, Canadian French (CSA), Swiss, QWERTZ and UK.
- **Translation review:** French and Spanish still need a native speaker, now including all the new text for playing together.
- **Licences:** confirm MIT or GPL-3.0 for the code, and a licence for the art and audio.
- **Browser checks:** the typing field and L-Ink connections still need testing in Safari and Firefox, and on Windows.

Two of those questions look out of date and could be ticked off: "health or lives" (the ink well settled it) and "pick the public repo/site name" (it's Inky Keys at inkykeys.com).

From this milestone, these could each become a small follow-up:
- **Joining late:** let someone join a co-op game that's already started, at the next page.
- **Retuning co-op:** adjust team creatures and page sizes once people have played together.
