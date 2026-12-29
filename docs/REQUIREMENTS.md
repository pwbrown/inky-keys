# Inky Keys: Requirements

> Name: **Inky Keys**. Theme and art direction are in [DESIGN.md](DESIGN.md).
> Status: Draft v0.1 (2026-11-12)

This doc is the source of truth for what the game must do. It is organized so the game can be built one milestone at a time (§13).

---

## 1. Vision

This is an arcade typing game inspired by *Typer Shark*. The player sits on the **left** side of the screen, and targets carrying text drift in from the **right**. Typing a target's text destroys it. A target that reaches the player does damage.

**What makes it different:** the player chooses exactly which keys they want to practice, by individual key or by whole region. Every piece of content the game makes uses only those keys, so the game grows with the player as they learn.

### Guiding principles
- **Adaptive by design.** All content respects the player's key selection.
- **Offline-first.** It runs fully in the browser with no server.
- **Private.** No data ever leaves the device.
- **Hackable.** Built on plain web tech that is easy to edit and tune.

---

## 2. Core Gameplay

| Element | Requirement |
|---|---|
| **Player** | A character or object fixed on the left edge. It has health or lives (decided in design). |
| **Targets** | They spawn off-screen on the right, move left, and each carries a text payload. |
| **Targeting** | Typing the first character locks onto the closest target that starts with it. Later keystrokes go to the locked target until it is destroyed. Esc releases the lock (optional). |
| **Mistakes** | A wrong key counts as an error. It lowers accuracy, resets the score multiplier and costs points. It also costs a little ink (health), except on Relaxed and in the first Apprentice chapters, after which the cost ramps in; a mistake never takes the last of the ink. Tuned in `GAME_CONFIG.mistakes`. |
| **Recovery** | A long run of correct keys restores a little ink, and when the well is low an ink bottle may cross the page: type it to refill. Both get stingier in later chapters (`GAME_CONFIG.recovery`). |
| **Collision** | A target that reaches the player deals damage and is removed. |
| **Structure** | Campaign → Levels → Waves. **Each wave contains a single target type.** |
| **Summaries** | A short summary screen appears between waves and levels, showing WPM, accuracy, score and the most-missed keys. |

---

## 3. Target Types

| ID | Name | Payload | Skill trained | Phase |
|---|---|---|---|---|
| **T1** | Word target | A word, or a string of allowed keys when no words fit | Typing sequences | MVP |
| **T2** | Character target | One character (letter, digit or symbol) | Single-key recall, reaction time | MVP |
| **T3** | Phrase target | Several words or a sentence. Errors stay in the buffer and **must be fixed with Backspace** | Accuracy and correction | Post-MVP |
| **T4** | Correction target | A misspelled word shown in an editable field. Fix it with **arrow keys plus Backspace/Delete** | Cursor navigation and editing | Post-MVP | *(Removed in milestone 17.)*

### Input models
- **Match mode (T1, T2):** each keystroke is checked against the next expected character.
- **Buffer mode (T3, T4):** the target keeps a text buffer with a cursor. It is complete when the buffer equals the target text.

The input layer must let both models plug in behind a common interface.

---

## 4. Difficulty Model

### Tunable parameters
- Target speed
- Spawn interval
- Maximum targets on screen at once
- Payload complexity: length, use of rare keys, shift/symbol density
- Wave length (number of targets)

### Scaling factors
1. **Campaign difficulty.** Chosen before a new campaign starts (e.g. *Relaxed / Normal / Hard / Expert*). It sets the base values.
2. **Level progression.** Difficulty rises slightly from one level to the next.
3. **Wave progression.** Difficulty rises slightly from one wave to the next inside a level.

```
param = clamp(
  base[difficulty][param]
    × (1 + levelStep × levelIndex)
    × (1 + waveStep  × waveIndex),
  min, max)
```

- All constants live in **one config file**, so tuning needs no code changes.
- *Later (optional):* nudge difficulty up or down based on recent accuracy.

---

## 5. Key Selection (Core Differentiator)

- The setup screen shows an **interactive on-screen keyboard**, starting with the US QWERTY layout.
- The player can toggle **individual keys** or whole **regions**:
  - Lowercase letters, uppercase letters
  - Home row, top row, bottom row
  - Left hand, right hand
  - Digits
  - Unshifted symbols, shifted symbols
  - Space
- Built-in **presets** (e.g. "Home row", "Left hand", "Numbers only"), plus **custom presets** the player can name and save.
- The selection is stored per profile and per campaign.
- The selection is **by character** (`KeyboardEvent.key`), so `a`/`A` and `1`/`!` are separate choices. Shifted characters show their physical key with a Shift indicator.
- **Validation:** the game warns when a selection is too small for some target types. For example, if no real words are possible, T1 falls back to generated strings (§6).

---

## 6. Content Generation

### Word pool
- Ships with a bundled, **profanity-filtered English word list** of about 50k+ words, each tagged with length and frequency.
- At runtime the list is filtered to words made **only** of the selected characters.
- **Complexity ranking:** candidate words are scored by length, word frequency and per-key difficulty, so harder waves draw harder words.

### Fallback generator
- If the number of matching words falls below a configurable threshold, T1 builds pseudo-random strings from the selected keys.
- When vowels are available, generation favors pronounceable patterns (consonant-vowel mixes).

### Explicit-content guard
- **Every** string is checked against a blocklist before use, whether generated, bundled, imported or fetched.
- The check covers **substrings** and common **leetspeak/symbol substitutions** (e.g. `@`→`a`, `1`→`i`, `$`→`s`).
- A string that fails is thrown away and replaced.

### Per target type
- **T2:** characters are sampled from the selected keys, with **extra weight on the player's most-missed keys** (from local stats).
- **T3 (post-MVP):** phrases come from a bundled phrase/sentence list filtered the same way, or are built from matching words.
- **T4 (post-MVP):** misspellings are made by applying swap, drop, duplicate or replace operations to matching words. *(Misprints were removed in milestone 17.)*

### Optional vocabulary fetch (post-MVP)
- The **player** starts it from settings, and only while online.
- The request asks only for words. It sends no identifiers, cookies or player data.
- Fetched words go through the same filters and are cached locally.
- Words that say most about the topic come first: names, places and words the word pack doesn't have ("skywalker", "tatooine", "lightsaber"), when they appear at least twice and use only the words language's letters; then pack words frequent in the article for how rare they are. Reference boilerplate, months and abbreviations are skipped.
- The game **never depends** on this feature.

---

## 7. Platform & Tech

| Area | Choice |
|---|---|
| Language / build | **TypeScript + Vite** |
| Play-field rendering | **PixiJS** (WebGL, with Canvas fallback) |
| Menus, settings, keyboard picker | Plain DOM/HTML/CSS |
| Offline | **PWA**: a service worker precaches every asset (code, word lists, fonts, art, audio) |
| i18n | Translation layer (`t()`), per-locale message files and content packs, data-driven keyboard layouts (§11) |
| Testing | **Vitest** for game logic and content generation |
| Target devices | Desktop browsers with a physical keyboard. Mobile is out of scope. |

### Architecture notes
- **Fixed-timestep** game loop.
- Game logic (state, spawning, input matching, difficulty, content generation) is **separate from rendering**, so it can be unit tested without a canvas.
- Runtime makes no CDN calls. Everything is bundled.

---

## 8. Persistence

- **All state stays on the device.**
  - **IndexedDB** holds profiles, campaign progress, key presets, imported or cached words, and per-key stats.
  - **localStorage** holds small UI settings (volume, font size and so on).
- The save schema is **versioned**, with forward migrations.
- **Export and import** a save as a JSON file, for backups and moving between machines.

---

## 9. Privacy (Hard Requirement)

- **No** analytics, telemetry, crash reporting, ads, tracking pixels or third-party scripts.
- **No** network requests except the optional vocabulary fetch the player starts (§6). Playing together (§13e) connects devices on the local network directly, with no internet servers.
- Per-key accuracy stats exist only for in-game adaptation and display, and **never leave the device**.
- A strict **Content Security Policy** is enforced.
- When hosted, the host's own access logs are disclosed in a privacy note (§12).

---

## 10. Accessibility & Comfort

- Pause at any time.
- Adjustable font size.
- Colorblind-safe palette.
- Reduced-motion mode.
- Volume controls and a mute toggle.

---

## 11. Internationalization (Future-Ready)

English is the only language at launch, but the game is built so new languages can be added later without refactoring.

### UI text
- No hard-coded user-facing strings. All UI text goes through a translation function (e.g. `t('menu.start')`) backed by per-locale message files (`src/i18n/en.json`).
- Use ICU-style messages for plurals and interpolation. Format numbers and dates with `Intl`.
- The locale is chosen in settings and saved locally. It defaults to the browser language when supported and falls back to English.
- Layouts must allow for longer translated strings, and right-to-left support should not be ruled out (use CSS logical properties).

### Content (typing material)
- Word lists, phrase lists and blocklists are **per-locale content packs** (e.g. `content/en/words.json`, `content/en/blocklist.json`), not one global list.
- Content generation (§6) treats characters as Unicode grapheme clusters, not bytes or UTF-16 units, so accented and non-Latin characters work.
- The explicit-content guard runs against the active locale's blocklist (and its substitution rules).

### Keyboard layouts
- Keyboard layouts are **data**, not code: each layout is a definition file describing rows, keys and the characters each key produces (plain, Shift, and later AltGr/dead keys).
- US QWERTY shipped first; Dvorak and Colemak followed in M16. Other layouts (AZERTY, QWERTZ, UK, …) can be added as new layout files. Each layout also carries its Apprentice key order (the same number of chapters on every layout).
- The layout is chosen per player and kept in their save, since the Apprentice course and key choices depend on it.
- Locale and keyboard layout are **independent** settings (e.g. English words on a Dvorak layout).

### MVP scope
- Only English and US QWERTY ship. The MVP still builds the structure: the `t()` layer, locale-keyed content folders and a layout definition format.

---

## 12. Licensing & Distribution

Inky Keys is **open source** and will be **publicly hosted** as a static web app.

### Licenses
| What | License | Notes |
|---|---|---|
| Source code | **MIT** (default; GPL-3.0 is the alternative if forks must stay open) | `LICENSE` at the repo root |
| Original art & audio | **CC-BY-4.0** (proposed) | Licensed separately from the code |
| Word & phrase lists | Must allow redistribution | e.g. ENABLE (public domain) or SCOWL-derived lists (permissive) |
| Profanity blocklist | Must allow redistribution | Or write and maintain our own |
| Fonts | SIL OFL or similar | e.g. Atkinson Hyperlegible |
| Third-party sounds/art | CC0 or CC-BY only | |

- Every third-party asset is listed with its source and license in **`CREDITS.md`**.
- No asset is added to the repo without a confirmed redistributable license.

### Hosting
- A static host with free HTTPS: **GitHub Pages** (default), Cloudflare Pages or Netlify.
- HTTPS is required for the service worker and PWA install.
- Vite's `base` setting must match the deploy path (e.g. `/inky-keys/` on GitHub Pages).
- The host must not inject analytics or third-party scripts.
- The same build must also work fully offline after first load, and locally through `vite preview`.
- **Search and link previews (milestone 27):** the game page has a descriptive title and description, a canonical URL, Open Graph and X card tags with a 1200×630 picture, and `VideoGame` structured data (JSON-LD). Plain HTML pages (How to play, For parents and teachers, Privacy) give search engines real text to read; `robots.txt` and `sitemap.xml` point at them. None of this adds scripts or third-party requests. Lighthouse SEO, accessibility and best practices stay at 100, and performance at 90 or more (milestone 28).

### Privacy on a hosted site
- The game collects nothing (§9). However, the **host keeps standard server access logs** (e.g. IP addresses), which are outside the game's control.
- Publish a short **privacy note** in the README and on the site that explains this, along with what the optional word fetch sends (§6).
- The CSP `connect-src` allows only the game's own origin, plus the one vocabulary API if that feature is enabled.

### Project & community
- `README.md` (pitch, how to play, how to run locally, privacy note), `LICENSE`, `CREDITS.md`, `CONTRIBUTING.md` and `CODE_OF_CONDUCT.md`.
- **CI (GitHub Actions):** typecheck, lint and test on every PR. Deploy to the host on every push to `main`.
- **Good first contributions:** translations, keyboard layout files and word/phrase content packs (§11). These need contribution guidelines covering format, licensing and the blocklist check.

### Naming
- Local folder: `~/projects/inky-keys` (named after the repo; it was `~/projects/inkling` until 2026-11-16).
- Public identifier: **Inky Keys**, at inkykeys.com (see DESIGN.md §9).
- Do a trademark search before any commercial use.

---

## 13. Milestones

| # | Milestone | Scope |
|---|---|---|
| 1 | **Scaffold** | Vite + TS + PixiJS, fixed-timestep loop, one target moving across the screen, `LICENSE`, CI (typecheck/lint/test) |
| 2 | **Core loop (T2)** | Character targets, targeting, collision/damage, scoring |
| 3 | **T1 + word pool** | Bundled list, key filtering, fallback generator, explicit-content guard |
| 4 | **Progression** | Config-driven waves/levels/difficulty, campaign difficulty select |
| 5 | **Key-selection UI** | Interactive keyboard, regions, presets |
| 6 | **Persistence + PWA + deploy** | IndexedDB saves, export/import, offline service worker, auto-deploy to the static host, privacy note |
| 7 | **Polish** | Summary screens, per-key stats, accessibility settings, i18n string audit |
| 8 | **Post-MVP** | T3 phrases (Backspace), T4 corrections (arrows), optional vocabulary fetch, additional locales and keyboard layouts |

---

## 13b. Round 2 milestones (after playtesting)

| # | Milestone | Scope |
|---|---|---|
| 9 | **Menus** | Main menu with logo, pause menu (resume, restart page, settings, quit), retry chapter, How to play |
| 10 | **Readability** | Bundled Atkinson Hyperlegible fonts; shorter, later Run-ons |
| 11 | **Creatures** | Animated creatures with faces and moods; crimson/violet/ghost variants |
| 12 | **Campaign** | Apprentice course (10 chapters of new keys), stars, Contents page, notebook finish; Practice mode |
| 13 | **Rewards** | Ink (XP), levels and ranks, cosmetic unlocks on the Desk, the Blotter power, the Spill boss |
| 14 | **Players and looks** | Several players per browser, picture tiles on the Desk, distinct crimson/violet shapes; later a per-player word filter (replaced in milestone 24 by one family-friendly filter for everyone), the hands guide and the typewriter Type Case |
| 15 | **Character and teaching** | Game feel (Nib face, screen shake, damage flash, animated HUD, more sounds); mistakes cost points and ink; ink recovery; five powers unlocked over the course; briefings and guided first tries for every new mechanic (save version 7) |
| 16 | **Keyboard layouts** | Dvorak and Colemak beside US QWERTY, chosen per player (save version 8); the Apprentice course, Type Case, hands guide, finger hints and presets follow the layout |

## 13c. Round 3 milestones (Free Write first)

| # | Milestone | Scope |
|---|---|---|
| 17 | **First impressions** | Practice renamed Free Write and listed first; Misprints removed; new players start on letters, capitals and space; Main menu link on the page-cleared card; ink-bar rings fade properly; a spacebar briefing; How to play with pictures |
| 18 | **Waves and pacing** | Targets zoom in until fully on the page; Scrawlers are the main wave; numbers and symbols get their own pages; a 1-second grace after the Eraser; Blotter charges harder to earn on higher difficulties |
| 19 | **Bosses** | Four new bosses (Shuffler, Bookworm, Inkwell Squid, Rival Quill) beside the Spill, rotating at the end of each chapter, earlier in the Apprentice course and in Free Write |
| 20 | **Score that matters** | The Daily Page: a seeded three-page notebook, the same for everyone on a layout each day, on Normal with a boss that changes daily; only the first go counts; streaks; copy a short text result to share (no network). Graded pages break the score down (keys, combo, highlighter) and compare with the best score for that page; Apprentice chapters show their best (save version 9) |
| 21 | **Stickers** | A sticker book (K on the menu) of 26 achievements on six shelves: pages, speed, bosses, the Apprentice course and ranks, the Daily Page, and two secrets. Earned when they happen, with a toast and a line on the card; progress made earlier counts. Thresholds in `GAME_CONFIG.stickers` (save version 10) |
| 22 | **Challenges** | Copied Daily results end with a challenge link (`#c=…`: the day, layout, score, page grades and, only if ticked, the player's name). Opening one offers the same seeded notebook with a "To beat" target on the HUD and the result on the card; today's counts toward the streak if not yet played. (A share picture was added here and removed in milestone 24.) |
| 23 | **Transfer links** | Manage saves can copy a link holding the player's name, badge and save (compressed with the browser's `CompressionStream`, after `#t=`, without downloaded word lists). Opening it offers to add the player or, after a second confirmation, replace the current one. The save is checked as an imported file is; damaged links, newer versions and oversized saves get clear messages, and the backup file stays for anything too big for a link |
| 26 | **Holidays** | Thanksgiving (two weeks before through the Sunday after) and December looks by the player's local date: page decor, hats and trimmings on creatures, the scribe and the logo, and holiday words on some Scrawler pages (never the Daily Page). Two holiday stickers bring Desk keepsakes to keep: a Nib hat slot (pilgrim, Santa) and Harvest and Winter papers (save version 12). A **Holiday looks** setting turns the seasonal dressing off |
| 27 | **SEO** | Title, description, canonical URL, link-preview tags and a social card picture, `VideoGame` JSON-LD and a `<noscript>` summary on the game page. Static pages for How to play, For parents and teachers and Privacy (from `PRIVACY.md`), a 404 page, `robots.txt` and `sitemap.xml`, all precached for offline. Richer install manifest (categories, screenshot). About links to the pages. Lighthouse 100 for SEO, accessibility and best practices |
| 28 | **Fast start** | A splash screen painted from `index.html` alone (logo on the desk, removed once the menu is ready) and the game's stylesheet inlined, so nothing blocks the first paint. Lighthouse mobile performance went from 74 to about 96 (first paint 3.9 → 2.0 s, largest paint 4.5 → 2.4 s, no layout shift). Font preloads and a separate PixiJS chunk were tried and dropped: both made the first download slower. 2.19.1: the word pack downloads after the menu is showing (word-dependent actions wait for it) and PixiJS's browser setup is bundled, so the menu is ready about 1 s sooner on a slow phone connection (5.35 → 4.3 s) |
| 29 | **Keyboards and nudges** | A one-time "Made for a keyboard" card on touch-only devices (play anyway; remembered per browser). New players start on All letters (letters, capitals, space). "Ready for more?": in Free Write from chapter 5, a chapter with every page at A or A+ offers the Everything keys and/or the next difficulty, from the next page, in the same notebook; Not now waits three chapters, and it can be turned off per player (save version 13). A "Getting the words ready…" note if something waits on the word pack |
| 30 | **Readable hits** | Playtest feedback: a short bar under every capital letter on creatures (Drips, Scrawlers, bottles, Run-ons), tuned in `GAME_CONFIG.capitalTick`; creatures no longer squash on each correct letter or shake when they lose a life, only when they're beaten |

### Daily Page and sharing (milestone 20)
- **Same for everyone:** the Daily Page's seed comes from its number (days since the first one, by the player's local date) and the keyboard layout. Each spawn, extra life and boss word draws from its own seeded stream, so how a player plays (bottles, misses) never changes what comes next. Its words come from the bundled list (family-friendly filter, like everywhere else), with every key the Apprentice course teaches and no weak-key weighting or downloaded words.
- **One go:** the first finish of the day counts, including running out of ink or leaving part way; restarting a page is off on that go. Later goes are practice.
- **Sharing:** the result is plain text copied to the clipboard; nothing is sent anywhere. Scores aren't verified, so there are no public leaderboards.
- **Challenge links (milestone 22):** everything after `#` stays in the browser. Links are checked field by field when opened, names are cut to letters, numbers and spaces and dropped if the word filter objects, and a name is only included when the player ticks the box.
- **Transfer links (milestone 23):** a save moves between devices in a link's #fragment, which the host never sees. There's no merging: the receiving device adds the player alongside its own, or replaces one player's save after asking twice.

## 13d. Round 4 milestones (languages)

Milestone 31 was Fair Copy (2.23.0–2.27.0). French and Spanish come in three milestones: the keyboard groundwork ships first, on its own (a French child can learn English words on AZERTY), then French builds the language system and accent teaching, then Spanish adds a second language on top. The guidance follows David Bailly's *Typing games: how and why?* (the "Bringing the game to a larger audience" section): let players choose the menu language and the typing language separately, count accents by key presses, keep accents rather than letting `e` stand for `é` (except as an accessibility option), and never tie a mechanic to a key position that moves on other keyboards.

| # | Milestone | Scope |
|---|---|---|
| 32 | **Keys beyond A–Z** | Typed characters come from a hidden text field (`beforeinput`/composition), so dead keys, AltGr and Mac Option keys work; `keydown` keeps Enter, Backspace, arrows, Escape and shortcuts. A dead key is never a miss and shows the waiting accent beside the nib. Typed text is NFC-normalized, so every French and Spanish letter is a single character. The layout format gains AltGr levels, dead keys, a compose table and ISO keys (`IntlBackslash`); **AZERTY (France)** and **Spanish (Spain) ISO** layouts, each with a 27-chapter Apprentice course (AZERTY teaches the comma where QWERTY teaches the semicolon; Spanish teaches ñ there). A Mac variant of AZERTY moves a few symbols; on a Mac the AltGr level is left out. The 1/2/3 power keys and the 1–4 difficulty picker read `event.code`, so they work without Shift. A device setting picks Mac or Windows/Chromebook key help (detected locally). English words only |
| 33 | **Français** | A device-wide **Menu language** and a per-player **Words language** (save version 16). French UI strings (`src/i18n/fr.ts`, typed so missing keys fail), plurals through `Intl.PluralRules`, translatable menu shortcut letters. Content packs per language (`src/content/packs.ts`); a French word list (CC BY-SA), blocklist with accent folding, December words, Fair Copy passages, French Wikipedia for downloaded words. **Accent teaching**: a second "Accents" part of the Contents page (é · è à ù · ç · â ê î ô û · ë ï ü), just-in-time briefings and key-sequence tags, an accent help card and page, a "Letters + accents" preset, an Accents strip in the Type Case, and a **Forgiving accents** option. The Daily Page, challenge links and Fair Copy bests follow the words language. Pages in `site/fr/`. A native speaker reviews before release |
| 34 | **Español** | Spanish UI strings (`src/i18n/es.ts`, addressing players with *tú*) and content pack (á é í ó ú ü ñ): subtitle word frequencies (CC BY-SA) checked against a Spanish spelling dictionary, Navidad words, Spanish Wikipedia, Fair Copy passages with `¿ ¡` checked against Wikisource, Spanish accent chapters (ñ · á é · í ó ú · ü · ¿ ¡). With `¿` or `¡` selected, questions and exclamations open with them; the Letters + punctuation preset includes them. The Spanish Daily Page includes ñ and every accent, not `¿ ¡`. Pages in `site/es/`, with an accent page for each language. A native speaker reviews the strings and pages |

### Typing accents (milestones 32–34)
- **How each accent is typed** comes from `howToType(char, layout, platform)` in `src/core/accents.ts`, a list of key steps the hands guide, briefings and help card all draw from:
  - **AZERTY:** `é è ç à ù` are their own keys; `^` and `¨` are dead keys (`^` then `e` = `ê`).
  - **Spanish ISO:** `ñ` is its own key; `´` is a dead key (`´` then `a` = `á`), Shift+`´` gives `¨`; `¡` and `¿` are right of 0.
  - **US keyboard on a Mac:** Option+e then a letter (acute), Option+\` (grave), Option+i (circumflex), Option+u (diaeresis), Option+n then n (`ñ`), Option+c (`ç`), Option+1 (`¡`), Option+Shift+/ (`¿`).
  - **US keyboard on Windows or a Chromebook:** the US-International layout (`'` then a letter, `` ` ``, Shift+6, Shift+', AltGr+n, AltGr+, …). The help card explains how to turn it on, and a hint suggests it when an accent is tried and no dead key arrives.
- **Taught, then required.** A word is only offered if every letter, accents included, is in the selected keys, so early chapters naturally avoid accents. Accented letters come in their own chapters, each opening with a numbered, animated key sequence (still steps with reduced motion). The first meeting with an untaught accent anywhere else gets a short briefing and a slowed guided try; a miss on an accented letter shows its key steps on that creature.
- **Forgiving accents** (per player, off by default) lets `e` count for `é`; the word still shows its accent. Daily results note when it was on.
- **Key presses count.** Word difficulty and creature pacing add the extra presses an accent needs on the player's setup (`GAME_CONFIG.accents`). Words with `œ`, `æ` or `ÿ` are left out, and an accented capital is never asked for where it can't be typed (e.g. `É` on Windows AZERTY).

### Languages (milestones 33–34)
- **Two settings.** Menu language is per device (defaults to the browser language, falls back to English). Words language is per player, saved like the layout. Menu language, words language and layout are all independent.
- **Content packs** follow `src/content/en/` and load lazily. Word lists need word frequencies and a redistributable license; CC BY-SA is accepted for the word data (code stays MIT), credited in `CREDITS.md`. Blocklists come from LDNOOBW, and the check folds accents so accented spellings can't slip past.
- **Fair Copy passages** are public-domain texts in the original language, with accents and plain punctuation (straight quotes, no guillemets, no non-breaking spaces before `; : ! ?`). Spanish passages keep `¿ ¡`. Bests are per language; Bookworm counts every passage in any one language.
- **The Daily Page** seed adds the words language for languages other than English (English seeds don't change). French and Spanish Daily Pages include the common accents. Challenge links carry the language in an optional field; older links mean English.
- **Holidays:** Thanksgiving looks and words stay English-only; December is in every language.
- **Downloaded words** use the Wikipedia for the words language. Each new origin is added to the CSP's `connect-src`, `PRIVACY.md` and `CLAUDE.md`; the request still sends only the topic.
- **Translations** are drafted by Claude and reviewed by a native speaker before each language is released. Menus are checked at phone width, since French and Spanish run about a quarter longer than English. The bundled fonts are checked for `ç`, `ñ`, `¿`, `¡`, `€` and accented capitals.
- **Pages** are copied to `site/fr/` and `site/es/` (with Privacy and an accent help page), linked with `hreflang` and listed in `sitemap.xml`.

## 13e. Round 5 milestones (playing together)

Players race and defend together, each on their own device, **without a server**. Browsers connect directly with **WebRTC on the local network**. There are no ICE servers (no STUN or TURN), so the only addresses offered are the devices' own (hidden behind `.local` mDNS names), and nothing goes to the internet. A web page can't search the network for other players, so they swap a short **handshake code** instead: the host's offer, then the joiner's answer. The game cuts the browser's handshake (600–1,500 characters) down to what changes each time (the DTLS fingerprint, ICE username and password, setup role, and the local address and port), about 80 bytes or 110–130 characters. That's too long to type, so it travels as a **link**, a **pasted code**, as **sound** (the laptops chirp it to each other through speaker and microphone), or as a **QR code** of the link. A phone or tablet's camera app opens the QR's link directly; **Scan QR code** reads one with the webcam (jsQR, loaded only then), for when holding a screen up to a camera is easier than sound. The QR codes are drawn by the game's own encoder (`src/core/qr.ts`). Milestone 41 removed sound pairing (the modem, its audio worklet and the microphone prompt): QR codes are the main way in, and copying is the backup.

Home Wi-Fi comes first. Some networks keep devices apart (often at schools), and WebRTC can't get past that without a relay, so the game says plainly that it can't reach the other player. The host runs each game (star topology, 2–4 players). Browsers can't tell one keyboard from another, so everyone plays on their own device.

| # | Milestone | Scope |
|---|---|---|
| 35 | **Connections** | WebRTC with no ICE servers, compact handshake codes (`src/core/net/handshake.ts`), join links (`#join=`), pasting, and sound pairing (our own FSK modem in TypeScript; ggwave's WASM would need `'wasm-unsafe-eval'` in the CSP). A **Play together** lobby for 2–4 players with names and ink drops. A version handshake asks players to update when their copies differ. Starts with a spike on real laptops (Chrome, Safari, Firefox) |
| 36 | **Ink Race** | A Fair Copy passage raced live, in the style of TypeRacer (still Beta). The host presses Start once someone has joined; the passage comes from the host's words language. Every device starts together: the host sends each guest the start on that guest's own clock (lined up by ping), and a 3-2-1 countdown runs. **Mistakes must be fixed**: after a wrong key, only 5 more keys land (in red), the rest are blocked until Backspace, and the race only ends for you when every character is right, so the first to finish wins. Accents (and `¿ ¡`) that aren't on a player's own keyboard layout can be typed plainly in a race. Each player's time runs from "Go" on their own clock. A **track strip** above the passage shows every racer's ink drop heading for the finish; the race card lists places, speed, accuracy and time. Esc leaves the race (shown as "left"); the host's Esc takes everyone back to the lobby. Nothing is saved during the beta. `?race=demo` races bots for screenshots |
| 45 | **Playing together** | The main-menu modes become 1–4 players instead of party games living in the L-Ink dialog. **L-Ink only builds the party**; the host starts a game from a mode's own submenu with **Solo / With party**. **Free Play** and **Speed Test** get a "1–4" badge with the L-Ink icon on the main menu. **Speed Test together** replaces the Race screen: a passage (random or chosen) or a timed test, with teammates shown as smooth ghost-style carets in the passage (no track strip). **Co-op Free Play**: everyone defends the same page with shared ink, a Nib and a lock each, and team creatures that need one word from every player. Built in four parts (below). *Inkwell Watch*, a four-sided arena, was considered and dropped. **45a built (2.44.0):** Start moved out of L-Ink into the Speed Test menu (Solo / With party), the "1–4" badge with the L-Ink icon on the Speed Test tile (Free Play gets it with 45b), passage and timed tests together with gliding teammate carets, a roster and a ranked card, protocol version 5. **45b built (2.44.1, not yet reachable by players):** the co-op rules in `src/core/coop.ts` (per-player state swapped into the world, so solo play is unchanged), teammates' Nibs and locks, team creatures, no drip pages, the clash grace, team rows on the cards and co-op saving, tried with bot teammates at `?coop=demo` (development builds only). **45c built (2.45.0):** co-op Free Play over L-Ink (the network rules above), the "1–4" badge on Free Play, and the team best (save version 19). **45d built (2.46.0):** tips for team creatures and a forgiven clash, How to play and the site pages, team creatures and pages tuned for 2–4 players, and the m45 snapshots |

### Playing together (milestone 45)

Four parts, each released on its own: **45a** party-aware menus and Speed Test together; **45b** co-op Free Play rules, offline with bot teammates (`?coop=demo`), checked with screenshots before polish; **45c** co-op Free Play over L-Ink; **45d** tips, tuning and snapshots.

- **Party and menus.** The L-Ink dialog keeps joining, the party list, status, removing and leaving; its Start buttons move to the mode submenus. With at least one guest, the host's Free Play submenu (the new-notebook screen) and Speed Test submenu offer **Solo** or **With party (N)**, defaulting to With party. Busy guests get the same **Start when everyone's free** / **Start anyway** choice there. Guests see Solo, with a note that the host starts party games, and get the join prompt when one starts. Learn to Type and the Daily Challenge stay solo.
- **Speed Test together.** Same screen as the solo Speed Test. Mistakes must be fixed in party tests (passage and timed), so a teammate's caret is always at their last correct character. Each teammate is a ghost-style caret in their ink colour with their initial on a small drop, so colour is never the only sign; a teammate on a line scrolled off the page gets an edge marker. **One passage:** finishing order gives places. **Timed (30/60 s):** the host sends a seed so everyone types the same random text, ranked by net WPM when time runs out. Guests send timestamped progress (at most 10 a second); the host forwards each sample on the receiver's clock, and every device draws teammates about 200 ms behind, interpolated, so carets glide instead of jumping; when samples stop, a caret eases to a stop and never moves back. Your own ghost is off in party tests, and party runs don't set solo bests. The result card lists every player's place or rank, net WPM, accuracy and time.
- **Co-op Free Play.** The host's keys, difficulty and words language for everyone. **No drip pages:** a drip takes one key, so a lock can't keep two players off the same one; co-op swaps drip pages for Scrawler pages and leaves out symbol pages. Each player has a Nib in the margin in their ink colour and their own lock: a first letter locks the most urgent match a teammate hasn't locked, and teammates' locks show as an underline in their colour with their initial. **Clash grace:** a first letter that finds nothing because a teammate locked that creature in the last 400 ms (`GAME_CONFIG.coop.clashGraceMs`) isn't a mistake: no points or ink lost, not counted. **Team creatures** (Scrawler pages, 2+ players) carry one short word per player on every other lane, each with a band in its owner's colour and their initial, joined by a dotted thread; they move and hold still as one. You can only type your own; whoever types the last word gets a bonus (a leaving player's word passes to the host). Shared: ink, the team score, pages, chapters, bosses and power charges. Per player: combo, runs, dead-key accents and stats. Powers are the host's. The host's Pause pauses everyone; a guest's opens Leave / Resume. The host presses Next between pages. The page and game-over cards show the team score and a row per player (points, speed, accuracy, creatures caught). The team's best is kept on every device. Only each player's own key stats and ink (XP) count on their save; their solo notebook and Continue, bests, stickers, nudges and run log are untouched.
- **Network (45c).** The host picks **With party** in the Free Play menu (the same Start when everyone's free / Start anyway choice as the Speed Test); guests who are busy sit the game out. The host runs the only game: guests send their keys, numbered, and the host sends everyone a snapshot of the page every 50 ms (`GAME_CONFIG.coop.snapshotMs`, `src/core/coopSync.ts`) with what happened since the last, each event tagged with who caused it. A guest's copy is only drawn: its creatures carry on at their speed between snapshots, and a guest's own letters ink in at once (predicted) and stay until the host has applied them. Snapshots carry key counts only between pages, where each guest saves their own key stats and ink. Only the host moves the game on: a guest's cards say "Waiting for the host…" and offer Leave, the host's Pause shows guests a Paused card, and a guest's Pause asks before leaving (the page goes on for the others). No briefing cards or guided tries in co-op, and the host's game doesn't pause when its window loses focus (a hidden tab still does). A guest who leaves stays in the party, and their team words pass to the host; when the host leaves, everyone goes back to their menu. Joining a game already going isn't possible yet. The team's best (score, chapter, players) is kept on every device (save version 19). Protocol version 6.

## 13f. Round 6 milestones (clearer for new players)

Playtesters were confused by the themed mode names and found the early-game tips too wordy and too frequent. Round 6 makes the game easier to understand, then changes Free Write's rules, adds a ghost to the typing test, turns Play together into **L-Ink** parties, and finally retunes difficulty. The order is deliberate: wording first, so everything after is written in the new style; gameplay before L-Ink, so the new rules get played for a while before the difficulty pass.

| # | Milestone | Scope |
|---|---|---|
| 37 | **Clear names, shorter words** | Plain mode names (below) under three small menu headings, **Learn**, **Play** and **Test**, with shortcut letters reshuffled to fit. The themed names leave the main menu. Early tips are rewritten (see *Tips* below): one short line each, at most one popup per page, and most things taught with a toast when they first happen. Menu text is left as it is. Page headings show the page count everywhere: `Chapter 3 · Page 2 of 5` (Free Play has no chapter total), `Chapter 3 of 27 · Page 2 of 5` (Learn to Type), `Page 1 of 3` (Daily Challenge). French and Spanish get equally plain names, not translations of the themed ones, and a native-speaker review |
| 38 | **First-run onboarding** | A brand-new browser gets a short welcome instead of a prefilled player: name, ink colour, then keyboard layout and words language (guessed from the browser, so most people just confirm). The first step offers "Already play on another device?" (transfer link or save import). Then one question with three answers (below). Existing saves skip all of this |
| 39 | **Free Write: the margin** | Creatures count only once they're **fully past** the red margin. A margin tip like the spacebar and creature tips. **Typing push-back** stalls a creature on each correct key, and **word knockback** slides crimson and violet creatures back for each word finished (below). Applies to every creature mode (Free Play, Learn to Type, Daily Challenge), so the release notes say scores changed. Tuning in `GAME_CONFIG` |
| 40 | **Ghost runs** | Speed Test records each passage run as character position over time (stored compactly, per language; save version bump) and races your **best** run by default, with "last run" as an option. The ghost is a faint cursor in the passage and a pale drop on the track strip borrowed from Ink Race. The 30 and 60 second tests use random text, so there the ghost is a pace bar (e.g. "ghost: 42 WPM") |
| 41 | **L-Ink parties** | Play together becomes **L-Ink**: a top-bar button beside Profile and Language. Sound pairing is removed (modem, audio worklet, microphone prompt); the QR code is the main way in and copying the code is the backup. A guided host flow adds one player at a time, up to 3 guests (below). Everyone sees the party list; guests can leave and the host can remove them |
| 42 | **L-Ink: roam together** | Guests stay in the party while they browse menus or play on their own, and report what they're doing. The host's Start shows who's busy and can wait for everyone to be free. Ink Race moves onto parties and the old Play together screen goes away |
| 43 | **Difficulty pass** | Retune after milestone 39 has been played for a while. Find where runs actually end (chapter and page) on testers' own devices before changing numbers; nothing is sent anywhere. First a **run log** (2.41.0): each save keeps its last 50 run endings, and **Copy my runs** in Manage saves gives testers plain text to send themselves. The retune follows once logs come back |
| 44 | **Pause without Escape** | To brainstorm. Escape is the only way to pause, and an iPad's Magic Keyboard (like some compact keyboards) has no Escape key. Options: an on-screen **pause button** on the HUD (works with a trackpad, mouse or touch, and shows players who don't know about Escape that pausing exists), and/or a **second pause shortcut** that can never be a typed character, such as ⌘. or Ctrl+. (iPadOS and macOS already treat ⌘. as Cancel). Not \` (a symbol players can be asked to type) or Tab (lets go of the target). Check every other place Escape is the way out (dialogs, leaving a race, the Speed Test, the pause menu itself) has a button or the same shortcut. **Built (2.42.0):** both. A corner button (Pause, Menu in the Speed Test, Leave in a race), ⌘. / Ctrl+. as Escape everywhere, and every card's text links turned into buttons with icons (next, retry, home, ghost, play, flag) |
| 46 | **Choose a passage** | The Speed Test keeps the **best run on each passage** (net speed, accuracy, and its time, so the ghost lasts; save version 18) and the best pace of each timed test. A random passage stays the default. The Speed Test menu has two groups: **One passage** (Random passage, Choose a passage) and **Timed** (30 and 60 seconds). **Choose a passage** (also a button on the result card) lists the words language's passages in a compact, scrolling list (with the settings' bobbing arrows): title, author, length, your best and a ✓ once copied out. A row plays its passage; a row with a best also has a small **ghost button** to race it. Your saved best is raced as a **ghost** (a pace bar in the 30 and 60 second tests), so it survives closing the window. **Since 2.47.0 the ghost is off unless asked for:** the passage's ghost button, or **Race your ghost (G)** on the result card (back next to Choose a passage); players found an automatic ghost distracting. Only the best is kept, not the last run. The random deal gives passages you haven't copied out yet first. Finishing every passage stays the Bookworm sticker |
| 47 | **Player feedback round (2.47.0)** | **Pen Pals**, a sixth power (chapter 22 or level 17, 2 charges): for 8 seconds two helpers (the old `?coop=demo` bots, now in `core/penPals.ts`) type at about 32 WPM. They only go for creatures a third of the way across the page from the right, never take a creature someone has locked, never miss, and earn the player no points, charges or ink; not offered in co-op. **Ability wheel** (`render/abilityWheel.ts`): powers have no keys of their own any more. Holding Enter while playing opens a wheel in the middle of the page and the game runs at a tenth of its speed (not in co-op), with nothing typed meanwhile; each power keeps its place, clockwise from the top by its number (1 Paperweight, 2 Highlighter, 3 Blotter, 4 Pen Pals), shown as its icon, number and name, with the highlighted power's name in the middle too. Its number highlights it and letting go of Enter uses it; letting go with nothing highlighted (a tap) cancels, so a stray Enter never spends the Blotter; Escape cancels too. The HUD shows each unlocked power as an **icon**, bright and underlined when ready. Until a power is first used from the wheel, a red-pen note under the icons says **Hold Enter for your powers** whenever one is ready. **Settings → Help and tips → Powers** (per player, save version 20): passive powers (Eraser, Blotting paper) and triggered powers can each be switched off; switched off, they're left out entirely (no cards, charges or icons). **Tab** now only lets go of the locked creature (a Run-on keeps its correct start). **Tips**: up to five cards before a page, so the spacebar card is back on page 1, and the space on drips is a wide drawn bar instead of ␣. **Speed Test**: the ghost is off unless asked for (the passage's ghost button, or Race your ghost (G) on the card); **Steady WPM**, the mean of the last five runs of a kind once there are three (save version 20); the caret glides between letters and a timed test's lines scroll smoothly (instant with reduced motion). A **newly added player** gets the welcome from the keyboard step. A line on the Free Play and Speed Test screens opens **L-Ink with Friends** (the menu button's new name) when not in a party; "a L-Ink party" throughout |

### Mode names (milestone 37)
Each mode is named for what a player gets out of it:

| Heading | Was | Now |
|---|---|---|
| Learn | Apprentice | **Learn to Type** |
| Play | Free Write | **Free Play** |
| Play | Daily Page | **Daily Challenge** |
| Test | Fair Copy | **Speed Test** |
| (L-Ink) | Ink Race | **Race** |

### Tips (milestone 37)
- **One line.** A title plus one sentence of about 12 words or less, with the existing hint where there is one. No extra explanation: the crimson tip is "Two words to beat." and violet is "Three words to beat." Details go in How to play.
- **At most one popup per page.** Anything else new waits for a later page or becomes a toast.
- **Teach things when they happen.** Multipliers, mistakes costing ink and winning ink back get a one-line toast the first time each happens (e.g. "×2! Keep the run going"), with no interruption.
- **Show more, say less.** The slowed guided try does most of the teaching. Full popups are kept for things you have to *do* differently: the spacebar, Backspace on Run-ons, the power keys and each boss.
- Example lines: drips, "Type the letter on each drip before it crosses the red margin." (this is also the margin tip); Scrawlers, "Type the whole word. Tab lets go of it."; the Spill, "Big and slow. Three long words, then it splits into three small ones."

### Onboarding answers (milestone 38)
"New to typing?" sets only things a player can change later, and decides which mode the menu highlights first. There's no typing test during onboarding, and the save format doesn't change.
- **I'm new to typing:** Learn to Type from chapter 1, every tip on.
- **I know my way around:** Free Play on All letters, Easy.
- **I type quickly:** Free Play on Everything, Normal; skips the drip and spacebar tips but keeps creature and boss tips.

### Push-back (milestone 39)
- **Stall:** each correct key freezes the creature for a short time (about 150 ms to start). The freeze restarts on each key instead of adding up, so typing faster than one key every 150 ms (about 80 WPM) holds a creature still, as in Typer Shark. Smaller for bosses; set per difficulty. Wrong keys don't stall. Nothing shakes or squashes (see milestone 30).
- **Word knockback:** each word finished before the last one (1 on a crimson creature, 2 on a violet one) slides the creature back a set distance with an eased glide and a small ink trail, never past the right edge of the page.
- The Daily Challenge's seeded spawns don't change, but its scores won't match days played before the change.

### L-Ink parties (milestones 41–42)
- **Joining takes two scans:** the guest scans the host's QR code, then the host scans the guest's answer back. There's no way round this without a server, so the guide explains it plainly and keeps it quick. One player is added at a time.
- **The top-bar button** reads **L-Ink**, with a small badge counting the other players while in a party (so at most 3).
- **Party list:** the host sends the full list (name, ink colour, and a versioned "look" field for future ink customization) to everyone whenever it changes. Names go through the same filter as challenge links.
- **Status (milestone 42):** each guest reports being in the menu or playing (which mode, which page). The host's Start offers **Start when everyone's free** (the default, which starts the round automatically) or **Start anyway**. A busy guest gets a quiet "Race starting, join?" when their page ends. From milestone 45 this choice is on the host's start button in the Free Play and Speed Test submenus, not in the L-Ink dialog.
- **The party lives in the open tab.** Reloading the page leaves the party, and joining again means scanning again. The rules from §13e still apply: no ICE servers, local network only, star topology with 2–4 players, and the version handshake.

### Boss rework (2.48.0)

Three bosses took turns in 2.48.0: **the Spill**, **the Inkwell Squid** and **the Doubler**. The Bookworm was too much like typing words in a row, and the Shuffler and the Rival Quill are retired. Saved tutorial ids for them are dropped on load, and the Boss Collector sticker now needs the three that are left (a sticker already earned stays). With a shorter rotation, which chapter and which Daily gets which boss changes.

- **The Spill** keeps its three lives (violet, then crimson, then plain) and no longer splits. While it's violet it drips crimson drips, while it's crimson plain drips, and once it's plain it stops (`GAME_CONFIG.boss.spill`). A drip lands just behind it, in its own lane (where it trails at the Spill's pace) or three lanes away, clear of its big body. This is the one time drips share a page with Scrawlers, co-op included (the clash grace covers two players going for the same drip).
- **The Doubler** is a violet boss Scrawler with a fold down its middle. Each word typed on a violet or crimson part steps it down a stage and slides it back, like any crimson or violet creature, and two copies in its new ink appear either side of it, a little faster (`GAME_CONFIG.boss.doubler`). The tree: 1 violet word makes 3 crimson creatures (itself and two copies); 1 word on each crimson makes 3 plain ones; 1 word on each of the 9 plain ones, which bring nothing more. Thirteen words in all. The first part costs boss ink at the margin, its copies ordinary ink, and copies carry ordinary words. It's defeated with its last part.
- **Difficulty order.** Bosses are ranked (`BOSS_RANK` in `config.ts`): the Spill (1: three words in one place, plus its drips), the Squid (2: five words in an order, and squirts that hide lanes), the Doubler (3: thirteen words spreading across the page). They take turns in that order, so a notebook meets them easiest first.
- **Boss pages are the boss alone.** The last page of a chapter brings no ordinary creatures (its `size` is 0), only the boss and what it brings (the Spill's drips, the Doubler's copies). Its counter, its page writing and its grade go by the boss's words (`pageTotal`/`pageDone` in `world.ts`: the Spill 3, the Squid 5, the Doubler 13), and it has no tips or guided tries for ordinary creatures.
- **Ghosts** show at once when nothing more is coming on the page and every creature left is a hidden ghost, since waiting for them would only be waiting.
- Co-op protocol version 7 (the boss list and Spill drips changed shape).
- `?boss=spill|squid|doubler` (development builds only) starts a Free Play boss page, for testing and screenshots.

Ideas for later bosses that teach a technique or are a real challenge: **Carbon Copy** (the same word again and again, faster each time, the last one in invisible ink), **the Nemesis** (words from your weakest keys), **Vanishing Ink** (the word fades once you start it), **the Red Pen** (a run-on that heals from slips you leave), **the Postmaster** (capitals typed with the opposite-hand Shift), **the Lamp-snuffer** (a dark page lit only around its lantern), **the Bottle Imp** (drains ink and drinks bottles) and **the Finale** (the bosses back to back).

## Carbon Copy (2.49.0)

A fourth boss, for muscle memory: **Carbon Copy** stamps two words, five copies each (`GAME_CONFIG.boss.carbon`), ten words in all.

- Each copy is a plain boss Scrawler on a free lane, a little faster than the one before. The next copy comes on a timer (`stampMs`), or at once when no copy is on the page.
- The last two copies of each word are **blank** (`Target.memory`): a dash for each letter still to type, typed from memory. A blank copy waits until no copy with its letters showing is left, so it can't be read off a neighbour, and the second word waits until the first word's copies are all gone.
- A wrong key on a blank copy shows its word again, so nobody gets stuck.
- Its state (the word, how many copies so far, the timer) lives on the page (`PageState.carbon`), and the page doesn't clear, nor the boss count as beaten, while copies are still to come (`bossToCome`). Each copy costs ordinary ink at the margin.
- Rank 3, between the Squid and the Doubler. The Boss Collector sticker now needs it too (a sticker already earned stays), and which chapter gets which boss shifts again.
- `BOSS_TRIALS` in `config.ts` lists bosses still on trial: playable with `?boss=` in a development build, but left out of the rotation, How to play and the stickers. It's empty now; new bosses start there.

## Boss trials

New bosses start on trial (`BOSS_TRIALS` in `config.ts`): playable with `?boss=` in a development build, but left out of the rotation, How to play and the stickers until they're kept.

Vanishing Ink, the Night Writer and the Finale were kept in 2.50.0 (`BOSS_TRIALS` is empty, `finale.onTrial` is false). The notes below are how each was tried.

- **Vanishing Ink** (`?boss=vanish`): a three-stage boss whose word vanishes once you type its first letter, so it's read whole first. Letters seep back so nobody is stuck: one per pause (`pauseMs`, shorter on easier settings), the next one on a slip, and the rest on a second slip. Hidden letters fade out and leave a faint dot each. The Highlighter shows it all.
- **The Night Writer** (`?boss=lamp`; first tried as the Lamp-snuffer): an angler fish of a boss. The page goes dark but for the light of the lure on its stalk and a glow round the Nib, both fading softly into the dark. It swims slowly across, its lure swinging round it (sometimes back over its own word), and every `everyMs` it spits out a Scrawler in its own ink (violet, then crimson, then plain) on a lane clear of its body. It spits slowly while violet and quicker as it weakens (`everyMs`). It can be typed any time; its three words beat it, and the dark lifts. The lure's path is worked out in `bosses.ts` (`lureOffset`), so everyone in a party sees the same light.
- **The Finale** (`?boss=finale`): a fixed line-up of bosses back to back on one page (`GAME_CONFIG.boss.finale.bosses`: the Spill, the Squid, the Doubler, 21 words). Each comes `gapMs` after the last is beaten, and one counter covers every word. Once it's off trial (`onTrial`) it takes the boss page of the last Learn to Type chapter and of every tenth Free Play chapter (`isFinale` in `campaign.ts`).
- **Correction Tape** (stop mid-word and it rolls back your letters) was tried and dropped.

## Beginner study fixes (2.50.1)

The first beginner study (`docs/beginner-study/2026-12-05/findings.md`) found the bosses were walls for a new typist, and nothing in the game reacted. In 2.50.1:

- **Bosses ease off.** From the third lost try in a row at the same boss, its page runs 10% slower per loss, down to half speed (`GAME_CONFIG.boss.ease`), with a one-line toast. The count is saved (`SaveData.bossLosses`) and resets when the boss is beaten. Never on the Daily Page or in co-op.
- **Retry the boss, not the chapter.** A lost boss page is tried again on its own, with at least the ink the chapter began with (`retryAfterLoss`).
- **Say why.** The game-over card says whether too much got past the margin or wrong keys spilled the ink (`lossReason`).
- **Tricky chapter?** After three game overs in a row on one Learn to Type chapter's ordinary pages, a card offers the next easier difficulty, once per chapter (`stuckOffer` in `nudges.ts`, `GAME_CONFIG.nudges.stuck`). Boss pages don't count, since bosses ease off already.
- **And back up.** On a difficulty below Normal, two Learn to Type chapters in a row with no game over and nothing past the margin bring "Ready for more?" with the next difficulty up (`steadyOffer`, `GAME_CONFIG.nudges.steady`). It shares "Not now" and "Don't suggest this again" with Free Write's. The second study (`docs/beginner-study/2026-12-05-fixes-5-8/`) found every persona took Relaxed and none went back.
- **Learn to Type keeps pace.** The third study (`docs/beginner-study/2026-12-05-steady-lamp/`) found pages past chapter 8 outran every persona, even on Relaxed, through more and longer words rather than faster creatures. Each lost ordinary page now adds one to a saved count (`SaveData.paceLosses`) and each chapter cleared takes one off. From 3, Learn to Type's pages (bosses included) run 10% slower per step, down to half speed, with a one-line toast (`paceEase`, `GAME_CONFIG.apprentice.paceEase`). The course settles at a pace the player can keep up with.
- **The Night Writer and the Spill space out what they send** on easier difficulties (by `spawnInterval`) and while the page is eased, so a struggling player gets fewer Scrawlers and drips, not just slower ones (`lampWaitMs` and `spillWaitMs` in `bosses.ts`). Each had been a 50–100-try wall for the slow learner.
- **The Blotter waits.** It came at chapter 2 (or level 2), a three-key chord for someone still finding D. Now the Eraser (passive) unlocks first, at chapter 4 or level 3, and the Blotter at chapter 5 or level 4 (`ABILITIES`, `GAME_CONFIG.abilities.blotter`). A player between chapter 2 and 4 below level 4 loses it until then. (2.52.0 moved it again, to chapter 12.)
- **No grade on the first chapter.** Learn to Type's first chapter (`apprentice.ungradedChapters`) shows "Page done! Stars start in chapter 2." in place of a letter and stars, and finishing a page earns full stars (`isGraded`, `pageStars` in `campaign.ts`). Stickers and records still see the real grade.
- **"Use it now" closes the unlock card.** It used to stay open as "Using it ✓" and needed a second press. Now it moves on to the next new thing, or closes after the last (`nextAfterEquip` in `unlockDialog.ts`).
- **New boss order** (`BOSS_RANK`): the Squid, Carbon Copy, Vanishing Ink, the Spill, the Doubler, the Night Writer. The Spill is a test of speed, so it moved from chapter 3 to chapter 6. Which chapter and which Daily gets which boss changes again.
- **Plain tips (2.50.2).** The persona walkthrough (`docs/beginner-study/2026-12-05-persona/findings.md`) found a seven-year-old skipped the boss tips and didn't know words like margin, index finger, violet, crimson, lure or "Tab lets go". Tips now say what to type first in a child's words: "the red line" for the margin (How to play still explains the margin), "pointer finger", red and purple ink. Tab is left to How to play.
- **"Use it now" shows the change (2.51.1).** The persona walkthrough's child pressed it and saw nothing happen, so it stopped bothering. Now the card says "Using it ✓" and the picture hops for a moment (`menu.equipShowMs`) before it moves on or closes, and then the Nib shows off on the page for over a second: a ring, "New look!", a cheer and a splash of its ink (`Renderer.showOff`).
- **Setup a non-typist can get through (2.51.1).** The name step says the name can be skipped (an empty name was already allowed). The keyboard step shows the guess in one line ("Keyboard: US QWERTY · Words: English"), and the full lists open only behind "Not right? Change it".

## Beginner-first Learn to Type (2.51.0)

Learn to Type assumes an absolute beginner and never asks for a difficulty. The studies found 69–88% of pages ended up on Relaxed anyway, and the persona walkthrough found a seven-year-old couldn't read the page card's numbers and never used a power.

- **A hidden level.** Learn to Type keeps its own level (`SaveData.apprentice.difficulty`, save v23), separate from Free Play's choice. Everyone started again at Relaxed, including a Learn to Type notebook waiting to be continued. The Contents screen has no difficulty buttons, and Learn to Type's cards and Continue line don't name the level. Each chapter's best is its pages' best on any difficulty.
- **It moves by itself** (`courseStep` in `nudges.ts`). Three lost ordinary pages in a row in one chapter step it down, once per chapter; two smooth chapters in a row (no game over, at most one creature past the red line) step it up, never past Normal. Chapters 1–5 don't count toward that: the first study of 2.51.0 (`docs/beginner-study/2026-12-06-beginner-first/`) saw every persona step up after the two-key chapters and back down soon after (`smoothRun`, `GAME_CONFIG.nudges.steady`). A one-line toast says so. The "Tricky chapter?" and Learn to Type "Ready for more?" cards are gone. Hard and Expert stay a Free Play choice. Pace and boss easing (2.50.1) still help below Relaxed.
- **A plainer page card.** Until chapter 6 (`apprentice.statsFromChapter`), Learn to Type's page and game-over cards show one number, "Letters typed", and play shows no numbers either: no score or combo in the corner, and no points or ×2 popups (`showsStats` in `campaign.ts`). Grades, stars, chips and the teacher's note stay.
- **Powers on one key.** In Learn to Type and accent chapters a power's number fires it alone, with no Enter to hold, and is never typed (`oneKeyPowers`/`oneKeyPower` in `abilities.ts`). A key that types a letter being practised (AZERTY's é and è) is still typed. The power tips say "Press 3" there. A slip onto the number row can fire a ready power, so the first one-key power says which it was ("You used the Highlighter (2)", the `oneKey` tip). It applies while no key being practised is a digit, so if number chapters are added at the end of the course, those chapters fall back to holding Enter.
- **Later:** teach numbers and then symbols as the last chapters of the course.

## Powers one at a time (2.52.0)

The persona walkthrough's child met three powers in its first 90 minutes ("hold Enter, press a number"), found them hard, and never used one: "I never used the others so I'll probably forget this one too."

- **Further apart.** The powers to press now come 5, 6 and 7 chapters apart, the gentlest first: the Paperweight at chapter 7 (or level 5), the Blotter at chapter 12 (level 9), the Highlighter at chapter 18 (level 14) and Pen Pals at chapter 25 (level 19). The passive ones sit between: the Eraser at chapter 4 (level 3), Blotting paper at chapter 15 (level 11). `ABILITIES` is in this new order; the number keys stay as they were (1 Paperweight, 2 Highlighter, 3 Blotter, 4 Pen Pals). A power whose card a player has already seen is kept (`unlockedAbilities`' `seen`), so nobody loses one.
- **A first try.** A power's card still hands over a charge, and now the page after it asks for the power once (`World.powerTry`, `stepPowerTry` in `world.ts`): when two creatures are on the page, the game slows to 15% and a red-pen note on the creature nearest the red line says "Press 1 now!" ("Hold Enter, press 1 now!" outside Learn to Type). Using the power ends the try and its effect shows straight away. Unanswered for 12 seconds, the page goes on as usual (`GAME_CONFIG.abilities.try`). The "You used the …" toast isn't shown for a power the page just asked for.

## Beginner cards and bosses (2.52.1)

The persona walkthrough rerun on 2.52.0 (`docs/beginner-study/2026-12-06-persona`) and the Layer 1 studies before it.

- **Learn to Type leaves out the Spill and the Night Writer.** In every beginner study they were the only walls: the Night Writer took a median of 8 tries (up to 17) and the Spill 5 (up to 8), against 1 for the other four bosses. Both test speed rather than the chapter's keys, and the simulated player can read through the Night Writer's dark, so a real child has it harder still. Learn to Type's bosses take turns as the Squid, Carbon Copy, Vanishing Ink and the Doubler (`bossOrder` in `campaign.ts`, `GAME_CONFIG.boss.apprenticeLeavesOut`), and its Finale is Vanishing Ink, the Squid and the Doubler (`finale.apprenticeBosses`, `finaleBosses`). Free Play and the Daily Page keep all six, and How to play marks the two "Free Play only". Which Learn to Type chapter gets which boss changes.
- **A lost Learn to Type page says what went wrong, and nothing else.** The game-over card's boxes are that page's letters typed, how many got past and how many wrong keys (`statTiles`' `lost` in `render/overlay.ts`). Score, WPM and the "−285" for wrong keys meant nothing to the child. Learn to Type's page cards show wrong keys as a count only.
- **The Run-ons card shows the key.** A "⌫ Backspace" keycap and "Top right of the letters" under the tip (`briefingDialog.ts`): the child asked "Which key is Backspace?".

## Try the page again (2.52.2)

In study `2026-12-07-no-walls`, 40% of Learn to Type's ordinary pages were replays of pages already cleared. A lost page sent the player back to the chapter's first page, and ink carries from page to page, so the slow learner looped: page 1, page 2 (ending on 20–40% ink), page 3 lost, page 1 again. It spent 70 minutes and 31 pages on chapter 16, already at the slowest pace `paceEase` allows.

- **A lost Learn to Type page is tried again on its own**, as a boss page already was (`retriesPage` and `retryAfterLoss` in `input.ts`). The page starts with the score it began with and at least the ink the chapter began with. The game-over card's button reads "Try the page again (Enter)". Free Play still sends a lost ordinary page back to the chapter start ("Retry chapter").

## A page lost again and again gets gentler (2.52.3)

With pages retried on their own (2.52.2), the study `2026-12-07-retry-page` showed the slow learner's real wall: it lost one Scrawler page 29 times in a row (chapter 13, page 2), already at the slowest pace `paceEase` allows. It types more slowly than Scrawlers arrive, so they pile up at the red line.

- **After two lost tries in a row at the same ordinary Learn to Type page, each further try is gentler** (`easeAfterLosses` in `campaign.ts`, `World.streakLosses`, `GAME_CONFIG.apprentice.streakEase`): 15% fewer creatures per try, with that much more time between them, and one fewer on screen, down to 40% of the page and two on screen. Clearing the page resets it. Boss pages keep their own easing (`boss.ease`).
- **From 2.52.4 it starts one try sooner**, with the second try (`afterLosses: 1`). The study `2026-12-07-streak-ease` found the slow learner's patience ran out at three losses in a row, just as the easing began.

## Plainer cards for a child (2.52.5)

From the persona walkthrough on 2.52.4 (`docs/beginner-study/2026-12-07-persona`):
- **Carbon Copy's tip** said "Remember them: the last ones have no letters!", and the child asked "how do I type them?". It now reads "The same word comes again and again. When a word has no letters, type it again!" (the rerun's child asked "What does blank mean?" of a first try that said "blank").
- **Unlock buttons say what they do.** The child took "Keep going" on all three unlock cards and asked "What does Use it now do?". The button is now "Write with this pen", "Splat in this color", "Write on this paper" or "Wear this hat" (`unlock.equip.<slot>`).
- **The Run-ons card shows where Backspace is**: a small keyboard outline with the key highlighted and ringed in red pen, beside the keycap (`backspaceKeyboardSvg` in `briefingDialog.ts`). The child asked "Where exactly is Backspace?".
- **The unlock card hides the page behind it.** Once the child stayed on the card to use its button, it saw the page card's red grade through the backdrop and asked "Did I fail?". The unlock card's backdrop is now nearly opaque and blurred (`unlock.css`).

## Stars, not letter grades, in Learn to Type (2.53.0)

On the school scale (A from 95% accuracy, F under 70%, a letter off for anything reaching the red line), nine in ten Learn to Type pages were a D or F for every persona but the quick one, from chapter 2 to the end (`docs/beginner-study/2026-12-07-ease-sooner`). The persona walkthrough's child saw a red F and asked "Did I fail?".
- **Learn to Type's page cards show stars only**, no red letter (`showsGrade` in `campaign.ts`). Free Play, the Daily Page, accent chapters and the Speed Test keep letter grades.
- **Stars are on a beginner scale** (`beginnerStars`, `apprentice.stars`): one for finishing the page, two from 60% accuracy, three from 80% with nothing reaching the red line. On the study's pages, about three in four of the kid persona's pages earn two stars, and the slow learner's pages with one star fall from about 83% in chapters 2–8 to about 43% later, so stars rise as a player improves.
- The first chapter is unchanged: all three stars for finishing.
- The page grade is still worked out behind the scenes, for stickers (the gold star) and records. Stars already saved keep their values.

## A full ink well on every Learn to Type page (2.54.0)

In study `2026-12-07-beginner-stars`, first tries at Learn to Type's word pages were lost far more often than letter pages (the slow learner lost 36 of 43 word pages, 6 of 68 letter pages), and mostly to ink spent on the page before: ink carried from page to page, a chapter opens with letter pages, and lost first tries started with about 45% ink against about 85% for won ones. The retry started with the chapter's ink, which is why it usually won.
- **Each Learn to Type page starts with a full ink well** (`fillsInkEachPage` in `world.ts`, `apprentice.fullInkEachPage`). Ink bottles and clean-run refills still work within a page.
- The chapter-end refill (and its "topped up" line) is skipped in Learn to Type, since the next page is full anyway.
- Free Play, the Daily Page and accent chapters still carry ink across a chapter.

## The Snob (milestone 48)

A hidden difficulty above Expert for the best typists. It stays out of the picker until the player does very well on Expert, then stays unlocked. It's a character: a sniffy critic ("No powers. No second tries. Do try to keep up."), one line each.

- **Harder than Expert:** faster and busier (about 1.5× speed, one more creature on screen), more ink per mistake, **no powers** (passive ones too), **no retries** (no Restart page; a lost page ends the notebook, and its card offers a new one; leaving partway through a page keeps Continue working, so an accidental reload doesn't end a run), and tougher bosses (no slowdown after losses, shorter timers).
- **Solo Free Play only.** Not in co-op, the Daily Page or Learn to Type, so the party protocol doesn't change. The picker lists only the difficulties a player can choose; Free Play's "Ready for more?" never suggests The Snob.
- **Records and grades as usual**, plus a sticker for getting far on The Snob.
- **Finish distance decides the unlock.** Losses and leaks only show a page is too hard. Finish distance shows it's too easy: for each finished word, how far it had come from where it appeared towards the red margin (0 = just appeared, 1 = at the margin), averaged over a page. Unlock is something like three Expert chapters in a row with no ink lost to the margin and words finished early on average; the thresholds are set from real play.

Built in four parts:
- **48a (not released):** finish distance in `src/core/finishDistance.ts`, kept per page on the `World`, with a dev-only readout (`?finish` in development builds).
- **48b:** The Snob's rules, reachable only by a dev link (`?difficulty=snob`), checked with screenshots before polish.
- **48c:** the unlock rule (`src/core/snob.ts`, `GAME_CONFIG.snob.unlock`): 3 Expert chapters in a row in solo Free Play, each played from its first page with no game over, nothing past the red line, at least 20 words and a mean finish point of 0.3 or less; a chapter resumed part way through neither counts nor breaks the run. These numbers are provisional until set from real Expert play. Saved as `SaveData.snob` (`unlocked`, `run`; save version 24). Once unlocked it stays: the picker gets a fifth button (key 5) and a one-line toast says "Someone's been watching: The Snob is in Free Play now, above Expert." It shows when the next page starts or the menu opens, so it never lands under a level-up card. A secret sticker, **The Snob's Nod**, for clearing a page in chapter 5 on The Snob.
- **48d (2.55.0):** the site's How to play pages hint at it ("Do very well on Expert, and someone may take notice"); the in-game How to play and the release note keep the name a secret. The fr/es strings ("Le Snob", "El Esnob", the toast and the sticker) are drafts waiting for a native speaker's review, like the other translations (§14). m48 snapshots in `docs/progression/m48/`.

## Word pages at the player's speed (milestone 49)

Study `2026-12-07-full-ink` found the slow learner (7–9 wpm) still losing about four in five first tries at Learn to Type's word pages, even with a full ink well: from chapter 16 they send about 25 words a minute, and the slowdown after lost pages (`paceEase`) stops at half speed.
- **Learn to Type measures how fast the player types** on its word pages: correct keys per minute of real time while they're typing a word or words are waiting (so waiting for the next word on a slowed page doesn't hold a fast player's measure down), from pages with enough keys, each new page blended in (`src/core/wordPace.ts`, `apprentice.wordPace`). Saved as `SaveData.typingCpm` (save version 25).
- **A word page that would send letters faster than the player types runs slower to fit**, down to 30% of normal speed. It never runs faster, so quick players play as before. The slower of this and the existing slowdowns applies. It's quiet: no toast, as nothing was lost.
- Letter pages, bosses, Free Play, the Daily Page, accent chapters and co-op don't change.
- Study `2026-12-08-word-pace` (headroom 1.1, shipped): the slow learner loses 8% of word-page first tries (was 81%) and 3–7 game overs in 4 hours (was 32–33). Nobody else loses a word page. The quick persona's pages slow too (it lost 34% before), and it finishes the course 10–15 minutes later. `2026-12-08-word-pace-13` (headroom 1.3, tried): the slow learner loses 13%, the quick persona 4%, and the average and kid personas still none, so 1.1 stays. More challenge for comfortable players would need headroom that grows as they clear pages easily.

## A few lines in Learn to Type (milestone 50)

Every few chapters, a short page of real sentences made only of keys already learned, so new keys get practised in real text and not only in drills. The idea came from first reading books between lessons, but the player types the whole time, so it's named for writing, as in the notebook and Fair Copy, not reading. Not "test" either: Learn to Type avoids anything that feels graded.
- **Between chapters.** After every third chapter from the one that teaches space (never after the last), once the boss is beaten and before the next chapter's intro, a card offers **A few lines** ("Real sentences, made only from the keys you know."): **Write it** (Enter) or a quieter **Skip**. Nothing can be lost on it.
- **Typed like the Speed Test** (Fair Copy's view), with no timer, ghost or records. The result shows Learn to Type's stars and earns ink.
- **Handmade phrases, per words language** (`src/content/<lang>/phrases.ts`): plain lowercase words and spaces (ñ in Spanish), no accents, capitals or punctuation, as Learn to Type teaches none of them. A page shows four phrases, one per line, typed with a space between: once a line's last word is typed, a red-pen note says **Space: next line**, and Enter there counts as the space too, since it's what players reach for (Learn to Type doesn't teach Enter yet; once it does, line ends could ask for it). The phrases are those using the newest keys first (`src/core/fewLines.ts`, `apprentice.fewLines`).
- **Five different pages a chapter.** A page holds four phrases, so a chapter offers A few lines only if at least twenty phrases fit its keys, and the phrase lists grow until early chapters reach that (a test checks the minimum). The save keeps a visit count per chapter; each visit takes the next four phrases in a fixed order (newest keys first), so five visits never repeat a phrase before the list starts over.
- **Practise from Contents.** A finished chapter that has A few lines shows a small pencil button in its card's corner (spoken label "Practise a few lines with keys up to chapter N"). The card still opens the chapter; the pencil opens A few lines with the keys up to it. The between-chapter offer stays every third chapter; the pencil covers every finished chapter with enough phrases.
- **A phrase is used once all its letters are learned**, and a chapter gets a few-lines page only if enough fit (twenty, above). The layouts teach letters in very different orders (AZERTY teaches `a` near the end; Dvorak and Colemak give most vowels early), so a test checks that every layout and words language gets at least three few-lines pages (four on the language's home layout), that every phrase uses real words from the pack, and that the filter blocks none.
- French and Spanish phrases are drafts waiting for a native speaker's review (§14).

Built in four parts:
- **50a:** the phrases, how a page's text is picked, and which chapters get one, with tests.
- **50b:** the few-lines page, reachable only by a dev link (`?fewLines=N` offers the one after chapter N), checked with screenshots before polish. The offer card is `openChoiceDialog` (✍️, Write it, a quiet Skip that Escape picks); the page is the Speed Test's view with no speed, clock or byline, one phrase per line, and a corner **Skip** button in place of Menu; its card shows stars and **Next chapter**.
- **50c:** in the course flow: Enter on the chapter's last card brings the offer, and Write it, Skip or the page's **Next chapter** goes on to the next chapter's intro (the menu is still there from that intro). A page written counts a visit and earns ink for its stars (`inkPerStar`). The phrase lists grown to twenty per offered chapter, with a test that each has five different pages, and the visit count that rotates them (save version 26). The beginner-study bot writes each page, fixing mistakes as it goes, and the report lists them.
- **50d:** the pencil button on Contents' finished chapters (a chapter is finished once the next is open, or the course is done), from the space chapter on, wherever five pages fit (`canPractiseFewLines`). From there the page's corner and card say **Back** and **Back to Contents**, and the visit count is the same as between chapters. Then release, docs and snapshots for the milestone.

## Course review (milestone 51)

Learn to Type teaches letters and space only: no Shift or capitals, period, comma, Enter, numbers or symbols. Before adding numbers and symbols, milestone 51 looks again at how the whole course is put together.
- Research how popular typing courses order their lessons, QWERTY first: [course-review/README.md](course-review/README.md), with the decisions taken from it.
- `npm run course:coverage` (`scripts/course-coverage.ts`) shows how many common words each chapter lets a player type, on every layout, next to a "coverage-first" order.
- What it finds: other courses teach space at once, two keys a lesson, period and comma with the letters, then Shift, numbers and symbols. Learn to Type is slow to reach real words (under 20% of common words before chapter 18 on QWERTY), and AZERTY teaches `a` in chapter 25.
- Decided: letter chapters teach **two keys each, mirrored** (the same finger on both hands), **space comes straight after f j**, and **each layout and words language gets its own letter order** (home-row pairs first, then pairs by the common words they unlock), and **period and comma come with the letters** (AZERTY's period waits for Shift). After the Finale come **Shift and capitals (one or two chapters), Enter, numbers two a chapter by finger, and sentence punctuation**; the rarer symbols stay in Free Play. The course is split into about six short **notebooks** (units), each with its own cover. **A few lines stays**, refactored to the new chapters, notebooks and keys (punctuation, then capitals and Enter at line ends). The review's "agreed shape" section lists it all, with what's still to settle while building.

## Letters in pairs (milestone 52)

Part one of the course review's agreed shape ([course-review/README.md](course-review/README.md)): Learn to Type's letters rebuilt as mirrored pairs, up to the Finale. Notebooks and part two (Shift, Enter, numbers, punctuation) are later milestones.
- **Chapters.** f j, then space alone (chapter 2), then the home row in four mirrored pairs, then the other letters in mirrored pairs: **15 chapters on every layout** (today 27), so progress still carries over by chapter number when a player switches.
- **Pairs by position** (`src/content/layouts/pairs.ts`): the same finger's key on both hands, found by key code, so every layout gets its pairs from one rule. Taught: a–z, ñ, and period and comma where they're plain keys; on the home row a letter's mirror comes too (QWERTY's `;`). A key whose mirror isn't taught pairs with the nearest such key on the same hand; if a layout would pass 15 chapters, a lone key joins its finger's pair (QWERTY and Spanish ISO: q p z). AZERTY teaches c alone and w x together; its period waits for Shift.
- **An order for every layout and words language** (`src/content/layouts/courseOrders.ts`, all 15): the pairs after the home row ranked by the common words they unlock, looking one pair ahead (`npm run course:coverage -- --pairs`), then kept as handmade data. The pairs with period and comma come by chapter 10, so A few lines can use them for most of the course.
- QWERTY with English words: 36% of common words typeable after chapter 12 and 78% after chapter 14 (today 42% after chapter 20).

Built in parts:
- **52a:** the pairs, the orders and the script, with tests (not yet in the game).
- **52b:** the layouts' lessons from the pairs and the player's words language (`layoutById(id, lang)`; switching words language carries a Learn to Type key selection over, as switching layout does). Chapter numbers in the tuning roughly halved: stats from chapter 4, beginner ease over 4 chapters, mistakes cost ink from chapter 4, Run-ons from chapter 6, the hidden level steps from chapter 4, the halfway sticker at chapter 8, powers at chapters 3 (eraser), 5, 7, 8, 10 and 14 (1-based); tougher variants count chapters from the one after space (`effectiveChapter`, pace 0.47). Pages: 3 a chapter up to 8 keys, 4 up to 15, then 5 (63 in all, 114 before). A few lines comes every 2 chapters, only where five whole pages fit. The Daily Page's keys now include period and comma where the course teaches them. A chapter's intro card names the period and comma ("Comma ,: right middle finger").
- **52c:** the save migration (v27, `src/storage/courseMigration.ts`): the new course opens up to the first chapter with a letter or space the player hadn't learned (period, comma and `;` don't hold anyone back); a finished course stays finished with every chapter open; passed chapters' pages get the average stars of the old chapters that taught their keys; A few lines visits move to the chapter covering the same keys; a Learn to Type key selection follows; Learn to Type's notebook in progress, page bests and boss losses are dropped. A few lines refitted: phrases may carry commas, shown once the comma is learned, and each line ends with a period once the period is (`phraseFor`; never on AZERTY in part one); offered only where five whole pages fit, at least three times in every layout and words language's course (four on the home layouts). New phrases: Spanish without `l` for Dvorak, French for the home row and e i r u, and comma phrases in each language.
- **52d:** release 2.58.0. A beginner study (`docs/beginner-study/2026-12-10-letter-pairs`) left the tuning as it was: the average persona now finishes in about 3 hours (before, not in 4), kid and slow personas reach chapter 13–14 of 15, and the Finale is no harder than before; slow learners now meet chapters 11–13's creatures, with a few game overs but no runs of losses. Players' text (How to play, About, the site pages, README) describes the 15 chapters; snapshots in `docs/progression/m52`.

## Part two: capitals, numbers and punctuation (milestone 53)

Part two of the course review's agreed shape ([course-review/README.md](course-review/README.md)), after the Finale. Notebooks are a later milestone. Decided 2026-12-10:
- **Ten chapters after chapter 15, 25 in all, on every layout:** 16 capitals with the right Shift (the left hand's letters), 17 capitals with the left Shift, and Enter; 18–22 numbers in finger pairs (4 7, 3 8, 2 9, 1 0, 5 6); 23 `?` `!`; 24 `'` `"` `:` `-`; 25 a review with no new keys, ending with the second Finale. Keys are found on each layout by position or character, whatever level they're on (AZERTY's digits and period need Shift, so they come after the capitals; AZERTY's period comes with chapter 16 or 17). A key part one already taught isn't taught again.
- **Two Finales:** chapter 15 keeps its Finale, and beating it still finishes the letters (stickers and "completed" as today). Chapter 25 gets a Finale of its own, which finishes the whole course. Players who had finished the letters find chapter 16 open.
- **Enter is taught through A few lines:** chapter 17's card introduces it, and from then on A few lines asks for Enter at each line's end instead of space. Creature pages don't change.
- The Daily Page keeps to the letters (part one's keys), so it doesn't change.

Built in parts:
- **53a:** the part-two lessons for every layout (`src/content/layouts/partTwo.ts`), 25 chapters, two Finales (`isFinale`; the letters' still sets `completed`, the course's sets the new `finished`), save v28 (chapter 16 opens for players who finished the letters). Contents puts part two under its own heading, with "Capitals, left hand", "Capitals, right hand" and "Review" in place of long key lists. Chapter cards: one line on how to type capitals, "? : left Shift + right little finger" for keys on Shift, names for the marks, and Shift keys on the hands picture (drawn only when a key needs Shift; the other hand's is lit and ringed). Chapter 25's card has no keys, and its Finale's card says the whole keyboard is learned. Until 53b, part two's creatures stay at the letters' Finale level (`effectiveChapter`); A few lines and its pencils stayed in part one until 53c. The Daily Page and accent chapters keep part one's keys (`LAST_LETTER_CHAPTER`).
- **53b:** part two's pages. Four a chapter: drips, words, drips, words, and its review four word pages, the last with the Finale (`apprenticePlan`). They play at one level, a step below the letters' Finale (`GAME_CONFIG.apprentice.partTwo.effectiveChapter`), instead of climbing. Capitals and `?` `!` `:` already reach words (a capital starts a word, a mark ends one); now, from Learn to Type only (`createContentSource`'s `extras`), word pages also bring numbers (47, 380, new digits more often), words with an apostrophe (`src/content/contractions.ts`: don't, c'est; none in Spanish), a quoted "word" and hyphenated pairs, and trailing marks lean to the new ones. Chapter 18's card says powers now need Hold Enter (the bare numbers are keys from then on).
- **53c:** A few lines in part two. A page follows chapters 17, 19, 21 and 23 (every two from the Enter chapter, `fewLinesAfter`; not the review, which ends in the Finale), and Contents' pencils reach part two's finished chapters. From chapter 17 (`ENTER_CHAPTER`) each line ends with Enter, drawn ↵ with a red "Enter: next line" note when it's due (`fewLinesEnter`); a space there is a mistake. Chapter 17's card says so. Lines start with a capital once it's learned, and a line ending in ? or ! keeps it (`phraseFor`). New phrases in each language bring names, numbers, ? !, an apostrophe, quotes, a colon and hyphens (Spanish has no ? or !, which it opens with ¿ ¡). In part two a page puts first the phrases with the chapter's own new keys, then the chapter before's.
- **53d:** release 2.59.0. A beginner study (`docs/beginner-study/2026-12-10-part-two`, 7 hours a run) left the tuning as it was: the average persona finishes all 25 chapters in about 4¼ hours, part two taking 75–80 minutes with one game over; A few lines with Enter is as accurate as before; quick players on Normal lose some number drip pages; kid and slow personas reach chapters 16–19. The study bot now presses Enter at line ends and plays on past the letters' Finale. How to play, the site pages and README describe 25 chapters; snapshots in `docs/progression/m53`.

## Units (milestone 54)

The course review's last piece ([course-review/README.md](course-review/README.md)): Learn to Type's 25 chapters split into six short units, so the course is a few goals instead of one long list. Decided 2026-12-10:
- **Six units:** 1 Home row (chapters 1–6), 2 First reaches (7–10), 3 The rest of the letters (11–15, ending with the letters' Finale), 4 Capitals and Enter (16–17), 5 Numbers (18–22), 6 Punctuation (23–25, ending with the course's Finale). `src/core/units.ts`.
- **Called units**, not notebooks: "notebook" keeps meaning a run (Free Write, New Notebook, `SaveData.notebook`).
- **Contents lists the units:** each card has a small cover in the unit's colour, its chapters, stars and a progress bar; opening one lists its chapters (with A few lines' pencils), and Back or Escape returns to the units. The accents stay below the units.
- **Finishing a unit:** a "Unit finished" card with its sticker and the unit that comes next, then that unit's first chapter, whose card is titled with the unit ("Unit 2: First reaches", with a line on what it teaches). Units 3 and 6 end on their Finale's own card instead. Each unit has a sticker (the letters' unit keeps Graduate); a save that's already past a unit earns its sticker on the next page. No save change.

Built in parts:
- **54a:** the units, Contents' unit list and unit screen, and the unit's title on its first chapter's card.
- **54b:** the unit stickers and the "Unit finished" card.
- **54c:** release, docs (How to play, the site pages, README) and snapshots.

## Pacing check-up (milestone 55)

A look at how the finished 25-chapter, six-unit course plays, after milestone 54 shipped with only a short smoke study. Decided 2026-12-11:
- **Contents carries on a chapter in progress.** Opening the chapter that has a Learn to Type notebook in progress continues from its saved page, as the main menu's Continue does; Contents shows "page 3 of 4" on that chapter and puts the focus on it. Opening any other chapter while one is in progress asks first (carry on, start the new one, or go back). No popup when Learn to Type opens: the player's own pick of chapter is the question. Until now Contents always started from page 1, so a player who came back through Learn to Type lost their place without a word (the 2026-12-10-part-two study's slow persona lost about 2 hours restarting chapter 15 after breaks). The study bot is not told to press Continue: it goes back in through Contents, as a beginner would.
- **A resumed page starts with a full ink well.** A notebook saved as a page is cleared kept that page's leftover ink, and Learn to Type only refills on turning the page, so Continue (and now Contents) could bring a player back to a boss page nearly empty, and every retry started there too. The first study of this milestone found the slow persona losing the chapter 15 boss 216 times this way. `continueNotebook` now fills the well in Learn to Type.
- **Word-page headroom grows with comfort.** Word pages keep to the player's speed with a headroom of 1.1 (milestone 49). Now it rises a step after each word page cleared with no leaks and three stars, up to a ceiling, and drops back a step after a leak or a lost page, never below 1.1. Kept per player in the save. Steps and ceiling in `GAME_CONFIG.apprentice.wordPace`, tuned with a study (1.3 for everyone was tried in milestone 49 and cost slow players).
- **Studies:** a Layer 1 baseline on 2.60.0 with the bot fix, then one with the new headroom, compared with `2026-12-10-part-two`; and one kid persona walkthrough (Layer 2) of the unit screens and cards, compared with `2026-12-07-persona-cards`.
- **Results** (`docs/beginner-study/2026-12-11-resume` and `2026-12-11-comfort`, findings in each): every persona now finishes the course within 7 hours (quick about 2¾ h, average 3¾, kid 5½, slow 6½; before, kid and slow stopped at chapters 16–19), and no run loses more than 4 pages in a row. Comfort reaches quick players (all five steps) and average players (one to three) and never kid or slow players; its effect is small, so the step (0.05) and ceiling (five steps, 1.35) stay. The kid persona walkthrough (`2026-12-11-persona`) understood or partly understood all 31 new screens, read "page 5 of 5" and picked that chapter to finish it, and asked for a grown-up on 9 (before: 16); it went back in through the main menu's Continue. Left for later: a locked chapter could say what opens it, and Carbon Copy's tip ("a word with no letters") still puzzles a child.

## Course loose ends (milestone 56)

The two things milestone 55's kid persona walkthrough (`docs/beginner-study/2026-12-11-persona`) left for later. Decided 2026-12-11:
- **A locked chapter says what opens it.** In a unit's chapter list, the first locked chapter says "Finish chapter 9 first" in place of "Locked" (and its spoken label says so too); the ones after it stay "Locked", so the list doesn't repeat itself. On Contents' unit list, the first locked unit says the same about the chapter that opens it. The accents keep their own line ("Opens once you've learned every letter…"). The child asked "How do I open chapter 10?" with chapter 9 at page 5 of 5.
- **Carbon Copy's card shows it.** The card's picture is the word and a blank copy of it side by side ("copy", then four lines), as the boss draws them, and the words follow the picture: "The same word comes again and again. When a copy has only lines, type the word again!" The child asked "How can a word have no letters?"

Built in one part, then release 2.62.0 (no save change).

## Hidden features (milestone 57)

Good features go unused because nobody finds them: turning powers off sits in Settings › Help & hints, the layout picker in Settings › Language & keyboard, and a player whose layout isn't there has no way to ask for it but About's "Ideas and bugs". Decided 2026-12-11:
- **Two gentle places, both off with "Show a tip".** A **note on the chapter's end card**, at most one a chapter, one line naming a feature that fits the moment, with a button that opens the right setting. And a **"Did you know?" line on the main menu**, under the tiles, that opens it too. Each feature is named once on a chapter card; the menu line shows one not yet named or used, and goes once there are none. Which features, and when each fits, live in `src/core/discoveries.ts`, rules only. Kept per player in the save (which features were named or used).
- **The features**, a short list to start: **powers off** (fits after a Free Play chapter on Hard or Expert); **learn another layout** (fits once Learn to Type's course is finished, or after a Free Play chapter on Expert); **a layout that isn't listed** (the menu line only, for a player who changed layout at least once). The Snob stays a secret: it shows once unlocked, as today.
- **Learning another layout for fun** opens a short card: pick the layout, a line saying the computer's keyboard must be switched to it too (with How to play's steps for Mac and Windows), and **Make a player for it** ("Sam · Dvorak"), so Learn to Type starts at chapter 1 and the player's own progress stays as it is. No change to how switching layout works for a player.
- **The computer doesn't match the layout.** The game reads the characters that arrive. When several in a row are what another known layout puts on that physical key (judged from `KeyboardEvent.code`) and not what the picked layout does, a note says once a visit: "Your computer is typing QWERTY. Switch it to Dvorak too, or pick QWERTY", with both choices. Pure rules in `src/core/` (`layoutMismatch`), so it can be unit tested.
- **My layout isn't here.** Under the layout picker (Settings and the welcome's keyboard list), a quiet link opens GitHub's new-issue page with a new "A keyboard layout" template, its title and fields filled in from the game: the layout the player is using, the words language, Mac or PC. Only a link the player opens in their browser: the game sends nothing (no change to `PRIVACY.md`'s rules). Players without GitHub are a later milestone (player feedback).

Built in parts:
- **57a:** the layout request link and issue template; the mismatch note.
- **57b:** `discoveries.ts`, the save field (save version 30, `SaveData.discoveries`: features named, features used, and whether the player ever changed layout) and the chapter card's note: a highlighter chip and a button, S on the keyboard. Powers off opens Settings › Help & hints over the card, and switching a power off there (or any time) counts as found; another layout goes to the menu with Settings › Language & keyboard open (the next page is already saved), until 57c's card. No note alongside "Ready for more?", so the card asks one thing.
- **57c:** the main menu's "Did you know?" line and the "learn another layout" card with Make a player for it. The line sits under the tiles, in highlighter: powers off once the player has played Hard or Expert (with powers on), another layout once they've played Expert or finished the course, the layout request once they've changed layout; **Show me** opens it and a quiet **×** puts it away, both counting it as named. The card offers every other layout (Dvorak and Colemak first), the steps for the player's kind of computer and the request link; the new player ("Sam · Dvorak", the name giving way to fit 20 characters) keeps the words language, tips seen and power switches, and a corner note says to switch the computer's keyboard. A chapter card's "Show me" now opens this card from the menu.
- **57d:** release 2.63.0 (four notes: the hints, another layout, the mismatch note, the layout request). How to play (and its French and Spanish pages) says powers can be turned off and how to learn or ask for a layout; snapshots in `docs/progression/m57`, with a `hidden` tour.

## Player feedback (milestone 58)

Today the only way to tell us anything is About's "Ideas and bugs", which needs a GitHub account most players don't have, and there's nowhere to review the game. Decided 2026-12-11:
- **The game still sends nothing.** Every route is a link the player opens in their browser, so `index.html`'s CSP doesn't change. `PRIVACY.md` gets a "Telling us what you think" section naming each place a link goes and whose privacy policy applies there.
- **Two routes for players without GitHub: a form and an email.** The form is a hosted form service (Tally to start, to confirm: free, no account needed to answer, fields can be prefilled from the link). Email goes to an address on `inkykeys.com` forwarded with Cloudflare Email Routing, so no personal address is published. Both are prefilled from the game: game version, keyboard layout, words language, Mac or PC. Nothing else: no player name, no progress. GitHub stays the route for bugs and ideas from people who have an account.
- **Reviews on itch.io.** An itch.io page for Inky Keys, where players rate and comment. The game and the site only link to it.
- **A feedback card in the game.** About's "Ideas and bugs" becomes **Tell us what you think**, which opens a short card: **Fill in a form**, **Send an email**, **Review on itch.io**, and **Report a bug on GitHub** (the issue chooser, as today). One line under them says the game sends nothing itself. **Copy my runs** sits there too, for testers who want to paste them in.
- **A feedback page on the website** (`site/<locale>/feedback.html`), written for grown-ups: what we'd like to hear, the same four routes, and a note that children's feedback is best sent by a parent or teacher. Linked from Parents and teachers and from GitHub's issue chooser (`.github/ISSUE_TEMPLATE/config.yml`).
- **A gentle ask, twice at most.** One line, "What do you think of Inky Keys?", with **Tell us** and a quiet **×**; each moment asks once, and once answered or put away, that moment never asks again. Off with "Show a tip". Never mid-play, never in a L-Ink party, and never on a card that already has a note or "Ready for more?" (it waits for the next fitting card or visit instead).
  - **Course finished:** on the card after Learn to Type's last Finale. Learn to Type speaks to a grown-up: "Ask a grown-up to tell us what you think", and **Tell us** opens the website's feedback page rather than the card.
  - **After a week of play:** on the main menu, in the "Did you know?" line's place, once the player has played on 7 different days. When both would fit, the feedback line waits for the next visit.
  - A player who opens the card from About has found it: the menu never asks them.
  - Rules in `src/core/feedbackAsk.ts`, pure and unit tested. The save keeps the days played (a count and the last day, not a list of dates) and which asks were shown or answered (save version 31).

Built in parts:
- **58a:** set-up outside the code (the owner's to do): the Tally form with its prefill fields, the email address and forwarding in Cloudflare, the itch.io page. Their URLs go in one place in the code.
- **58b:** the feedback card, About's link, the website's feedback page (en, then fr and es drafts), the issue chooser link and `PRIVACY.md`.
- **58c:** `feedbackAsk.ts`, the save fields (version 31) and the two asks.
- **58d:** release 2.64.0, How to play and Parents and teachers mention the feedback page, snapshots in `docs/progression/m58`.

## Holidays all year (milestones 59–61)

The full calendar, layer rules, Desk ideas and time travel are in [HOLIDAYS.md](HOLIDAYS.md). Decided 2026-12-18:
- **Three layers:** a season always applies (the fallback), a holiday covers it, a one-day day covers both. No personal days such as birthdays.
- **59 Seasons all year:** the table-based resolver, the four seasons and their first days, Christmas trimmed to Dec 30.
- **60 The Desk in tabs** *(built, 2.66.0)*: Pen, Costume, Paper and Holidays; holiday sets condensed into the Holidays tab, "Wear the calendar", three everyday hats by level, and the sticker book's holidays on a twelve-month calendar.
- **61 Time travel:** a hidden pocket watch, found by a secret sticker or a secret word, that visits any look. Holiday stickers can be earned while visiting, with a watch stamp.
- **Each holiday and day after that is its own release**, built about a month before it starts; a monthly reminder names the next ones. New Year came first (2.67.0, built 2026-12-18): party hats, curly streamers and confetti, the Countdown sticker with a party hat and Confetti paper, and words in English, French and Spanish.

Milestone 59, built 2026-12-18 (release 2.65.0):
- **59a:** the calendar as a table (`GAME_CONFIG.seasons.calendar`) and `activeLook` in `src/core/seasons.ts`, with the Easter date and windows across the new year. Holidays and days not built yet stay in the table as `planned`, so the tests check the whole plan's dates. Christmas ends Dec 30. With another menu language, Thanksgiving shows autumn under it; holiday stickers still follow the real calendar. `?season=` takes any built look. `SeasonId` became `LookId`.
- **59b:** the four season looks and the first day of each season (design check-in with screenshots): blossoms kept clear of the eyes, sunglasses over the eyes with dark see-through lenses, autumn leaves, snowflakes in winter's corner (a blue snow drift was tried and dropped). Corners sit above the Pause button, which stays bottom right (moving it bottom left would crowd the scribe, the heading and the margin). One creature in three dresses up in a season (`trimmingEvery`); first days dress everyone and bring a few words in each language.
- **59c:** Holiday looks help text says seasons and holidays, Snow Scribe says "around Christmas", release 2.65.0, snapshots in `docs/progression/m59`.

## Speed Test passages and sorting (2.67.0)

Built 2026-12-18, alongside New Year:
- **Sort by best speed:** Choose a passage has Book order, Fastest first and Slowest first (`sortByBest` in `src/core/fairCopy.ts`), shown once two passages have a best. Untimed passages stay last in book order; the choice lasts until a reload.
- **50 English passages:** 23 more public-domain openings, copied from their Project Gutenberg texts (curly quotes made straight, a long dash typed as `--`, italics and drop capitals dropped). French (20) and Spanish (21) are unchanged. Bookworm (copy every passage in a language) now takes 50 in English; players who earned it keep it.
- **Site pages checked against the game:** How to play, For parents and teachers, Privacy and the accent pages in all three languages now list Spanish, all six powers and the wheel, the bosses in their real order with the Free Play-only ones marked, both Learn to Type Finales, stars versus grades, hats and holiday looks.

## Backspace keeps what's right (2.67.2)

Built 2026-12-25: Backspace takes back mistakes only, never letters typed right.
- **Run-ons and party Speed Tests:** it clears back to the first mistake. Everything after a slip counts as wrong, even a letter that happens to match.
- **Solo Speed Test:** the same since 2.67.3. (In 2.67.2 it stopped at the last right letter, so a mistake typed past couldn't be fixed.)
- **A few lines** (Learn to Type) is unchanged: Backspace can still erase anything there.

## 14. Open Questions / TODO

- [x] **Theme, art direction and audio.** See [DESIGN.md](DESIGN.md) (Inkwell direction). Name: **Inky Keys**.
- [ ] Health or lives? (DESIGN.md proposes an ink-reservoir health meter.) Does game-over restart the level or the campaign?
- [x] Which additional locales to add first? French (milestone 33, with AZERTY) and then Spanish (milestone 34, with Spanish ISO), after the keyboard groundwork in milestone 32. See §13d.
- [x] French word list: Lexique 3.83 (CC BY-SA 4.0, film and book frequencies), milestone 33. See CREDITS.md.
- [x] Spanish word list: FrequencyWords (OpenSubtitles 2018 counts, CC BY-SA 4.0), keeping only words the RLA-ES Hunspell dictionary accepts in lowercase (used as a build-time filter, not bundled), milestone 34. See CREDITS.md.
- [ ] Text input: does a hidden text field (`beforeinput`/composition) behave the same in Chrome, Safari and Firefox on macOS and Windows? Spike at the start of milestone 32. Windows (AltGr, US-International) needs a Windows machine or a tester.
- [ ] Who reviews the French and Spanish translations? Milestone 33's French (`src/i18n/fr.ts`, `site/fr/`, the US-International setup steps; the Fair Copy passages were checked against Wikisource) waits for a native speaker before its release tag. Milestone 34's Spanish (`src/i18n/es.ts`, `site/es/`) goes to a native speaker on a review page like the French one; it may ship before the review comes back.
- [ ] Spanish layout: Spain ISO shipped first (milestones 32 and 34). A Latin American layout (more common in the Americas), Canadian French (CSA) and Swiss layouts can come later as new layout files.
- [ ] Later layouts: QWERTZ and UK.
- [x] Word-list source: SCOWL levels 10–50 (via `wordlist-english`) plus the LDNOOBW blocklist. See CREDITS.md.
- [x] Vocabulary API: Wikipedia (`en.wikipedia.org/w/api.php`, search + plain-text extract). No key, CORS via `origin=*`, sends only the topic; words are picked on the device. Replaced Datamuse in 2.15.0, which needs an API key from February 2027. See PRIVACY.md.
- [ ] Confirm the code license (MIT vs GPL-3.0) and the art/audio license.
- [ ] Pick the public repo/site name (§12). Host: GitHub Pages via `.github/workflows/deploy.yml` (any static host works).
- [ ] Playing together (milestone 35 spike): do `.local` mDNS candidates connect between Chrome, Safari and Firefox on a home network with no ICE servers? How long does sound pairing take for a code, and how often does it fail on laptop speakers, in a quiet room and with talking nearby? If sound isn't reliable, milestone 35 ships links and pasting, and sound waits.
- [x] An endless or practice mode alongside the campaign? Yes: Free Write (formerly Practice), listed first since milestone 17.
