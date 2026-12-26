# src/core: game rules

Pure TypeScript: no DOM, no PixiJS, so all of it is unit tested. Tuning numbers live in `config.ts`. Overview and change recipes: `docs/ARCHITECTURE.md`. Keep this map current; `src/contextMaps.test.ts` checks that it lists every file.

## Files
- `world.ts`: the `World` state and the simulation. Exports `createWorld`, `createPage`/`pageFor` (use `pageFor` for a game's pages: it adds Learn to Type's easing and word pace), `stepWorld`, `stepPowerTry` (a power's first try: slow the page and ask for its key), `fillsInkEachPage` (Learn to Type starts every page with a full ink well), `spawnTarget`/`spawnTeam`/`spawnBottle`, `nextLife`, `restoreInk`, `beginPage`, `setPhase`, `markPageStart`, `resetWorld`, `rngFor`, `inkLossFor`, `bossEase`/`paceEase`/`pageEase`/`wordPace`, `renderX`, plus lane and ghost-reveal helpers.
- `input.ts`: player intent becomes state changes. Exports `typeChar`, `editKey`, the `*As` co-op variants, `useAbility`/`useBlotter`, `confirm` (the phase machine), `startApprentice`/`startPractice`/`startDaily`/`startAccents`, `restartPage`, `retryChapter`, `retriesPage`/`retryAfterLoss` (a lost boss page, or any Learn to Type page, is retried on its own; other Free Play pages from the chapter start; on The Snob a loss starts a new notebook and `canRestart` is false), `quitToMenu`, `togglePause`/`autoPause`, `pressDeadKey`, `multiplier`.
- `loop.ts`: `FixedStepLoop` (`advance` returns the render alpha).
- `config.ts`: `GAME_CONFIG` and core types: `BossKind`, `BOSS_RANK`, `BOSS_KINDS`, `BOSS_TRIALS` (dev-only bosses), `Difficulty`/`DIFFICULTY_PROFILES`, `OPEN_DIFFICULTIES` (the four anyone can pick; The Snob is hidden above Expert), `DIFFICULTY_RULES` (powers, retries, boss slowdown: all off on The Snob), `partyDifficulty` (a party plays The Snob on Expert), `pageParams`, `chapterPlan`, `mistakeInk`, `bottleParams`, `bossEaseScale`, `paceEaseScale`. Lines 2–20 explain the difficulty formula. Its sections, in order: ink, points, combo, base, limits, progression, symbolPages, sprinkles, targetsPerKeys, phraseWords, mastery, variants, mistakes, recovery, abilities, boss, apprentice, rewards, stickers, snob, daily, accents, seasons, lossReason, nudges, pushBack, onboarding, entry, menu, capitalTick, fairCopy, net, runLog, coop, race, manuscript, vocab, layoutMismatch, feedbackAsk.
- `bosses.ts`: how each boss behaves: `spawnBoss`, `stepBosses`, `bossWordsFor`/`bossWordCount`, `partWord`, `canStart`, `onBossKey`/`onBossSlip`/`onBossPartDone`, `bossToCome`, `doubleUp`, `costsBossInk`, `lampEveryMs`/`lampWaitMs` and `spillWaitMs` (how often the Night Writer spits and the Spill drips, by stage, difficulty and easing).
- `abilities.ts`: powers, their unlock order and cost (`ABILITIES`, `ACTIVE_ABILITIES`, `abilityCost`, `unlockedAbilities`, which keeps a power whose card was seen, `enabledAbilities`, `PowerSwitches`), and `oneKeyPowers`/`oneKeyPower` (Learn to Type fires a power with its number alone). Firing one is in `input.ts`.
- `mechanics.ts`: first-time tutorials: `MECHANICS` (teaching order), `TIP_STYLE` (must cover every id), `mechanicsForPage`, `pendingBriefings`, `tipForEvent`, `guidedSpawn`, `applyBriefings` (also sets up a new power's first try).
- `campaign.ts`: the Apprentice course (lessons, chapter keys, `apprenticePlan`; 15 chapters of mirrored pairs since milestone 52, then part two's 10 since milestone 53, from `layout.lessons`; `LAST_LETTER_CHAPTER`, whose keys the Daily Page and accent chapters use), `bossFor` (which boss appears in which chapter, including the two Finales: the letters' and the course's), `bossOrder`/`finaleBosses` (Learn to Type leaves out the Spill and the Night Writer), `easeAfterLosses` (a lost Learn to Type page gets gentler with each try), stars (`starsForGrade`, `beginnerStars`: Learn to Type's beginner scale, `pageStars`, `chapterStars`, `totalStars`), which pages are graded (`isGraded`: not Learn to Type's first chapter), which cards stamp a letter grade (`showsGrade`: not Learn to Type), and which page cards show the numbers (`showsStats`: not Learn to Type's first chapters).
- `units.ts`: Learn to Type's six units (milestone 54): `COURSE_UNITS` (chapters 1–6, 7–10, 11–15, 16–17, 18–22, 23–25; units 3 and 6 end with the Finales), `unitOf`/`unitIndexOf`, `startsUnit` (its chapter card is titled with the unit), `endsUnit`, `unitFinished` (from `apprentice.unlocked`, `completed`, `finished`). "Notebook" stays the word for a run.
- `pushBack.ts`: correct keys stall and knock back creatures (`stall`, `knockBack`, `heldBack`). A knocked-back ghost stays shown (`revealX` set to `REVEALED_X`).
- `editing.ts`: string edits for Run-on buffer mode (`applyEdit`, `correctPrefix`).
- `text.ts`: code-point-safe string helpers (`charAt`, `charCount`, `splitAt`).
- `grade.ts`: the page grade, the teacher's note and why a page was lost (`pageGrade`, `teacherNote`, `lossReason`, from `World.inkLost`).
- `stats.ts`: `Stats` (including `finishSum`/`finishCount`), `accuracy`, `wpm`, `topMissedKeys`, `earnPoints`.
- `wordPace.ts`: Learn to Type's word pages keep to the player's typing speed (milestone 49): `meanWordChars` (seeded sample), `demandCpm`, `wordPaceScale`, `nextTypingCpm`, and since milestone 55 `comfortHeadroom`/`nextComfort` (a clean three-star word page adds a step of headroom, a leak or loss takes one off; tuning in `GAME_CONFIG.apprentice.wordPace`). `world.ts` keeps `World.typingCpm`, `World.wordComfort` and each word page's `demandCpm`/`busyMs`.
- `fewLines.ts`: Learn to Type's A few lines pages (milestone 50): which chapters one may follow (`fewLinesAfter`, `hasFewLines`, `fewLinesChapters`; in part two every few from `ENTER_CHAPTER`, milestone 53c), whether its lines end with Enter (`fewLinesEnter`), which can be practised from Contents (`canPractiseFewLines`, 50d), which phrases fit the keys learned (`fittingPhrases`), a chapter's pages in visit order, newest keys first, no phrase repeated until all are shown (`fewLinesPages`, `fewLinesPhrases`, `fewLinesText`; `COMMON_WORDS` may repeat on a page), and where the save counts visits (`fewLinesKey`, `SaveData.fewLines`). Phrases come from the pack (`content/<lang>/phrases.ts`); tuning in `GAME_CONFIG.apprentice.fewLines`.
- `finishDistance.ts`: how far a word had come when it was finished, from the right edge (0) to the margin (1), a sign a page is too easy; it will decide The Snob's unlock (milestone 48). `finishPoint`, `countsForFinish` (not bottles or bosses), `recordFinish` (called by `destroyTarget` on the page and notebook stats), `meanFinish`.
- `discoveries.ts`: hidden features the game points out (milestone 57): `DISCOVERIES` (powers off, another layout, a layout request), `DiscoveryState` (named, used, `changedLayout`; kept as `SaveData.discoveries`), `cardDiscovery` (the one a chapter's end card names: fits the moment, not named or used, tips on, solo), `menuDiscovery` (the main menu's "Did you know?" line, from what the player has done: Hard or Expert played, the course finished, a layout ever changed; 57c), `markNamed`, `markUsed`. `src/main.ts` picks it when a chapter's last page clears and the card shows it (`OverlayContext.discovery`).
- `feedbackLinks.ts`: where players tell us what they think (milestone 58): `FEEDBACK_LINKS` (the form, email address and itch.io page, `null` until set up), `REPO_URL`/`ISSUES_URL`, `feedbackFormUrl` (the form's hidden fields: version, layout, language, computer), `feedbackMailto` and `feedbackFactsLine`. Links only: the game sends nothing. Used by `src/ui/feedbackDialog.ts` and the website's feedback page (`scripts/site-pages.ts`).
- `feedbackAsk.ts`: the gentle "What do you think of Inky Keys?" (milestone 58): `FeedbackAskState` (days played as a count and the last day, asks shown; kept as `SaveData.feedbackAsk`), `notePlayDay` (`src/main.ts` calls it when a page ends), `courseEndAsk` (the card after Learn to Type's last Finale asks a grown-up), `menuAsk` (the main menu, after `GAME_CONFIG.feedbackAsk.days` days, in place of a "Did you know?" line), `markAsked`. Each ask once; off with tips and in a party.
- `layoutMismatch.ts`: spotting a computer that types another layout than the player's (milestone 57a): `typesOn` (a character on a physical key), `noteKey` (votes per layout, cleared by a key only the picked layout explains), `suspectedLayout` (`GAME_CONFIG.layoutMismatch.keys` in a row). `src/main.ts` feeds solo play's keys in and shows the note once a visit.
- `snob.ts`: The Snob's unlock (milestone 48): good Expert chapters in a row in solo Free Play (`watchesForSnob`, `watchPage`, `snobChapter`, `snobRun`, `unlocksSnob`; thresholds in `GAME_CONFIG.snob.unlock`). `src/main.ts` feeds cleared pages in, keeps the run in `SaveData.snob`, adds The Snob to `World.pickable` and shows the toast.
- `mastery.ts`: per-key mastery from hits and misses (`masteryLevel`, `suggestNextKeys`, `catchUpKeys`, `lessonOrder`).
- `rewards.ts`: ink (XP), levels, ranks and cosmetic `UNLOCKS` (`inkForPage`, `levelForInk`, `rankForLevel`, `newUnlocks`, `stickerUnlocks`). The Desk's Holidays tab (milestone 60): `HOLIDAY_SETS` (each holiday's sticker, hat and paper, in calendar order), `isHolidayItem`/`everydayItems` (holiday things stay off the other tabs), `wornCosmetics`/`calendarSet` ("Wear the calendar" puts the holiday's earned set over the player's picks) and `lockedSets` (the folded line: how many sets are left and which comes next).
- `stickers.ts`: achievements as pure rules over `*Facts` (`STICKERS`, `StickerGroup`, `newStickers`, `STICKER_IDS`), and `UNIT_STICKERS`, the sticker each unit earns (the letters' unit keeps Graduate).
- `nudges.ts`: Free Write's "Ready for more?" suggestion (`nudgesFor`, `afterChapter`), and Learn to Type's hidden level, which steps down after lost pages and up after smooth chapters, never past Normal (`courseStep`, `smoothRun`, `easierThan`, `harderThan`).
- `onboarding.ts`: the first-run welcome (`EXPERIENCES`, `startPlan`, `guessSetup`, `isBrandNew`).
- `keySelection.ts`: Type Case regions and presets (`REGIONS`, `regionsFor`, `builtInPresets`, `remapSelection`, `homeRowLesson`).
- `accents.ts`: data on how to type accented letters on each layout and platform (`ACCENT_CHAPTERS`, `howToType`, `pressCostFor`, `needsKeySteps`).
- `languages.ts`: `LANGUAGES` (en/fr/es), `languageFromTag`, `LANGUAGE_NAMES`.
- `daily.ts`: the Daily Page: `dailyId`, `dailySeed`, `dailyKeys`, `streakWeek`, `MARK_SQUARES`.
- `challenge.ts`: a Daily result carried in the URL `#` fragment (`encodeChallenge`, `decodeChallenge`), checked on decode.
- `seasons.ts`: the look for a local date (milestone 59): `LookId` (seasons, holidays and days), `CalendarLook`, `CALENDAR` (from `GAME_CONFIG.seasons.calendar`; `planned` looks aren't built), `BUILT_LOOKS`/`LOOK_IDS`, `isLookId`, `lookLayer`, `activeLook` (one look per date: a season always, a holiday over it, a day over both, except on a holiday's own date or a first day of a season; `include` leaves out English-only holidays for other menu languages), `easterDate`, `thanksgivingDate`; for the Desk and sticker book (milestone 60), `CALENDAR_HOLIDAYS`, `holidayMonth` (Easter sits in April) and `nextWindow` (the window a look is in, or its next one).
- `rng.ts`: seeded randomness (`hashSeed`, `mulberry32`, `seeded(seed, ...salt)`).
- `runLog.ts`: a local log of where runs end (`addRun`, `readRunLog`, `runLogText`).
- `releases.ts`: release notes data (`RELEASES` for the latest 10, `RELEASE_GROUPS` summing up older ones, `releasesToAnnounce`, `groupsToAnnounce`). No DOM or runtime imports: `scripts/tag-release.ts` reads it.
- `fairCopy.ts`: the Speed Test (`PASSAGES` data, `sortByBest` for Choose a passage's order, `createFairCopy`, `typeKey`, `backspace`, `tick`, `fairCopyResult`). Backspace stops at the last right letter (with `mustFix`, at the first mistake); `eraseAny` lets A few lines erase anything. Separate from `World`.
- `ghost.ts`: the Speed Test pacing ghost (`paceOf`, `pacePosition`, `savedPace`).
- `steadyWpm.ts`: mean speed over recent Speed Tests.
- `race.ts`: Speed Test together, host-side state and standings (`createRace`, `applyProgress`, `standings`).
- `teamCarets.ts`: smooths teammate carets in a race (`createTrack`, `addSample`, `positionAt`).
- `coop.ts`: Co-op Free Play. Ink, page and creatures are shared; per-player fields (`PLAYER_FIELDS`) are swapped in with `asPlayer` while that player's key is applied.
- `coopSync.ts`: co-op over the network. The host sends snapshots and guests predict their own keys (`makeSnapshot`, `applySnapshot`, `predictKey`, `stepFollower`).
- `penPals.ts`: the Pen Pals ability. Bots reuse co-op's swap pattern (`startPals`, `stepPals`, `asPal`).
- `qr.ts`: a byte-mode QR encoder (`encodeQr`, `qrSvg`).
- `base64url.ts`: URL-safe base64 for link fragments.
- `net/protocol.ts`: party messages and their checking readers (`PROTOCOL_VERSION`, `readGuestMessage`, `readHostMessage`, `writeMessage`).
- `net/handshake.ts`: compresses WebRTC SDP into short codes (`encodeHandshake`, `decodeHandshake`).
- `net/lobby.ts`: the host's party roster (`createLobby`, `addPlayer`, `setStatus`, `MAX_GUESTS`, `GAMES`).
- `net/crc.ts`: `crc16` for handshake codes.

## Flow
- `src/main.ts` runs `FixedStepLoop` → `stepWorld` (`stepFollower` on a co-op guest). All state lives in one mutable `World`. The renderer reads `world.events` and interpolates with `renderX`.
- Each `stepWorld` step (only while `playing`):
  1. Time is scaled by `timeScale` (the page clock) and by `stepPowerTry` while a power's first try asks for its key, then by `pageEase` for everything else, the slower of:
     - `bossEase`: a boss page runs slower after lost tries in a row (`world.bossLosses`, kept by Retry chapter and reset when the boss is beaten; `src/main.ts` saves it after each boss page and restores it when the page starts, so a reload keeps it).
     - `paceEase`: Learn to Type runs slower after lost pages (`world.paceLosses`: +1 per ordinary page lost, −1 per chapter cleared; saved by `src/main.ts` as `SaveData.paceLosses`).
     - `wordPace` (quiet, no event): a Learn to Type word page runs slower when it sends letters faster than `world.typingCpm`, measured over `page.busyMs` (real time typing a word or with words waiting, `typingBusy`) and updated when the page ends (`noteTypingSpeed`); saved by `src/main.ts` as `SaveData.typingCpm`, with `wordComfort` (more headroom after clean pages, milestone 55). Pages are made by `pageFor` so it can set `demandCpm`.
  A lost Learn to Type page comes back shorter and sparser from its second try: `pageFor` applies `easeAfterLosses` by `world.streakLosses` (not saved; reset when a page is cleared).
  2. The spawner runs: boss, then guided try, then team, then targets and bottles.
  3. `revealLoneGhosts`, `stepCoop`, `stepPals`, `stepBosses` run, then ability timers count down.
  4. Targets move.
  5. Targets that leak past the margin become a bottle miss, a shield use, or an ink loss.
  6. The phase moves to `gameOver` or `pageCleared`.
- Typing: `typeChar` locks onto the most urgent target it can start. Each hit calls `registerHit`, `stall` and `onBossKey`. A finished word calls `destroyTarget`, which notes its finish distance and leads to `nextLife`/`knockBack`, or removal plus `onBossPartDone`.
- `confirm()` phases: ready → intro → briefing → playing → pageCleared (turn page) or gameOver (`retryAfterLoss`).
- `createPage` picks a plan (apprentice, accents, daily or `chapterPlan`), then `pageParams`. On a boss page, `bossFor` sets `bossKind`.
- Grading, ink, stickers and saving happen in `src/main.ts`, not here.

## Gotchas
- Backspace on a Run-on only takes back a slip and what follows it, never letters typed right (`editBuffer` in `input.ts`).
- Seeded pages (Daily) must draw page content from `rngFor(world, '<label>', …)`, never `world.random`, so how someone plays can't change what comes next (`world.ts` `rngFor`).
- English Daily seeds keep the old `daily:${id}:${layoutId}` format so past Daily Pages don't change (`daily.ts`).
- Target text is NFC and indexed by code point: use `text.ts` helpers, not `.length`.
- A new per-player field goes in `PLAYER_FIELDS` and `freshState` (`coop.ts`). A guest's world is drawn, never stepped.
- Changing a message's or snapshot's shape means bumping `PROTOCOL_VERSION`.
- No briefings or guided tries in co-op.
- A page ends only when nothing is left and `!bossToCome`.
- A mistake never takes the last of the ink.
- The Snob (`snob`) is in `DIFFICULTIES` (records, saves) but not `OPEN_DIFFICULTIES`. Pickers, nudges and party messages use the open list or `World.pickable`; a Snob world is made with no abilities (`createWorld`).
- `BOSS_TRIALS` bosses are dev-only (`?boss=`) and kept out of the rotation, How to play and stickers.
