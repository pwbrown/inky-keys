# How Inky Keys grew

> The game was called **Inkling**, and its word creatures **Blotlings**, until 2026-11-15. The screenshots and notes below keep the names each version used.

Screenshots of Inky Keys at the end of every milestone, from the first moving blob to today. Each one comes from a real build of that milestone's commit, played in headless Chrome by `npm run snapshots` (see [Keeping this up to date](#keeping-this-up-to-date)).

The first half puts **the same screen side by side** across versions, so you can see what changed. The second half goes **milestone by milestone**, saying what each one added.

A note on the pictures: an auto-typer plays the pages, so the grades are all A+. The **lineup** shots are staged. They swap the creatures on screen for one of each kind (a drip, a Blotling, a crimson, a violet, a Run-on and a Misprint), so creature looks can be compared even in versions where those creatures only show up chapters later.

## Side by side

### Creatures on the page

| M1 | M2 | M3 |
|---|---|---|
| <img src="m01/play.png" width="280" alt="M1: one placeholder blob labelled 'page'"> | <img src="m02/play.png" width="280" alt="M2: single-letter ink drips"> | <img src="m03/play.png" width="280" alt="M3: Blotlings carrying words"> |
| One placeholder blob with a word. No typing yet. | **Drips:** letters to type, plus the ink bar and score. | **Blotlings:** real words built from your keys. |

| M8 | M11 | M14 and later |
|---|---|---|
| <img src="m08/lineup.png" width="280" alt="M8 lineup: flat navy shapes, Run-on and Misprint as text"> | <img src="m11/lineup.png" width="280" alt="M11 lineup: creatures with faces, crimson and violet colors, centipede Run-on, stamp Misprint"> | <img src="m14/lineup.png" width="280" alt="M14 lineup: spiky horned crimson, crowned violet"> |
| Run-ons and Misprints arrive, but every target is still a flat shape. | **Faces and bodies:** eyes, legs, a centipede Run-on, a stamp Misprint. Crimson and violet variants. | **Distinct variants:** crimson gets spikes and horns, violet a crown, a third eye and a wavy hem. |

### Font

| M9 | M10 |
|---|---|
| <img src="m09/menu.png" width="420" alt="M9 menu in the system font"> | <img src="m10/menu.png" width="420" alt="M10 menu in Atkinson Hyperlegible"> |
| System font. | **Atkinson Hyperlegible** everywhere, so `l I 1 \|` and `0 O` look different. |

### First screen

| M2 | M4 | M5 | M8 |
|---|---|---|---|
| <img src="m02/start.png" width="210" alt="M2 start card"> | <img src="m04/start.png" width="210" alt="M4 New notebook with difficulty"> | <img src="m05/start.png" width="210" alt="M5 New notebook showing the keys"> | <img src="m08/start.png" width="210" alt="M8 New notebook with four shortcuts"> |
| "Press Enter to start". | **Difficulty** picker. | Shows **your keys**, with Change keys (K). | Shortcuts pile up: keys, word lists, saves, settings. |

| M9 | M12 | M13 | M14 | M36 | Latest |
|---|---|---|---|---|---|
| <img src="m09/menu.png" width="140" alt="M9 main menu"> | <img src="m12/menu.png" width="140" alt="M12 menu with Apprentice and Practice"> | <img src="m13/menu.png" width="140" alt="M13 menu with Desk and rank"> | <img src="m14/menu.png" width="140" alt="M14 menu with player badge and About"> | <img src="m36/menu.png" width="140" alt="M36 menu: a tile grid with Free Write, Daily Page, Apprentice and Fair Copy"> | <img src="latest/menu.png" width="140" alt="Latest menu"> |
| A real **main menu** with a logo replaces the card. | **Apprentice** and **Practice** replace New notebook and Choose keys. | **Desk** button, and your rank and ink along the bottom. | **Player** badge and **About**. The course is now 27 chapters long. | **Free Write** (formerly Practice) comes first, with a **Daily Page** (M20) and a **Sticker book** (M21). Since M24, a **tile grid** with an icon on each tile. | Since M37, plain names (**Free Play**, **Daily Challenge**, **Learn to Type**, **Speed Test**) in **Play**, **Learn** and **Test** panels. |

### Type Case (choosing keys)

| M5 | M7 | M10 | Latest |
|---|---|---|---|
| <img src="m05/type-case.png" width="210" alt="M5 Type Case, wooden keyboard"> | <img src="m07/type-case.png" width="210" alt="M7 Type Case with mastery bars"> | <img src="m10/type-case.png" width="210" alt="M10 Type Case in the new font"> | <img src="latest/type-case.png" width="210" alt="Latest Type Case styled as a typewriter"> |
| Wooden keyboard with two-part keys, presets and groups. | **Mastery bars** under each key that fill as you practice. | New font. | **Typewriter:** black enamel, gold pinstripe, round chrome keys. A **My Apprentice keys** preset. |

### End of a page

| M2 | M7 | M12 | M13 | M15 | M17 | M20 | M24 | M25 |
|---|---|---|---|---|---|---|---|---|
| <img src="m02/page-done.png" width="140" alt="M2 page complete card"> | <img src="m07/page-done.png" width="140" alt="M7 graded page with A+"> | <img src="m12/page-done.png" width="140" alt="M12 page with stars"> | <img src="m13/page-done.png" width="140" alt="M13 page with ink and level up"> | <img src="m15/page-done.png" width="140" alt="M15 page with handwritten title, drawn stars and best run"> | <img src="m17/page-done.png" width="140" alt="M17 page card with a Main menu (M) link"> | <img src="m20/page-done.png" width="140" alt="M20 page card with a points line: 490 for keys + 175 combo"> | <img src="m24/page-done.png" width="140" alt="M24 page card with score, WPM, accuracy, combo and best run in boxes"> | <img src="m25/page-done.png" width="140" alt="M25 page card over a page filled with faint cursive"> |
| Score, WPM and accuracy. | A **red-pen grade** and a teacher's note. | **Stars** (1 to 3). | **Ink** earned, level-ups and unlocks. | **Handwritten** title and grade, stars that fill in one by one, wrong keys and the best run. | A **Main menu (M)** link, so you can stop without starting the next page. | A **points** line: what came from the keys, the combo and the Highlighter. | The numbers in **boxes**, news as yellow pills. | The page behind is **filled with writing** by the scribe. |

### Starting a chapter

| M12 | Latest |
|---|---|
| <img src="m12/chapter-intro.png" width="420" alt="M12 chapter card listing 8 home-row keys"> | <img src="latest/chapter-intro.png" width="420" alt="Latest chapter card with hands on a keyboard"> |
| Chapter 1 of 10 teaches the whole home row at once, finger by finger. | Chapter 1 of 27 teaches just `f` and `j`, with a **hands guide**: the finger shaded, the key circled in red pen. |

### Learn to Type's Contents

| M12 | M54 | M56 |
|---|---|---|
| <img src="m12/contents.png" width="420" alt="M12 Contents: one list of chapters"> | <img src="m54/contents-units.png" width="420" alt="M54 Contents: six unit cards with small covers, stars and progress bars"> | <img src="m56/contents-locked-unit.png" width="420" alt="M56 Contents: the first locked unit, The rest of the letters, says Finish chapter 10 first"> |
| One list of chapters. | **Six units**, each opening to its chapters. | The first locked unit says **what opens it**. |

### Settings and pause

| M7 settings | Latest settings | M9 pause | Latest pause |
|---|---|---|---|
| <img src="m07/settings.png" width="210" alt="M7 settings"> | <img src="latest/settings.png" width="210" alt="Latest settings"> | <img src="m09/pause.png" width="210" alt="M9 pause menu"> | <img src="latest/pause.png" width="210" alt="Latest pause menu"> |
| Text size, colors, motion, sound. | The same options in the new font. | Resume, Restart page, Settings, Quit. | Adds **Free Write with these keys** (F; added in M14 as Practice these keys). |

## Milestone by milestone

### M1: Scaffold

<img src="m01/play.png" width="420" alt="M1: one blob crossing a notebook page">

The notebook page, the red margin, the Nib, and one placeholder creature drifting across. Underneath: Vite, TypeScript, PixiJS and a fixed-timestep game loop.

### M2: Core loop

<img src="m02/play.png" width="420" alt="M2 gameplay with letter drips">

**New:** typing. Letter drips stream in, the Nib locks onto the nearest match, misses drain the **ink** bar, and a combo multiplier builds your score. A start card and a "Page complete" card frame each page.

### M3: Word pages

<img src="m03/play.png" width="420" alt="M3 Blotlings with words">

**New:** Blotlings, word-carrying creatures. Words come from a bundled 56,000-word list, filtered to only the keys you're practicing, with a profanity guard. Pages alternate drips and Blotlings.

### M4: Chapters and difficulty

<img src="m04/start.png" width="420" alt="M4 New notebook card with four difficulties">

**New:** Relaxed, Normal, Hard and Expert, and a notebook made of chapters of pages, each a little harder. The footer shows chapter and page.

### M5: Type Case

<img src="m05/type-case.png" width="420" alt="M5 Type Case keyboard">

**New:** pick exactly which keys to practice on a full keyboard. Click the top or bottom half of a key for its Shift or plain character. Presets (Home row, All letters, Code symbols…) and groups (left hand, top row…).

### M6: Saves and offline play

<img src="m06/saves.png" width="420" alt="M6 Save data dialog">

**New:** progress saved in the browser, with backups you can export and import. Works offline as an installable app. First deploy to GitHub Pages.

### M7: Grades, mastery, settings and sound

<img src="m07/page-done.png" width="420" alt="M7 graded page">

**New:** a red-pen grade on every page, mastery bars on the Type Case, a Settings dialog (text size, high contrast and night themes, motion, volume) and sound effects.

### M8: Run-ons, Misprints and word lists

<img src="m08/lineup.png" width="420" alt="M8 lineup with Run-on and Misprint">

**New:** Run-ons (phrases where mistakes stay until you Backspace them) and Misprints (typos you fix with the arrow keys). Tab switches targets. A Word lists dialog can download words about a topic you choose.

<img src="m08/word-lists.png" width="420" alt="M8 Word lists dialog">

### M9: Menus

<img src="m09/menu.png" width="420" alt="M9 main menu">

**Changed:** the start card becomes a **main menu** with a logo. **New:** a difficulty step before a new notebook, a pause menu (Resume, Restart page, Settings, Quit to menu) and How to play.

| New notebook | Pause |
|---|---|
| <img src="m09/new-notebook.png" width="320" alt="M9 new notebook difficulty step"> | <img src="m09/pause.png" width="320" alt="M9 pause menu"> |

### M10: Readability

<img src="m10/menu.png" width="420" alt="M10 menu in Atkinson Hyperlegible">

**Changed:** every bit of text switches to the bundled Atkinson Hyperlegible fonts. Run-ons get shorter and arrive later.

### M11: Creatures

<img src="m11/lineup.png" width="420" alt="M11 creature lineup">

**Changed:** targets become creatures. Drips bob, Blotlings scurry on legs, Run-ons are centipedes, Misprints hop like stamps. Their eyes follow the Nib and they look worried near the margin. **New:** crimson (two words) and violet (three words) variants, and invisible-ink ghosts.

### M12: Apprentice campaign

| Contents | Chapter card |
|---|---|
| <img src="m12/contents.png" width="320" alt="M12 Contents page"> | <img src="m12/chapter-intro.png" width="320" alt="M12 chapter intro"> |

**New:** **Apprentice**, a 10-chapter course that teaches keys in order, with a card per chapter showing which finger types each new key. Pages earn 1–3 stars, and the Contents page shows them. **Practice** is the endless mode with your own keys.

### M13: Rewards

| Desk | Page with ink |
|---|---|
| <img src="m13/desk.png" width="320" alt="M13 Desk with pens, inks and paper"> | <img src="m13/page-done.png" width="320" alt="M13 page complete with ink and level up"> |

**New:** **ink** (experience) from every page, levels and ranks from Scribbler to Master Inkling, and a **Desk** to equip unlocked pens, splatter inks and paper. The Blotter power and the Spill boss arrive too. A playtest round after this rebuilt Apprentice for beginners (27 chapters, starting with `f` and `j`) and added ink shots from the Nib.

### M14: Players and creature looks

| Who's writing? | Desk |
|---|---|
| <img src="m14/players.png" width="320" alt="M14 player picker"> | <img src="m14/desk.png" width="320" alt="M14 Desk with picture tiles"> |

**New:** several players can share one browser, each with their own save. The Desk shows pictures of each pen and ink. Crimson and violet creatures get their own shapes (see the lineup above), and beaten creatures show x x eyes.

### After M14

| Chapter card | Type Case |
|---|---|
| <img src="m15/chapter-intro.png" width="320" alt="Chapter card with hands (shown as of M15)"> | <img src="m15/type-case.png" width="320" alt="Type Case typewriter (shown as of M15)"> |

**New:** a per-player word filter (Family friendly, Older kids, Grown-ups), Blotlings from chapter 1 using made-up strings like `fjf`, the **hands guide** on chapter cards, and the **typewriter** Type Case. "Save data" became "Manage saves".

### M15: Character, consequences, powers and tips

| New on this page | A page in play |
|---|---|
| <img src="m15/briefing.png" width="320" alt="M15 briefing card explaining drips and mistakes"> | <img src="m15/play.png" width="320" alt="M15 page with the Nib's face"> |

**New:**
- **Character:** the Nib has a face that blinks, winces, gasps and grins. Creatures pop and squash as ink lands, grin when you mistype, and jitter slightly like hand-drawn animation. Drips flick and Blotlings soak into the page when beaten. The locked creature gets a red-pen underline.
- **Feedback:** the page shakes and its edge flashes red when ink is lost, and throbs when ink is low. The score counts up, the multiplier kicks and falls away when a run breaks, and there are 11 new sounds.
- **Consequences and recovery:** wrong keys cost points and, further on, a little ink. Ink comes back from clean runs and from a rare ink bottle.
- **Powers:** charges earned by clean runs, harder to earn in later chapters. The Paperweight (↑), Highlighter (↓) and Blotter (Enter) spend them; the Eraser and Blotting paper work by themselves. They unlock over the Apprentice course or by level.
- **Tips:** a "New on this page" card before anything new, then a guided first try with a handwritten note. Tips can be turned off or reset in Settings.

**Changed:** headings, grades and notes use the handwritten Caveat font. A "Screen effects: Gentle" setting softens shake and turns off the red flash.

### M16: Keyboard layouts

| Settings | Chapter 1 on Dvorak | Type Case on Dvorak |
|---|---|---|
| <img src="m16/settings-layout.png" width="260" alt="Settings with a Keyboard layout choice: US QWERTY, Dvorak, Colemak"> | <img src="m16/chapter-intro-dvorak.png" width="260" alt="Dvorak chapter card teaching u and h, hands resting on a o e u and h t n s"> | <img src="m16/type-case-dvorak.png" width="260" alt="Type Case typewriter with Dvorak keys and the Dvorak home row selected"> |

**New:**
- **Dvorak and Colemak** alongside US QWERTY. Each player picks a layout in Settings, and it's kept in their save (save version 8). Players from before M16 start on US QWERTY.
- The **Apprentice course follows the layout**. It starts on the index-finger home keys (F J, U H or T N), then the rest of the home row, then space and the other letters. Every layout has the same 27 chapters, so stars and progress stay put when a player switches.
- The Type Case keyboard, hands guide, finger hints, presets ("Home row", "Home row + E I / R L / U L") and "ready to learn" suggestions all use the player's layout. Switching layout carries a preset selection to the same preset on the new layout.

**Changed:** layouts are now built from one table of physical keys and fingering, with each layout giving only its characters (`src/content/layouts/`). On QWERTY, "ready to learn" now suggests keys in the Apprentice course's order, so E and I come after the home row rather than R and U.

### M17: First impressions

| Menu | How to play | Spacebar briefing |
|---|---|---|
| <img src="m17/menu.png" width="260" alt="Main menu with Free Write first, on Letters + capitals + space, 53 keys"> | <img src="m17/how-to-play.png" width="260" alt="How to play with a picture beside each creature"> | <img src="m17/briefing.png" width="260" alt="Briefing cards for drips and the spacebar, with a drip showing the space mark"> |

**New:**
- **Free Write** (formerly Practice) is first on the menu (F), and a new player starts on **Letters + capitals + space**, a new preset.
- A **spacebar briefing** the first time a page can show the ␣ mark, with a guided first space drip.
- **How to play** has pictures: each creature, the tougher inks, the Spill and the ink bottle, the player's keys on the hands guide, and key caps for the controls.
- The page-complete card has a **Main menu (M)** link.

**Changed:** **Misprints are gone** (the stamp creature, its briefing and the arrow-key editing), so the lineup ends with the Run-on. The yellow rings that marked ink coming back now hold for a moment and fade; before, they could get stuck on the ink bar until the screen was rebuilt.

### M18: Waves and pacing

No new screens this time: everything changed is in motion and in which pages come up, so there are no new shots.

**New:**
- **Zoom-in:** new creatures rush in from the right (up to 900 px/s), braking smoothly until their whole word is on the page, then crawl at their own pace. They never get closer than a small gap to the creature ahead in their lane.
- **Numbers and symbols get their own drip pages** in Free Write when the keys include at least three of them; letter drips never mix with them. With just one or two (like the home row's `;`), they stay mixed in as before.
- **Eraser grace:** for a second after the Eraser forgives a slip, further wrong keys are quietly ignored.

**Changed:**
- **Scrawlers are the main wave.** Free Write chapters are now mostly word pages with one letter-drip page (plus the symbols page, when there is one), and every chapter ends on words. Later Apprentice chapters are one drip page for the new key, then four word pages.
- **Charges are harder to earn on harder difficulties** (runs ×1.15 on Normal, ×1.35 on Hard, ×1.6 on Expert), and the **Blotter costs 3 charges on Hard and Expert** (still 2 on Relaxed and Normal).

### M19: Bosses

<img src="m19/how-to-play-bosses.png" width="420" alt="How to play's Bosses section: the Spill, the Bookworm with red-pen glasses, the Shuffler with chasing arrows, the crimson Inkwell Squid and the Rival Quill with its red race line">

**New:** four bosses beside the Spill, taking turns on the last page of each chapter:
- **The Bookworm:** short-word segments in one line, joined by necks, wearing reading glasses. Only the head can be typed; the rest speed up as it shrinks.
- **The Shuffler:** red arrows chase round its back, and its untyped letters swap places every few seconds.
- **The Inkwell Squid:** a crimson body guarded by three curling tentacle words. Tentacles left alone squirt a band of ink that hides a line of words for a few seconds.
- **The Rival Quill:** a red race line and a quill run along under its word; if the quill gets to the end first, it splashes you with ink and starts a new word.

**Changed:** bosses arrive much sooner: from chapter 3 in the Apprentice course (was 7) and from chapter 2 in Free Write (which had none). Boss parts are sized and spaced in the core, so drawing and spacing agree. Also fixed: a key set of a single letter could freeze the game on a word page.

### M20: Score that matters

<img src="m20/daily.png" width="420" alt="The Daily Page screen: a flaming ink drop with a 3 day streak, this week's boxes with Monday and Tuesday filled, page tiles A+, B and C, and the result text to copy">

(The streak in this shot is sample data, filled in by the snapshot script.)

**New:**
- **The Daily Page** (T on the menu): a three-page notebook that's the same for everyone on a keyboard layout each day, always on Normal, ending with a boss that changes daily. Only the first go counts; later goes are practice, and Restart page is off on the counted one.
- **Streaks:** an ink drop that turns into a flame while a streak is going (and sleeps when it's broken), with this week's days filled in where you played.
- **Copy result:** a short text with the score, each page's grade and colour, and the streak, for pasting anywhere. Nothing is sent over the network.
- **Best score per page:** the graded page says "New best for this page!" or how far short you were, and Apprentice chapters show their best in Contents.

**Changed:** graded pages break the score down into points for keys, the combo and the Highlighter. Seeded pages draw each creature from its own stream, so how you play never changes what comes next (save version 9).

### M21: Stickers

<img src="m21/stickers.png" width="420" alt="The sticker book: round stickers in shelves, earned ones in color with the date, the rest as faded dashed outlines with how to earn them">

(The stickers in this shot are sample data, filled in by the snapshot script.)

**New:** a **sticker book** (K on the menu) with 26 stickers on six shelves:
- **Pages:** first page, an A+, runs of 50, 100 and 200 keys, 10,000 points in a notebook, a clean margin on Hard or Expert.
- **Speed:** 30, 50 and 70 words a minute on a page (with at least 60 keys typed).
- **Bosses:** the first boss, a spotless boss page, and all five kinds.
- **Apprentice and ranks:** every star in a chapter, halfway, graduating, and levels 5, 12 and 23.
- **Daily Page:** the first one, a perfect day, and 3, 7 and 30 days in a row.
- **Secrets:** two hidden ones, shown as "?" until earned.

Stickers arrive the moment they're earned, with a toast in the corner that doesn't stop play and a line on the page card. New ones are marked until the book is opened. Progress from before stickers existed (level, the Apprentice course) earns its stickers on the next visit (save version 10).

### M22: Challenges

| Challenge link | Daily Page |
|---|---|
| <img src="m22/challenge.png" width="420" alt="A challenge screen: Pip scored 5,230 on Daily Page #1, with Pip's page grades and a Take the challenge button"> | <img src="m22/daily.png" width="420" alt="The Daily Page screen with the result text ending in a challenge link, a Sign my challenge link checkbox and a Share picture button"> |
| Opening a friend's link. (Sample data from the snapshot script.) | The copied result now ends with a link, and there's a **Share picture** button. |

**New:**
- **Challenge links:** the copied Daily result ends with "Beat my score:" and a link. The part after `#` carries the day, layout, score and page grades (and the player's name only if they tick **Sign my challenge link**), and browsers never send it to the server. Opening one offers the same seeded notebook, with a **To beat** target at the top of the page that ticks once it's passed, and the result on the last card. Today's Daily Page still counts toward the streak if it hasn't been played.
- **Share picture:** the result drawn as a 1200 × 630 notebook page (score, WPM, accuracy, page tiles, the streak flame), sent to the system share sheet, the clipboard, or a saved file.

**Changed:** links are checked field by field; names are cut to letters, numbers and spaces and dropped if the word filter objects. PRIVACY.md says what links and pictures contain.

### M23: Transfer links

| Manage saves | Opening a transfer link |
|---|---|
| <img src="m23/save-data.png" width="420" alt="Manage saves with a new Copy transfer link row and a warning to only send the link to yourself"> | <img src="m23/transfer.png" width="420" alt="A player from another device: Pip's badge, level and stickers, with Add as a new player and Replace buttons"> |
| A **Copy transfer link** row, with a warning to send it only to yourself. | Opening one. (Sample data from the snapshot script.) |

**New:** **transfer links** move a player to another device with no server. **Copy transfer link** in Manage saves compresses the player's name, badge and save (without downloaded word lists) into the part of a link after `#t=`, which browsers never send to the host. Opening it on the other device offers **Add as a new player** (numbered if the name is taken) or **Replace** the current player's progress, after a second confirmation. The save is checked just like an imported backup file; damaged links, saves from a newer version, and saves too big for a link each get a clear message.

### M24: Tidy-up

| Main menu | Page complete |
|---|---|
| <img src="m24/menu.png" width="420" alt="The main menu as a tile grid: Free Write and Daily Page, a wide Apprentice tile, Desk and Sticker book, then smaller Word lists, How to play, Settings, Saves and About tiles, each with a line icon and its shortcut key"> | <img src="m24/page-done.png" width="420" alt="A page card with Score, WPM, Accuracy, Combo and Best run in labelled boxes and a yellow +112 ink pill"> |
| A **tile grid** with hand-drawn icons and short status lines. | The numbers in **boxes** instead of lines of text. |

**Changed:**
- **Main menu:** a tile grid (Continue, then Free Write and Daily Page, Apprentice, Desk and Sticker book, then smaller tiles), each with a line icon in ink and red pen.
- **Page cards:** Page Complete, Game Over and Notebook Complete show Score, WPM, Accuracy and (when there are any) combo, highlighter, best run, wrong keys and leaks as boxes; news (new best, stickers, ink) as pills.
- **Inkwell Squid:** its tentacles stay attached by arms, and its body sits in a locked ink bubble that breaks a piece per tentacle and pops when the last goes. Tentacles flash red pen before they squirt, and the squirt is a stream and a smear, not a row of blots.
- **Type Case:** ten presets (Apprentice, Home row, Home + top row, All lowercase, All letters, Sentences, Numbers, Number-row symbols, All symbols, Everything) and five groups. Every preset but Apprentice includes Space, and new players start on Everything.
- **Less text:** How to play uses icon tiles and a powers grid, its keyboard picture drops the hands and red circles, and About, Settings, Saves, Word lists and the Daily Page say less.
- **Word filter:** one family-friendly filter for everyone; the per-player choice is gone (save version 11).
- **Removed:** the Daily share picture (copying the text and challenge link stays).
- **Fixed:** Enter on the main menu opens Continue or Free Write, not the player list; menu letters ignore typing carried over from play; shortcuts work after ticking the name box.

### M25: The manuscript and Wikipedia words (2.15.0–2.16.0)

| Playing | Page complete |
|---|---|
| <img src="m25/play.png" width="420" alt="A page with two Drips; below the last lane a small ink-drop scribe holds a quill beside the handwritten heading 'Chapter 1 of 27 · Page 1', and the footer reads 'Learning f j · Page 1 of 3 · 0/14'"> | <img src="m25/page-done.png" width="420" alt="The page complete card over a page whose lines are filled with faint, illegible cursive"> |
| The **scribe** writes the chapter heading on the page; the footer drops the chapter. | By the end of the page, the scribe has **filled every line** with faint cursive. |

| Word lists |
|---|
| <img src="m25/word-lists.png" width="420" alt="The Word lists dialog saying Inky Keys reads the Wikipedia article for a topic, and that only the topic is sent, to en.wikipedia.org"> |
| Words now come from the topic's **Wikipedia** article. |

**New:**
- **The manuscript:** a little ink-drop scribe sits below the last lane and fills the page with faint, illegible cursive as you clear it. The writing grows with each creature, not with time, so it finishes with the last one; on boss pages the last bit waits for the boss.
- **Blots and reactions:** a creature that reaches the margin blots the writing on its line. The scribe looks up when one gets close, winces when one gets through, and cheers when the page is done.
- **Page writing** setting (on/off). Off keeps the heading.
- The snapshot tour now includes the **Word lists** dialog.

**Changed:**
- **Word lists:** downloaded from the topic's Wikipedia article and ranked on the device, instead of Datamuse (which needs an API key from February 2027). The CSP allows only `en.wikipedia.org`.
- **Footer:** shows the page and progress; the chapter moved to the scribe's heading. It no longer goes below zero while a split Spill's Inkmites are on screen.

### M26: Holidays (2.17.0)

| Thanksgiving | Christmas |
|---|---|
| <img src="m26/lineup-thanksgiving.png" width="420" alt="The creature lineup in Thanksgiving dress: a drip with a leaf, Scrawlers with turkey tails, a violet Scrawler with a leaf on its crown, a Run-on in a pilgrim hat, a pilgrim-hatted scribe, and autumn leaves piled in the bottom-right corner"> | <img src="m26/lineup-christmas.png" width="420" alt="The creature lineup in Christmas dress: Santa hats on the drip, Scrawlers and Run-on, holly on the violet's crown, faint snowflakes drifting down and holly in the bottom-right corner"> |
| Leaves in the corner, **turkey tails** and **pilgrim hats**. | Holly, light snow and **Santa hats**. |

| Menu | Desk keepsakes |
|---|---|
| <img src="m26/menu-christmas.png" width="420" alt="The main menu with a Santa hat on the logo's ink drop"> | <img src="m26/desk-holidays.png" width="420" alt="The Desk's paper choices with Harvest and Winter papers, and a new Hat row: No hat, Pilgrim hat and Santa hat on the fountain nib"> |
| The logo wears the season's hat too. | **Harvest** and **Winter** paper, and a **Hat** row for the pen. |

**New:**
- **Holiday looks** around Thanksgiving (two weeks before through the Sunday after) and through December, by the local date: leaves or holly and snow at the page's edges, hats, turkey tails, antlers and sprigs on the creatures, the scribe and the logo. A **Holiday looks** setting turns it off.
- **Holiday words** on some Scrawler pages in season, when your keys can type them (never on the Daily Page).
- A **Holidays** shelf in the sticker book: **Harvest Helper** and **Snow Scribe**, each bringing keepsakes for the Desk: a pilgrim or Santa hat for the pen and Harvest or Winter paper (save version 12).
- The snapshot tour shoots both seasons whatever the date (`?season=` on the dev server); the rest of the tour runs with no season, so it still compares with earlier milestones.

### M27: SEO (2.18.0)

| Link preview | For parents and teachers |
|---|---|
| <img src="m27/social-card.png" width="420" alt="The link-preview card: the Inky Keys logo and 'A free typing game where you choose the keys. No ads, no accounts. Works offline.' on a card over a page of creatures"> | <img src="m27/site-parents.png" width="420" alt="The For parents and teachers web page: a ruled notebook page on a dark desk with a red margin, handwritten headings and a list of what the game teaches"> |
| The **preview picture** shown when someone shares a link. | One of the new **web pages**, here in dark mode. |

| About |
|---|
| <img src="m27/about.png" width="420" alt="The About screen with links to the How to play guide, For parents and teachers, and Privacy"> |
| About links to the pages. |

**New:**
- **Web pages:** How to play, For parents and teachers, Privacy (made from `PRIVACY.md`) and a 404 page, styled as a notebook page with the game's fonts, light and dark. They work offline too.
- **Search and sharing:** a descriptive title and description, canonical URL, link-preview tags with a social card picture, `VideoGame` structured data, a `<noscript>` summary, `robots.txt` and `sitemap.xml`. Lighthouse scores 100 for SEO, accessibility and best practices on every page.
- **Install card:** the manifest gains categories and a screenshot.
- The snapshot tour now includes About and two web pages; `npm run snapshots -- public social` retakes the preview picture and install screenshot.

### M28: Fast start (2.19.0)

| Splash |
|---|
| <img src="m28/splash.png" width="420" alt="The splash screen: the Inky Keys logo, a cream ink drop and the name underlined in red, on the dark desk"> |
| Shown straight from `index.html` while the game gets ready. |

**New:**
- A **splash screen**: the logo on the desk, painted before any script runs and faded out once the menu is ready.

**Changed:**
- The game's stylesheet is inlined into the page, so nothing holds up the first paint. Lighthouse mobile performance went from 74 to about 96: first paint 3.9 → 2.0 s, largest paint 4.5 → 2.4 s, no layout shift.
- Tried and dropped: preloading the fonts and giving PixiJS its own chunk. Both made the first download slower on a slow connection.
- The snapshot tour now starts with the splash.
- **2.19.1:** the menu comes up about a second sooner on slow connections: the word pack downloads once the menu is showing, and PixiJS's browser setup comes with the main script. The holiday stickers now follow the same season as the looks, so the tour's `?season=none` keeps them (and their unlock card) out of the page-done shot.

### M29: Keyboards and nudges (2.20.0)

| Ready for more? | On a phone |
|---|---|
| <img src="m29/ready-for-more.png" width="420" alt="The Ready for more? card over a finished page: every page of chapter 1 got an A or better, with buttons Add numbers and symbols, Try Hard and Not now, and a link Don't suggest this again"> | <img src="m29/keyboard-notice.png" width="200" alt="On a phone-sized screen, a card titled Made for a keyboard explains the game is for a physical keyboard, with a Play anyway button"> |
| After a chapter of top grades (from chapter 5; staged here at chapter 1). | Once per browser on touch-only screens. |

| Free Write |
|---|
| <img src="m29/practice.png" width="420" alt="The Free Write screen showing Practicing: All letters, 53 keys"> |
| New players start on **All letters**. |

**New:**
- **Ready for more?** In Free Write from chapter 5, a chapter where every page gets an A or A+ offers **Add numbers and symbols** and/or the next difficulty, from the next page in the same notebook. **Not now** waits three chapters; **Don't suggest this again** turns it off for that player (save version 13).
- **Made for a keyboard:** a one-time note on phones and tablets with no mouse or trackpad. It never stops anyone playing.
- **Getting the words ready…:** a small note if something has to wait for the word pack (only on slow connections).
- The snapshot tour now starts with the phone notice. The suggestion card needs a whole chapter of play, so its shot came from a headless run with the chapter threshold lowered to 1.

**Changed:**
- New players start Free Write on **All letters** (letters, capitals and space) instead of Everything.

### M30: Readable hits (2.22.0)

| Capitals |
|---|
| <img src="m30/capitals.png" width="420" alt="Creatures on the page: Drips C, c, S and s, and Scrawlers Oxford, WoW and Vivid, and a Run-on reading Pick up Kim, with a short bar under every capital letter, including the already-typed V of Vivid in faded ink"> |
| A short bar under every capital, so C and c can't be mixed up. |

**New:**
- **Capital marks:** every capital letter on a creature (Drips, Scrawlers, bottles and Run-ons) has a short bar underneath, in the label's own color, so look-alike pairs like c/C, s/S, o/O and w/W are easy to tell apart. Digits and symbols get none. Bold and tinted capitals were tried and dropped.
- The snapshot tour has a `capitals` shot: the lineup again with capitals beside their lowercase twins.

**Changed (from playtest feedback):**
- Creatures no longer squash on each correct letter, which on long words made it look like a wrong key. They squash only when they're beaten, and a crimson or violet creature that loses a life shows a hurt face without shaking.

### M32: Keys beyond A–Z (2.28.0)

| French AZERTY | Spanish (Spain) |
|---|---|
| <img src="m32/type-case-azerty.png" width="420" alt="The Type Case on French AZERTY: digits on the Shift half of the number row above & é \" ' ( and the others, A Z E R T Y on the top row, Q S D F G H J K L M ù on the home row, and an extra < > key left of W on the bottom row"> | <img src="m32/type-case-spanish.png" width="420" alt="The Type Case on Spanish (Spain): º and ¡ ¿ on the number row, ñ and ç on the home row, the dead accent keys ` ^ and ´ ¨, and an extra < > key left of Z"> |
| Digits on Shift, é è ç à on the number row, an extra key left of W. | ñ on the home row, ¡ ¿ right of 0, dead accent keys. |

**New:**
- **ISO keyboards:** French AZERTY and Spanish (Spain) layouts, with the extra key left of Z/W. Each has a 27-chapter Apprentice course: AZERTY teaches the comma where QWERTY teaches the semicolon, and Spanish teaches ñ there. The Mac variant of AZERTY moves a few symbols (@ # § ! - =).
- **Dead keys and AltGr:** typed characters now come through a hidden typing field, so a dead key followed by a letter (`^` then `e` = `ê`), AltGr (Ctrl+Alt on Windows) and Mac Option characters all arrive. A dead key is never a mistake, and its accent waits beside the Nib until the letter comes.
- **Computer setting:** Mac or Windows/Chromebook, detected the first time. It picks the layout variant and decides whether Alt types characters (Mac) or is left for shortcuts (PC).
- The snapshot tour has `type-case-azerty` and `type-case-spanish` shots.

**Changed:**
- The 1, 2 and 3 power keys and the 1–4 difficulty keys go by the physical key, so they work without Shift on AZERTY. A number key that types one of the keys in play (like é on AZERTY's 2, if selected) types it instead.
- Key groups are built from the layout, and every key is in exactly one: Capitals only takes real letter keys (not AZERTY's digits), Digits finds digits on Shift, a new **Accents** group (on layouts that have them) holds AZERTY's é è ç à ù and the dead accent keys (^ ¨, and Spanish ´ ¨ ` ^), and Symbols takes the rest (µ, º, ª, ²). Everything selects every key; Number-row symbols follow the layout.

### M33: Français (2.29.0)

| Accents in the Contents | An accent chapter's card |
|---|---|
| <img src="m33/contents-accents.png" width="420" alt="The Apprentice Contents page in French: below the 27 chapters, a dashed line and an Accents part with five chapters, é, è à ù, ç, â ê î ô û (open, no stars yet) and ë ï ü (locked), and a How to type accents link"> | <img src="m33/accent-intro.png" width="420" alt="The card opening Accents 4 in French: â equals step 1, the ^ key (it waits for the letter), then step 2, the A key, and below, ê î ô û each shown as ^ then the letter, with a Start button"> |
| A second part of the Contents page: five accent chapters, each opened by the one before. | Numbered keycaps that press themselves in turn (still with reduced motion). |

| The accent help card | The Type Case's Accents strip |
|---|---|
| <img src="m33/accent-help.png" width="420" alt="The accent help card in French on AZERTY: every French accented letter with its keys, é è ç à ù on their own keys, the circumflex letters as ^ then the letter, ë ï ü as Shift plus ^ then the letter"> | <img src="m33/type-case-accents.png" width="420" alt="The Type Case in French on AZERTY, with a Letters + accents preset, and under the keyboard a strip of the accented letters typed with two keys: â ê î ô û ë ï ü, and a How to type accents link"> |
| Every accent, with the keys for the player's keyboard and computer. | Accents with no key of their own can be picked too. |

**New:**
- **Two languages:** a **Menu language** for the device (from the browser the first time) and a **Words language** for each player (save version 16). French menus (`src/i18n/fr.ts`, drafted for a native speaker to review), plurals through `Intl.PluralRules`, and translated shortcut letters and keycap names.
- **French words:** 56,651 words from Lexique 3.83 (CC BY-SA 4.0), with LDNOOBW's French list and a family-friendly French filter; the blocklist now folds accents. Words with œ, æ or ÿ are left out. French December words.
- **Accent teaching:** five accent chapters (é · è à ù · ç · â ê î ô û · ë ï ü), each a three-page notebook with its letters weighted up and accented words leaning in; a just-in-time card the first time untaught accents come up in Free Write, the Daily Page or Fair Copy; after a miss on an accented letter, that creature shows its keys in red pen; the accent help card and the `/fr/accents/` page; a **Letters + accents** preset; and **Forgiving accents** (off by default), which lets e count for é.
- **Key presses count:** word difficulty and creature pacing add the extra presses an accent takes on the player's keyboard (`howToType`, for AZERTY, Spanish ISO, and US keyboards on a Mac or with US-International).
- **Modes follow the words language:** the Daily Page (its own seed for French, with the common accents; English seeds unchanged), challenge links (an optional `w`), Fair Copy (20 French public-domain passages, checked against their Wikisource editions; bests per language; Bookworm for every passage in any one language) and word lists (from `fr.wikipedia.org`).
- **French web pages** under `/fr/` (How to play, For parents and teachers, Privacy, Accents), linked with `hreflang` and listed in the sitemap.
- The snapshot tour has `menu-fr`, `contents-accents`, `accent-intro`, `accent-help`, `type-case-accents` and `site-fr-accents` shots.

**Before release:** a native speaker reviews `fr.ts` and the French pages; Windows AltGr and US-International need a Windows tester.

### M34: Español (2.30.0)

| Spanish menus | Accents in the Contents, in Spanish |
|---|---|
| <img src="m34/menu-es.png" width="420" alt="The title menu in Spanish: Escritura libre, Página del día, Aprendiz, Copia en limpio, Escritorio, Pegatinas, Listas de palabras, Cómo jugar, Ajustes, Datos guardados and Acerca de, each with its Spanish shortcut letter"> | <img src="m34/contents-accents-es.png" width="420" alt="The Apprentice Contents page in Spanish: below the 27 chapters, an Acentos part with five chapters, ñ, á é, í ó ú, ü (with stars) and ¿ ¡ (open, no stars yet), and a Cómo escribir acentos link"> |
| Menus in Spanish, with tú and Spanish shortcut letters and keycaps. | Five Spanish accent chapters; the last teaches the opening marks ¿ ¡. |

| The ¿ ¡ chapter's card | The accent help card on the Spanish keyboard |
|---|---|
| <img src="m34/accent-intro-es.png" width="420" alt="The card opening Acentos 5: ¿ equals Mayús plus the key right of 0, and ¡ is that key alone, with an Empezar button"> | <img src="m34/accent-help-es.png" width="420" alt="The accent help card in Spanish on the Spanish (Spain) keyboard: ñ on its own key, the vowels with tildes as the ´ key then the letter, ü with Mayús and ´ then u, and ¿ ¡ right of 0"> |
| The same numbered keycaps as the French accents, now for punctuation too. | Every Spanish accent and mark, with the keys for the player's keyboard. |

<img src="m34/site-es-accents.png" width="420" alt="The Spanish web page Escribir acentos: a table of ñ, á é í ó ú, ü, ¿ and ¡ with their keys on the Spanish keyboard, then on a US keyboard on a Mac and on Windows or a Chromebook">

**New:**
- **Spanish menus** (`src/i18n/es.ts`, drafted for a native speaker to review on a shared review page), addressing players with *tú*; `es` follows the language system M33 built.
- **Spanish words:** 42,775 words ranked by FrequencyWords' OpenSubtitles 2018 counts (CC BY-SA 4.0), kept only where the RLA-ES Hunspell dictionary accepts them in lowercase (dropping names, English and typos; the dictionary is a build-time filter, not bundled), with a short hand-checked list of diminutives it misses. LDNOOBW's Spanish list plus a Spanish family-friendly filter and allow list. Navidad words; downloaded words from `es.wikipedia.org`.
- **Accent chapters ñ · á é · í ó ú · ü · ¿ ¡.** With ¿ or ¡ selected, questions and exclamations open with them (¿qué? ¡hola!); the ¿ ¡ chapter leans on them. The Letters + punctuation preset gets ¿ ¡; Letters + accents stays letters. A miss on ¿ or ¡ shows its keys, like an accent.
- **The Spanish Daily Page** includes ñ and every accent, not ¿ ¡; accents a keyboard can't type (á on AZERTY) are left out of the Daily Page and accent chapters there.
- **Fair Copy:** 21 Spanish public-domain passages (Cervantes, Calderón, Galdós, Bécquer, Darío, Martí, Clarín, Quiroga, Machado, Pombo, Samaniego), keeping ¿ ¡, copied from es.wikisource.org and checked word for word; only modern-spelling stretches are used.
- **Spanish web pages** under `/es/` (How to play, For parents and teachers, Privacy, Accents); the accents page is now made for any language, and every page links both other languages.
- The snapshot tour has `menu-es`, `contents-accents-es`, `accent-intro-es`, `accent-help-es` and `site-es-accents` shots.

**Before release:** a native speaker reviews `es.ts` and the Spanish pages (the game may ship first); a Latin American layout is a later layout file.

### M35–M36: Play together and Ink Race (2.32.0–2.33.0, beta)

| Play together | The countdown |
|---|---|
| <img src="m36/play-together.png" width="420" alt="The Play together dialog with a Beta badge: a note that it is new and still being tested, Host a game (invite up to 3 players) and Join a game (use the code from the host), and a line that the computers talk directly over the network and nothing goes to the internet"> | <img src="m36/race-countdown.png" width="420" alt="An Ink Race about to start: three lanes above the passage (Player 1 marked as you, Ada and Sam) with ink drops at the start and a red flag at the finish, the passage two ruled lines down in pale ink, a big red-pen 1 over the page and Get ready at the bottom"> |
| Host or join a game on the same Wi-Fi, with a Beta badge here and on the menu tile. | Every device counts down to the same moment. |

| Mid-race, a mistake to fix | The race card |
|---|---|
| <img src="m36/race.png" width="420" alt="Mid-race: the player's ink drop, ringed in red, is ahead of Ada and Sam; in the passage, raed is typed for read, with the wrong letters in red, a wavy underline and ae written above; the footer says Fix mistakes with Backspace to keep going, Esc leaves the race"> | <img src="m36/race-card.png" width="420" alt="The Race results card over the page: 1st Ada, 2nd Sam, 3rd Player 1 (you), each with an ink drop, WPM, accuracy and time, then Race again (Enter) and Back to the lobby (Esc); places are written in red pen by the finish flag"> |
| Progress stops at a mistake until it's fixed, so the first to finish wins. | Places, speed, accuracy and time; the host can race again. |

**New:**
- **Play together (M35, 2.32.0):** devices on the same network connect directly with WebRTC and no servers (no STUN or TURN, so nothing goes to the internet). Players swap a handshake code each way, cut down from the browser's 600–1,500 characters to about 130: as a link, pasted, or played as sound through a small FSK modem. A lobby of up to 4 with names, ink drops and ping.
- **Ink Race (M36, 2.33.0):** the host starts a race with a passage from their words language. Fair Copy's rules plus **mistakes must be fixed** (5 keys land in red, then Backspace), with a **track strip** of every racer's ink drop, a 3-2-1 countdown and a race card. Accents that aren't on a player's own keyboard can be typed plainly. Nothing is saved during the beta.
- `?race=demo` races bots; the snapshot tour has `play-together`, `race-countdown`, `race` and `race-card` shots.

**Changed:** the menu's bottom row has three small tiles (Play together, Saves, About).

### M37: Clear names, shorter words (2.35.0)

| The main menu | One tip, one line |
|---|---|
| <img src="m37/menu.png" width="420" alt="The main menu: a Play panel with Free Play and Daily Challenge, then a Learn panel with Learn to Type beside a Test panel with Speed Test, a dashed line, and Desk, Sticker book and the smaller tiles below"> | <img src="m37/briefing.png" width="420" alt="The New on this page card with a single tip: Drips, Type the letter on each drip before it crosses the red margin, with a Got it button; behind it the page heading reads Chapter 1, Page 1 of 3"> |
| Modes named for what you get out of them, in three tinted panels. | Cards keep to one line, and at most one a page. |

| Page headings |
|---|
| <img src="m37/play.png" width="420" alt="A Learn to Type page with f and j drips; the heading at the bottom of the page reads Chapter 1 of 27, Page 1 of 3"> |
| Every heading says how many pages the chapter has. |

**New:**
- **Plain mode names:** Apprentice is **Learn to Type**, Free Write is **Free Play**, the Daily Page is the **Daily Challenge** and Fair Copy is the **Speed Test**, under **Learn**, **Play** and **Test** headings, each group in its own tinted panel. French and Spanish get plain names too (*Apprendre à taper*, *Jeu libre*, *Défi du jour*, *Test de vitesse*; *Aprende a escribir*, *Juego libre*, *Reto diario*, *Test de velocidad*). The website pages, README and privacy page follow.
- **Continue** names the mode it goes back to.
- **Toast tips:** the multiplier, mistakes costing ink, winning ink back, the ink bottle, the Eraser and Blotting paper are taught by a one-line toast in the corner the first time they happen, without stopping play.

**Changed:**
- **Tips:** cards before a page are one line each and come one a page, only for things played differently (drips, the spacebar, Scrawlers, Run-ons, bosses and the three powers you press). Crimson, violet and ghost creatures are taught by the note on their guided first try ("Two words to beat").
- **Page headings** count pages: "Chapter 3 · Page 2 of 5" in Free Play, "Chapter 3 of 27 · Page 2 of 5" in Learn to Type, "Page 1 of 3" in the Daily Challenge.
- **Shortcut letters:** Learn to Type is L, the Daily Challenge D, the Speed Test T and the Desk E (French and Spanish keys changed to match their names).
- The snapshot tour finds mode tiles by `data-id`, since the Continue tile's text can now name a mode.

### M38: First-run onboarding (2.36.0)

| Step 1: name and ink | Step 2: your keyboard | Step 3: where to start |
|---|---|---|
| <img src="m38/welcome.png" width="280" alt="Step 1 of 3, Welcome to Inky Keys!: a name field with Player 1 as its placeholder, six ink drops to pick from with the blue-black one chosen, a Next button, and a line: Already play somewhere else? Open your transfer link here, or import a backup"> | <img src="m38/welcome-keyboard.png" width="280" alt="Step 2 of 3, Your keyboard: We guessed these from your browser, with US QWERTY chosen among five keyboard layouts and English among three words languages, and Back and Next buttons"> | <img src="m38/welcome-level.png" width="280" alt="Step 3 of 3, New to typing?: three big answers, I'm new to typing (Start with F and J in Learn to Type), I know my way around (Free Play with all the letters, on Relaxed) and I type quickly (Free Play with every key, on Normal), and a Back button"> |
| A name (or the default) and an ink colour. A backup can come in from here. | Guessed from the browser's language: a French one gets AZERTY and French words. | Picking an answer starts playing straight away. |

**New:**
- **A welcome for a brand-new browser** in place of a prefilled player: a name and ink, the keyboard and words language, then "New to typing?". **I'm new** starts Learn to Type at chapter 1 (the line names the keyboard's own first keys); **I know my way around** starts Free Play on all the letters, Relaxed; **I type quickly** starts Free Play on every key, Normal, without the drip and spacebar tips. Escape skips it and keeps the defaults.
- It only shows where there's no list of players and no save, so browsers from before players existed never see it, and a challenge, transfer or Play together link skips it for its own screen. The answers only set things the player can change later; the save format is unchanged.

**Changed:**
- A save is only written when something in it changed, so opening the game (or closing the tab) doesn't make a new browser look like it has played.
- The page heading is redrawn when a chapter's page count changes before the page starts (new keys can add a page).
- The snapshot tour takes the three welcome steps, then closes the welcome.

### M39: The margin and push-back (2.37.0)

| Crossing the margin, and sliding back |
|---|
| <img src="m39/margin.png" width="560" alt="A Free Play page: a drip carrying k straddles the red margin, half past it, with a red-pen note above saying Don't let it cross the red line! and an arrow down to it; in the middle of the page a Scrawler carrying paper, just after its first word, has a few small ink dabs trailing to its left as it slides back towards the right"> |
| A drip half over the line hasn't leaked yet, and carries the one-time margin note. The Scrawler (crimson, now on its second word) slides back, leaving a few dabs. |

**New:**
- **Creatures count only once they're all the way past the red margin**, not when they first touch it, and can still be typed while crossing.
- **Typing push-back:** every correct key holds the creature it lands on still for a moment (220, 150, 120 and 90 ms from Relaxed to Expert; half that for a boss, all of its parts together). Each key restarts the hold rather than adding to it, so typing faster than that keeps a creature in place. Nothing shakes.
- **Word knockback:** each word finished on a crimson or violet creature, before its last, slides it about 90 px back towards the right, easing out, with a few ink dabs left behind. It never goes off the page or into the creature behind it; with no room (the slowed first crimson creature is often still by the edge), the push becomes a hold as long as walking it back would take, up to 1.5 s.
- **The margin note:** the first creature ever to come close to the margin carries a red-pen note, "Don't let it cross the red line!".
- **No waiting on an empty page:** with no creature on the page, the next one comes within 0.4 s, whatever the page's usual gap.
- Every creature mode plays by these rules (Free Play, Learn to Type, the Daily Challenge). Tuning in `GAME_CONFIG.pushBack`, `marginNotePx` and `emptyPageSpawnMs`.

**Changed:** How to play and the README say "crosses the margin" and explain holding creatures back. The release notes say scores can run higher, so older bests may be easier to beat. The snapshot tour has a new `margin` shot.

### M40: Pacing ghost (2.38.0)

| The card offers the ghost | Racing it |
|---|---|
| <img src="m40/speed-test-card.png" width="420" alt="The Speed Test result card for a passage from Pride and Prejudice: 60 WPM, Your first best!, the five tiles, the slowest keys, and at the bottom three links: Try this one again (R), Race your ghost (G) and Main menu (M)"> | <img src="m40/speed-test-ghost.png" width="420" alt="The same passage again: the player's dark caret after 'a single man in' on the first line, and a pale caret with a small dot on top further on, on the second line after 'must be in'; top right reads 36 WPM, 0:20 and Ghost: 60 WPM, 41 letters ahead"> |
| **Race your ghost (G)** sits beside Try this one again. | The ghost glides at the run's pace; the HUD says how far ahead or behind it is. |

**New:**
- **A pacing ghost in the Speed Test**, like the record line in a swimming race. After a test, the result card offers **Race your ghost** (G): the same passage (or the same text, for a timed test) again, with a pale caret gliding along at your quickest pace on it so far. Only the run's time and length are kept, not its keystrokes, so the ghost moves steadily from your first key. The HUD reads e.g. "Ghost: 60 WPM · 41 letters ahead", and the card says whether you beat it.
- It isn't on the menu: the ghost is only offered once there's a run to race. A new passage starts without one, and nothing is saved (`core/ghost.ts`).

**Changed:** the snapshot tour ends with the Speed Test card and a ghost race (`speed-test-card`, `speed-test-ghost`), through the `?fairCopy=passage` dev link.

### M41: L-Ink parties (2.39.0, beta)

| L-Ink in the top bar | Adding a player |
|---|---|
| <img src="m41/menu.png" width="420" alt="The main menu: Writing as Player 1 and English at the top, and below them a new L-Ink button with two ink drops; the bottom row now has just Saves and About"> | <img src="m41/l-ink-add.png" width="420" alt="The L-Ink dialog while hosting: Adding player 1 of 3, Two scans: they scan your code, then you scan theirs; step 1, They scan this with their camera, over a large QR code with a No camera? Copy the link or code fold-out; step 2 beside it, Scan the code on their screen, with a Scan QR code button and a box to paste their code; Cancel and Close below"> |
| Play together leaves the tiles for a button beside the player and language; in a party it gets a badge counting the others (1–3). | The host adds one player at a time, the two scans side by side. |

**New:**
- **L-Ink parties.** Play together becomes L-Ink, opened from the top bar (P). The host starts a party and adds up to 3 guests one at a time: the guest scans the host's QR code (a phone's camera app opens its link), then the host scans the guest's answer with **Scan QR code**. Copying the link or code is the backup. Everyone sees the party list; guests can **Leave party** and the host can **Remove** a guest or **End party**.
- **The party lives in the tab, not the dialog.** Closing L-Ink keeps the party going, and the top-bar button gets a red badge with the number of other players. Reloading or closing the tab leaves it, telling the others straight away. A guest who's busy playing when the host starts a race sits it out instead of holding everyone up (milestone 42 lets them join when they're free).
- The party list carries a versioned `look` field for each player, for ink customization later (protocol version 3).

**Changed:** sound pairing is gone (the modem, its audio worklet and the microphone prompt), and the privacy pages no longer mention the microphone. The bottom row of the menu has two tiles, Saves and About. The snapshot tour's `play-together` shot is now `l-ink` and `l-ink-add`.

### M42: L-Ink, roam together (2.40.0, beta)

| What everyone's doing | Waiting for the busy ones | Asked to join |
|---|---|---|
| <img src="m42/l-ink-party.png" width="280" alt="The L-Ink party list hosted by Ada: Ada and Sam In the menu, Noor with a yellow Free Play · page 3 tag and Leo with a yellow Speed Test tag; below, Start when everyone's free and Start anyway, and the line Some players are busy. Wait for them, or start without them"> | <img src="m42/l-ink-waiting.png" width="280" alt="The same list, now with Waiting for Noor and Leo… in bold, the note They're asked to join when their page ends. The race starts once everyone's free, and Start anyway and Cancel buttons"> | <img src="m42/join-prompt.png" width="280" alt="A finished Learn to Type page card with three stars, and at the top of the screen a small panel: Race starting. Join? with Join (M) and Not now buttons"> |
| Each player's status; busy ones get a yellow tag. | **Start when everyone's free** waits, then starts by itself. | A busy guest is asked only when their page ends. |

**New:**
- **Guests stay in the party while they play on their own.** Each device reports what its player is doing (in the menu, playing which mode and page, or racing) whenever it changes, and the party list shows it for everyone.
- **The host's Start waits for busy players.** With someone busy, Start becomes **Start when everyone's free** (it waits, then starts the race the moment everyone's in the menu) or **Start anyway** (busy guests sit that race out).
- **"Race starting. Join?"** A guest who was busy while the host waited is asked quietly at the top of the screen, only between pages or on the Speed Test's card. Joining just goes to the menu, as M on those cards already does, and the waiting race picks them up. **Not now** holds until their next page ends.

**Changed:** the race card's "Back to the lobby" is "Back to the party". Protocol version 4 adds each player's status and the host's waiting message. The snapshot tour stages the party list with a stand-in host (a real party needs a second device), adding `l-ink-party`, `l-ink-waiting` and `join-prompt`.

### M43, part 1: Where runs end (2.41.0)

| Copy my runs |
|---|
| <img src="m43/save-data.png" width="420" alt="Manage saves with a new row above Erase all data: Helping test Inky Keys? Copy where your recent runs ended and send it to us. It stays on this device until you do. 0 runs so far, and a Copy my runs button"> |
| A new row in Manage saves. |

**New:**
- **A run log for the difficulty pass.** Each player's save keeps where their last 50 runs ended: the mode, difficulty, chapter and page, whether they ran out of ink, left or finished, their WPM and accuracy, the keys in play, the day and the game version. Leaving before typing a key doesn't count.
- **Copy my runs** in Manage saves copies it as plain text, with a short summary of where runs ran out of ink for each mode and difficulty, so testers can send it themselves. Nothing is sent automatically, and transfer links leave it out (save version 17, `core/runLog.ts`).

**Changed:** nothing in play yet. The retune itself (part 2) waits for testers' logs.

### M44: Buttons you can see, and pausing without Escape (2.42.0)

| Pause in the corner | A card's buttons | The Speed Test's card |
|---|---|---|
| <img src="m44/play.png" width="280" alt="A Learn to Type page being played, with a small outlined Pause button with a two-bar icon in the bottom-right corner"> | <img src="m44/page-done.png" width="280" alt="The Page 1 complete card with three stars and an A+; at the bottom a solid Next page (Enter) button with an arrow, and an outlined Main menu (M) button with a house"> | <img src="m44/speed-test-card.png" width="280" alt="The Speed Test card: a solid Next passage (Enter) button with an arrow and Try this one again (R) with a circling arrow on one row, Race your ghost (G) with a little ghost and Main menu (M) with a house on the next"> |
| **Pause** while playing (**Menu** in the Speed Test, **Leave** in a race). | Text links became buttons with icons; the Enter action is solid. | They wrap onto a second row when they don't fit. |

**New:**
- **Pausing without Escape**, for an iPad's Magic Keyboard and other keyboards with no Escape key: a button in the corner while typing, and **⌘.** (Ctrl+. off Apple devices) as Escape everywhere: pausing, resuming, leaving a race, closing any dialog.
- **Card actions are buttons.** Every card's text links (and its "Press Enter to…" line) are now outlined buttons, each with a small line icon for players still learning to read: an arrow for next, a circling arrow for try again, a house for the main menu, a ghost, a play triangle and a finish flag. The Enter action is drawn solid and comes first; the shortcut keys stay in the labels.

**Changed:** the out-of-ink card's "Retry chapter (R)" and "Press Enter to retry the chapter" are one button. How to play mentions the Pause button and ⌘. / Ctrl+.

### M46: Choose a passage (2.43.0)

| The Speed Test menu | Choose a passage | The Speed Test's card |
|---|---|---|
| <img src="m46/speed-test-menu.png" width="280" alt="The Speed Test menu in two tinted groups: One passage, with Random passage and Choose a passage; and Timed, with 30 seconds and 60 seconds"> | <img src="m46/speed-test-passages.png" width="280" alt="The Choose a passage page: a compact list, one row per passage with its title, author and word count; Pride and Prejudice shows a tick and its best in WPM, with a small ghost button beside it, and a round down arrow at the bottom of the list"> | <img src="m46/speed-test-card.png" width="280" alt="The Speed Test card for Pride and Prejudice: Next passage (Enter) and Try this one again (R) on one row, Choose a passage (C) with a list icon and Main menu (M) on the next"> |
| One passage (random or chosen), then the timed tests. | Every passage in your words language, with your best on each and a ghost button to race it. | Choose a passage takes the ghost button's place. |

**New:**
- **Choose a passage**, below the timed tests in the Speed Test menu and on the result card: a compact list with title, author and length for each passage, and a tick and your best once you've copied it out. A row plays its passage; one with a best has a small ghost button to race it. Bobbing arrows (from Settings) show there's more to scroll. A random passage is still the default.
- **Your best is kept on each passage** (save version 18), with its pace, and random passages race it as a ghost **by default**, so it's still there after closing the window. The 30 and 60 second tests race their saved best too.

**Changed:** the Speed Test menu is in two groups, **One passage** (Random passage, Choose a passage) and **Timed**. Random passages deal the ones you haven't copied out yet first. The card's **Race your ghost (G)** button is gone, since Try again (R) races your best already.

### M45: Playing together (2.44.0–2.46.0)

| Free Play together | A row for each player | The Speed Test together |
|---|---|---|
| <img src="m45/coop.png" width="280" alt="A Free Play page with two teammates: a team creature of three words on every other lane, battery, Drives and higher, each with a band in its owner's colour and an initial drop (P, A in teal, S in crimson) joined by a dotted thread; Ada's and Sam's small coloured pens stand in the margin beside the player's own"> | <img src="m45/coop-card.png" width="280" alt="The Out of ink card in co-op: a Team score box, then rows for Player 1 (you), Ada and Sam with their points, WPM, accuracy and creatures caught, and the line Your team's first best score!"> | <img src="m45/race.png" width="280" alt="A Speed Test together on Huckleberry Finn: no race track; Sam's crimson and Ada's teal carets, each with an initial on a small drop, glide through the text, with Ada and Sam listed in the top-right corner"> |
| Team creatures need everyone: each word wears its owner's band. | The team's score first, then everyone's own numbers. | Teammates are carets in the passage, for timed tests too. |

**New:**
- **Playing together from the main menu.** L-Ink only builds the party now; Free Play and the Speed Test carry a **1–4** badge with the L-Ink icon, and their menus offer **Solo** or **With party**. A busy guest gets the host's choice to wait or start anyway, from that menu (`party-start`).
- **Speed Test together** (2.44.0) replaces the race screen: one passage or a timed test, with everyone's caret gliding through the text about 200 ms behind real time, so it never jumps. Mistakes must be fixed, so a caret is always at its last right letter.
- **Free Play together** (2.45.0): everyone defends the same page with one ink well and the host's keys. Each player has their own pen, lock, combo and stats; a first letter skips a creature a teammate has, and a key beaten to one by a teammate costs nothing (the clash grace). **Team creatures** bring a word for each player, on every other lane, with a band in its owner's colour. No drip pages together, and bigger teams get bigger pages. The host runs the game; guests' letters ink in at once and are confirmed by the host's snapshots. Each player's own keys and ink count on their own save, and the team's best is kept on every device (save version 19).

**New in 2.46.0:** one-line tips the first time a team creature comes and the first time a teammate beats you to a creature, a Playing together section in How to play (and on the site's How to play pages), and team creatures and pages tuned for 2–4 players (`GAME_CONFIG.coop`).

**Changed:** the L-Ink dialog has no Start button. The race track strip is gone. Protocol version 6. The snapshot tour drops `l-ink-waiting` and adds `party-start`, `coop` (bot teammates at `?coop=demo`) and `coop-card`. *Inkwell Watch*, a four-sided arena, was planned for this milestone and dropped.

### M47: Player feedback round (2.47.0)

| Powers ready | The power wheel | Two tips before a page | The Speed Test's card |
|---|---|---|---|
| <img src="m47/powers.png" width="210" alt="A Free Play page with the HUD's powers as small line icons (a dome, a marker, a rocking blotter, two pen nibs, an eraser, a sheet), the ready ones underlined, and a red-pen note under them: Hold Enter for your powers, with an arrow up to the icons"> | <img src="m47/wheel.png" width="210" alt="The power wheel in the middle of a faded page: four round slots, each with an icon, its number on a key cap and its name (1 Paperweight at the top, 2 Highlighter, 3 Blotter highlighted in yellow at the bottom, 4 Pen Pals), and Blotter written in the centre"> | <img src="m47/briefing.png" width="210" alt="The New on this page card with two tips: Drips, and The spacebar, whose drip shows a wide drawn space bar"> | <img src="m47/speed-test-card.png" width="210" alt="The Speed Test card for Pride and Prejudice with Race your ghost (G) back beside Choose a passage (C)"> |
| Powers are icons; the note teaches the wheel until it's used. | Hold Enter: the game crawls, a number picks, letting go uses it. | Up to five cards a page; the space is a wide bar. | Race your ghost (G) is back: no ghost unless asked for. |

**New:**
- **The power wheel.** Powers have no keys of their own: hold Enter and a wheel opens in the middle of the page while the game runs at a tenth of its speed (not in co-op) and nothing can be typed. A power's number (1 Paperweight, 2 Highlighter, 3 Blotter, 4 Pen Pals) highlights it and letting go uses it; letting go with nothing picked, a tap or Escape cancels, so a stray Enter never spends the Blotter. A red-pen note, **Hold Enter for your powers**, points at the icons whenever a power is ready, until the wheel is first used.
- **Pen Pals**, a sixth power (chapter 22 or level 17): two helpers type with you for eight seconds, only on creatures a third of the way across the page, never one you've started, and their blots earn you nothing.
- **Steady WPM** in the Speed Test: the average of your last five runs of a kind, on the card and in the menu (save version 20).
- **Powers on or off** in Settings → Help & hints, per player: powers used from the wheel, and powers that work by themselves.
- A newly added player gets the welcome, from the keyboard step. Free Play and the Speed Test link to **L-Ink with Friends** (the menu button's new name) when you're not in a party.

**Changed:** the HUD shows each power as an icon instead of its name and key. Tab only lets go of the creature you're typing. The Speed Test's ghost is off unless asked for (the passage's ghost button, or Race your ghost (G) on the card), and its caret and lines glide. Up to five tip cards before a page, so the spacebar card is back on page 1, and the space on drips is a wide drawn bar. "a L-Ink party" throughout. The snapshot tour adds `powers` and `wheel`, and `speed-test-ghost` now races with G.

### M48: The Snob (2.55.0)

| The fifth difficulty | Its unlock | No second tries |
|---|---|---|
| <img src="m48/free-play-snob.png" width="280" alt="Free Play's difficulty picker with a fifth button below Expert, ticked and highlighted: The Snob, No powers. No second tries. Do try to keep up., on key 5"> | <img src="m48/snob-toast.png" width="280" alt="A Free Play page of drips with a toast in the bottom-left corner: Someone's been watching. The Snob is in Free Play now, above Expert."> | <img src="m48/snob-game-over.png" width="280" alt="The Out of ink card on The Snob: reached chapter 1, page 1, with the extra line The Snob doesn't do second tries, and the button Start a new notebook (Enter) where Retry chapter used to be"> |
| Only once unlocked; Expert players never see it before. | One line, at the next page or the menu. | A loss ends the notebook. |

**New:**
- **The Snob**, a hidden difficulty above Expert: faster and busier, more ink per wrong key, **no powers** (the HUD has no icons), **no Restart page**, and a lost page ends the notebook (its card offers a new one). Bosses don't slow down after losses. Solo Free Play only; a party plays it on Expert.
- **Unlocked by doing very well on Expert:** three chapters in a row from their first page, with nothing past the red line and words finished early. That's measured by **finish distance** (`src/core/finishDistance.ts`), how far a word had come when it was finished. The numbers are provisional (`GAME_CONFIG.snob.unlock`); a dev-only `?finish` readout shows it per page.
- A secret sticker, **The Snob's Nod**, and a hint on the site's How to play pages. Save version 24.

**Changed:** the snapshot tour adds `free-play-snob`, `snob-toast` and `snob-game-over`, and the co-op card step now runs the ink low so the page ends inside the script's 60 s limit.

### M50: A few lines (2.57.0)

| Between chapters | From Contents | A page | Its card |
|---|---|---|---|
| <img src="m50/few-lines-offer.png" width="210" alt="A card over the page: a writing hand, A few lines, Real sentences, made only from the keys you know., a Write it (Enter) button and a quiet Skip link"> | <img src="m50/contents-few-lines.png" width="210" alt="Learn to Type's Contents with a small pencil button below the stars on each finished chapter, and none on chapter 17, which is open but not finished"> | <img src="m50/few-lines.png" width="210" alt="The A few lines page: four short phrases, one per line, the first typed in ink, with a red-pen note after it saying Space: next line"> | <img src="m50/few-lines-card.png" width="210" alt="The card after a page: Beautifully written!, three stars, 77 letters typed, and a Back to Contents (Enter) button"> |
| After every third chapter from 10. | A pencil on every finished chapter. | One phrase a line; Enter works at a line end too. | Stars and ink, no speed. |

**New:**
- **A few lines** in Learn to Type: after every third chapter from the one that teaches space, a card offers a short page of real sentences made only of the keys learned so far, typed like the Speed Test with no clock or speed. Write it or Skip; nothing can be lost. The card shows Learn to Type's stars and the page earns ink.
- **Handmade phrases** in English, French and Spanish (`src/content/<lang>/phrases.ts`; French and Spanish await a native speaker's review), picked newest keys first. Each chapter has at least five different pages, and each visit shows the next (save version 26), so no phrase repeats until all have been shown.
- **A pencil on Contents** on every finished chapter that has enough phrases: A few lines with its keys any time.

**Changed:** the snapshot tour adds `few-lines-offer`, `contents-few-lines`, `few-lines` and `few-lines-card`. The beginner-study bot writes the pages; see `docs/beginner-study/2026-12-08-few-lines/findings.md`.

### M52: Letters in pairs (2.58.0)

| Contents | A few lines, with periods |
|---|---|
| <img src="m52/contents-few-lines.png" width="420" alt="Learn to Type's Contents with chapters 5 to 14: a ;, g h, e i, r u, c comma, x period, t y, each chapter teaching the same finger's key on both hands, with pencils on finished chapters 6 to 10"> | <img src="m52/few-lines.png" width="420" alt="The A few lines page after chapter 10: her dad likes fish., her hair is red., a girl fed a seal., she is here., each line ending in a period"> |
| 15 chapters, two keys each. | A period ends each line once it's learned. |

**New:**
- **Learn to Type in mirrored pairs:** 15 chapters instead of 27. F J, then space alone, then each chapter teaches the same finger's key on both hands: the rest of the home row, then the other letters with **comma and period** (by chapter 10). The order after the home row is picked for each **layout and words language** (15 orders, `src/content/layouts/courseOrders.ts`, from `npm run course:coverage -- --pairs --write`), so real words come sooner. On QWERTY with English: e i, r u, c ,, x ., t y, b n, w o, v m, q p z.
- **A few lines** every 2 chapters, with commas once learned and a period at each line's end.
- **Save version 27** carries players over by the keys they know: chapters, stars, A few lines visits and a Learn to Type key selection.

**Changed:** pacing and the chapters that bring in powers, creatures and run-ons roughly halved for the shorter course. The beginner study (`docs/beginner-study/2026-12-10-letter-pairs/findings.md`) has the average persona finishing in about 3 hours. The snapshot tour's A few lines shots now use chapter 10. How to play, About and the site pages describe two keys a chapter.

### M53: Part two (2.59.0)

| Contents | Capitals | A few lines, with Enter |
|---|---|---|
| <img src="m53/contents-part-two.png" width="280" alt="Learn to Type's Contents under a dashed heading Capitals, numbers and punctuation: chapter 16 Capitals, left hand, chapter 17 Capitals, right hand, then chapters 18 to 23 with new keys 4 7, 3 8, 2 9, 1 0, 5 6 and ? !"> | <img src="m53/chapter-intro-capitals.png" width="280" alt="Chapter 16 of 25's card: hold the right Shift with your right little finger, then type the letter with your left hand. The hands picture lights the left hand's capitals and rings the right Shift, with an arrow from the right little finger"> | <img src="m53/few-lines-enter.png" width="280" alt="The A few lines page after chapter 19: I am 7 and Meg is 8., 4 and 4 make 8., There are 3 hens., The bus comes at 3., each line but the last ending in a return arrow, the first typed in ink with a red note saying Enter: next line"> |
| Part two under its own heading. | The other hand's Shift, lit and ringed. | Enter ends each line from chapter 17. |

**New:**
- **Part two of Learn to Type,** chapters 16–25: capitals with each hand's Shift (16 and 17), the numbers in pairs (4 7, 3 8, 2 9, 1 0, 5 6), `? !`, `' " : -`, and a review chapter ending in a **second Finale** that finishes the course. The letters' Finale still comes at chapter 15. Save version 28 opens chapter 16 for players who finished the letters.
- **Part two's pages:** two drip pages and two word pages a chapter, at one level a step below the letters' Finale. Word pages bring numbers, quoted words, hyphenated pairs and words with an apostrophe once those keys are learned.
- **A few lines in part two:** after chapters 17, 19, 21 and 23, with Enter at each line's end, a capital at the start of each line, and new phrases with names, numbers and `? !` in each language.
- **Powers** go back to Hold Enter once numbers are keys (chapter 18's card says so).

**Changed:** the snapshot tour adds `contents-part-two`, `chapter-intro-capitals` and `few-lines-enter` (`-- <folder> partTwo` takes only these). The beginner-study bot presses Enter at line ends and plays past the letters' Finale; see `docs/beginner-study/2026-12-10-part-two/findings.md`. How to play, the site pages and README describe 25 chapters.

### M54: Units (2.60.0)

| Contents | A unit finished |
|---|---|
| <img src="m54/contents-units.png" width="420" alt="Learn to Type's Contents as six unit cards, each with a small coloured notebook cover and its number: 1 Home row, chapters 1 to 6, with 38 of 60 stars and its progress bar most of the way; 2 First reaches, 3 The rest of the letters, 4 Capitals and Enter, 5 Numbers and 6 Punctuation, locked"> | <img src="m54/unit-finished.png" width="420" alt="A card with a house sticker: Unit 1 finished! Home row: done. New sticker: Home Row. Next: unit 2, First reaches. A Go on button"> |
| Six units instead of one long list. | A sticker and the unit that comes next. |

**New:**
- **Units:** Learn to Type's 25 chapters in six short units: Home row (1–6), First reaches (7–10), The rest of the letters (11–15), Capitals and Enter (16–17), Numbers (18–22) and Punctuation (23–25). Contents lists the units, each with a small cover, its chapters, stars and a progress bar; opening one shows its chapters. "Notebook" still means a run.
- **Finishing a unit:** a card with the unit's sticker and the next unit, whose first chapter's card is titled with it. Five new stickers; the letters' unit keeps Graduate, and units 3 and 6 end on their Finale's card.

**Changed:** the snapshot tour adds `contents-units`, `contents-unit` and `unit-finished` (`-- <folder> units` takes only the units shots), and its chapter shots open a unit first. `contents-part-two` is now the Capitals and Enter unit. How to play, the site pages and README mention the units.

### M55: Pacing check-up (2.61.0)

| Contents | Another chapter opened |
|---|---|
| <img src="m55/contents-resume.png" width="420" alt="Unit 2, First reaches: Chapter 7 says New keys: e i · page 3 of 4 and has the focus; Chapter 8 is open; Chapters 9 and 10 are locked"> | <img src="m55/chapter-in-progress.png" width="420" alt="A card: Chapter 7 isn't finished. You were on page 3. Buttons: Carry on chapter 7, Start chapter 8, and Back"> |
| The chapter in progress shows its page and has the focus. | Opening a different chapter asks first. |

**New:**
- **Learn to Type keeps your place:** opening the chapter in progress from Contents carries on from its page, as Continue does. Opening another chapter while one is in progress asks first.
- **Word pages grow with comfort:** a word page cleared with three stars and no leaks lets the next one run a little faster (up to five steps); a leak or a lost page takes a step back.

**Changed:** a resumed Learn to Type page now starts with a full ink well (it started with whatever ink the last page left). The snapshot tour adds `contents-resume` and `chapter-in-progress` (`-- <folder> resume` takes only these).

### M56: Course loose ends (2.62.0)

| A locked chapter | Carbon Copy's card |
|---|---|
| <img src="m56/contents-locked-chapter.png" width="420" alt="Unit 2, First reaches: Chapters 7, 8 and 9 are open; Chapter 10 is locked and says Finish chapter 9 first"> | <img src="m56/briefing-carbon.png" width="420" alt="New on this page: Boss: Carbon Copy, with two pictures side by side, a creature showing the word copy and one showing four lines. The same word comes again and again. When a copy has only lines, type the word again!"> |
| The first locked chapter says which one to finish. | The word and its blank copy, side by side. |

**Changed:**
- **Locked chapters say what opens them:** the first locked chapter says "Finish chapter 9 first" instead of "Locked", and so does the first locked unit on Contents (`m56/contents-locked-unit.png`). The ones after it still say "Locked".
- **Carbon Copy's card shows it:** a word and a blank copy of it, and the words say a copy "has only lines" instead of "no letters". A card that includes Carbon Copy gives every picture the wider column, so the text lines up.

The snapshot tour adds `contents-locked-unit`, `contents-locked-chapter` and `briefing-carbon` (`-- <folder> looseEnds` takes only these). Both changes answer questions from milestone 55's kid persona walkthrough.

### M57: Hidden features (2.63.0)

| The menu's "Did you know?" | A chapter card's note |
|---|---|
| <img src="m57/menu-did-you-know.png" width="420" alt="The main menu; under the tiles a yellow line: Did you know? You can learn another keyboard layout, just for fun. Show me, and a small ×"> | <img src="m57/chapter-card-discovery.png" width="420" alt="Chapter 1 complete card with a yellow chip: Want a plainer game? Powers can be turned off. Buttons: Chapter 2 (Enter), Settings (S), Main menu (M)"> |
| One hidden feature, from what the player has done. | The end of a Hard or Expert chapter names one, once. |

| Learn another layout | The keyboard doesn't match |
|---|---|
| <img src="m57/another-layout.png" width="420" alt="Learn another layout: Dvorak picked, with Colemak, French AZERTY and Spanish; It gets a player of its own: Player 1 · Dvorak; steps to switch a Mac to it; My layout isn't here; buttons Make a player for it and Not now"> | <img src="m57/layout-mismatch.png" width="420" alt="Your computer is typing Dvorak. Inky Keys is set to US QWERTY. Switch your computer's keyboard to US QWERTY, or play with Dvorak. Buttons: Play with Dvorak, Keep US QWERTY"> |
| A player of its own, starting at chapter 1. | Spotted from the physical keys, once a visit. |

**New:**
- **"Did you know?"** under the main menu's tiles: turning powers off (after playing Hard or Expert), learning another layout (after Expert or the whole course), asking for a missing layout (after changing layout). Show me opens it; × puts it away.
- **A note on a chapter's end card**, at most one, each feature once: powers off after a Free Play chapter on Hard or Expert (Settings over the card), another layout after Expert or once the course is finished. S on the keyboard.
- **Learn another layout:** pick one, see how to switch the computer, and make a player for it ("Player 1 · Dvorak"), so the course starts again and the player's own progress stays.
- **The keyboard doesn't match:** six keys in a row that another layout explains pause the page and offer to play with it.
- **My layout isn't here,** under the layout lists in Settings, the welcome and the new card, opens a filled-in GitHub issue (a link only).

The snapshot tour adds `menu-did-you-know`, `another-layout`, `chapter-card-discovery` and `layout-mismatch` (`-- <folder> hidden` takes only these).

### M58: Player feedback (2.64.0)

| The menu asks, after a week | The course's last card |
|---|---|
| <img src="m58/menu-feedback-ask.png" width="420" alt="The main menu; under the tiles a yellow line: Enjoying Inky Keys? We'd love to hear what you think. Tell us, and a small ×"> | <img src="m58/course-end-ask.png" width="420" alt="Notebook complete! You've learned the whole keyboard. A yellow chip: Ask a grown-up to tell us what you think! Buttons: Main menu (Enter) and Tell us (T)"> |
| Once, after seven different days of play. | Learn to Type's end asks a grown-up. |

| Tell us what you think | The feedback page |
|---|---|
| <img src="m58/feedback-card.png" width="420" alt="Tell us what you think: Fill in a short form, Send us an email, Write a review on itch.io, Report a bug on GitHub. These open in your browser. The game itself sends nothing."> | <img src="m58/site-feedback.png" width="420" alt="The website's feedback page, for grown-ups, listing the same places"> |
| About's tile, and the menu's Tell us. | The website's page, written for grown-ups. |

**New:**
- **Tell us what you think** in About (it replaces "Ideas and bugs"): a short form, an email, a review on itch.io, or a bug on GitHub. All links: the game itself sends nothing.
- **A feedback page on the website**, linked from Parents and teachers, How to play and GitHub's issue chooser.
- **A gentle ask, twice at most:** on the course's last card (to a grown-up, opening the website's page) and on the main menu after seven different days of play, in the "Did you know?" line's place. Each asks once; none with tips off or in a L-Ink party.

The snapshot tour adds `menu-feedback-ask`, `feedback-card`, `course-end-ask` and `site-feedback` (`-- <folder> feedback` takes only these).

### M59: Seasons all year (2.65.0)

| Spring | Summer |
|---|---|
| <img src="m59/lineup-spring.png" width="420" alt="A word page in spring: a blossom branch and sprouts in the bottom-right corner, a few pink petals drifting, and a blossom beside one creature's eyes"> | <img src="m59/lineup-summer.png" width="420" alt="A word page in summer: the sun peeking in from the right edge, small glowing fireflies, and dark tinted sunglasses over one creature's eyes"> |
| Petals drift; one creature in three wears a blossom. | The sun, fireflies, and sunglasses over the eyes. |

| Autumn | Winter |
|---|---|
| <img src="m59/lineup-autumn.png" width="420" alt="A word page in autumn: a small pile of orange and gold leaves above the Pause button, a few leaves falling, and a leaf on one creature's head"> | <img src="m59/lineup-winter.png" width="420" alt="A word page in winter: snowflakes gathered in the corner above the Pause button, light snow falling, and a blue bobble knit hat on one creature"> |
| A few leaves fall. | Light snow and a knit hat. |

**New:**
- **A look for every day.** A season always applies (spring Mar 20, summer Jun 21, autumn Sep 22, winter Dec 21), a holiday covers it, and one-day days will cover both (`docs/HOLIDAYS.md`). Seasons stay quiet: a corner above the Pause button, a few drifting bits, and one creature in three dressed up. The scribe and the menu logo dress up too.
- **The first day of each season** dresses every creature, with its own touch: a big blossom, the sun rising in (`lineup-firstSummer`), one big leaf, more snow. A few words for the season join in, in English, French and Spanish.

**Changed:**
- Christmas ends on December 30, ready to hand over to New Year.
- With a French or Spanish menu, Thanksgiving's weeks show autumn instead of nothing.

The holiday part of the tour adds `menu-` and `lineup-` shots for spring, summer, autumn, winter and firstSummer (`-- <folder> holidays` takes only the holiday and season shots).

### M60: The Desk in tabs (2.66.0)

| Costume | Holidays |
|---|---|
| <img src="m60/desk-costume.png" width="420" alt="The Desk's Costume tab: the rank line and level bar above four tabs (Pen, Costume, Paper, Holidays), and the everyday hats: No hat, Beret, Bowler hat and Top hat"> | <img src="m60/desk-holidays.png" width="420" alt="The Desk's Holidays tab: the Wear the calendar switch, then one set per earned holiday, each with its hat and paper side by side"> |
| Everyday hats come with levels now. | One set per holiday, and Wear the calendar. |

| Sticker book |
|---|
| <img src="m60/stickers-holidays.png" width="420" alt="The sticker book's Holidays shelf as a calendar: two rows of six months, with Harvest Helper under November and Snow Scribe under December, and empty slots for the other months"> |
| The holidays shelf is a calendar. |

**New:**
- **Tabs on the Desk:** Pen (nibs and splatter ink), Costume, Paper and Holidays, like Settings, with the rank and level bar above them. The Desk opens on the tab you last used.
- **Three everyday hats** to earn with levels, so Costume isn't empty: a beret (level 3), a bowler (level 9) and a top hat (level 18).
- **The Holidays tab:** one set per earned holiday, in calendar order, its hat and paper side by side to wear on their own or together. Sets not earned yet fold into one line that says which comes next.
- **Wear the calendar** (on by default): the Nib wears each earned holiday's set while the holiday lasts, then goes back to your own picks. Costume and Paper say so while it's on.

**Changed:**
- Holiday hats and papers moved off the Pen, Costume and Paper lists, onto the Holidays tab.
- The sticker book shows its holiday stickers on a twelve-month calendar. Months whose holiday isn't out yet stay empty.

## Keeping this up to date

At the end of each milestone, run:

```bash
npm run snapshots -- m60
```

That writes a standard set of shots to `docs/progression/m60/` (keyboard-notice, welcome, welcome-keyboard, welcome-level, splash, menu, about, desk, desk-costume, players, settings, settings-layout, type-case-dvorak, chapter-intro-dvorak, type-case-azerty, type-case-spanish, menu-fr, contents-accents, accent-intro, accent-help, type-case-accents, menu-es, contents-accents-es, accent-intro-es, accent-help-es, how-to-play, how-to-play-bosses, l-ink, l-ink-add, l-ink-party, party-start, coop, coop-card, race-countdown, race, race-card, daily, stickers, challenge, practice, type-case, briefing, lineup, capitals, margin, powers, wheel, pause, contents, chapter-intro, play, page-done, join-prompt, speed-test-card, speed-test-ghost, speed-test-menu, speed-test-passages, free-play-snob, snob-toast, snob-game-over, few-lines-offer, contents-few-lines, few-lines, few-lines-card, contents-part-two, chapter-intro-capitals, few-lines-enter, contents-units, unit-finished, contents-unit, contents-resume, chapter-in-progress, contents-locked-unit, contents-locked-chapter, briefing-carbon, menu-did-you-know, another-layout, chapter-card-discovery, layout-mismatch, menu-feedback-ask, feedback-card, course-end-ask, and the holiday and season shots menu- and lineup- for thanksgiving, christmas, spring, summer, autumn, winter and firstSummer, then desk-holidays and stickers-holidays, then the web pages site-parents, site-how-to-play, site-feedback, site-fr-accents and site-es-accents). `npm run snapshots -- m60 holidays` takes only the holiday and season shots, `-- m60 fewLines` only A few lines, `-- m60 partTwo` only part two, `-- m60 units` only the units, `-- m60 resume` only the chapter in progress, `-- m60 looseEnds` only the locked hints and Carbon Copy's card, `-- m60 hidden` only the hidden features, and `-- m60 feedback` only the feedback asks. Then:

1. Run `npm run snapshots -- latest` too, so the "Latest" column matches.
2. Add a section under **Milestone by milestone** with one or two shots and what's **New** or **Changed**.
3. If the milestone visibly changes a screen in **Side by side**, add a column there. If it adds a new screen, add a step to `TOUR` in `scripts/snapshots.ts` so later milestones capture it as well.
4. Commit only the shots the page uses, to keep the repo small.

The script runs the Vite dev server and headless Chrome (set `CHROME_PATH` if Chrome isn't found) and needs Node 22 or later.
