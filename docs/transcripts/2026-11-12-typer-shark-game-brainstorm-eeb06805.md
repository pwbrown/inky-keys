# Typer Shark game brainstorm

Claude Code session started 2026-11-12. 26 prompts, 24 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> I want to start building a new game and right now I just want to brainstorm it. The game will be in a new repo under the ~/projects folder. Here the are the goals I want to accomplish with the game.
>
> The premise of the game is similar to an older game named Typer Shark and that's where my inspiration is coming from. Here are my goals/requirements:
>
> * The player should be represented by a character or object on the left side of the screen
> * Objects should appear from the right side of the screen and each object should have either a word, a single character, digits, or symbols.
> * Each level of the game should be made up of multiple waves that get slightly more difficult as time progresses.
> * Each wave of the level will be made of a single category of objects. The object categories are as follows:
>    * Object 1: Is words or combinations of characters (In the original Typer Shark game these were sharks)
>    * Object 2: Is single characters (In the original Typer Shark game these were piranhas)
>    * Object 3: This one might be optional but possibly several words or even a sentence to incorporate the backspace key.
>    * Object 4: Also maybe optional but this one could be a word correction so it requires either arrow navigation or the backspace key.
> * Difficulty can increase based on the complexity of the words, the frequency of objects, and the speed of object. Some combination of all of that.
> * Difficulty will increase slightly within each level, slightly between levels, and then there should also be a general difficulty level that can be chosen before starting a new "campaign"
> * What makes this game unique and the reason I wanted to create it in the first place is I want the player to be able to select individual keys on the keyboard so the game can adapt as they learn more. So in the menu or setup section there should be a keyboard displayed that either lets you select entire regions (letters, digits, symbols, etc.) or click on individual keys to create a custom experience.
> * I would like the game to be playable offline, but ideally it could be browser based. This would allow me to make edits as I'm primarily a web developer by trade. It can use WebGL to optimize performance, but it doesn't have to.
> * The state of the game should be stored in some sort of local storage mechanism and not a server based one.
> * The game should NOT collect ANY information/analytics from the player.
> * Because of the flexible key selection it would be nice if there was a way to import a vocabulary of words from an API possibly, but maybe we just ship a large list of words.
> * In cases where the key selection is too small to generate actual words, it can fall back to random combinations of keys, but be careful to avoid explitives.
>
>
> Let's take these requirements, streamline them, and then formalize them into a document so we can start to build the game piece by piece.
>
> TODO: Need to brainstorm the actual name and design of the game

### ❓ Claude asked

- Which rendering/tech stack should the requirements doc assume for this browser-based, offline typing game?
  - TS + Vite + PixiJS (Recommended)
  - TS + Vite + Canvas 2D
  - Phaser 3
- How should the word vocabulary be sourced?
  - Bundled list + file import (Recommended)
  - Bundled list only
  - Bundled + optional API fetch
- How should the optional object types (sentences w/ backspace, word-correction w/ arrow keys) be scoped?
  - Spec now, build after MVP (Recommended)
  - Include in MVP
  - Drop for now
- What working folder name should the new repo use under ~/projects until the real name is decided?
  - ~/projects/keystrike
  - ~/projects/typing-game
  - ~/projects/key-reef

**Answer:** Your questions have been answered: "Which rendering/tech stack should the requirements doc assume for this browser-based, offline typing game?"="TS + Vite + PixiJS (Recommended)", "How should the word vocabulary be sourced?"="Bundled + optional API fetch", "How should the optional object types (sentences w/ backspace, word-correction w/ arrow keys) be scoped?"="Spec now, build after MVP (Recommended)", "What working folder name should the new repo use under ~/projects until the real name is decided?"="~/projects/typing-game". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Plan: Requirements doc for a new adaptive typing game (working title "typing-game")

## Context
You want to build a browser-based, offline-capable typing game inspired by Typer Shark. What sets it apart is **adaptive key selection**: the player chooses exactly which keys (or key regions) they're practicing, and every piece of content the game generates respects that choice. This step only formalizes the requirements into a doc so the game can be built in small pieces. Name, theme and art are still TBD.

**Deliverable on approval:** create `~/projects/typing-game/`, run `git init`, and write `docs/REQUIREMENTS.md` (the content below, tidied into a doc) plus a short `README.md` pointing to it. No game code yet.

Decisions already made: TypeScript + Vite + PixiJS; bundled word list plus an optional API fetch; sentence and word-correction objects are fully specified but come after the MVP; folder `~/projects/typing-game`.

---

## REQUIREMENTS.md: proposed content

### 1. Vision
An arcade typing game: the player sits on the left side of the screen, and targets carrying text drift in from the right. Typing a target's text destroys it. If a target reaches the player, the player takes damage. The player picks which keys to practice, and the game builds its content from only those keys, so it grows with the player as they learn.

### 2. Core gameplay
- **Player:** a character on the left edge. It has health, or lives (decide during design).
- **Targets:** spawn off-screen on the right and move left. Each one carries a text payload.
- **Targeting:** typing the first character locks onto the closest matching target. Further keystrokes go to that target until it's destroyed. Esc releases the lock (optional).
- **Mistakes:** a wrong key counts as an error. It lowers accuracy and score multiplier but costs no health. (The penalty is tunable.)
- **Structure:** Campaign → Levels → Waves. **Each wave uses a single target type.**
- **Between waves/levels:** a short summary screen showing WPM, accuracy and the most-missed keys.

### 3. Target types
| # | Type | Payload | Input skill | Phase |
|---|------|---------|-------------|-------|
| T1 | Word target | A word, or a string of allowed keys | Sequences | MVP |
| T2 | Character target | One character | Single keys, reaction time | MVP |
| T3 | Phrase target | Several words or a sentence. Errors stay in the buffer and must be fixed with **Backspace** | Accuracy, correction | Post-MVP |
| T4 | Correction target | A misspelled word in an editable field. Fix it with **arrow keys + Backspace/Delete** | Cursor navigation | Post-MVP |

T3 and T4 need a "text buffer with a cursor" input model. T1 and T2 only use "match the next expected char". Design the input layer so both models can plug in.

### 4. Difficulty model
Difficulty is a set of parameters, each scaled by three factors:
- **Parameters:** target speed, spawn interval, max targets on screen at once, payload complexity (length, rare keys, shift/symbol density), and wave length.
- **Scaling factors:**
  1. **Campaign difficulty:** picked before a new campaign starts (e.g. Relaxed / Normal / Hard / Expert). It sets the base multipliers.
  2. **Level progression:** a small increase from one level to the next.
  3. **Wave progression:** a small increase from one wave to the next inside a level.
- Formula sketch: `param = base[difficulty] × (1 + levelStep × level) × (1 + waveStep × wave)`, with caps. All constants go in one tunable config file.
- Optional later: an adaptive nudge based on recent accuracy.

### 5. Key selection (the core differentiator)
- The setup screen shows an **interactive on-screen keyboard** (US QWERTY first).
- Players can toggle **individual keys** or whole **regions** (letters, home row, top row, bottom row, digits, symbols, shifted symbols, uppercase, space).
- Presets ("Home row", "Left hand", "Numbers only", etc.) and saveable custom presets.
- The selection is stored per profile and per campaign.
- Selection is by **character** (`KeyboardEvent.key`), so `a` and `A` and `1` and `!` are separate choices. Shifted characters show the physical key plus Shift.
- Validation: warn when the selection is too small for some target types (e.g. no words are possible, so T1 falls back to generated strings).

### 6. Content generation
- **Word pool:** a bundled, profanity-filtered English word list (~50k+ words) tagged by length and frequency. Filter it at runtime down to words made **only** of the selected characters.
- **Complexity ranking:** sort candidate words by length, letter frequency and key "difficulty" so harder waves pull harder words.
- **Fallback generator:** when too few words qualify (threshold is configurable), build pseudo-random strings from the selected keys. Weight them toward pronounceable patterns when vowels are available.
- **Explicit-content guard:** every generated or imported string is checked against a blocklist. The check covers substrings and common leetspeak/symbol substitutions, and failing strings are regenerated.
- **T2:** sample uniformly from the selected keys, with extra weight on keys the player misses most.
- **T3 (later):** a bundled phrase/sentence list, filtered the same way, or phrases built from qualifying words.
- **T4 (later):** misspellings made by applying swap, drop, duplicate and replace operations to qualifying words.
- **Optional API fetch:** the player can trigger this from settings while online. The request asks only for words and sends no identifiers. Fetched words pass through the same filters and are cached locally. The game never depends on it.

### 7. Platform & tech
- **TypeScript + Vite**, with **PixiJS** rendering the play field (WebGL, Canvas fallback). Menus, settings and the keyboard picker are plain DOM/HTML.
- **Offline:** a PWA with a service worker that precaches every asset (including word lists and fonts). No runtime CDN calls.
- Targets desktop browsers with a physical keyboard. Mobile is out of scope.
- **Fixed-timestep game loop.** Game logic is kept separate from rendering so it can be unit tested (Vitest).

### 8. Persistence
- All state stays on the device. **IndexedDB** holds profiles, campaign progress, presets, imported/cached words and per-key stats. **localStorage** holds small settings.
- Versioned save schema with migrations.
- **Export/import save as a JSON file** for backups and moving between machines.

### 9. Privacy (hard requirement)
- No analytics, telemetry, crash reporting, ads or third-party scripts.
- No network requests except the optional, player-triggered word fetch.
- Per-key accuracy stats exist only for in-game adaptation and display, and never leave the device.
- A strict CSP is enforced.

### 10. Accessibility & comfort
- Pause anytime.
- Adjustable font size, a colorblind-safe palette and reduced motion.
- Volume controls, with a mute toggle for audio.

### 11. Milestones
1. **Scaffold:** Vite + TS + PixiJS, game loop, one target moving across the screen.
2. **Core loop (T2):** character targets, targeting, damage, scoring.
3. **T1 + word pool:** bundled list, key filtering, fallback generator, profanity guard.
4. **Waves/levels/difficulty:** config-driven progression and campaign difficulty select.
5. **Key-selection UI:** keyboard picker, regions, presets.
6. **Persistence + PWA:** IndexedDB saves, export/import, offline service worker.
7. **Polish:** summary screens, per-key stats, accessibility settings.
8. **Post-MVP:** T3 phrases (backspace), T4 corrections (arrows), optional API fetch.

### 12. Open questions / TODO
- **Name, theme, art direction and audio** (brainstorm separately).
- Health vs lives, and whether game-over restarts the level or the campaign.
- Support for non-QWERTY layouts (Dvorak, Colemak, international).
- Which word list source and license to bundle, and which API to use for the optional fetch.
- Endless/practice mode alongside the campaign?

---

## Files to create (on approval)
- `~/projects/typing-game/docs/REQUIREMENTS.md`: sections 1–12 above
- `~/projects/typing-game/README.md`: one-paragraph pitch + link to requirements
- `git init` (no commit unless you ask)

## Verification
- Open `docs/REQUIREMENTS.md` and check that every original goal maps to a section: player on the left (§2), right-side targets with words/chars/digits/symbols (§3, §6), waves of one category (§2), four target types (§3), the three difficulty layers (§4), keyboard picker (§5), offline browser/WebGL (§7), local storage (§8), no analytics (§9), word API/list (§6), fallback strings + explicit-content guard (§6), name/design TODO (§12).


</details>

*Claude changed 1 file, ran 2 commands.*

## 🧑 Sent while Claude was working

> Oh and it would also be nice to setup the game with internationalization as a feature in the future. We don't need to add additional languages right now (just English), but it would be nice for the future

*Claude ran 1 command.*

### 🤖 Claude

I've set up the new repo at `~/projects/typing-game` and written the requirements doc in `docs/REQUIREMENTS.md`, plus a short `README.md` that points to it. Git is initialized but nothing is committed yet.

I added internationalization as section 11, since you asked for it while I was writing. Only English and US QWERTY ship at first, but the groundwork goes in from the start so adding a language later doesn't mean a refactor:
- **UI text:** every on-screen string goes through one lookup that pulls from a per-language file.
- **Typing content:** word lists, phrase lists and profanity blocklists are kept per language.
- **Characters:** accented and non-Latin characters are handled correctly.
- **Keyboard layouts:** layouts like Dvorak or AZERTY are described in data files, separate from the language setting.

The rest of the doc covers:
- **Gameplay and target types:** the core loop and the four target types. Words and single characters are in the first version; sentences (Backspace) and word corrections (arrow keys) are fully specified but come later.
- **Difficulty:** three layers (campaign, level, wave), with all the numbers in one config file so you can tune without touching code.
- **Key selection:** an on-screen keyboard where you pick single keys, regions or presets.
- **Words:** a bundled word list filtered to only the selected keys. When too few words fit, it falls back to random strings, and everything passes a profanity check that also catches look-alike swaps like `@` for `a`.
- **Platform:** TypeScript, Vite and PixiJS, installable to work offline, with saves stored on the device and exportable as a file.
- **Privacy:** no analytics, and the only network request is a word download the player starts themselves.
- **Build order:** eight milestones, ending with a list of open questions.

The name and design brainstorm is still open in section 13.

*Quick reply: “Commit docs”*

## 🧑 Prompt

> Let's brainstorm the name and design

### 🤖 Claude

Here are four directions. I steered away from an ocean/shark setting so the game feels like its own thing and not a reskin of Typer Shark. Each one gives your key-selection feature a story reason to exist, which is the part that makes the game unique.

### 1. Spellbook: you're an apprentice mage at a tower window
- **The key-selection hook:** each key is a rune you've learned. The keyboard picker becomes your spellbook, and adding keys means "learning new runes."
- **Targets:**
  - **T1 (words):** wandering spirits carrying incantations.
  - **T2 (single characters):** wisps and sparks.
  - **T3 (sentences):** a long scroll-serpent. Typos "corrupt" the spell, so you backspace to cleanse it.
  - **T4 (corrections):** cursed tomes with garbled words that you unscramble.
- **Look:** painterly dusk palette, glowing glyphs, each spell landing in a burst of particles. This plays to PixiJS's strengths.
- **Names:** *Runewright*, *Glyphcaster*, *Spellkeys*, *Lexicon*

### 2. Inkwell: you're a quill defending a notebook page
- **The key-selection hook:** keys are inks in your pen case.
- **Targets:**
  - **T1:** ink-blot creatures scuttling across the page.
  - **T2:** stray drips.
  - **T3:** a run-on sentence crawling in like a centipede.
  - **T4:** misprints you edit in place.
- **Why it fits:** Backspace and cursor editing feel completely natural here because the whole world is text.
- **Look:** hand-drawn sketchbook, ruled paper, ink splatter, a doodle aesthetic. It's cheap to make art for and very charming.
- **Names:** *Inkwell*, *Marginalia*, *Blotter*, *Scribble Siege*

### 3. Greenhouse: you're a gardener protecting a seedling
- **The key-selection hook:** keys are seeds you plant, and your garden grows as you unlock more of the keyboard.
- **Targets:**
  - **T1:** beetles.
  - **T2:** aphids.
  - **T3:** caterpillars, where each segment is a word.
  - **T4:** tangled vines you have to untangle.
- **Tone:** cozy and low-stress. It's a good match for the Relaxed difficulty and for younger players.
- **Names:** *Keyweed*, *Sprout*, *Glyph Garden*, *Pestype*

### 4. Night signal: you're a lighthouse on a cliff
- **The key-selection hook:** keys are signal frequencies you can broadcast.
- **Targets:**
  - **T1:** fog phantoms.
  - **T2:** sparks blown in on the storm.
  - **T3:** ghost ships carrying long messages.
  - **T4:** scrambled radio transmissions you decode.
- **Look:** moody, atmospheric, with a striking sweep of light. It's harder to make cute.
- **Names:** *Keeper*, *Lamplight*, *Signal Fire*

### My recommendation
I'd pick **Spellbook** or **Inkwell**.
- **Spellbook** gives the strongest story reason for the keyboard picker and for unlocking keys over time, and it makes the effects satisfying.
- **Inkwell** is the most original, makes the post-MVP editing targets feel built-in, and has the easiest art pipeline if you're drawing the art yourself.

A few things to keep in mind about names:
- Keep it short and easy to type. It's a typing game, after all.
- Avoid "Typer" or "Shark" so it stands on its own.
- Check whether the domain and the npm/GitHub names are free before you commit. I can do that once you have a shortlist.

Which direction appeals to you? You can also mix them, for example Inkwell's look with Spellbook's rune-learning progression. Once you've picked one, I'll flesh out the art direction, audio, the player character and the UI style, and add it as a design section in the doc.

## 🧑 Prompt

> I want to go with the inkwell direction but I like the idea of mixing the mechanics

*Claude ran 1 command.*

### 🤖 Claude

I wrote the design up in `docs/DESIGN.md` and linked it from the README and the requirements doc. These changes aren't committed yet. The core idea: the game looks like a hand-drawn notebook page, and you learn keys over time the way the Spellbook idea learned runes.

**How the two ideas combine**
- **The Type Case:** the keyboard picker becomes a letterpress type case, a wooden drawer with one slot per character. Each key is a little metal piece of type that fills with ink as you master it, from empty outline to partly inked to fully inked with a gold edge.
- **Two ways to play:**
  - **Free Case:** pick any keys you want, as in the original requirements.
  - **Apprentice path:** start small and get suggestions like "Ready to learn E and I?" once you've mastered your current keys. This is the rune-learning progression.

**The world**
- You're **the Nib**, a little fountain-pen tip defending the red margin line of a notebook page.
- **Health is an inkwell** that drains whenever ink creatures reach the margin. This answers the open "health vs lives" question unless you'd rather change it.
- **Structure:** a campaign is a Notebook, levels are Chapters, and waves are Pages.

**Targets**
- **Blotlings (words):** ink-blot creatures with the word on their belly. Your correct letters get re-inked in calligraphy, then the creature is blotted up.
- **Drips (single characters):** small fast droplets that come in swarms.
- **Run-ons (sentences):** centipedes made of word segments. Typos smear a segment, and Backspace works as an eraser.
- **Misprints (corrections):** crooked rubber stamps with a visible text cursor that you fix with the arrow keys.

**Feel**
- **Mistakes:** they leave smudges on the page, and the end-of-page summary is a page graded in red pen with your most-missed keys circled.
- **Legibility:** the text you have to type always uses a clear, readable font, and the handwriting style is only decoration around it.
- **Accessibility:** errors and the locked target are never shown by color alone. Both also get a shape cue, like a strikethrough or underline.

**Name shortlist:** Inkling, Blotter, Nib, Marginalia, Type Case, Inkwell. I'd lean toward Inkling: it's short, means both "ink" and "a small idea", and could double as the name for the ink creatures. I haven't checked whether any of these names are free yet. I can do that once you've narrowed it down.

*Quick reply: “Inkling”*

## 🧑 Prompt

> I do want this project to be open source, and I would eventually like to host it somewhere so it is accessible. Would this change things?

### 🤖 Claude

It doesn't change the core design. An offline web app with no backend is about the easiest thing there is to open-source and host. It does add a few things to plan for.

**Name**
- Publishing for free, with no money involved, carries less risk than selling the game. But it's still a public release, so name confusion matters a little more than it did for a private project.
- A distinctive repo and site name gives you some separation, for example `inkling-type` or *Inkling: Type Case*.
- If it ever grows into something bigger, do a proper trademark search. I'm not a lawyer, and I haven't checked whether "Inkling" is registered for games.

**Licensing** (the biggest new item)
- **Code:** pick a license up front. MIT is the simplest and most permissive; GPL-3.0 forces modified versions to stay open source.
- **Everything you bundle needs a license that allows redistribution:**
  - **Word list:** many popular lists have unclear or restrictive terms. ENABLE is public domain, and SCOWL-based lists are permissively licensed. Both are safe choices.
  - **Profanity blocklist:** the same caution applies.
  - **Fonts:** must be OFL or similar. Atkinson Hyperlegible qualifies.
  - **Sounds and art:** use CC0 or CC-BY, or make your own.
- **Your art and audio:** consider licensing them separately (for example CC-BY-4.0), and keep a `CREDITS.md` with attribution for everything third-party.

**Hosting**
- It's a static site, so GitHub Pages, Cloudflare Pages or Netlify all work for free.
- **Path:** Vite needs the right `base` setting if the game is served from a subpath like `/inkling/`.
- **Offline install:** the service worker needs HTTPS, which all of those hosts provide.

**Privacy, the part that needs care**
- The game itself still collects nothing.
- The **host** will usually keep standard server access logs, such as IP addresses. That's outside your code, but worth being upfront about.
- I'd add a short privacy note to the README and the site, and pick a host that doesn't inject analytics.
- **Optional word download:** your strict security policy has to allow requests to that one word API, and the hosted site will make that call straight from the player's browser.

**Community**
- Add a `CONTRIBUTING.md` and a code of conduct.
- The internationalization groundwork already in the doc pays off here: translations and new keyboard layouts are easy first contributions for volunteers.
- A GitHub Actions workflow can run tests and deploy on every push to `main`.

If you'd like, I'll put all this into a new "Licensing & Distribution" section in the requirements doc, with MIT as the default license unless you prefer GPL.

*Quick replies: “Yes, add it” → “Rename and commit” → “Start milestone 1” → “commit this”*

## 🧑 Prompt

> Merge it into main and start milestone 2

*Claude ran 9 commands, made 5 other tool calls.*

### 🤖 Claude

Milestone 2 is playable. I merged milestone 1 into `main` and built this on a new branch, `feat/m2-core-loop`. Nothing is committed yet. Typecheck, lint, all 36 tests and the production build pass.

**How a game plays**
1. You start on a title card and press **Enter**.
2. Ink drips, each carrying one home-row character (`a s d f g h j k l ;`), flow in on the ruled lines. There are 20 per page, and drips never stack on top of each other in the same line.
3. **Typing a character** hits the matching drip closest to the margin. The game already supports multi-letter words too: you stay locked on a word until it's finished, so milestone 3 only needs to supply real words.
4. **Each drip that reaches the margin** drains 10% of your ink and leaves a blot on the margin. The game ends when the ink runs out.
5. **Correct keys in a row** raise a score multiplier, up to ×4. A mistake or a margin hit resets it.
6. **Clearing a page** shows your score, WPM, accuracy and the keys you missed most. Each new page is about 8% faster.
7. **Esc** pauses and resumes. The game also pauses on its own when the window loses focus.

**What it looks like**
- The Nib glides to the locked target's line, points at it, and draws a faint pencil line to it. The locked target gets a yellow highlighter glow.
- **Destroyed targets** burst into ink droplets with a "+points" pop-up.
- **Mistakes** leave faint smudges and make the Nib wobble.
- **Margin hits** shake the Nib.
- **Smudges and blots** stay on the page until you turn it.
- **Reduced-motion setting:** if you've turned it on in your operating system, the shake, wobble and flying droplets are switched off.
- **The HUD** shows the ink bar (red when low), score, multiplier and page progress.

**Under the hood**
- **Tuning:** all the numbers live in `src/core/config.ts`.
- **Game rules:** targeting and scoring are in `src/core/input.ts`, kept separate from the drawing code and tested directly.
- **Text:** every on-screen string goes through the translation layer in `src/i18n/`, the groundwork for adding languages later.
- **README:** now has a "How to play" section with the controls.

**Checked in the browser**
- I started a game and typed real keys: drips were destroyed, a deliberate mistake counted as an error, and the score and multiplier updated.
- I forced the page-cleared screen, the move to page 2, pausing, and game over with the margin blot.
- No console errors.

**Two judgment calls to flag**
- **Esc pauses** rather than releasing your lock on a target. Both were listed as optional, and pausing seemed more important.
- **"Most-missed keys":** a stray key while nothing is locked is counted against the drip closest to the margin, since that's most likely what you were aiming for.

*Quick reply: “Commit and merge”*

## 🧑 Prompt

> Start milestone 3

*Claude changed 1 file, ran 20 commands, made 3 other tool calls.*

### 🤖 Claude

Milestone 3 works on a new branch, `feat/m3-words`. Pages now alternate between drips and word pages. Nothing is committed yet. Typecheck, lint, all 69 tests and the production build pass.

**Word source**
- **Words:** SCOWL, through the `wordlist-english` package, using its five most-common frequency levels. After filtering, that leaves 56,379 lowercase words of 2–12 letters. SCOWL's license allows redistribution as long as its notice is kept, so the notice is in `licenses/SCOWL.txt`.
- **Profanity list:** LDNOOBW, through the `naughty-words` package, licensed CC BY 4.0.
- **Credits:** both sources are written up in the new `CREDITS.md`.
- **Rebuilding:** `npm run words:build` regenerates the bundled files.
- **Loading:** the word list loads separately from the game code, adding about 165 KB compressed.

**How words are chosen**
- **Key filtering:** only words made entirely of your keys qualify. The home row allows 84, such as *flask*, *glass* and *salad*.
- **Difficulty:** each word is scored by length, how common it is, and how many rare letters it has. Early pages draw easy words and later pages harder ones.
- **Fallback:** if fewer than 25 words fit your keys, made-up strings are mixed in, and with no words at all the strings are used alone. They're pronounceable when your keys include vowels, never have the same letter three times in a row, and work for digits and symbols too.
- **Clear targeting:** the game avoids putting two targets on screen that start with the same character, so your first keystroke always picks the one you meant.
- **No overlaps:** spacing between targets accounts for word length, and a target never moves faster than the one ahead of it on the same line.

**Profanity guard**
- **Real words:** a word is blocked if it's a listed term or a form of one (e.g. +s, +ed, +ing). Terms of 5+ letters are also blocked anywhere inside a word. Short terms are deliberately not matched inside longer words, so *class*, *assess* and *title* survive.
- **Made-up strings:** much stricter. Any listed term anywhere is rejected, including look-alikes like `@` for `a` and separators like `f.u.c.k`, and the string is simply regenerated.
- **Manual review:** I read through every word the filter removed. I allowlisted harmless ones it caught by mistake (*basement*, *therapist*, *spicy*, *debugger*, *heroine* and so on). I also added slurs and crude words the source list misses. Both lists are in `scripts/build-words.ts`.

**Worth a look**
- Some words that are harmless in one sense stay blocked because they read badly on screen, e.g. *cock* and *niggard*.
- I also blocked *suicide*, *cocaine* and *heroin*.
- Identity words like *gay* and *queer* are kept on purpose.
- Glance over those lists and adjust them to your taste.

**Checked in the browser**
- The word page showed *falls*, *asks*, *lag* and *glad*, all starting with different letters.
- Typing locks onto a word, greys out the letters you've typed, and keeps the lock through a mistake.
- No console errors.

*Quick reply: “Commit and merge”*

## 🧑 Prompt

> Start milestone 4

*Claude changed 1 file, ran 11 commands, made 9 other tool calls.*

### 🤖 Claude

Milestone 4 works on a new branch, `feat/m4-progression`. Nothing is committed yet. Typecheck, lint, all 81 tests and the production build pass.

**New-notebook screen**
- Choose **Relaxed, Normal, Hard or Expert** with the arrow keys, the number keys 1–4, or a click. Each option has a one-line description, and the selected one is shown by a marker as well as the yellow highlight, so it doesn't rely on color.
- Enter (or clicking the prompt) starts the notebook.
- **Running out of ink** shows how far you got ("Hard · reached chapter 2, page 1") and your stats. Enter then returns to this screen with your last difficulty still selected.

**Chapters and pages**
- A notebook is a series of chapters, and each page is all drips or all words:
  - **Chapter 1:** drip, drip, words
  - **Chapter 2:** drip, words, drip, words
  - **Chapter 3 and later:** words, drip, words, drip, words
- **Finishing a chapter** shows a "Chapter 1 complete" card and tops up your ink by 30% of a full well.
- **The bottom of the screen** now reads e.g. "Chapter 2 · Page 1 of 4 · 5/22".

**How difficulty works**
- **Your choice of difficulty** sets the starting point. Relaxed is 0.75× speed, spawns 30% slower, allows one fewer target on screen, uses easier words and costs half as much ink per hit. Expert is 1.5× speed, spawns faster, allows two more targets on screen, uses harder words and costs 1.5× ink.
- **Pages** each get about 4% harder within a chapter.
- **Chapters** each get about 12% harder. Later chapters also get longer pages, more targets on screen at once, and harder words.
- **Limits** cap speed, spawn rate, pages size and targets on screen for each target type, so deep chapters stay humanly possible. A test checks the limits hold for 60 chapters on Expert.
- **Tuning:** every number, including the chapter page lists, is in `src/core/config.ts`.

**Checked in the browser**
- I selected difficulties with the arrow keys and by clicking.
- I started on Hard and confirmed the faster settings took effect.
- I forced a chapter finish: the card showed "topped up by 30", and the next chapter began on its first page.
- I forced game over, then returned to the new-notebook screen with Hard still selected.
- No console errors.

**Your choices to make**
- I added the 30% ink refill after each chapter as a reward; it wasn't in the requirements.
- The chapter page lists and the difficulty numbers are first guesses that need real play to tune.

*Quick reply: “Commit and merge”*

## 🧑 Prompt

> Start milestone 5

*Claude changed 5 files, ran 14 commands, made 7 other tool calls.*

### 🤖 Claude

Milestone 5, the Type Case, works on a new branch, `feat/m5-type-case`. Nothing is committed yet. Typecheck, lint, all 99 tests and the production build pass.

**Opening it:** on the new-notebook screen, press **K** or click "Change keys". The screen now also shows your current keys, e.g. "Keys: Home row · 10 keys". It's built as a regular web page section rather than drawn on the game canvas, so it works with a keyboard and screen readers, as the requirements ask.

**What's in it**
- **A drawer-style keyboard** (US layout). Each key has two halves: the plain character below and the Shift character on top, so `a` and `A`, or `1` and `!`, are separate choices. Click a half, or just press that key on your real keyboard, to add or remove it. Selected keys switch to light text on dark ink, so the state doesn't rely on color alone.
- **12 presets:** Home row, Home row + E I, Home + top rows, All letters, Letters + capitals, Sentences, Left hand, Right hand, Numbers, Number-row symbols, Code symbols, Everything. The preset matching your current selection is highlighted.
- **12 groups:** lowercase, capitals, digits, symbols, shifted symbols, space, each row, and each hand. A group that's partly selected gets a dashed outline, and clicking it fills the group in.
- **Your own presets:** name the current selection and save it, or delete one you saved.
- **A live summary,** e.g. "58 keys selected · 56,379 words possible". It warns you when word pages will need made-up strings and won't let you finish with no keys selected.
- **Leaving it:** Esc or Cancel closes it without changes, and Tab cycles through its controls.

**How the game uses your keys**
- **Drips** use exactly your keys. A selected space shows as `␣`.
- **Words** can use a letter if either its lowercase or capital is selected. Letters you've only selected as capitals are typed as capitals. When both cases are selected, about 30% of words start with a capital.
- **Punctuation:** if you've selected `, . ; : ! ?`, about 20% of words get one at the end, so you practice those keys in context.
- **No words possible:** with only digits plus `q` selected, there are no real words, so word pages show made-up strings like `3q624`.
- **Keyboard layouts** are described in data files, the first being `src/content/layouts/us-qwerty.ts`, so other layouts can be added later. A test confirms the US layout covers all 95 printable characters.

**Checked in the browser**
- I opened it with K, picked Numbers, pressed a real `q` to add it, and saw the "no real words" warning.
- I saved "Numbers + q" as a preset; it showed as active.
- I applied the selection. The new-notebook screen showed "Numbers + q · 11 keys", and the game produced digit drips and number-string words.
- Esc closed it and left the keys unchanged.
- No console errors.

**Not done yet**
- **Saving:** custom presets and your key selection reset when the page reloads. Milestone 6 adds on-device saving.
- **Mastery inking and suggested next keys** from the design doc need saved per-key stats, so they come after milestone 6. I noted that in the design doc.

*Quick reply: “Commit and merge”*

## 🧑 Prompt

> Start milestone 6

*Claude changed 2 files, ran 26 commands, made 19 other tool calls.*

### 🤖 Claude

Milestone 6 works on a new branch, `feat/m6-persistence-pwa`. Your progress now survives a reload, and the game works offline. Nothing is committed yet. Typecheck, lint, all 121 tests and the production build pass.

**What's saved**
- **What it covers:** your keys, custom presets, difficulty, best score and furthest chapter for each difficulty, how often you hit or missed each key, and the notebook you're in the middle of.
- **Where it lives:** in the browser's own database on your device. If the browser blocks storage (e.g. a private window), the game still runs, and the Save data screen warns that progress will be forgotten.
- **When it's written:** progress is saved at the start of each page. Small changes are grouped into one write, and the save is written right away when you switch tabs or close the page.
- **Damaged saves:** imported and stored saves are checked field by field. A broken save never stops the game from starting. A save from a newer version of the game is refused with a clear message, and old saves can be upgraded as the format changes.

**New on the new-notebook screen**
- **Continue (C):** resumes your saved notebook from the start of the page you reached.
- **Best score:** e.g. "Best on Hard: 640 · reached chapter 1". Game over says "New best score!" when you beat it.
- **Save data (B)** opens a screen with:
  - a privacy note, including that a website host may keep ordinary server logs;
  - export a backup file;
  - import a backup, after a confirmation;
  - erase everything, after a confirmation.
- **Link layout:** the Continue / Change keys / Save data links switch to a vertical list when they don't fit side by side.
- **Weak keys:** drips now show the keys you miss most a bit more often, using your saved stats.

**Offline and hosting**
- **Offline:** the first visit stores all of the game's files in the browser, including the word list, so later visits work with no connection. An app manifest and icons let browsers install it like an app; there's a new ink-drop icon, drawn by `npm run icons`.
- **Deploying:** `.github/workflows/deploy.yml` checks and builds the game, then publishes it to GitHub Pages on every push to `main`. It needs a GitHub repo and one setting: **Settings → Pages → Source: GitHub Actions**.
- **Privacy:** the new `PRIVACY.md` spells out what's stored locally and what a host can see. The README covers the new keys, saving, deploying and testing offline mode.

**How I checked it**
- **Built-in browser:**
  - Keys and a custom preset survived a reload.
  - After clearing a page on Hard and reloading, Continue resumed chapter 1, page 2 with the score intact.
  - Importing rejected a bad file, accepted a good one after confirmation, then erasing reset everything.
- **Not clicked:** I didn't press Export so no file would download; tests cover its file format.
- **Offline:** the built-in browser can't run service workers at all, so I checked offline mode in headless Chrome with a throwaway profile. For both the normal path and the `/inkling/` path GitHub Pages will use, the service worker took control and the game loaded with the network off, word list included, with no errors.

**New development tools:** `vite-plugin-pwa` and the Workbox packages it needs (for the offline files), plus `fake-indexeddb` (for testing saves).

*Quick reply: “Commit and merge”*

## 🧑 Prompt

> Can you clean up old branches and add as a convention that once a branch is merged, it is deleted locally. After that move onto milestone 7

*Claude changed 2 files, ran 17 commands, made 8 other tool calls.*

### 🤖 Claude

I deleted the six merged branches; only `main` remains besides the new milestone 7 branch. The new rule is in a new `CLAUDE.md`: once a branch is merged, delete it locally with `git branch -d`, which refuses to delete anything unmerged. I also wrote down the other rules this project already follows:
- **Branches:** names like `feat/…`, merged by fast-forward.
- **Checks:** `npm run check` and the build must pass.
- **Code layout:** game rules in `src/core/`, all text through `t()`.
- **Privacy and assets:** no network calls, and every bundled asset needs a license entry in `CREDITS.md`.
- **Saves:** a version bump whenever the save format changes.

`CLAUDE.md` isn't committed yet and will go in with milestone 7.

Milestone 7 works on `feat/m7-polish`. Nothing is committed yet. Typecheck, lint, all 140 tests and the production build pass.

**Graded pages**
- After each page you get a red-pen grade from A+ to F, based on accuracy. Any ink reaching the margin drops it one letter, and more than a quarter of the page leaking drops it another.
- The card also shows how many reached the margin, your most-missed keys circled in red, a teacher's note ("Watch your j!", "Perfect page!"), and any keys you newly mastered.

**Mastery in the Type Case**
- A bar under each key fills as you practice it. Mastered keys (50 correct at 94%+ accuracy) get a gold edge.
- Hovering a key shows its stats, and screen readers announce its mastery level.
- Once most of your keys are mastered, a banner suggests the next two in standard lesson order ("Ready to learn r + u?") with an "Add them" button.

**Settings (S, from the new-notebook or pause screen)**
- **Text size:** Normal, Large or Larger. The larger sizes put targets on every other line so they don't overlap, which means fewer lanes.
- **Colors:**
  - **Themes:** Classic paper, High contrast, or Night (dark paper, pale ink). The menus follow the theme too.
  - **Colorblind safety:** no theme pairs red with green, and state is never shown by color alone.
- **Motion:** match your system, reduced, or full.
- **Sound effects:** pen scratches, an ink "plip", a pencil tap for mistakes, a glug for leaks and a chime for a finished page. They're synthesized in the browser, so there are no audio files to license. Volume, mute and a test button are included.
- Changes apply immediately and are stored in your browser's localStorage, as the requirements specify for small settings.

**Checked in the browser**
- A graded page: 94% accuracy with one leak gave a C, with `j ; k` circled and "Watch your j!".
- The Type Case with test stats showed gold edges, part-filled bars and the "r + u" suggestion.
- Settings: Night plus Larger saved correctly and redrew the game with large targets on every other line.
- No console errors.
- Afterwards I cleared the test data and settings from the browser pane.

**Not verified:** I can't hear audio here, so the sounds are only known to run without errors. Please give them a quick listen with the test button.

*Quick reply: “Commit and merge”*

## 🧑 Prompt

> Start milestone 8

*Claude changed 1 file, ran 22 commands, made 15 other tool calls.*

### 🤖 Claude

Milestone 8 works on a new branch, `feat/m8-editing-targets`. Nothing is committed yet. Typecheck, lint, all 168 tests and the production build pass.

**Run-ons (from chapter 3)**
- A segmented ink creature carrying a 2–5 word phrase, longer on harder pages.
- **Mistakes:** a wrong key stays in the phrase, in red with a strikethrough, until you Backspace it out. Typing on past a mistake is another mistake, even if it's the "right" letter.
- **No Space selected:** Run-on pages become word pages, since phrases need the space key.

**Misprints (from chapter 4)**
- A tilted rubber stamp showing a misspelled word, with the correct spelling pencilled above and a visible text cursor.
- **Fixing it:** use ←/→/Home/End to move, Backspace/Delete to erase, and type to insert. The stamp straightens as the word gets closer to right.
- **Scoring:** an edit that brings the word closer to right scores, one that makes it worse is a mistake, and moving the cursor is free.
- **Targeting:** edit keys go to the Misprint nearest the margin.
- **Typos used:** swapped letters, a dropped letter, a doubled letter, or a replaced letter. Replacements only use your selected keys, and a misspelling that would spell something offensive is rerolled.

**Tab (all targets):** moves the lock to the next target, nearest the margin first. You can now leave a word you locked by mistake and come back to it later.

**Word lists (W), the optional download**
- Type a topic (e.g. *ocean*) and click **Download words**. The game asks Datamuse, a free word service, for up to 500 related words. The request sends only the topic, with no cookies, no referrer and no identifiers.
- It keeps single lowercase words that pass the profanity filter and saves them on your device. When at least 5 fit your keys, about 60% of words on word pages come from your lists.
- Each list shows how many words fit your keys, and can be switched off or deleted.
- The privacy note sits right beside the button. `PRIVACY.md`, `CREDITS.md`, the README and `CLAUDE.md` all document this as the single exception to "no network". The page's security policy now allows exactly that one site.
- **Save format v2** adds the word lists. Version 1 saves upgrade automatically, which is the first real use of the upgrade code. A test covers it.

**One thing I changed after testing:** Datamuse's documentation allows up to 1000 results, but browsers get blocked (a missing CORS header) for `max=1000`. That's true in real Chrome as well as the browser pane, while curl gets through fine. So I set the limit to 500, which still returned every related word for "ocean" (276 after cleaning).

**Checked in the browser**
- **Run-on, with real keys:** typing "Gox" showed `x` in red with a strikethrough, and Backspace removed it.
- **Misprint, with real keys:** Left + Backspace fixed "fraileer" to "frailer".
- **Word lists:** downloading "ocean" saved 276 words, and 9 of 20 sampled words came from the list.
- **Errors:** an unreachable service shows a clear message.
- **Cleanup:** I cleared the test data afterwards.
- No console errors.

**Worth knowing:** Datamuse returns some proper nouns in lowercase (e.g. *iceland*, *bering*), so they can appear uncapitalized. Filtering them out would also drop real words that Datamuse tags the same way, like *oceanic*, so I left them in.

*Quick reply: “Commit and merge”*

## 🧑 Prompt

> Create the public repo under my account pwbrown and push the changes so far

*Claude ran 4 commands, made 3 other tool calls.*

### 🤖 Claude

I've hit a step only you can do: signing in to GitHub.

Your machine didn't have the GitHub command-line tool (`gh`), and git had no GitHub login set up, so I installed it with Homebrew and started the sign-in in the [GitHub sign-in](#terminal/c1) terminal tab. It's waiting for you there:

1. Answer **Y** to "Authenticate Git with your GitHub credentials?" so that `git push` works too.
2. It will show a one-time code and open github.com in your browser. Sign in as **pwbrown** and enter the code.

Once that's done, I'll:
- create a public repo at **github.com/pwbrown/inkling**, named after the project folder (the GitHub Pages address will then be `pwbrown.github.io/inkling/`; tell me if you'd prefer another name);
- push `main` to it;
- turn on GitHub Pages (Source: GitHub Actions) so the deploy workflow publishes the game, then check that the CI and deploy runs succeed.

## 🧑 Prompt

> While I'm signing in can you add a disclaimer to the top of the readme about how this project is nearly entirely AI generated (vibe coded) because up until now, all of my github repos have been hand coded and I want to differentiate this project. My primary reasoning is to quickly develop a learning aid for my kids that would otherwise take me months to build without AI.

*Claude changed 1 file, ran 1 command, made 2 other tool calls.*

### 🤖 Claude

I added the disclaimer to the top of `README.md` on a new branch, `chore/ai-disclaimer`. It isn't committed yet. On GitHub it shows as a highlighted "Note" box above the description:

> **This project is almost entirely AI-generated ("vibe coded").** Unlike my other repositories, which I wrote by hand, nearly all of Inkling's code and documentation was written by an AI coding assistant (Claude) from my direction, with me setting the goals, reviewing and steering. I built it this way to quickly create a typing-practice game for my kids, something that would otherwise have taken me months on my own. Please read the code with that in mind.

The wording is in your voice, so adjust anything that doesn't sound like you.

The GitHub sign-in in the [GitHub sign-in](#terminal/c1) tab is still waiting on the "Authenticate Git with your GitHub credentials?" question. Once you finish it, I can merge the disclaimer into `main` before the first push, so it's there from the start.

## 🧑 Prompt

> the terminal is frozen and I can't click

*Claude ran 3 commands, made 1 other tool call.*

### 🤖 Claude

Sorry about that. I restarted the GitHub sign-in in the background, so you don't need the terminal tab any more.

1. Open **https://github.com/login/device** in your browser.
2. Sign in as **pwbrown** if asked, then enter this one-time code: **[code removed]**. It's also already on your clipboard.
3. Approve access for "GitHub CLI".

The sign-in finishes on its own once you approve.

The stuck "GitHub sign-in" terminal tab can't be closed from my side, because you typed in it. You can close it whenever you like; it no longer matters.

*Quick replies: “Code entered” → “Code entered”*

## 🧑 Prompt

> I want to hold off on deploying it, because I may want to use a different serving platform

### 🤖 Claude

Understood. I'll leave Pages switched off, so nothing is published. The source stays public on GitHub, and CI keeps running on every push.

The catch is the GitHub Pages deploy workflow (`.github/workflows/deploy.yml`). It runs on every push to `main`, so until Pages is on it will fail each time. That means a red ❌ on every commit, and GitHub may email you about each failure.

The simplest fix is to make that workflow manual-only: it would run only when you click **Run workflow** in the Actions tab. That's a one-line change, committed and pushed. If you move to another host later, I can replace it with that host's workflow or delete it.

The game is a plain static site with no backend, so it moves easily between hosts:
- **The files:** whichever host you pick serves the `dist/` folder from `npm run build`.
- **The page address:** set `INKLING_BASE` to wherever the game will live, or leave it at `/` for a root domain.
- **The requirements:** the host needs HTTPS, so offline play works, and must not inject analytics scripts.

Cloudflare Pages, Netlify, Vercel and any static file server all fit.

*Quick reply: “Yes, make it manual”*

## 🧑 Prompt

> Delete the failed deploy run

*Claude ran 1 command.*

### 🤖 Claude

I deleted the failed Deploy run, so the Actions history on GitHub now shows only the two successful CI runs.

## 🧑 Prompt

> run the game locally so I can try it

*Claude made 5 other tool calls.*

### 🤖 Claude

The game is running at **http://localhost:5173**. It's open in the browser pane beside this chat, and you can also open that address in your own browser. The server runs in the [Inkling dev server](#terminal/c2) terminal tab; press Ctrl-C there to stop it.

**Keys on the new-notebook screen**
- **↑ ↓ or 1–4:** pick a difficulty. **Enter:** start.
- **K:** choose your keys in the Type Case.
- **W:** download topic word lists.
- **S:** settings, for text size, colors, motion and sound.
- **B:** save data. **C:** continue a saved notebook.

**While playing**
- **Typing:** hits the matching target nearest the margin.
- **Tab:** switches to the next target.
- **Backspace, Delete, the arrow keys, Home and End:** fix Run-ons and Misprints.
- **Esc:** pauses.

**Notes**
- The browser pane and your own browser keep separate saves. The pane already shows a best score and a notebook you can continue from earlier sessions.
- The game pauses itself whenever its window loses focus, so click back into it to keep playing.
- Settings → **Play a test sound** checks the sound effects, which I couldn't hear myself.
- Run-ons first appear in chapter 3 and Misprints in chapter 4. Run-ons only appear if your keys include Space; the Sentences preset in the Type Case has it.

## 🧑 Prompt

> Ok I want to start another round of improvements:
>
> * Navigation improvements:
>    * Right now there is no way to "quit" an active level. When you hit escape key it just pauses the game.
>    * Should be able to restart a round as well.
> * The targets in the game are a bit bland and I feel like some of the original vision for the game was lost along the way. I'd like to enhance the different target shapes to make them a bit more dynamic and fun/cute looking.
> * Some of the characters are a nearly identical in the font like "l" and "I" look identical in the font.
> * The centipede type target with the multi word phrases has too many words. The difficulty jumps up significantly once those are introduced.
> * I also want to introduce a couple mechanisms from the Typer Shark game. Each target type could also change to 2 different colors to represent increased difficulty. The first color change requires 2 completions rather than just one, and there is another that requires 3. So in Typer Shark, the black shark only required one word, the red shark required two words back to back (almost like the shark's lives), and the purple shark required 3. There was also a ghost shark that would hide (blur) the word until about halfway across the screen. It would be cool to do something like that.
> * It would be cool to more of an established menu screen with a logo and menu buttons instead of text with keyboard shortcuts.
> * It also seems like the "objective" of the game is a little unclear and the level up idea from the Spell based typing game we thought about seems to have been lost. In fact most of the fun aspects of the game don't really feel fleshed out

### ❓ Claude asked

- Which of these should go into this round to make the objective and progression clearer and the game more fun? (Pick any.)
  - Apprentice campaign
  - Levels, ranks & unlocks
  - Stars & finish line
  - Powers & a boss
- For the tougher target variants, should the colors follow the ink theme rather than Typer Shark's exact black/red/purple?
  - Ink-themed (Recommended)
  - Exact black/red/purple

**Answer:** Your questions have been answered: "Which of these should go into this round to make the objective and progression clearer and the game more fun? (Pick any.)"="Apprentice campaign,Levels, ranks & unlocks,Stars & finish line,Powers & a boss", "For the tougher target variants, should the colors follow the ink theme rather than Typer Shark's exact black/red/purple?"="Ink-themed (Recommended)". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Plan: Inkling round 2 (navigation, cuter targets, variants, progression)

## Context
Playing the finished MVP surfaced gaps. There's no way to quit or restart a page. The targets look bland, and `l`/`I` are indistinguishable in the system font. Run-ons are too long, so difficulty spikes when they arrive. The menu is a text card of keyboard shortcuts. Most importantly, the objective and the fun are thin: the "learn keys like runes" progression from the design brainstorm got lost.

This round fixes navigation and readability, and makes the creatures livelier. It adds Typer-Shark-style tougher variants, in ink colors: crimson needs 2 words, violet 3, and invisible-ink ghosts hide their text until halfway. It also builds a real progression: an Apprentice campaign that teaches keys chapter by chapter, stars, a finish line, ranks and levels with cosmetic unlocks, a Blotter power, and a chapter-end Spill boss. The user chose all of these and the ink-themed colors.

It ships as five milestones (9–13), each on its own branch per `CLAUDE.md`. Each must pass `npm run check` and `npm run build` and be checked in the browser. Commits happen only when asked, and branches are deleted after merging.

---

## M9 · Navigation and a real menu (`feat/m9-menus`)
- **Title screen**, plain DOM per `CLAUDE.md` (`src/ui/titleScreen.ts`, styles in `src/ui/dialog.css` or a new `menu.css`):
  - An SVG **logo**: an "Inkling" wordmark with the ink-drop mascot, reusing the drop path from `public/favicon.svg`.
  - **Big buttons:** Continue (only when a save exists), Apprentice, Practice, Word lists, Settings, Save data, How to play.
  - **Controls:** arrow keys or Tab plus Enter, and mouse. Shortcut letters are shown as small hints.
  - It replaces the Pixi "New notebook" card. `overlayContent('ready')` in `src/render/overlay.ts` goes away, and the Pixi overlay keeps only in-game cards.
- **New-notebook step** (DOM): pick the mode and difficulty. This reuses `DIFFICULTIES` and `selectDifficulty`/`moveSelection` from `src/core/input.ts`.
- **Pause menu** (Esc) with real buttons: **Resume · Restart page · Settings · Quit to menu**.
  - Game-over and notebook-complete cards also get **Retry chapter** and **Main menu** buttons.
- **Core**, in `src/core/input.ts` and `world.ts`:
  - `world.pageStart` holds a snapshot of ink and stats taken at each page start, alongside the existing `snapshotNotebook` in `src/storage/progress.ts`.
  - `restartPage(world)` restores that snapshot and the page's spawner.
  - `quitToMenu(world)` returns to `'ready'`. The saved notebook stays, so Continue resumes at the start of that page.
- **How to play** (DOM): states the objective, introduces each creature and variant, and lists the controls.

## M10 · Readability and Run-on tuning (`feat/m10-readability`)
- **Bundle fonts** (OFL-1.1):
  - `@fontsource/atkinson-hyperlegible-next` for target text, designed so `l I 1 | 0 O` are distinct.
  - `@fontsource/atkinson-hyperlegible-mono` for the Misprint caret text.
  - Load them via `document.fonts.load` before building the scene, and set `TEXT_FONT` in `src/render/theme.ts`.
  - Add both to `CREDITS.md` with the license text in `licenses/`. The service worker precaches them automatically; add `woff2` to the glob in `vite.config.ts`.
- **Run-ons**, in `src/core/config.ts`:
  - `phraseWords` becomes `{min: 2, max: 3}`, reaching 3 only at high complexity.
  - Phrase words come from easier words (`difficulty * 0.4`) with a 6-letter cap, in `nextPhrase` (`src/content/contentSource.ts`).
  - Smaller pages (size 4) and slightly slower targets.
  - Run-ons move from chapter 3 to chapter 4, with Misprints in chapter 5.
- **Tests:** phrase length caps, and that the config chapter plan matches.

## M11 · Livelier creatures and tougher variants (`feat/m11-creatures`)
- **Creature renderers**, procedural PixiJS with no art assets, in `src/render/creatures/{drip,blotling,runon,misprint}.ts`. Each returns a view with `update(target, dtMs, timeMs)`. `createTargetView`/`updateLabels` in `src/render/renderer.ts` delegate to them.
  - **Drip:** a plump droplet with big blinking eyes and a small mouth. It squashes and stretches as it bobs along.
  - **Blotling:** a blob with a wobbly, noisy outline, eyes that follow the Nib, and tiny walking legs.
  - **Run-on:** a centipede whose round segments follow a sine wave, with a head (eyes, antennae) and legs on every segment.
  - **Misprint:** a rubber stamp with a handle and eyes that hops; it keeps the existing tilt and caret behaviour.
  - **Expressions:** a worried face near the margin, wide eyes when locked, and a happy squish on each correct key.
  - **Reduced motion** (`DisplayOptions.reducedMotion`) turns off bob, wobble and walking but keeps the faces.
- **Variants** (core):
  - **Target fields:** `lives: 1 | 2 | 3` and `ghost: boolean`.
  - **Config** (`GAME_CONFIG.variants`): per-kind chances of crimson (2), violet (3) and ghost, growing with chapter and difficulty. Allowed on drips and Blotlings only, never on Run-ons or Misprints.
  - **Lives:** finishing the text with lives > 1 awards points, decrements lives and gives the same target a new payload, keeping its position and lock. The creature flinches and loses a color step.
  - **Ghost:** its text is hidden (Pixi `BlurFilter` plus low alpha) until `x < WORLD_WIDTH * 0.55`. `startsWith` in `src/core/input.ts` ignores unrevealed ghosts, and `estimateWidth` stays the same.
- **Palette:** add `inkCrimson` and `inkViolet` to every theme in `src/render/theme.ts`. Variants also show 2 or 3 small pips (a shape as well as color, per the colorblind rule).
- **Tests:** lives give new payloads and score per completion; ghosts can't be locked before they're revealed; the variant chance curve.

## M12 · Apprentice campaign, stars and a finish line (`feat/m12-campaign`)
- **Modes:** **Apprentice**, the curriculum, and **Practice**, the current free Type Case mode, which stays endless.
- **Apprentice notebook** (new `src/core/campaign.ts`; data in config):
  - About 10 chapters. Each adds 1–2 keys in `LESSON_ORDER` order (`src/core/mastery.ts`), starting from `fjdksla;`, then +gh, +ru, +ei, +wo, +ty, +qp, +vm, +cn, +bx, then punctuation/shift.
  - **Chapter intro card** (the rune-learning moment): "New keys: R and U", with the finger and hand taken from `US_QWERTY` hands, and a short drill page of those keys.
  - **Weighting:** new keys get extra weight via `keyWeights` in `createContentSource`.
  - **Losing:** running out of ink retries the chapter, not the whole notebook.
- **Stars:** 1–3 per page from `pageGrade` (`src/core/grade.ts`): A+/A = 3, B/C = 2, otherwise 1.
  - A **chapter-select "Contents" page** shows stars per chapter, locked chapters, and replay of unlocked ones.
- **Finish line:** finishing the last chapter shows a "Notebook complete!" celebration with total stars and rank.
- **Save v3**, with a migration in `src/storage/schema.ts`: `apprentice: { unlockedChapter, stars: Record<chapterPage, 1|2|3> }` and `notebook.mode`.
- **HUD:** shows the goal ("Chapter 3 of 10 · Learning R U").

## M13 · Ranks, unlocks, Blotter power and the Spill boss (`feat/m13-rewards`)
- **Ink (XP)**, earned from score plus star bonuses. Levels follow config thresholds, with ranks Scribbler → Doodler → Scribe → Penman → Calligrapher → Illuminator → Master Inkling.
  - **Level-up toast** on the graded page.
- **Unlocks**, cosmetic only:
  - **Nibs:** classic, quill, brush, gold.
  - **Splatter ink colors.**
  - **Paper styles:** ruled, graph, parchment.
  - A **"Desk"** DOM screen to equip them, and the renderer reads the equipped items.
  - **Save:** `profile: { xp, unlocked[], equipped }`, in the same v3 bump if M12 and M13 land together, otherwise v4.
- **Blotter:**
  - **Charging:** a 25-key combo charges it (max 2 charges, shown in the HUD).
  - **Firing:** Enter (unused during play) blots every non-boss target on screen for half points.
  - **Logic:** new events in `src/core/input.ts`, with a splash effect in `src/render/effects.ts`.
- **Spill boss**, on the last page of each Apprentice chapter:
  - A large Blotling that needs 3 lives with longer words, then splits into 3 small Blotlings.
  - Bigger ink loss, and a boss intro banner.
  - Config lives in `GAME_CONFIG.boss`.
- **Docs:** update `README.md`, `docs/DESIGN.md` (sections 3–6) and `docs/REQUIREMENTS.md` (new milestones 9–13, closing the "Spill boss" and practice/endless open questions).

---

## Verification (each milestone)
- `npm run check` and `npm run build` pass, with new unit tests in `src/core/*.test.ts` and `src/storage/*.test.ts`, including save migrations.
- Run `npm run dev` and check in the browser pane:
  - **M9:** menu, Esc pause menu, restart and quit.
  - **M10:** `l I 1` legible; Run-on lengths.
  - **M11:** creatures animate; a crimson needs 2 words; a ghost reveals at halfway; reduced motion.
  - **M12:** chapter unlocks, stars, finish screen. Force states via `window.inkling`.
  - **M13:** level-up, equipping a nib, Blotter, Spill.
- No console errors. Clear test data from the pane afterwards.
- For M10, also check the fonts load offline in a production preview, using headless Chrome as before.


</details>

*Claude changed 2 files, ran 26 commands, made 18 other tool calls.*

### 🤖 Claude

Milestone 9, navigation and a real menu, is done on `feat/m9-menus`. Nothing is committed yet. Typecheck, lint, all 172 tests and the production build pass.

**Main menu.** It replaces the old card of keyboard shortcuts:
- An Inkling logo (the ink-drop mascot with a face, next to a handwritten-style wordmark) and a tagline.
- Big buttons: **Continue** (showing e.g. "Normal · chapter 1, page 1"), **New notebook**, **Choose keys** (showing your current keys), **Word lists**, **Settings**, **Save data**, **How to play**.
- Use the mouse, the arrow keys or Tab plus Enter, or the shortcut letter shown on each button.
- **New notebook** opens its own screen: pick a difficulty (click, 1–4 or the arrow keys), with a "Change keys" link and a **Start writing** button that has focus, so Enter starts.
- **How to play** spells out the goal (keep the ink creatures off the margin, clear each chapter), what each creature carries, your keys, and the controls.

**Quitting and restarting:**
- **Esc** opens a pause menu: **Resume**, **Restart page**, **Settings**, **Quit to menu**. Restarting puts back the ink and score you had when the page began.
- **Out of ink** now offers **Retry chapter** (or Enter), which goes back to the chapter's first page instead of a whole new notebook, and **Main menu**.
- **Quit to menu** keeps your notebook, so **Continue** brings you back to the start of that page.

**Two bugs I found and fixed while testing:**
- **Continue after page 1:** a new notebook wasn't saved until its first page was finished, so quitting during page 1 left nothing to continue. It's now saved at the start of every page.
- **Hidden menu still listening:** after you picked a menu item, keyboard focus stayed on the now-hidden button. Esc could reopen the main menu mid-game, and typing a letter could trigger a menu shortcut. Hidden menus now ignore keys and give up focus.

**Checked in the browser:** I clicked through every menu and transition (new notebook, pause, resume, restart, quit, continue, How to play, game over, retry chapter, main menu). Because you were using the pane at the same time, I drove the later checks with scripted key presses to avoid racing you. No console errors.

The README's controls section is updated to match.

*Quick replies: “Commit, start M10” → “Commit, start M11”*

## 🧑 Prompt, with an annotated screenshot of the game

> There's a weird artifact going on with these character notifications. Like an extra line under the bold line

*Claude changed 1 file, ran 3 commands, made 1 other tool call.*

### 🤖 Claude

Fixed. The circled keys were drawn as two rings: a bold one plus a thin, slightly offset one meant to look hand-drawn. That second ring was the extra line you spotted, and it looked like a rendering glitch. Each key now gets a single red pen loop that overlaps itself a little where it closes, like a teacher circling something. I checked it on the graded page in the browser, and the rings now render as one clean stroke.

The fix is in `src/render/overlay.ts` and is included in the uncommitted M11 work on `feat/m11-creatures`.

The "999/999" in your screenshot's footer is left over from my test setup in the pane, not a game bug. It resets with a new notebook.

## 🧑 Prompt

> that circle still looks weird unless it's stylistic. It's almost like a spiral instead of a circle

*Claude changed 1 file, ran 1 command, made 1 other tool call.*

### 🤖 Claude

You were right, it wasn't working as a style choice. Each circled key is now a single closed red ellipse: no overlap, no spiral, no second line. On the graded page in the browser, `a`, `g` and `;` each show one clean ring.

The fix is in `src/render/overlay.ts`, part of the uncommitted M11 work on `feat/m11-creatures`.

*Quick replies: “Commit, start M12” → “Commit, start M13” → “Commit and push”*

## 🧑 Prompt

> The game does get pretty difficult pretty quickly even on the easier settings. The 1st apprentice level is way too difficult. Someone just starting should really only start with "f" and "j" and then progressively add one key at a time with plenty of time to practice. There was also one situation I had where the blot that I was targetting became hidden behind another one. Once you target a blot it should come forward. Also when you hit a scarlet or violet blot that requires multiple words it won't let you target any other blot until all words have been completed. Ideally you should be able to switch to another blot in between hits. Also I want to avoid repeating the same word when a blot requires multiple hits.
>
> One more thing, right now the nib really doesn't do too much other than move around for large blots. It would be really cool to introduce an effect of shooting ink from the nib to hit the next letter in the blot. This would require some fun math to time the animation. It would also be cool if a "missed" key still shot ink but actually missed the blot and hit the page

*Claude ran 19 commands, made 4 other tool calls.*

### 🤖 Claude

All of your playtest fixes are in, on a new branch `feat/m14-playtest`. Nothing is committed or pushed yet. Typecheck, lint, all 222 tests and the production build pass.

**A gentler Apprentice**
- **One key at a time:** chapter 1 is just **f and j**, then each chapter adds one key: `d k s l a ; g h`, space, then `e i r u t y o w n m c v b x p q z`. That's 27 chapters.
- **Drips first:** the first 4 chapters are drips only, then short words join, and phrases come once space is learned.
- **Slower climb:** difficulty rises a quarter as fast as in Practice. The first 8 chapters are eased further, and the easing tapers off. Chapter 1 on Normal now has drips at 55 px/s instead of 85, about 2 seconds between them, at most 3 on screen, and 14-drip pages.
- **Later variants and boss:** crimson and violet creatures wait until chapter 5, ghosts until chapter 9, and the Spill until chapter 7.
- **Save format v5:** because the course changed shape, any old Apprentice progress is reset. Practice progress, ink and cosmetics are kept.

**Targeting fixes**
- **In front:** the locked creature is always drawn on top of any it overlaps.
- **Switching between words:** after one word of a crimson or violet creature, the lock is released, so you can hit other creatures in between. Typing its next word's first letter locks it again.
- **No repeats:** a multi-word creature never gives the same word (or character) twice in a row.

**Ink shots from the Nib**
- **Hits:** every correct key flicks a drop of ink, with a short trail, from the pen tip to the letter you just typed.
- **Aiming:** the creature keeps moving while the drop is in flight, so the Nib aims ahead of it. It solves a small quadratic for the moment the drop and the letter meet, and fires at that point (`src/render/aim.ts`, with tests). It's the same idea as leading a moving target.
- **Finishing:** when you finish a creature, it keeps crawling until the last drop hits it, then bursts. The splash no longer happens before the ink arrives.
- **Misses:** a wrong key still fires, aimed at the letter you should have typed but landing just above or below it. It leaves a splat on the page, and the Nib kicks back slightly with each shot.
- **Reduced motion:** with it on, drops land instantly.

**Checked in the browser**
- Chapter 1 opens on a card for f and j, and the Contents page lists 27 chapters.
- An `f` keypress fired a drop that crossed the page frame by frame while the finished drip stayed on screen until it landed.
- A wrong key left a splat on the page.
- No console errors.

The README and How to play describe the new course, ink shots and target switching.

*Quick reply: “Commit and push”*

## 🧑 Prompt

> Can you guide me through getting this auto deployed to github pages now?

*Claude ran 8 commands.*

### 🤖 Claude

Inkling is now live at **https://pwbrown.github.io/inkling/**, and it redeploys automatically whenever `main` is pushed. You didn't need to do anything this time: I could do every step from here.

1. **Turned deploys back on:** the deploy workflow runs on every push to `main` again. It can still be run by hand from **Actions → Deploy → Run workflow**. The README now points to the live address.
2. **Turned on GitHub Pages** for the repo, with the source set to GitHub Actions. This is the one-time setting that was blocked earlier; this time the GitHub API accepted it.
3. **Committed and pushed** the change (`d2c9ab1`), using a branch that I merged and deleted as usual. That push triggered the first deploy.

**Checked**
- The **Deploy** run finished in 47 seconds and **CI** passed.
- In headless Chrome, the live page loaded with no errors, using the correct `/inkling/` paths.
- With the network off, a reload still brought up the game, word list included. Players can add it to their home screen or dock and play without a connection after the first visit.

**Day to day:** anything that lands on `main` goes live about a minute after you push it. If you ever switch hosts, the README's "Deploying" section explains how to serve the `dist/` folder elsewhere.

**One thing to know for your kids:** their saves live in whichever browser they play in, so the live site starts fresh. Your progress in the dev preview won't carry over unless you move it with **Save data** (B): export there, import on the live site.

## 🧑 Prompt

> Can you we start documenting the claude transcript in the repo itself. I want others to be able to see how this app was built

---

*The conversation grew too long here, so Claude Code summarized the earlier part and carried on from the summary.*

---

*Claude changed 1 file, ran 13 commands.*

### 🤖 Claude

I added a script that turns your Claude Code sessions into readable Markdown pages in the repo. It's on the `chore/transcripts` branch and nothing is committed yet. The whole build so far is one long session (49 prompts, about 310 KB), so the first export is one file: [docs/transcripts/2026-11-12-typer-shark-game-brainstorm-eeb06805.md](docs/transcripts/2026-11-12-typer-shark-game-brainstorm-eeb06805.md). `npm run check` and `npm run build` pass.

**How it works**
- Run `npm run transcript` to export. The script is [scripts/export-transcript.ts](scripts/export-transcript.ts).
- It reads the session logs Claude Code keeps on your machine and writes one page per session, plus an index at [docs/transcripts/README.md](docs/transcripts/README.md).
- Running it again rewrites the pages, so a session that kept going is brought up to date.

**What a reader sees**
- Your prompts, including messages you sent while I was working, and the annotated screenshot noted as a screenshot.
- My replies, both plans in full, and my questions with your answers.
- Under each reply, a collapsed list of what I did: commands run and files read, written or edited. Long commands are cut short.
- A note where the conversation got too long and was summarized.

**What's left out**
- Command output, my hidden reasoning, system prompts and the app's background reminders.
- Your email address. None appear in the export.
- Your home folder path, which is replaced with `~`.
- The GitHub sign-in codes from the deploy setup. They expired long ago, but there was no reason to publish them.

**Things to know before it goes public**
- Your GitHub username (`pwbrown`) does appear, but it's already public on the repo.
- The export shows everything you typed, word for word. Have a skim before it goes public.
- The README's AI note now links to the transcripts, and the Development section explains the script.
- I added a rule to `CLAUDE.md`: every time I commit, I re-export the transcripts and scan them for private details first. That keeps the history up to date without you thinking about it.

*Quick reply: “Commit and push”*

## 🧑 Prompt

> I'd like to host this with a custom domain, can you help me brainstorm and search for domains and then I can purchase through my personal AWS account

*Claude ran 5 commands, made 2 other tool calls.*

### 🤖 Claude

The plain names are taken, but there are good free options you can buy through Route 53. I'd pick **inklingtyping.com**.

I checked each name directly with its registry. Free means not registered right now, so buy soon if you like one.

**Taken:**
- Every plain `inkling` domain I tried: `.com`, `.app`, `.games`, `.fun`, `.io`, `.dev`, `.club`, `.cc`, `.academy`, `.kids`.
- Also `playinkling.com`, `inklingtype.com`, `inklinggames.com`, `inklings.app`, `theinkling.app` and `inklingbook.com`.

**Free, and Route 53 can register them:**

| Domain | Notes |
|---|---|
| **inklingtyping.com** | My pick: `.com`, says what it is, and it's what parents would search for. |
| **typeinkling.com** | Short and works as an instruction. |
| **playinkling.app** | Reads nicely. `.app` requires HTTPS, which GitHub Pages provides. |
| **inklingtype.games** | Fun extension, but less familiar to people. |
| playinkling.org | Fits a free, open-source project. |
| inklinggame.com, inklingkeys.com, inklingnotebook.com, inklingtype.app, inklingtype.dev | Also free. |

- **Not on Route 53:** `inkling.game` is free, but Route 53 doesn't sell `.game` (it sells `.games`), so you'd need a different registrar.
- **`.school`** is listed by Route 53, but I couldn't confirm whether `inkling.school` is free.

**Cost:**
- About $15 a year for `.com` and `.org`, and about $20 for `.app`, based on third-party price lists.
- The Route 53 console shows the exact price before you pay, including `.games`, whose price I couldn't find.
- A Route 53 hosted zone (where the domain's DNS settings live) adds $0.50 a month. Registering a domain creates one automatically.

**Once you've bought it, I'll set it up here:**
1. **Repo changes:**
   - Build with base path `/` instead of `/inkling/`.
   - Add a `CNAME` file naming the domain.
   - Update the README and the workflow comment.
2. **DNS steps for you in Route 53:**
   - Four `A` records and four `AAAA` records pointing the domain at GitHub Pages.
   - A `www` CNAME to `pwbrown.github.io`.
   - A TXT record so GitHub can verify you own the domain, which stops anyone else from claiming it on Pages.
3. **Pages settings:** turn on the custom domain and **Enforce HTTPS**, then test the live site, including offline play.

One heads-up: moving from `pwbrown.github.io/inkling` to a new domain means a fresh start for saves in the browser. Anyone with progress can carry it over with **Save data** (export, then import on the new site).

Sources:
- [Domains that you can register with Amazon Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/registrar-tld-list.html)
- [Registering a new domain – Amazon Route 53](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/domain-register.html)
- [Amazon Route 53 domains – tld-list.com](https://tld-list.com/registrars/amazon-route-53/tlds)
- [Route 53 TLD pricing changes (July 2026) – Classmethod](https://dev.classmethod.jp/en/articles/route53-tld-pricing-change-2026/)
- [Route 53 adds .app, .dev and more TLDs – Classmethod](https://dev.classmethod.jp/articles/update-route53-domains-34-new-tlds-2026-05/)
- [Route 53 adds 14 TLDs (2023) – AWS](https://aws.amazon.com/about-aws/whats-new/2023/07/amazon-route-53-support-14-top-level-domains)

*Quick reply: “inklingtyping.com”*

## 🧑 Prompt

> Let's set this to the side for later. I'm having some trouble with AWS and registering the domain, so until I resolve that I'll work on other improvements.

*Claude changed 1 file, ran 2 commands.*

### 🤖 Claude

The domain work is set aside, and you're back on a clean `main` that matches GitHub, so you're ready for other improvements.

- **Saved for later:** I stashed the domain changes in git as "custom domain: inklingtyping.com". Nothing was committed or pushed, and the live site at pwbrown.github.io/inkling hasn't changed. I deleted the branch, which had no commits of its own.
- **Remembered:** I saved a project note with the remaining steps and the order they need to happen in. The changes must not go live until the domain works, or the current site breaks. When you're ready, say "the domain's set up" and I'll pick it up from the stash.
- **If AWS keeps fighting you:** inklingtyping.com was still free when I checked. Any registrar works with GitHub Pages, so you could buy it elsewhere and use the same records I listed.

What would you like to improve next?
