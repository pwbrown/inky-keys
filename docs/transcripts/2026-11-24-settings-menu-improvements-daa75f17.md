# Settings menu improvements

Claude Code session started 2026-11-24. 4 prompts, 6 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Another round of improvements:
>
> * Let's try and restructure the settings menu a little bit. It's getting kind of long and I think it could be consolidated into some logical sub groups (audio/visual, gameplay, etc.)
> * Let's also add some flags to the language settings to make it obvious what that setting is for regardless of the current language. It also might be nice to have a shortcut link on the main menu with the flag to the language setting. If someone is on the main menu it might be difficult to find their way to the language setting.
> * Let's maybe add an automatic suggestion to a recommended keyboard layout when someone changes the game language.
> * The text in free copy mode still has alignment issues. The lines on the page overlap the text sightly. Please check that this looks good in all backgrounds (lined vs. grid).
> * I noticed while selecting keys in the type case that a message kept popping up to suggest additional keys. There is currently no way to dismiss that message, and even if I click on it it will just immediately suggest another round. It would be nice if there was a "catch up" feature to apply all of the suggested keys based on mastery.
> * I think the word list feature right now only downloads words based on the exiting word list. Can you confirm that? And if that is the case can we try and focus on downloading words that are NOT in the list. So if I search something like Star Wars, I would want it to pick out words in the wikipedia content that was unique like names, locations, etc.

*Claude ran 7 commands, made 6 other tool calls.*

### 🤖 Claude

Confirmed so far: the word download only keeps words already in the bundled word list and actively throws out capitalised names. Still reading the Fair Copy layout and menu code.

## 🧑 Sent while Claude was working

> confirm the free copy alignment fix with me before committing

### ❓ Claude asked

- Which flag should stand for English in the language settings and on the main-menu shortcut? (French gets France and Spanish gets Spain either way.)
  - UK + US split (Recommended)
  - UK flag
  - US flag
- How should the settings dialog be split into groups?
  - Tabs (Recommended)
  - Headed sections
  - Collapsible sections

**Answer:** The user answered: "Which flag should stand for English in the language settings and on the main-menu shortcut? (French gets France and Spanish gets Spain either way.)"="Ok actually after looking up standard conventions is recommended to not use a flag at all since language is not country specific. Instead let's use a globe icon instead to represent all languages", "How should the settings dialog be split into groups?"="Tabs (Recommended)". Read the answers carefully — they may request clarification, changes, or that you not proceed — and follow what they actually say.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Improvements round: settings tabs, language globe, layout hint, Fair Copy lines, Type Case catch-up, topic words

## Context
Six things to fix from playtesting: the settings dialog is one long list of 14 groups; the language setting is hard to find, especially from the main menu in a language you can't read; changing language doesn't point you at the matching keyboard; Fair Copy text sits slightly *below* its rules, so the rules cut through letters; the Type Case "ready for more" suggestion can't be dismissed and keeps coming back; downloaded topic words only include words already in the bundled word pack and throw out names.

**Confirmed (topic words):** `wordsFromArticle` ([vocabApi.ts:93](src/content/vocabApi.ts:93)) skips every word not in the word-pack `dictionary`, and [vocabApi.ts:100-103](src/content/vocabApi.ts:100) drops any word that is mostly capitalised. So "Star Wars" can never give you `skywalker`, `tatooine` or `jedi`.

Work on branch `feat/settings-tabs-topic-words`. Release 2.31.0.

## 1. Settings in tabs — `src/ui/settingsDialog.ts`, `src/ui/dialog.css`
- Accessible tablist (`role="tablist"`/`tab`/`tabpanel`, arrow keys + Home/End, roving tabindex), three tabs:
  - **Language & keyboard** (globe icon): Menu language, Words language, Keyboard layout, Mac/PC, Forgiving accents.
  - **Look & sound**: Text size, Theme, Motion, Screen effects, Page writing, Holiday looks, Sound.
  - **Help & hints**: Tips, "Ready for more?" nudges.
- New option `tab?: SettingsTab`. Without it, the dialog opens on the last tab used this session (module variable), so `reopen()` after a menu-language change lands back on the Language tab.
- The existing `radioGroup`/`tipsGroup`/etc. helpers stay as they are; only the grouping changes. Focus goes to the active tab on open.
- i18n keys `settings.tab.language|look|help` in `en.ts`, `fr.ts`, `es.ts`.

## 2. Globe for language (no flags, per your call)
- Add a `globe` icon to `src/ui/icons.ts` (same line-drawing style, `.ico-a` accent for the equator/meridian).
- Shows on the Language tab and next to the Menu language and Words language legends. Language names stay in their own spelling (`LANGUAGE_NAMES`), so they're readable whatever the menu language is.
- **Main-menu shortcut:** a small dashed pill like `.menu-player` (in `title()` in [menu.ts:445](src/ui/menu.ts:445)), showing globe + current menu language name (e.g. "🌐 Français"), `aria-label` from `t('menu.language')`. New hook `onLanguage()`, wired in `main.ts` to `openSettingsDialog('language')`. `openSettingsDialog` in [main.ts:846](src/main.ts:846) gains an optional tab argument.

## 3. Suggested keyboard layout on language change
- New pure function in `src/core/languages.ts` (or `content/layouts/index.ts`): `suggestedLayout(lang, current): LayoutId | null`. Each language has a home layout (en → `us-qwerty`, fr → `fr-azerty`, es → `es-iso`). Suggest only when the current layout is *another language's* home layout; leave Dvorak/Colemak players alone. Unit tests.
- In the Language tab, after a Menu-language or Words-language pick, show an inline hint under the layout group: "Playing in Français? Most French keyboards use French AZERTY. [Switch]" (button calls `layout.onPick`). Inline, not a popup, so nothing needs dismissing; it disappears once switched. Hidden while a page is in play (layout isn't changeable then).
- Strings in all three locales.

## 4. Fair Copy text sitting on the rules — `src/render/fairCopyView.ts`
- Cause: [fairCopyView.ts:156](src/render/fairCopyView.ts:156) places text at `-ascent + 3`, which puts the baseline 3px *below* the rule, and `ascent` is measured in the constructor ([line 219](src/render/fairCopyView.ts:219)), possibly before Atkinson Hyperlegible has loaded (fallback metrics).
- Fix: put the baseline a few px *above* the rule (descenders still hang below, as on real paper). Measure after `document.fonts` is ready (check `src/fonts.ts` for the existing load promise). Move the tunables (`FONT_SIZE`, baseline lift) into `GAME_CONFIG` per conventions. Adjust the caret, the wrong-letter squiggle, the letters typed above, and the "Press Enter" note to match.
- Graph paper ([renderer.ts:124-129](src/render/renderer.ts:124)) adds a half-line every 24px; check that the 26px text's caps clear that mid-line, and drop the font size slightly or nudge if they don't.
- **Check every paper** (lined/default, graph, parchment, harvest, winter) × theme, in a browser with screenshots. **Show you the screenshots and wait for your OK before committing.**

## 5. Type Case suggestion: dismiss + catch up — `src/core/mastery.ts`, `src/ui/typeCase.ts`
- Why it loops: `suggestNextKeys` ([mastery.ts:69](src/core/mastery.ts:69)) suggests the next 2 lesson keys whenever ≥75% of the selection is mastered and none are unfamiliar. If you already know the suggested keys (from playing other pages), adding them keeps the condition true, so it suggests 2 more straight away.
- New `catchUpKeys(layout, selection, stats)`: keep applying `suggestNextKeys`, adding keys while every key it suggests is already practicing or mastered. Returns every key you already know that the course hasn't added yet. Unit tests.
- Suggestion box gets: **"Add all N keys you already know"** (only when catch-up gives more than the current 2), the existing **Add** button, and **"Not now"**, which hides the suggestion until the Type Case is next opened. After catch-up the box shows the next *new* keys as normal.
- Strings in all three locales.

## 6. Topic words favour new words and names — `src/content/vocabApi.ts`, `src/core/config.ts`
- `wordsFromArticle` takes the words language. Words not in the dictionary are allowed when they:
  - use only that language's letters (a–z plus `accentedLetters(lang)` from `core/accents.ts`), so everything stays typeable;
  - appear at least `vocab.newMinCount` (2) times in the article;
  - aren't on a short per-language Wikipedia-boilerplate list (`isbn`, `retrieved`, `archived`, `et`, `al`, month names…) in config;
  - pass the blocklist (unchanged; already matches substrings for 5+ letter terms).
- Stop dropping names: capitalised words (`skywalker`, `tatooine`) are kept. They're stored lowercase like every other word, and `contentSource` already capitalises when Shift keys are selected.
- Scoring: new words get `vocab.newWeight` (above the rarest tier), so names, places and topic words come first; dictionary words fill out the rest as now. Topic words stay at the top.
- Update `vocabApi.test.ts` with a Star-Wars-like article fixture (names kept, boilerplate dropped, foreign-letter words dropped, single mentions dropped); check REQUIREMENTS §6 wording and the word-lists help text in `en/fr/es.ts`.

## Release
- `src/core/releases.ts` 2.31.0 entry (settings tabs, language globe on the menu, layout hint, Fair Copy lines, Type Case catch-up, topic words with names) and `package.json` bump.

## Verification
- `npm run check` and `npm run build`.
- `npm run dev` in the browser pane: settings tabs with keyboard only (Tab/arrows/Esc); menu globe opens the Language tab; switching words language to Français on US QWERTY shows the AZERTY hint, and Switch applies it; menu language change reopens on the Language tab; Type Case with a save whose stats cover many keys shows the catch-up button, and Not now hides it; download "Star Wars" from Word lists and check names appear.
- Fair Copy screenshots on every paper → you review before commit.
- When committing (only when asked): `npm run transcript`, scan it, commit, then fast-forward merge and delete the branch.


</details>

*Claude changed 1 file, ran 65 commands, made 44 other tool calls.*

### 🤖 Claude

All six changes are done on `feat/settings-tabs-topic-words` and released as 2.31.0. `npm run check` and `npm run build` pass, and I tested each change in the dev build. Nothing is committed yet, as you asked: the Fair Copy screenshots above are for your review first.

**Fair Copy alignment.** The letters were placed 3px *below* each ruled line, so the rule cut through them. Now they sit 2px above the line. Each letter also gets a thin edge in the paper's colour, so lines that do cross a letter pass behind it instead of over it. That covers descenders like g and y, and the faint half-lines on graph paper. I checked it on ruled, graph, parchment, harvest and winter paper. The settings for this are `fairCopy.fontSize`, `baselineLift` and `knockout` in `config.ts`.

**Settings in tabs.** There are three tabs: Language & keyboard, Look & sound, and Help & hints. They work with the keyboard too. Changing the menu language reopens the dialog on the same tab.

**Globe instead of flags.** A globe marks the Language tab and both language settings. The main menu has a pill next to the player name showing the globe and the current language (e.g. "English"). It opens Settings on the Language tab.

**Suggested keyboard.** After you pick a language, a dashed box offers that language's usual layout with a one-click switch, e.g. "Typing in Français? … Switch to French AZERTY". It only appears when you're on another language's usual layout, so Dvorak and Colemak players never see it.

**Type Case suggestion.** You were right that it loops: if you already know the suggested keys from other pages, adding them sets off the next suggestion straight away. The box now has:
- **Add all N keys you already know**, which adds every known key in lesson order up to the first new one, then suggests the next new keys.
- **Not now**, which hides the suggestion until the Type Case is next opened.

**Word lists.** Confirmed: before, a word was only kept if it was already in the bundled word list, and words that were mostly capitalised were thrown out as names. Now:
- Names, places and words not in the list come first. They have to appear at least twice and use only the language's own letters, so they can be typed.
- Reference junk is skipped: ISBN, "retrieved", months, and all-caps abbreviations like NASA.
- Words formed from a listed word, like "starring" from "star", count as that word rather than as new ones.

I ran it on the real Wikipedia articles. Star Wars now gives jedi, empire, lucas, skywalker, sith, leia, luke, palpatine, vader, kenobi and tatooine near the top. Harry Potter gives voldemort, hogwarts, dumbledore, hermione and snape.

Three things to know:
- New words aren't checked against the word list any more, so only the blocklist screens them.
- After changing the words language in Settings, the Forgiving accents option only shows once you reopen the dialog.
- While testing the Type Case, a page reload wiped your dev save's key stats. The dev save was nearly fresh (level 1, 0 ink), so I set it back to empty stats with All letters selected.

*Quick reply: “Needs adjusting”*

### ❓ Claude asked

- What needs adjusting in the Fair Copy text on the lines?
  - Sit lower
  - Sit higher
  - Drop the paper edge
  - Graph paper grid

**Answer:** The user answered: "What needs adjusting in the Fair Copy text on the lines?"="The letters sit in the correct spot, but now each letter cuts off part of the line in an unnatural way almost like it's affected by the font. If this unavoidable that's fine, but I wonder if you could bump each line just up a couple pixels or adjust transparency.... not sure". Read the answers carefully — they may request clarification, changes, or that you not proceed — and follow what they actually say.

*Quick replies: “Looks good, commit” → “Push both”*

## 🧑 Prompt

> The individual settings tabs change the position of the tab bar. Can we adjust it so that the settings menu is always the same height. And maybe a better indicator to show that there are more settings to scroll to. Doesn't need to be a scrollbar, but maybe an arrow bouncing at the bottom (and top once scrolled) would help.

*Claude ran 8 commands, made 6 other tool calls.*

### 🤖 Claude

The settings dialog is now the same height on every tab, so the tab bar no longer moves when you switch tabs. In the browser, all three tabs measured 720px tall, with the tab bar in the same place each time.

- **Fixed height:** the dialog is 720px tall, or the window height minus a small margin on short screens. The header, tabs and Done button stay put, and only the settings below the tabs scroll.
- **More-to-scroll arrows:** a round arrow bobs gently at the bottom while there are more settings below, and one appears at the top once you've scrolled down. Clicking an arrow scrolls most of a screen in that direction. With reduced motion turned on, the arrows stay still.
- **Faded edges:** the edge with more beyond it fades out softly, so the arrow isn't sitting on sharp text. That's the bottom edge on Look & sound, and both edges once you've scrolled partway.
- **Tab switching:** each tab opens scrolled to the top. The arrows also update when the keyboard-layout hint appears and makes the Language tab longer.

`npm run check` and `npm run build` pass. The change is on `fix/settings-height` and isn't committed yet.

*Quick reply: “Commit and push”*

## 🧑 Prompt

> run the snapshots for latest

*Claude ran 4 commands, made 2 other tool calls.*

### 🤖 Claude

I ran the snapshots into `docs/progression/latest`, and 43 images changed.

- **Main menu:** shows the new globe pill with "English" next to the player button.
- **Settings:** shows the tabs. The layout shot shows the Language & keyboard tab with Dvorak picked.
- **Everything else:** refreshed to match the current build.

The snapshot tour doesn't capture Fair Copy, so the lines fix isn't in the gallery. The `README` doesn't need changes, because it already points at the `latest` images. The new snapshots are on `chore/snapshots-latest` and aren't committed yet.

*Quick reply: “Commit and push”*

---

*The conversation grew too long here, so Claude Code summarized the earlier part and carried on from the summary.*

---

*Quick reply: “Wait for m36”*
