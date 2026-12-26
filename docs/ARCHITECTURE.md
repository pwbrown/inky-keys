# Architecture

A map of the code, plus checklists for common changes. Each source folder has its own `CLAUDE.md` with a line for every file: `src/core/CLAUDE.md`, `src/render/CLAUDE.md`, `src/ui/CLAUDE.md`, `src/content/CLAUDE.md`, `src/storage/CLAUDE.md` and `src/net/CLAUDE.md`. Read the map for a folder before you search it. `src/contextMaps.test.ts` keeps the maps in step with the files.

## How the pieces fit

```
src/main.ts ── wires everything (one large main(): boot, menu hooks, dialogs, rewards, party, dev URL params)
 ├─ src/core/        rules: World, stepWorld, input, bosses, abilities, campaign, rewards, stickers  (no DOM)
 │   └─ net/         party message types, handshake codes, lobby                                   (no DOM)
 ├─ src/content/     word packs, word picking, blocklist, keyboard layouts                         (no DOM)
 ├─ src/storage/     SaveData schema + migrations, IndexedDB store, profiles, transfer links
 ├─ src/render/      PixiJS play field: renderer, hud, overlay cards, creatures, theme             (reads state only)
 ├─ src/ui/          DOM menu and dialogs                                                          (calls MenuHooks)
 ├─ src/net/         WebRTC peers: HostGame, GuestGame (LAN only, iceServers: [])
 ├─ src/input/       keyboard.ts: DOM key events → intents, dead keys; cancelShortcut.ts: ⌘. → Esc
 ├─ src/audio/       sfx.ts: synthesised Web Audio sounds, no audio files
 ├─ src/i18n/        t()/tCount(); en.ts is the source of keys, fr.ts/es.ts must have every key but release.*
 ├─ src/fairCopySession.ts / src/raceSession.ts   Speed Test solo / party, drawn over the idle game
 └─ src/settings.ts (device settings, localStorage), src/pwa.ts, src/fonts.ts, src/version.ts
```

**Boot** (`src/main.ts`):
1. Load settings and set the locale.
2. Open the save store and the player.
3. Apply colours and the look (season, holiday or day).
4. Load fonts, then `createRenderer`.
5. `createWorld`, then `FixedStepLoop`.
6. `new Menu`, then `bindKeyboard`.
7. Start the ticker.
8. Show the welcome or What's new.

**Each frame:**
1. `loop.advance` steps the world.
2. `src/main.ts` reads `world.events` (phase changes, saving, tips, sounds).
3. `renderer.sync` draws the frame and clears the events.
4. The sessions update.
5. `syncMenu` runs.

Grading, ink, stickers and saving happen in `src/main.ts` after a page, using `src/core/grade.ts`, `src/core/rewards.ts`, `src/core/stickers.ts` and `src/storage/progress.ts`.

**Device settings and save data are separate.** Device settings (theme, text size, motion, menu language) live in localStorage via `src/settings.ts`. Per-player data (progress, cosmetics, layout, words language, powers) lives in `SaveData` (`src/storage/schema.ts`).

## Recipes

Each recipe lists the files that usually change. Every recipe also needs i18n keys in `src/i18n/en.ts`, `src/i18n/fr.ts` and `src/i18n/es.ts`, plus tests next to the changed core files.

**New boss** (copy how `carbon` is wired)
- `src/core/config.ts`: `BossKind`, `BOSS_RANK`, `GAME_CONFIG.boss.<kind>`. To make it dev-only at first, use `BOSS_TRIALS`.
- `src/core/bosses.ts`: `spawnBoss` branch, `stepBosses` dispatch, `bossWordsFor`, and `canStart`/`onBoss*` if needed.
- `src/core/world.ts`: any new `Target`/`PageState` fields.
- `src/core/mechanics.ts`: `MechanicId`, `MECHANICS`, `TIP_STYLE` (a briefing card).
- `src/render/creatures/blotling.ts`: the look, a case on `bossKind`. `src/render/renderer.ts`: `portraitTarget` for the card.
- `src/ui/menu.ts`: the boss list in How to play. `src/main.ts`: the `?boss=` comment.
- i18n: `banner.boss.<id>`, `tutorial.<id>.*`, `how.boss.<id>`.
- `bossesBeaten` and the boss collector sticker pick it up through `BOSS_KINDS`.

**New ability**
- `src/core/abilities.ts`: `AbilityId`, `ABILITIES`, and `ACTIVE_ABILITIES` if it is fired from the wheel.
- `src/core/config.ts`: `GAME_CONFIG.abilities.<id>`.
- `src/core/input.ts`: `useAbility`.
- If it has a timer: a `World` field, a countdown in `stepWorld`, and resets on restart and when the page clears.
- `src/core/mechanics.ts`: a `TIP_STYLE` entry.
- `src/render/abilityWheel.ts`, `src/render/hud.ts`, `src/ui/icons.ts`.

**Change Learn to Type's units** (milestone 54)
- `src/core/units.ts`: `COURSE_UNITS` (first and last chapter of each; `src/core/units.test.ts` checks they cover every chapter).
- `src/core/stickers.ts`: a unit's sticker in `STICKERS` and `UNIT_STICKERS`.
- i18n: `unit.<id>` and `unit.<id>.about`, `sticker.<id>.name/how`.
- `src/ui/menu.css`: the cover colour, `.menu-unit-<id>`.
- Contents (`src/ui/menu.ts`), the unit's first chapter card (`src/render/overlay.ts`) and the "Unit finished" card (`showUnitFinished` in `src/main.ts`) follow by themselves.

**New sticker or cosmetic**
- `src/core/stickers.ts`: a `STICKERS` entry. New facts go in the `*Facts` types and are gathered in `src/main.ts`.
- `src/core/config.ts`: thresholds in `GAME_CONFIG.stickers`.
- Cosmetics: `src/core/rewards.ts` `UNLOCKS` (a level, or `{ sticker: id }`) and the art in render or ui.
- A new paper also needs `paperTints` in every palette (`src/render/theme.ts`), `drawPage` in `src/render/renderer.ts`, and the colour in `src/ui/art.ts`.
- i18n: `sticker.<id>.name/how`.

**New holiday or day** (a look on the calendar)
- Which, when, and who wins an overlap: `docs/HOLIDAYS.md` (mark its row built).
- `GAME_CONFIG.seasons.calendar`: the look is already there as `planned`; drop `planned` (and `src/core/seasons.test.ts` checks the dates). A new one also needs its id in `LookId` (`src/core/seasons.ts`).
- Words in `src/content/en/holidays.ts` (and fr, es, unless `englishOnly`).
- Art: `artLook`, `accessoryFor` and the `draw*` helpers in `src/render/holidayArt.ts`, the corner and drifting bits in `src/render/seasonDecor.ts` (and `GAME_CONFIG.seasons.decor.falling`), `src/render/scribe.ts`, and the logo hat in `src/ui/menu.ts` and `src/ui/menu.css`.
- Holidays get a sticker in the `seasons` group; seasons and days don't. `?season=<id>` shows it in development.
- A holiday's keepsakes: its hat and paper in `UNLOCKS` (`{ sticker: id }`), a `HOLIDAY_SETS` entry in calendar order (`src/core/rewards.ts`; the Desk's Holidays tab, "Wear the calendar" and the sticker book's month follow from it), the art (see "New sticker or cosmetic") and `desk.holiday.<id>`.
- The snapshot tour (`HOLIDAY_TOUR` in `scripts/snapshots.ts`) takes a lineup for each look in its list.

**New creature kind**
- The `Target` kind in `src/core/world.ts`. Grep the other kinds across core and `src/content/contentSource.ts`.
- `src/render/creatures/` plus a case in `src/render/creatures/index.ts`, and `portraitTarget` in `src/render/renderer.ts`.
- How to play in `src/ui/menu.ts`.

**New device setting**
- `src/settings.ts`: type, allowed values, `DEFAULT_SETTINGS`, `parseSettings`.
- `src/ui/settingsDialog.ts`: a `radioGroup`.
- If it changes the canvas: the `redraw` check in `src/main.ts`, and `DisplayOptions` in `src/render/renderer.ts`.
- Test: `src/settings.test.ts`.
- A per-player option goes in the save instead (next recipe).

**New save field**
- `src/storage/schema.ts`:
  1. Add the field to `SaveData`.
  2. Add a default in `defaultSave`.
  3. Add a check in `sanitize`.
  4. Bump `SAVE_VERSION`.
  5. Add a `MIGRATIONS` step.
- Decide whether `src/storage/transfer.ts` links should strip it.

**New dialog**
- Copy the pattern in `src/ui/briefingDialog.ts` (see `src/ui/CLAUDE.md`).
- Add an opener in `src/main.ts` that guards `dialogOpen`.

**New keyboard layout**
- `src/content/layouts/<id>.ts` built with `ansiLayout` or `isoLayout`. Its Learn to Type chapters come from mirrored pairs (`src/content/layouts/pairs.ts`): run `npm run course:coverage -- --pairs --write` to add its orders to `src/content/layouts/courseOrders.ts` (it must still come to `LETTER_CHAPTERS`). Part two's chapters (capitals, numbers, punctuation, `src/content/layouts/partTwo.ts`) follow by themselves, found by character; check `src/content/layouts/partTwo.test.ts` passes for the new layout.
- `LayoutId` in `src/content/layouts/types.ts`, and `LAYOUTS` (and `HOME_LAYOUTS`) in `src/content/layouts/index.ts`.
- `layout.<id>` strings.
- `src/content/layouts/layouts.test.ts`.

**New words language**
- `src/core/languages.ts`.
- `scripts/build-words.ts`, which writes `src/content/<lang>/words.json` and `src/content/<lang>/blocklist.json`.
- `src/content/contentFilter.ts`, and `INFLECTIONS` in `src/content/blocklist.ts`.
- A holidays file and a pack test (copy `src/content/fr/`).
- `loadPack` in `src/content/packs.ts`.
- `src/content/vocabApi.ts` origins, plus the CSP `connect-src` in `index.html` and `PRIVACY.md`.
- `HOME_LAYOUTS`, `src/core/accents.ts`.
- A UI locale in `src/i18n/index.ts`.

**New party message**
- `src/core/net/protocol.ts`: a variant, a validator branch, and a `PROTOCOL_VERSION` bump.
- A handler in `hear()` in `src/net/host.ts` or `src/net/guest.ts`.
- A test in `src/core/net/protocol.test.ts`.

**Release**
- See `docs/RELEASING.md`: a `src/core/releases.ts` entry, a `release.*` string in `src/i18n/en.ts`, and a version bump in `package.json`. Only the latest 10 stand alone: move the 11th-newest into `RELEASE_GROUPS`.

## Scripts
- `scripts/build-words.ts` (`npm run words:build`): builds the word packs and blocklists.
- `scripts/export-transcript.ts` (`npm run transcript`): exports redacted session logs to `docs/transcripts/`, keeping the conversation (every typed prompt word for word, Claude's plans, questions and answers) and grouping quick replies; tool calls are only counted.
- `scripts/snapshots.ts` (`npm run snapshots`): takes screenshots into `docs/progression/`.
- Dev-only `?difficulty=snob` (development builds): offers The Snob in Free Play's picker and picks it, before its unlock exists.
- Dev-only `?finish` (development builds): a corner readout of finish distance per page (`src/core/finishDistance.ts`); every page's mean is also in `inkling.finishLog`, for scripts.
- `scripts/lib/cdp.ts`: headless Chrome over the DevTools Protocol (`launchChrome`: evaluate, press, click, screenshot), shared by the scripts that drive the game.
- `scripts/beginner/` (`npm run beginner`, `npm run beginner:persona`): the beginner study. A simulated first-time typist plays Learn to Type, using the dev-only `?speed=N` clock in `src/main.ts`. `scripts/beginner/typist.ts` is the learning model, `scripts/beginner/bot.ts` types in the page and logs events, `scripts/beginner/driver.ts` handles the screens in between, `scripts/beginner/career.ts` is the scripted run, `scripts/beginner/persona.ts` hands new screens to a Claude persona, and `scripts/beginner/report.ts` writes the summary. See `docs/beginner-study/README.md`.
- `scripts/course-coverage.ts` (`npm run course:coverage`): for each layout, the share of common words typeable after each Learn to Type chapter, next to a coverage-first order (milestone 51, `docs/course-review/`). With `--pairs` it ranks the mirrored pairs of `src/content/layouts/pairs.ts` for every layout and words language (milestone 52), and `--pairs --write` rewrites `src/content/layouts/courseOrders.ts`.
- `scripts/tag-release.ts` (`npm run release:tag`): makes the annotated release tag. It never pushes; the `release` job in `.github/workflows/deploy.yml` runs it for each new version, then pushes the tag and publishes the GitHub Release.
- `scripts/site-pages.ts`: a Vite plugin that builds the static website pages from `site/<locale>/`. The feedback page's list of places is filled in from `src/core/feedbackLinks.ts` (milestone 58).
- `scripts/make-icons.py` (`npm run icons`): draws the app icons.
