# src/ui: menus and dialogs (plain DOM)

Plain DOM for accessibility. The UI holds no game state: the menu calls `MenuHooks` that `src/main.ts` implements. Every string goes through `t()`. Overview and recipes: `docs/ARCHITECTURE.md`. `src/contextMaps.test.ts` checks that this map lists every file.

## Files
- `menu.ts`: `Menu` with `show(screen)`, `hide()` and `refresh()`. Also exports `MenuScreen`, `MenuHooks` and `REPO_URL` (from `src/core/feedbackLinks.ts`). About's "Tell us what you think" tile calls `MenuHooks.onFeedback` (milestone 58). The screens are title, contents, unit, newNotebook, howToPlay, pause, desk, players, playerEdit, about, daily, fairCopy, passages, stickers, challenge and transfer. How to play lists creatures and bosses by hand. Only Free Play's newNotebook screen has a difficulty picker (it lists `MenuHooks.difficulties()`, The Snob only once offered); Learn to Type's Contents has none (its level is picked for the player). Contents lists Learn to Type's six units (`COURSE_UNITS`: a small cover in the unit's colour, chapters done, stars, a progress bar), then the accents; `openUnit(i)` shows the `unit` screen with that unit's chapters (milestone 54; Escape and Back return to Contents). The chapter with Learn to Type's notebook in progress says which page it's on (`ChapterEntry.atPage`) and gets the focus; picking it carries on from that page, and picking another asks first (`openChapter` in `src/main.ts`, milestone 55). The first locked chapter, and the unit it starts, say which chapter opens it ("Finish chapter 9 first", milestone 56). Under the title screen's tiles, a "Did you know?" line names one hidden feature (`MenuHooks.discovery`, `onDiscovery`, `onDismissDiscovery`; milestone 57c). With no feature to name, the same line can ask "Enjoying Inky Keys?" once (`MenuHooks.feedbackAsk`, `onFeedbackAsk`, `onDismissFeedbackAsk`; milestone 58, rules in `src/core/feedbackAsk.ts`). A finished chapter with enough phrases has a pencil button beside its card (`ChapterEntry.fewLines`, `MenuHooks.onFewLines`): A few lines with its keys (milestone 50d). The Desk (milestone 60) keeps the rank and level bar above four tabs, `DESK_TABS` (pen, costume, paper, holidays, with Settings' `st-tabs` look and keys; the last tab is remembered). Like Settings, the panel has one fixed height and each tab scrolls inside it with `scrollArrows`, so the tabs and Back never move; choosing something keeps the tab's scroll position. Costume and Paper list everyday things only, with a note while "Wear the calendar" (`MenuHooks.wearCalendar`, `onWearCalendar`, `calendarLook`, `lookDate`) dresses the Nib in a holiday set. The Holidays tab has that switch, one set per earned holiday (hat and paper as toggles) and one line for the sets still to come. The sticker book draws the holidays shelf as twelve months (`StickerShelf.months`, `stickerMonths`). Choose a passage can sort by best speed (Book order, Fastest first, Slowest first; `sortByBest` in `src/core/fairCopy.ts`) once two passages have a best; untimed ones stay last, and the order is remembered until a reload.
- `settingsDialog.ts`: `openSettings`, with `SETTINGS_TABS` (language, look, help).
- `typeCase.ts`: `openTypeCase`, for choosing keys. Also exports `capLabel` and `presetName`.
- `saveData.ts`: `openSaveData` (export, import, erase) and `exportFileName`.
- `wordLists.ts`: `openWordLists`, for topic word downloads.
- `lInk.ts`: `openLInk`, the party screen (join by QR or link). Also exports `Party` and `statusText`.
- `partyStart.ts`: `startTogether`, which starts a party game or waits for busy guests.
- `joinPrompt.ts`: `showJoinPrompt`, the "Race starting. Join?" prompt.
- `welcomeDialog.ts`: `openWelcomeDialog`, the three-step first-run welcome. The name is optional (it says so), and the keyboard step shows its guess in one line until "Not right? Change it" opens the lists. Under the level question, a quiet "Skip this" link (and Escape at any step) keeps the name, ink, keyboard and words language and goes to the menu (`onMenu`). Its "import a backup" link hides the welcome while Saves is open (Saves would sit under it: `.unlock` cards stack higher) and shows it again if Saves closes without an import (`onBringProgress(back)`).
- `layoutRequest.ts`: `layoutRequestLink`/`layoutRequestUrl`, the quiet "My layout isn't here" link under Settings' and the welcome's layout lists (milestone 57a): GitHub's new-issue page with `.github/ISSUE_TEMPLATE/layout_request.yml`, its `using` field filled in. A link only; the game sends nothing.
- `anotherLayout.ts`: `openAnotherLayout`, the "Learn another layout" card (milestone 57c): pick a layout (Dvorak and Colemak first, `layoutsToLearn`), how to switch the computer to it, the layout request link, and Make a player for it (`src/main.ts` `makeLayoutPlayer`: "Sam · Dvorak", `layoutPlayerName` in `src/storage/profiles.ts`).
- `feedbackDialog.ts`: `openFeedback`, the "Tell us what you think" card from About (milestone 58): `feedbackChoices` (form, email, itch.io review, then GitHub; a place not set up yet is left out), each a link in a new tab, and Copy my runs for testers. The game sends nothing.
- `briefingDialog.ts`: `openBriefingDialog`, the "New on this page" card (and `backspaceKeyboardSvg`, the Run-ons card's keyboard). Copy this file's pattern for new dialogs.
- `accentIntro.ts`: `openAccentIntro`. `accentHelp.ts`: `openAccentHelp`. `keySteps.ts`: `keyStepsView`, the numbered keycap steps.
- `unlockDialog.ts`: `openUnlockDialog`, the level-up unlocks. "Use it now" shows the change for `menu.equipShowMs` ("Using it ✓", the picture hops), then moves on to the next item, or closes the card after the last (`nextAfterEquip`); `src/main.ts` then calls `Renderer.showOff`.
- `whatsNewDialog.ts`: `openWhatsNewDialog`, the release notes.
- `choiceDialog.ts`: `openChoiceDialog`, a generic card with buttons and an optional quiet footer link, which Escape can pick (used for the mobile notice, the keyboard mismatch note, Free Write's nudge, the few-lines page's offer and the "Unit finished" card).
- `mobileNotice.ts`: `needsKeyboardNotice`, `isTouchOnly` and `markKeyboardNoticeSeen` (kept in localStorage).
- `stickerToast.ts`: `showStickerToast` and `stickerArt`. `tipToast.ts`: `showTipToast`, `showNoteToast` and `tipBody` (the one-key power tips in Learn to Type). `wordsNote.ts`: `showWordsNote`/`hideWordsNote`, shown while the word pack loads.
- `scrollArrows.ts`: the "there's more" chevrons.
- `art.ts`: inline SVG (`badgeSvg`, `cosmeticSvg`, `streakDropSvg`, `artElement`). Its paper colours are hard-coded.
- `icons.ts`: `IconId` and `iconSvg`, the menu tile icons.
- `dom.ts`: the `h()` element builder and `trapFocus()`.

## CSS
- `dialog.css` is shared by nearly every dialog. It holds the `--tc-*` theme variables, which copy `src/render/theme.ts` `PALETTES` by hand.
- Each other file pairs with its dialog:
  - `menu.css`: menu and wordsNote
  - `stickers.css`: toasts and joinPrompt
  - `unlock.css`: the shared card look
  - `briefing.css`
  - `accentHelp.css`
  - `keySteps.css`
  - `lInk.css`
  - `welcome.css`
  - `whatsNew.css`
- The global stylesheet is `src/style.css`.

## Dialog pattern
1. Write `openX(host, opts): { close() }`.
2. Build it with `h()`, as a `.dialog` root with `role="dialog"` and `aria-modal`.
3. Close it on Esc, call `trapFocus` on Tab, and restore the previous focus on close.
4. In `src/main.ts`, the opener checks and sets the `dialogOpen` flag and clears it in `onClose`. Settings only opens in the `ready` or `paused` phase.

## Gotchas
- The menu's key listener ignores keys while any non-menu `.dialog` is open. `Menu.hide()` blurs focus so a hidden button can't take typing.
- Toasts and the join prompt never take the keyboard; they use live regions.
- Pictures are `aria-hidden`, and their names are always shown as text.
- Keep player text short (one-line tips, at most one popup per page).
