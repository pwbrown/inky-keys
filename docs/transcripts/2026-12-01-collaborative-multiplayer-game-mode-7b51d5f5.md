# Collaborative multiplayer game mode

Claude Code session started 2026-12-01. 3 prompts.

Exported with `npm run transcript`. Tool output, hidden reasoning and system prompts are left out; commands are cut short when long. Private details (email, home folder) are removed.

---

## 🧑 Prompt

> Let's start the next milestone to brainstorm and plan the collaborative multiplayer game mode.

<details><summary>5 tool calls</summary>

- **Shell:** Outline requirements doc and list source folders

  ```bash
  grep -n "^#" docs/REQUIREMENTS.md | head -80 && wc -l docs/REQUIREMENTS.md docs/DESIGN.md && ls src src/net src/core
  ```
- **Read** `docs/REQUIREMENTS.md`
- **Read** `docs/REQUIREMENTS.md`
- **Agent** `{"description":"Explore L-Ink party and race netcode","subagent_type":"Explore","prompt":"In /Users/[removed]/projects/inky-keys (TypeScript+Vite+PixiJS typing game), explain how the L-Ink multiplayer works so I can plan a new co-op mode on top of it. Focus on: src/net/ (peer.ts, host.ts, guest.ts
… (653 more characters)`
- **Agent** `{"description":"Explore game loop, world, rendering","subagent_type":"Explore","prompt":"In /Users/[removed]/projects/inky-keys (TypeScript+Vite+PixiJS typing game, Typer Shark style: player on the left, creatures drift in from the right), explain the single-player game core so I can plan a co-op 
… (847 more characters)`

</details>

### 🤖 Claude

Meanwhile I'll skim the design doc.

<details><summary>1 tool call</summary>

- **Read** `docs/DESIGN.md`

</details>

### 🤖 Claude

Waiting on the two codebase explorations before brainstorming.

<details><summary>2 tool calls</summary>

- **Shell:** List docs and check for prior Inkwell Watch notes

  ```bash
  ls docs docs/progression | head -40 && grep -n "45\|Inkwell Watch" docs/progression/README.md | head
  ```
- **Agent** `{"description":"Wait placeholder check","subagent_type":"Explore","prompt":"In /Users/[removed]/projects/inky-keys, quickly report (low thoroughness): how solo vs party modes are listed on the main menu (src/ui/ menu file names and the mode list), how the L-Ink party \"Start\" picks which game to 
… (183 more characters)`

</details>

### 🤖 Claude

Three explorations are running; I'll pick up once they report back.

### 🤖 Claude

Still waiting on the netcode and game-core explorations.

### 🤖 Claude

The netcode report is in. Waiting on the game-core one.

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

<details><summary>2 tool calls</summary>

- **Asked questions** (shown above)
- **Wrote** `/Users/[removed]/.claude/plans/let-s-start-the-next-giggly-hearth-of-7b51d5f5-8293-4046-9d5b-25dccb48da9c.md`

</details>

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

<details><summary>1 tool call</summary>

- **Presented the plan** (shown above)

</details>

### 🤖 Claude

Here are four ways to make a co-op game the opposite of Race, each built on parts the game already has.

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

<details><summary>1 tool call</summary>

- **Asked questions** (shown above)

</details>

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

<details><summary>2 tool calls</summary>

- **Asked questions** (shown above)
- **Wrote** `/Users/[removed]/.claude/plans/let-s-start-the-next-giggly-hearth-of-7b51d5f5-8293-4046-9d5b-25dccb48da9c.md`

</details>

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

<details><summary>6 tool calls</summary>

- **Presented the plan** (shown above)
- **Shell:** Find how the Speed Test ghost cursor is drawn and smoothed

  ```bash
  grep -n -i "ghost" src/render/fairCopyView.ts | head -30; grep -n -i "ghost" src/fairCopySession.ts | head -20; grep -n "export" src/core/ghost.ts
  ```
- **Edited** `/Users/[removed]/.claude/plans/let-s-start-the-next-giggly-hearth-of-7b51d5f5-8293-4046-9d5b-25dccb48da9c.md`
- **Edited** `/Users/[removed]/.claude/plans/let-s-start-the-next-giggly-hearth-of-7b51d5f5-8293-4046-9d5b-25dccb48da9c.md`
- **Edited** `/Users/[removed]/.claude/plans/let-s-start-the-next-giggly-hearth-of-7b51d5f5-8293-4046-9d5b-25dccb48da9c.md`
- **Edited** `/Users/[removed]/.claude/plans/let-s-start-the-next-giggly-hearth-of-7b51d5f5-8293-4046-9d5b-25dccb48da9c.md`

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

<details><summary>2 tool calls</summary>

- **Presented the plan** (shown above)
- **Shell:** Create the milestone branch and view the milestone table

  ```bash
  git checkout -b feat/m45-play-together && sed -n 329,340p docs/REQUIREMENTS.md | cut -c1-200
  ```

</details>

### 🤖 Claude

Now the docs: replace the milestone 45 row and add a design subsection.

<details><summary>8 tool calls</summary>

- **Shell:** Rewrite milestone 45 in the requirements and add its design subsection

  ```bash
  python3 - <<'EOF'
  p='docs/REQUIREMENTS.md'
  s=open(p).read()
  start=s.index('| 45 | **Inkwell Watch**')
  end=s.index('\n',start)
  row=("| 45 | **Playing together** | The main-menu modes become 1–4 players instead of party games living in the L-Ink dialog. "
  "**L-Ink only builds the party**; the host starts a game from a mode's own submenu with **Solo / With party**. "
  "**Free Play** and **Speed Test** get a \"1–4\" badge with a link icon on the main menu. "
  "**Speed Test together** replaces the Race screen: a passage (random or chosen) or a timed test, with teammates shown as smooth ghost-style ca
  … (3607 more characters)
  ```
- **Shell:** Note the moved Start choice and add the design entry

  ```bash
  python3 - <<'EOF'
  p='docs/REQUIREMENTS.md'
  s=open(p).read()
  old="A busy guest gets a quiet \"Race starting, join?\" when their page ends."
  assert old in s
  s=s.replace(old, old+" From milestone 45 this choice is on the host's start button in the Free Play and Speed Test submenus, not in the L-Ink dialog.")
  open(p,'w').write(s)
  p='docs/DESIGN.md'
  s=open(p).read()
  old="- **Ink Race (M36):**"
  add=("- **Playing together (M45):** Free Play and Speed Test tiles carry a small \"1–4\" badge with a link icon. In a party Speed Test, each teammate is a pale caret in their ink colour with a small drop and 
  … (458 more characters)
  ```
- **Shell:** Read the protocol, race rules and lobby types

  ```bash
  cat src/core/net/protocol.ts src/core/race.ts && sed -n 1,60p src/core/net/lobby.ts && wc -l src/core/net/*.ts src/net/*.ts src/raceSession.ts src/fairCopySession.ts src/render/fairCopyView.ts src/render/raceView.ts src/core/fairCopy.ts src/core/ghost.ts src/ui/lInk.ts src/ui/menu.ts src/main.ts
  ```
- **Shell:** Read the race session and Fair Copy exports

  ```bash
  cat src/raceSession.ts && grep -n "^export" src/core/fairCopy.ts && cat src/core/ghost.ts
  ```
- **Read** `src/fairCopySession.ts`
- **Shell:** Read passage deck and Fair Copy state

  ```bash
  sed -n 700,835p src/core/fairCopy.ts && sed -n 925,985p src/core/fairCopy.ts
  ```
- **Read** `src/render/fairCopyView.ts`
- **Read** `src/render/raceView.ts`

</details>

### 🤖 Claude

Progress: docs are updated on the new branch. I've read the race and Speed Test code and am now writing the core pieces: protocol v5, timed races, and smooth teammate carets.

<details><summary>2 tool calls</summary>

- **Shell:** Check race config, protocol tests and racing status uses

  ```bash
  sed -n 625,650p src/core/config.ts && cat src/core/net/protocol.test.ts | head -60 && grep -n "racing\|'speedTest'" src --include=*.ts -r | grep -v test | head -30
  ```
- **Shell:** Read host and guest race paths

  ```bash
  sed -n 1,80p src/net/host.ts && sed -n 160,292p src/net/host.ts && sed -n 1,60p src/net/guest.ts && sed -n 95,175p src/net/guest.ts
  ```

</details>

### 🤖 Claude

Now writing the core: race.ts with test kinds, timed ranking and samples.

<details><summary>1 tool call</summary>

- **Shell:** Generalise race rules for timed tests and timestamped progress

  ```bash
  python3 - <<'EOF'
  p='src/core/race.ts'
  s=open(p).read()
  s=s.replace('''/**
   * Ink Race (REQUIREMENTS §13e, milestone 36): 2–4 players on the same
   * network race through one Fair Copy passage. Each player types with Fair
   * Copy's rules plus `mustFix` (mistakes must be fixed), so the first to
   * finish wins. The host keeps this state and sends standings to everyone.
   *
   * Times are each racer's own: from the race's start on their clock to their
   * last key, so a small clock offset can't change who won.
   */''','''/**
   * The Speed Test together (REQUIREMENTS §13e: Ink Race in milestone 36,
   * ei
  … (5968 more characters)
  ```

</details>

### 🤖 Claude

Now `teamCarets.ts` with tests.

<details><summary>2 tool calls</summary>

- **Wrote** `src/core/teamCarets.ts`
- **Wrote** `src/core/teamCarets.test.ts`

</details>

### 🤖 Claude

Now the protocol (v5).

<details><summary>2 tool calls</summary>

- **Shell:** Update the wire protocol to version 5

  ```bash
  python3 - <<'EOF'
  import re
  p='src/core/net/protocol.ts'
  s=open(p).read()
  rep=[
  ("import type { Racer, RacerResult } from '../race';","import type { RaceTest, Racer, RacerResult } from '../race';"),
  ("import { ACTIVITIES, IN_MENU, LOOK_VERSION, type Activity,","import { ACTIVITIES, GAMES, IN_MENU, LOOK_VERSION, type Activity, type Game,"),
  ("export const PROTOCOL_VERSION = 4;","export const PROTOCOL_VERSION = 5;"),
  ("""  | { t: 'progress'; at: number }
    | { t: 'finish'; result: RacerResult }""","""  /** `ms` after "Go" on the guest's own clock, `at` characters typed right (M45: carets glide b
  … (3896 more characters)
  ```
- **Shell:** Update host and guest for the new race messages, then typecheck

  ```bash
  python3 - <<'EOF'
  p='src/net/host.ts'
  s=open(p).read()
  rep=[
  ("import { applyFinish, applyProgress, createRace, isOver, markLeft, type Race, type RacerResult } from '../core/race';","import { applyFinish, applyProgress, createRace, isOver, markLeft, type Race, type RaceTest, type RacerResult } from '../core/race';"),
  ("this.race = applyProgress(this.race, id, message.at);","this.race = applyProgress(this.race, id, message.at, message.ms);"),
  ("this.race = applyFinish(this.race, id, message.result);","this.race = applyFinish(this.race, id, message.result, message.at);"),
  ("  // ---- Ink Race --
  … (2469 more characters)
  ```

</details>

### 🤖 Claude

Fixing tests and callers. First the tests:

<details><summary>2 tool calls</summary>

- **Shell:** Read race and protocol tests to update

  ```bash
  cat src/core/race.test.ts && sed -n 100,145p src/core/net/protocol.test.ts
  ```
- **Shell:** Update race and protocol tests, then run core tests

  ```bash
  python3 - <<'EOF'
  p='src/core/race.test.ts'
  s=open(p).read()
  s=s.replace("import { applyFinish, applyProgress, createRace, isOver, markLeft, needsForgiving, standings } from './race';","import { applyFinish, applyProgress, createRace, isOver, markLeft, needsForgiving, raceLimitMs, standings, type RaceTest } from './race';\n\nconst passage: RaceTest = { kind: 'passage', passageId: 'austen-pride' };\nconst timed: RaceTest = { kind: 'timed', seconds: 30, seed: 7 };")
  s=s.replace("createRace('austen-pride',","createRace(passage,")
  s=s.replace("const result = (ms: number) => ({ ms, netWpm: 40, accu
  … (5431 more characters)
  ```

</details>

### 🤖 Claude

Core rules and protocol pass their tests. Next is the screen. Reading the main.ts race wiring:

<details><summary>3 tool calls</summary>

- **Shell:** Read race wiring and demo in main.ts

  ```bash
  sed -n 840,860p src/main.ts && sed -n 1300,1420p src/main.ts && sed -n 2370,2425p src/main.ts && grep -n "passageDeck\|function passagesFor\|passages(" src/main.ts | head
  ```
- **Shell:** Check Fair Copy imports and typing functions

  ```bash
  sed -n 1,17p src/core/fairCopy.ts && grep -n "timedChars" -r src && sed -n 860,925p src/core/fairCopy.ts
  ```
- **Shell:** Share timed text dealing between solo and party tests

  ```bash
  python3 - <<'EOF'
  p='src/core/fairCopy.ts'
  s=open(p).read()
  a="/** Passages from `deck` for a timed test,"
  s=s.replace(a,"/** More text than anyone types in a timed test: 250 WPM for its length. */\nexport const timedChars = (seconds: number): number => Math.ceil((250 * 5 * seconds) / 60);\n\n"+a,1)
  open(p,'w').write(s)
  p='src/fairCopySession.ts'
  s=open(p).read()
  s=s.replace("/** More text than anyone types in a timed test: 250 WPM for its length. */\nconst timedChars = (seconds: number) => Math.ceil((250 * 5 * seconds) / 60);\n\n","")
  s=s.replace("import { PASSAGE_BREAK, backspace,","import {
  … (2309 more characters)
  ```

</details>

### 🤖 Claude

Now the Speed Test screen: teammate carets in `FairCopyView`, replacing the race-only layout.

<details><summary>3 tool calls</summary>

- **Shell:** Find race-layout uses and badge colours

  ```bash
  grep -rn "RACE_TOP_ROWS\|race: true\|setup.race\|topRows" src | grep -v "^src/render/fairCopyView.ts" ; grep -n "badge" src/ui/art.ts | head -20; grep -n "inkCrimson\|inkViolet" src/render/theme.ts | head -4
  ```
- **Shell:** Look up badge colour definitions

  ```bash
  sed -n 1,56p src/ui/art.ts | grep -n "HUES" -A 12 | head -20; grep -n "export type Badge\|BADGES" src/storage/profiles.ts | head
  ```
- **Shell:** Add teammate carets to the Speed Test view and drop the race track layout

  ```bash
  python3 - <<'EOF'
  p='src/render/fairCopyView.ts'
  s=open(p).read()
  rep=[
  ("""  /**
     * Ink Race (M36): the passage starts two ruled lines down, under the race
     * track (render/raceView.ts), with no heading, typing hints or result card;
     * the race draws its own.
     */
    race?: boolean;
  }

  /** Ruled lines a race leaves empty above the passage, for the track. */
  export const RACE_TOP_ROWS = 2;
  ""","""  /**
     * A Speed Test together (M45, render/raceView.ts): no typing hints, Menu
     * button or result card; the party screen draws its own countdown, Leave
     * button and card.
     */
    party?
  … (6841 more characters)
  ```

</details>

### 🤖 Claude

Now rewriting `RaceView` without the track, and checking existing race strings:

<details><summary>3 tool calls</summary>

- **Shell:** List race and party strings

  ```bash
  grep -n "'race\.\|'together\.\|fairCopy.card.timeUp\|'menu.speedTest\|'menu.fairCopy" src/i18n/en.ts | head -60
  ```
- **Shell:** List remaining race strings

  ```bash
  grep -n "^  'race\." src/i18n/en.ts; grep -n "race\." src/i18n/en.ts | head -3
  ```
- **Wrote** `src/render/raceView.ts`

</details>

### 🤖 Claude

Now the session:

<details><summary>2 tool calls</summary>

- **Shell:** Check where the forgiving get-ready note is used

  ```bash
  grep -rn "getReadyForgiving\|race.card.statsTimed" src | grep -v i18n
  ```
- **Wrote** `src/raceSession.ts`

</details>

### 🤖 Claude

Now main.ts: party starts take a test, and the demo gains a timed option.

<details><summary>2 tool calls</summary>

- **Shell:** Wire party Speed Tests and the bot demo in main.ts

  ```bash
  python3 - <<'EOF'
  p='src/main.ts'
  s=open(p).read()
  rep=[
  ("    if (race) return { s: 'racing' };","    if (race) return { s: 'inGame', game: 'speedTest' };"),
  ("""      // Accents not on this player's own keyboard can be typed plainly, so nobody gets stuck mid-race.
        forgiving: store.data.accents.forgiving || needsForgiving(options.passage.text, layout(), settings.keyboardKind),""",
  """      // Accents not on this player's own keyboard can be typed plainly, so nobody gets stuck mid-race.
        forgiving: store.data.accents.forgiving || options.passages.some((p) => needsForgiving(p.text, l
  … (6908 more characters)
  ```
- **Shell:** Fix imports and typecheck

  ```bash
  sed -i '' "57s/.*/import { PASSAGES, PassageDeck, chainPassages, type Passage } from '.\/core\/fairCopy';/; 98s/.*/import { needsForgiving, racePassages, type RaceTest, type Racer } from '.\/core\/race';/" src/main.ts && npx tsc --noEmit -p . 2>&1 | head -20
  ```

</details>

### 🤖 Claude

Now the menu and L-Ink side. Reading the dialog's start flow:

<details><summary>5 tool calls</summary>

- **Shell:** Read the L-Ink dialog start flow

  ```bash
  sed -n 20,100p src/ui/lInk.ts && sed -n 320,380p src/ui/lInk.ts && sed -n 500,560p src/ui/lInk.ts && sed -n 630,667p src/ui/lInk.ts
  ```
- **Shell:** Read menu hooks, tiles and Speed Test submenu

  ```bash
  sed -n 160,245p src/ui/menu.ts && sed -n 480,600p src/ui/menu.ts && grep -n "onFairCopy\|onPassage\|fairCopyMenu\|speedTest\|'fairCopy'" src/ui/menu.ts | head -30
  ```
- **Shell:** Find icon set, tile builder and Speed Test submenu

  ```bash
  grep -n "export function iconSvg\|case '\|^  [a-zA-Z]*: '" src/ui/icons.ts 2>/dev/null | head -40; ls src/ui; sed -n '/private tile(/,/^  }/p' src/ui/menu.ts; sed -n 1100,1145p src/ui/menu.ts
  ```
- **Shell:** Read icon definitions and beta badge styles

  ```bash
  sed -n 1,37p src/ui/icons.ts | cut -c1-160; sed -n 86,110p src/ui/icons.ts; grep -n "beta-badge\|menu-tile-beta" src/ui/menu.css src/style.css | head
  ```
- **Shell:** Read badge CSS to style the new players badge

  ```bash
  sed -n 1055,1090p src/ui/menu.css; grep -n "\.beta-badge" -A8 src/style.css src/ui/*.css | head -20; grep -n "fc-group\b\|\.fc-groups" src/ui/menu.css | head
  ```

</details>

### 🤖 Claude

Adding the link icon, the "1–4" tile badge and the Solo / With party choice in the Speed Test menu:

<details><summary>3 tool calls</summary>

- **Shell:** Add the players badge and party choice to the menu

  ```bash
  python3 - <<'EOF'
  p='src/ui/icons.ts'
  s=open(p).read()
  s=s.replace("  | 'leave';","  | 'leave'\n  | 'link';",1)
  s=s.replace("""  leave: '<path d="M15 5H6v22h9"/><path class="ico-a" d="M12 16h15m-5-5 5 5-5 5"/>',
  };""","""  leave: '<path d="M15 5H6v22h9"/><path class="ico-a" d="M12 16h15m-5-5 5 5-5 5"/>',
    // Two chain links: played together, in an L-Ink party (M45).
    link: '<path d="M14 18a5 5 0 0 0 7.1 0l4.4-4.4a5 5 0 0 0-7.1-7.1L16.6 8.3"/><path class="ico-a" d="M18 14a5 5 0 0 0-7.1 0l-4.4 4.4a5 5 0 0 0 7.1 7.1l1.8-1.8"/>',
  };""")
  open(p,'w').write(s)

  p='src/ui/menu.ts'
  s=open(p).read()
  r
  … (4911 more characters)
  ```
- **Shell:** Style the players badge and party choice

  ```bash
  python3 - <<'EOF'
  p='src/ui/menu.ts'
  s=open(p).read()
  s=s.replace("  private current: MenuScreen | null = null;","  private current: MenuScreen | null = null;\n  /** Solo or With party (M45), while hosting an L-Ink party with guests: With party until the host picks Solo. */\n  private together = true;",1)
  s=s.replace("          best !== null ? ghost : h('span', { className: 'pl-ghost-space', 'aria-hidden': 'true' }),","          // Ghosts are off in tests together (M45).\n          best !== null && !this.playingTogether() ? ghost : h('span', { className: 'pl-ghost-space', 'aria-hidden': 'true'
  … (1671 more characters)
  ```
- **Shell:** Find the CSS variable names used for theming

  ```bash
  grep -rhn "\-\-tc-[a-z-]*:" src/style.css src/ui/dialog.css | sed 's/:.*//' | sort -u | head -30; grep -rn "\-\-tc-" src/ui/menu.css | grep -o "\-\-tc-[a-z-]*" | sort | uniq -c | sort -rn | head -15; grep -n "\.menu-tile\b\|\.menu-tile {" src/ui/menu.css | head
  ```

</details>

### 🤖 Claude

Now a small dialog for starting with busy guests, moved out of L-Ink. Checking the existing choice dialog to reuse:

<details><summary>6 tool calls</summary>

- **Shell:** Read the choice dialog helper

  ```bash
  cat src/ui/choiceDialog.ts | head -80; grep -n "dialogOpen\s*=\|openChoice\|choiceDialog" src/main.ts | head
  ```
- **Wrote** `src/ui/partyStart.ts`
- **Shell:** Find the L-Ink start and waiting code to remove

  ```bash
  grep -n "formatList" src/ui/lInk.ts | head -2; grep -n "waiting\|startRace\|onHostRace\|readyToRace\|needPlayers\|someBusy" src/ui/lInk.ts
  ```
- **Shell:** Remove start and waiting from the L-Ink dialog, then typecheck

  ```bash
  python3 - <<'EOF'
  p='src/ui/lInk.ts'
  s=open(p).read()
  def cut(a,b):
      global s
      assert a in s, a[:60]
      s=s.replace(a,b)
  cut("""  /** The host pressed Start: the dialog closes and the race begins. */
    onHostRace(host: HostGame): void;
  ""","")
  cut("""  /** The host pressed Start while someone was busy: the race starts once everyone's free. */
    | { v: 'waiting' }
  ""","")
  cut("""  if (status.s === 'racing') return t('together.status.racing');""","""  if (status.s === 'inGame') return t(status.game === 'speedTest' ? 'together.status.speedTest' : 'together.status.freePlay');""")
  cut("""   
  … (1309 more characters)
  ```
- **Shell:** Read party glue in main.ts

  ```bash
  sed -i '' "s/            this.show(this.current);/            if (this.current) this.show(this.current);/" src/ui/menu.ts && sed -n 10,16p src/ui/lInk.ts && sed -n 860,975p src/main.ts && grep -n "onFairCopy:\|onPassage:\|onFairCopy(\|onPassage(" src/main.ts
  ```
- **Shell:** Read Fair Copy menu hooks and the join prompt

  ```bash
  sed -n 1600,1645p src/main.ts; cat src/ui/joinPrompt.ts | head -50
  ```

</details>

### 🤖 Claude

Progress: the screen, protocol and menu choice are in. Now wiring the menu's With party choice through main.ts, then the strings.

<details><summary>5 tool calls</summary>

- **Shell:** Route With party choices to party tests in main.ts

  ```bash
  python3 - <<'EOF'
  p='src/main.ts'
  s=open(p).read()
  def rep(a,b):
      global s
      assert a in s, a[:70]
      s=s.replace(a,b)
  rep("""    onFairCopy: (seconds) =>
        briefAccents(
          PASSAGES.filter((p) => p.lang === store.data.wordsLanguage).flatMap((p) => [...p.text]),
          () => startFairCopy(seconds),
        ),""","""    onFairCopy: (seconds, together) => {
        if (together) return startPartyTest(seconds);
        briefAccents(
          PASSAGES.filter((p) => p.lang === store.data.wordsLanguage).flatMap((p) => [...p.text]),
          () => startFairCopy(seconds),
        );
      },""")
  r
  … (2869 more characters)
  ```
- **Shell:** Fix the optional party choice and list missing string keys

  ```bash
  grep -n "private fairCopy(): HTMLElement\[\]" src/ui/menu.ts && sed -i '' 's/      this.partyChoice(),/      ...(this.partyChoice() ? [this.partyChoice()!] : []),/' src/ui/menu.ts && npx tsc --noEmit -p . 2>&1 | grep -o "'\"[a-zA-Z.]*\"'" | sort -u
  ```
- **Shell:** Check old string usage across code and scripts

  ```bash
  for k in together.start\' together.readyToRace together.someBusy\' together.status.racing together.needPlayers together.joinPrompt together.joinRace; do echo "== $k"; grep -rn "$k" src scripts docs/progression/README.md 2>/dev/null | grep -v "src/i18n/" | head -3; done; grep -n "together.someBusy'\|together.start'\|together.readyToRace\|together.status.racing\|together.joinPrompt\|together.joinRace\|together.needPlayers\|fairCopyMenu.intro'" src/i18n/fr.ts src/i18n/es.ts src/i18n/en.ts; ls scripts
  ```
- **Shell:** Look up French and Spanish names for context

  ```bash
  for f in fr es; do grep -n "'menu.fairCopy'\|'menu.practice'\|'together.waitingNote'\|'together.waitingFor'\|'together.status.page'\|'race.announceFinish'\|'race.card.stats'\|'together.title'" src/i18n/$f.ts; done; sed -n 1,12p src/i18n/fr.ts
  ```
- **Shell:** Add new player-facing strings in English, French and Spanish

  ```bash
  python3 - <<'EOF'
  NB=' '
  data={
  'en':{
   'remove':['together.start','together.readyToRace','together.someBusy'],
   'set':{
    'together.needPlayers':"Add a player, then pick With party in the Speed Test.",
    'together.howToStart':"Start a game from its menu: the Speed Test has With party.",
    'together.someBusyTitle':"Some players are busy",
    'together.someBusyNames':"Still playing: {names}. Wait for them, or start without them.",
    'together.waitingTitle':"Waiting for everyone",
    'together.waitingNote':"They’re asked to join when their page ends. The game starts once everyone’s free.",
    'toge
  … (5124 more characters)
  ```

</details>

### 🤖 Claude

Typecheck passes. Running the full check:

<details><summary>1 tool call</summary>

- **Shell:** Run typecheck, lint and tests

  ```bash
  npm run check 2>&1 | grep -vE "without a file extension|VITE_CONFIG" | tail -30
  ```

</details>

### 🤖 Claude

Everything passes. Now checking it in the browser with the bot demo.

<details><summary>6 tool calls</summary>

- **Shell:** Check the dev server launch config

  ```bash
  cat .claude/launch.json 2>/dev/null
  ```
- **preview_start** `{"name":"inky-keys-dev"}`
- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"wait","duration":3}},{"name":"computer","input":{"action":"screenshot","scale":0.6}}]}`
- **browser_batch** `{"actions":[{"name":"resize_window","input":{"width":1280,"height":760}},{"name":"computer","input":{"action":"left_click","coordinate":[400,263],"action_summary":"Focuses the name field"}},{"name":"computer","input":{"action":"type","text":"Pip","action_summary":"Types a test player name"}},{"name"
… (35 more characters)`
- **find** `{"query":"name"}`
- **read_page** `{"filter":"interactive"}`

</details>

### 🤖 Claude

Working through the first-run welcome in the browser pane so I can open the bot demo.

<details><summary>3 tool calls</summary>

- **browser_batch** `{"actions":[{"name":"form_input","input":{"ref":"ref_59","value":"Pip","action_summary":"Sets the test player name"}},{"name":"computer","input":{"action":"left_click","ref":"ref_68","action_summary":"Goes to the next welcome step"}},{"name":"computer","input":{"action":"wait","duration":1}},{"name"
… (35 more characters)`
- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"left_click","ref":"ref_101","action_summary":"Goes to the last welcome step"}},{"name":"computer","input":{"action":"wait","duration":1}},{"name":"read_page","input":{"filter":"interactive"}}]}`
- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"left_click","ref":"ref_103","action_summary":"Picks the middle onboarding answer"}},{"name":"computer","input":{"action":"wait","duration":1}},{"name":"computer","input":{"action":"screenshot","scale":0.6}}]}`

</details>

### 🤖 Claude

Onboarding is done. Now the bot demo, passage kind:

<details><summary>1 tool call</summary>

- **browser_batch** `{"actions":[{"name":"navigate","input":{"url":"http://localhost:5173/?race=demo&bots=60,40,85"}},{"name":"computer","input":{"action":"wait","duration":6}},{"name":"computer","input":{"action":"screenshot"}}]}`

</details>

### 🤖 Claude

Teammate carets show in the passage with initials, and the roster sits top right. Let me check the motion over a few frames:

<details><summary>2 tool calls</summary>

- **browser_batch** `{"actions":[{"name":"navigate","input":{"url":"http://localhost:5173/?race=demo&bots=60,40,85"}},{"name":"computer","input":{"action":"wait","duration":8}},{"name":"computer","input":{"action":"zoom","region":[90,380,800,490],"scale":0.6}},{"name":"computer","input":{"action":"wait","duration":0.3}}
… (231 more characters)`
- **Shell:** Measure per-frame caret steps under jittery 10 Hz samples

  ```bash
  mkdir -p "$TMPDIR/sm" && cat > "$TMPDIR/sm/smooth.ts" <<'EOF'
  import { addSample, caretFrame, createTrack } from '/Users/[removed]/projects/inky-keys/src/core/teamCarets';
  for (const wpm of [30, 60, 90]) {
    const track = createTrack();
    const cps = (wpm * 5) / 60000;
    const pending: { arrive: number; ms: number; at: number }[] = [];
    let typed = 0, lastSend = 0, rand = 7;
    const rnd = () => ((rand = (rand * 16807) % 2147483647) / 2147483647);
    const steps: number[] = []; let prev = 0, back = 0;
    for (let now = 0; now < 20000; now += 16.7) {
      const pause = Math.floor(now / 4000) % 2
  … (881 more characters)
  ```

</details>

### 🤖 Claude

Smooth: the biggest step in any frame is under 0.17 characters (about 2 px), and no frame moves backwards. Now the timed test, through to its result card:

<details><summary>1 tool call</summary>

- **browser_batch** `{"actions":[{"name":"navigate","input":{"url":"http://localhost:5173/?race=demo&bots=60,40,85&seconds=30"}},{"name":"computer","input":{"action":"wait","duration":10}},{"name":"javascript_tool","input":{"action":"javascript_exec","text":"window.race.play('The ', 180); 'ok'"}},{"name":"computer","inp
… (42 more characters)`

</details>

### 🤖 Claude

The timed clock runs from "Go" and the carets move through the chained passages. (The red letters are my test keys, typed wrong on purpose.) Waiting for time to run out:

<details><summary>1 tool call</summary>

- **browser_batch** `{"actions":[{"name":"javascript_tool","input":{"action":"javascript_exec","text":"window.race.play('\\b\\b\\b\\bMrs. Dalloway said she would buy ', 150); 'ok'"}},{"name":"computer","input":{"action":"wait","duration":10}},{"name":"computer","input":{"action":"wait","duration":10}},{"name":"computer"
… (106 more characters)`

</details>

### 🤖 Claude

The timed card works and ranks by net speed. Some leftover race wording ("Race again", "Back to the party") is now wrong, since Esc goes to the Speed Test menu. Fixing those strings:

<details><summary>2 tool calls</summary>

- **Shell:** Read current race card strings in French and Spanish

  ```bash
  grep -n "'race.card.title'\|'race.card.again'\|'race.card.lobby'\|'race.card.leave'\|'race.card.waitingForHost'\|'race.footer'\|'race.announceOver'\|'race.leave'" src/i18n/fr.ts src/i18n/es.ts
  ```
- **Shell:** Reword race card strings for tests together

  ```bash
  python3 - <<'EOF'
  vals={
  'en':{'race.footer':'Fix mistakes with Backspace to keep going · Esc leaves','race.card.title':'Results','race.card.again':'Again (Enter)','race.card.lobby':'Speed Test menu (Esc)','race.card.leave':'Speed Test menu (Esc)','race.card.waitingForHost':'The host can start another one.','race.announceOver':'All done. {winner} came first.'},
  'fr':{'race.footer':'Corrige tes erreurs avec Retour arrière pour avancer · Échap pour quitter','race.card.title':'Résultats','race.card.again':'Encore (Entrée)','race.card.lobby':'Menu du test de vitesse (Échap)','race.card.leave':'Men
  … (907 more characters)
  ```

</details>

### 🤖 Claude

Now the main menu badge:

<details><summary>2 tool calls</summary>

- **browser_batch** `{"actions":[{"name":"navigate","input":{"url":"http://localhost:5173/"}},{"name":"computer","input":{"action":"wait","duration":3}},{"name":"computer","input":{"action":"key","text":"Escape","action_summary":"Dismisses the tip popup"}},{"name":"computer","input":{"action":"screenshot","scale":0.7}}]
… (1 more characters)`
- **computer** `{"action":"zoom","region":[410,580,720,700],"scale":0.8}`

</details>

### 🤖 Claude

The badge crowds the T key hint, so I'll shift it left of the key:

<details><summary>1 tool call</summary>

- **Shell:** Move the players badge clear of the shortcut key

  ```bash
  python3 - <<'EOF'
  p='src/ui/menu.css'
  s=open(p).read()
  a="""  top: -9px;
    right: 10px;
    display: inline-flex;"""
  assert a in s
  s=s.replace(a,"""  top: -9px;
    /* Clear of the shortcut key in the corner. */
    right: 46px;
    display: inline-flex;""")
  open(p,'w').write(s)
  EOF
  ```

</details>

### 🤖 Claude

Now a real party between two tabs (host and guest), connected over WebRTC with pasted codes. Host first:

<details><summary>6 tool calls</summary>

- **browser_batch** `{"actions":[{"name":"navigate","input":{"url":"http://localhost:5173/"}},{"name":"computer","input":{"action":"wait","duration":3}},{"name":"find","input":{"query":"L-Ink"}}]}`
- **browser_batch** `{"actions":[{"name":"javascript_tool","input":{"action":"javascript_exec","text":"document.querySelector('.menu [data-id=\"together\"]').click(); await new Promise(r=>setTimeout(r,800)); document.querySelector('[data-id=\"host\"]')?.click(); await new Promise(r=>setTimeout(r,500)); document.querySel
… (198 more characters)`
- **javascript_tool** `{"action":"javascript_exec","text":"const el = document.querySelector('.pt-step-box textarea, .pt-step-box input[readonly], .pt-code, code'); [el?.tagName, el?.className, (el?.value ?? el?.textContent ?? '').length, [...document.querySelectorAll('.pt-step-box *')].filter(e=>e.children.length===0 && 
… (78 more characters)`
- **javascript_tool** `{"action":"javascript_exec","text":"localStorage.setItem('m45-test-offer', document.querySelector('.pt-code').textContent); 'stored'"}`
- **tabs_create** `{"foreground":true}`
- **browser_batch** `{"actions":[{"name":"navigate","input":{"url":"http://localhost:5173/","tabId":"tab-1"}},{"name":"computer","input":{"action":"wait","duration":3,"tabId":"tab-1"}},{"name":"javascript_tool","input":{"action":"javascript_exec","tabId":"tab-1","text":"document.querySelector('.menu [data-id=\"together\
… (654 more characters)`

</details>

## 🧑 Sent while Claude was working

> Make sure the icon for the "1-4" badge matches the icon for the "L-Ink" button on the main menu

### 🤖 Claude

I'll switch the badge to the L-Ink button's icon (the two ink drops) and drop the chain-link icon I added.

<details><summary>2 tool calls</summary>

- **Shell:** Use the L-Ink icon on the players badge

  ```bash
  python3 - <<'EOF'
  p='src/ui/menu.ts'
  s=open(p).read()
  a="""    // Playable with an L-Ink party (M45): "1–4" and a link, on the tile's top edge like the beta sticker.
      const players = opts.together ? h('span', { className: 'menu-tile-players', 'aria-hidden': 'true' }, [t('menu.players')]) : null;
      if (players) players.insertAdjacentHTML('afterbegin', iconSvg('link'));"""
  assert a in s
  s=s.replace(a,"""    // Playable with an L-Ink party (M45): "1–4" with the L-Ink button's icon, on the tile's top edge like the beta sticker.
      const players = opts.together ? h('span', { className: 'menu-
  … (441 more characters)
  ```
- **browser_batch** `{"actions":[{"name":"javascript_tool","input":{"action":"javascript_exec","tabId":"seed","text":"const input=[...document.querySelectorAll('.pt-paste')].find(i=>i.offsetParent); input.value=localStorage.getItem('m45-test-answer'); input.dispatchEvent(new Event('input',{bubbles:true})); [...document.
… (194 more characters)`

</details>

### 🤖 Claude

My code edit may have hot-reloaded the host tab. Checking:

<details><summary>1 tool call</summary>

- **javascript_tool** `{"action":"javascript_exec","tabId":"seed","text":"document.querySelector('.dialog')?.innerText.slice(0,300) ?? 'no dialog'"}`

</details>

### 🤖 Claude

Yes, it reloaded. Redoing the pairing with no edits in between:

<details><summary>3 tool calls</summary>

- **javascript_tool** `{"action":"javascript_exec","tabId":"seed","text":"const wait=(ms)=>new Promise(r=>setTimeout(r,ms)); document.querySelector('.menu [data-id=\"together\"]').click(); await wait(800); document.querySelector('[data-id=\"host\"]')?.click(); await wait(500); document.querySelector('[data-id=\"add\"]')?.
… (174 more characters)`
- **javascript_tool** `{"action":"javascript_exec","tabId":"tab-1","text":"location.reload(); 'reloading'"}`
- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"wait","duration":3,"tabId":"tab-1"}},{"name":"javascript_tool","input":{"action":"javascript_exec","tabId":"tab-1","text":"const wait=(ms)=>new Promise(r=>setTimeout(r,ms)); document.querySelector('.menu [data-id=\"together\"]').click(); await wait(8
… (1021 more characters)`

</details>

### 🤖 Claude

Connected: the L-Ink button shows 1 other player. Now the host's L-Ink dialog and Speed Test menu:

<details><summary>1 tool call</summary>

- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"screenshot","scale":0.6,"tabId":"seed"}}]}`

</details>

### 🤖 Claude

The L-Ink dialog now only builds the party and points to the Speed Test. Opening the host's Speed Test menu:

<details><summary>1 tool call</summary>

- **browser_batch** `{"actions":[{"name":"javascript_tool","input":{"action":"javascript_exec","tabId":"seed","text":"[...document.querySelectorAll('button')].find(b=>b.textContent==='Close' && b.offsetParent)?.click(); await new Promise(r=>setTimeout(r,400)); document.querySelector('.menu [data-id=\"fairCopy\"]').click
… (133 more characters)`

</details>

### 🤖 Claude

Solo / With party shows for the host. Starting a 30-second test together:

<details><summary>1 tool call</summary>

- **browser_batch** `{"actions":[{"name":"javascript_tool","input":{"action":"javascript_exec","tabId":"seed","text":"document.querySelector('[data-id=\"fair-30\"]').click(); await new Promise(r=>setTimeout(r,6000)); window.race.play('Mrs. Dall', 150); 'typed'"}},{"name":"javascript_tool","input":{"action":"javascript_e
… (442 more characters)`

</details>

### 🤖 Claude

Over a real connection, both tabs got the same seeded text (The Great Gatsby), and each shows the other's caret. Letting the time run out:

<details><summary>1 tool call</summary>

- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"wait","duration":10,"tabId":"seed"}},{"name":"computer","input":{"action":"wait","duration":10,"tabId":"seed"}},{"name":"computer","input":{"action":"wait","duration":10,"tabId":"seed"}},{"name":"computer","input":{"action":"zoom","region":[150,420,6
… (139 more characters)`

</details>

### 🤖 Claude

Both cards agree on the places, but the host's own speed reads 9 WPM on the host and 6 WPM on the guest. Looking into it:

<details><summary>2 tool calls</summary>

- **javascript_tool** `{"action":"javascript_exec","tabId":"seed","text":"const t = window.race.test(); ({buffer: t.buffer, correct: t.correct, errors: t.errors, startedAt: t.startedAt, finishedAt: t.finishedAt, limit: t.limitMs, lastKeyAt: t.lastKeyAt})"}`
- **Shell:** Reproduce the host's timed result numbers

  ```bash
  cat > "$TMPDIR/sm/r.ts" <<'EOF'
  import { createFairCopy, typeKey, tick, fairCopyResult } from '/Users/[removed]/projects/inky-keys/src/core/fairCopy';
  const t = createFairCopy('In my younger and more vulnerable years', 30000, { mustFix: true });
  t.startedAt = 0;
  let now = 1000;
  for (const c of 'Mrs. Dall') typeKey(t, c, (now += 150));
  tick(t, 30000);
  console.log(JSON.stringify(fairCopyResult(t, 30000)));
  EOF
  npx tsx "$TMPDIR/sm/r.ts"; grep -n "errorPenaltyChars" src/core/config.ts
  ```

</details>

### 🤖 Claude

The numbers should be 0 WPM. Atkinson's slashed zero may just be blurring into a 9 or 6 at this zoom level. Checking at full resolution:

<details><summary>1 tool call</summary>

- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"zoom","region":[420,560,650,600],"scale":1,"tabId":"seed"}},{"name":"computer","input":{"action":"zoom","region":[420,560,650,600],"scale":1,"tabId":"tab-1"}}]}`

</details>

### 🤖 Claude

False alarm: both read "0 WPM · 0%" (Atkinson's slashed zero). Now Again from the host, then the host's Esc, which should send both tabs to the Speed Test menu:

<details><summary>1 tool call</summary>

- **browser_batch** `{"actions":[{"name":"computer","input":{"action":"key","text":"Return","tabId":"seed","action_summary":"Presses Enter to go again"}},{"name":"computer","input":{"action":"wait","duration":2,"tabId":"seed"}},{"name":"javascript_tool","input":{"action":"javascript_exec","tabId":"tab-1","text":"window.
… (671 more characters)`

</details>

### 🤖 Claude

Again dealt a new text to both, and Esc took both to the Speed Test menu. The guest's view of that menu:

<details><summary>1 tool call</summary>

- **computer** `{"action":"zoom","region":[50,150,750,420],"scale":0.6,"tabId":"tab-1"}`

</details>

### 🤖 Claude

Now the badge with the L-Ink icon, next to the L-Ink button for comparison:

<details><summary>1 tool call</summary>

- **browser_batch** `{"actions":[{"name":"javascript_tool","input":{"action":"javascript_exec","tabId":"seed","text":"document.querySelector('[data-id=\"back\"]').click(); 'ok'"}},{"name":"computer","input":{"action":"wait","duration":1,"tabId":"seed"}},{"name":"computer","input":{"action":"screenshot","scale":0.6,"tabI
… (13 more characters)`

</details>

### 🤖 Claude

The badge now uses the L-Ink button's ink-drop icon and sits clear of the T key. Cleaning up the test tabs, then the release entry:

<details><summary>4 tool calls</summary>

- **javascript_tool** `{"action":"javascript_exec","tabId":"seed","text":"localStorage.removeItem('m45-test-offer'); localStorage.removeItem('m45-test-answer'); 'cleaned'"}`
- **tabs_close** `{"tabId":"tab-1"}`
- **Shell:** Read the release notes format

  ```bash
  sed -n 1,60p src/core/releases.ts | cut -c1-220
  ```
- **Shell:** Add the 2.44.0 release notes and bump the version

  ```bash
  grep -n "release.2.43.0.passages" src/i18n/*.ts && python3 - <<'EOF'
  import re
  p='src/core/releases.ts'
  s=open(p).read()
  s=s.replace("""export const RELEASES: readonly Release[] = [
    {""","""export const RELEASES: readonly Release[] = [
    {
      version: '2.44.0',
      date: '2026-12-01',
      notes: ['release.2.44.0.together', 'release.2.44.0.carets'],
    },
    {""",1)
  open(p,'w').write(s)
  notes={
  'en':["L-Ink: start a party game from the Speed Test menu with With party. Timed tests work together too.","See where everyone is: teammates’ carets glide through the passage in their ink colour."],
  'fr
  … (1180 more characters)
  ```

</details>

### 🤖 Claude

French and Spanish leave release notes out (they fall back to English), so only English gets them, as with earlier releases. Bumping the lockfile too, then the full check and build:

<details><summary>1 tool call</summary>

- **Shell:** Bump the lockfile, run checks and a production build

  ```bash
  grep -n '"version": "2.43.0"' package-lock.json | head -3; python3 - <<'EOF'
  p='package-lock.json'
  s=open(p).read()
  s=s.replace('"version": "2.43.0"','"version": "2.44.0"',2)
  open(p,'w').write(s)
  EOF
  npm run check 2>&1 | grep -E "error|Error|✗|FAIL|Tests |problems" | head; npm run build 2>&1 | tail -5
  ```

</details>

### 🤖 Claude

Check and build both pass. Recording what shipped in the milestone row, the way milestone 44 does:

<details><summary>1 tool call</summary>

- **Shell:** Note what 45a shipped in the requirements

  ```bash
  python3 - <<'EOF'
  p='docs/REQUIREMENTS.md'
  s=open(p).read()
  a="*Inkwell Watch*, a four-sided arena, was considered and dropped |"
  assert a in s
  s=s.replace(a,"*Inkwell Watch*, a four-sided arena, was considered and dropped. **45a built (2.44.0):** Start moved out of L-Ink into the Speed Test menu (Solo / With party), the \"1–4\" badge with the L-Ink icon on the Speed Test tile (Free Play gets it with 45b), passage and timed tests together with gliding teammate carets, a roster and a ranked card, protocol version 5 |")
  open(p,'w').write(s)
  p='docs/DESIGN.md'
  s=open(p).read()
  s=s.replace('a smal
  … (339 more characters)
  ```

</details>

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

## 🧑 Prompt

> Commit the working tree changes with a sensible message.

<details><summary>1 tool call</summary>

- **Shell:** Export this session's transcript

  ```bash
  npm run transcript 2>&1 | tail -5 && git status --short docs/transcripts
  ```

</details>
