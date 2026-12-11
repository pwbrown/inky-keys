# src/storage: saves, profiles and transfer

Overview and recipes: `docs/ARCHITECTURE.md`. `src/contextMaps.test.ts` checks that this map lists every file.

## Files
- `schema.ts`: the save format.
  - `SAVE_VERSION`, and the `SaveData` interface with its subtypes (KeyStat, Progression, Records, StickerBook, Tutorials, …).
  - `defaultSave`.
  - `migrate(raw)` runs `MIGRATIONS[n]` (each turns version n into n+1), then `sanitize`, which rebuilds every field from defaults and validates it.
  - `toExport`/`fromExport` for backup files. `SaveFormatError` has the reasons 'invalid' and 'newer'.
- `store.ts`: IndexedDB (DB `inkling`, store `saves`) with an in-memory fallback.
  - `SaveStore` methods: `open`, `switchTo(key)`, `data`, `update(draft => …)` (writes debounced 250 ms), `replace`, `erase` and `flush`.
  - A save nobody has changed is never written.
- `profiles.ts`: several players in one browser. `PlayerStore` keeps the player list under its own key with its own `PROFILES_VERSION`, so the list never changes the save format. `saveKeyFor(id)` gives `main` or `save:<id>`. `layoutPlayerName` names a player made for learning another layout ("Sam · Dvorak", milestone 57c).
- `courseMigration.ts`: save v27 (milestone 52; it only knows the 15 letter chapters, and v28 in `schema.ts` opens part two for players who finished them): `migrateCourse` moves Learn to Type progress from the old 27 one-key chapters (`oldLessons`, frozen) onto the 15 pair chapters by the keys a player knows: the unlocked chapter, stars, A few lines visits and a Learn to Type key selection; it drops Learn to Type's notebook in progress, page bests and boss losses.
- `progress.ts`: pure functions that apply results to `SaveData`: `recordResult`, `resumesChapter` (Contents carries on the chapter in progress, milestone 55), `mergeKeyStats`, `keyWeights` (weak keys come up more), `recordApprenticePage`, `recordDaily`, `recordFairCopy`, `recordCoopBest`, `stickerFacts`, `awardStickers`, `recordBossBeaten`, `recordBossTry`/`savedBossLosses` (lost tries in a row at a boss, so its slowdown survives a reload; Learn to Type's own slowdown, `paceLosses`, is a plain number saved by `src/main.ts`; so is its hidden level, `apprentice.difficulty`, since v23; The Snob's unlock and run of good Expert chapters, `snob`, since v24; Learn to Type's typing speed on word pages, `typingCpm`, since v25; the A few lines pages written per chapter, `fewLines`, since v26; and its word-page comfort, `wordComfort`, since v29), `chapterBest` (`'any'`: the best on any difficulty) and `currentStreak`.
- `transfer.ts`: `#t=` transfer links (save compressed with deflate-raw, then base64url). Vocab and runLog are left out of links. Decoding is capped at 2 MB and goes through `migrate`.

## Gotchas
- Any change to the shape of `SaveData`:
  1. Bump `SAVE_VERSION`.
  2. Add a `MIGRATIONS` step.
  3. Add the field to `defaultSave` and a check in `sanitize`.
  4. Add a test in `schema.test.ts`.
- The DB name and the export `app: 'inkling'` keep the old internal name on purpose: renaming them would hide existing saves.
- Device settings (theme, sound, menu language) are not in the save. They live in localStorage via `src/settings.ts`. The words language is per player, in the save.
- Saved ids are filtered on load: `bossesBeaten` is kept to `BOSS_KINDS`, and mechanic ids go through `isMechanic`, with old ids mapped by `MECHANICS_BEFORE_V7`.
