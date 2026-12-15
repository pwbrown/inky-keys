# Next milestone

Claude Code session started 2026-12-08. 14 prompts, 8 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Let's start the next milestone

### ❓ Claude asked

- Milestone 48 (The Snob) shipped as 2.55.0, and REQUIREMENTS.md has no milestone 49 yet. Which of these parked items should milestone 49 be?
  - Slow learner's word pages
  - Reading pages in Learn to Type
  - Numbers and symbols chapters
  - Feedback and hidden features

**Answer:** Your questions have been answered: "Milestone 48 (The Snob) shipped as 2.55.0, and REQUIREMENTS.md has no milestone 49 yet. Which of these parked items should milestone 49 be?"="Slow learner's word pages". You can now continue with these answers in mind.

*Claude ran 8 commands.*

### 🤖 Claude

Milestone 49 is the slow learner's word pages. I've read how Learn to Type sets its pace and gone over the last study (`2026-12-07-full-ink`). Here's the plan, for your OK before I start.

**The problem.** Even with a full ink well, the slow learner loses about 4 in 5 first tries at word pages, most of them from chapter 16 on. Those pages send about 25 words a minute and the slow learner types 7–9 wpm. The pace easing we have (`paceEase`) only slows pages after lost pages, and it stops at half speed (`minScale: 0.5`). Half of 25 is still about 12, so the slow learner keeps losing pages.

**The fix: match word pages to the player's own speed.**
- **Measure the player's speed.** Learn to Type keeps a recent typing speed from the word pages a player finishes or loses: a rolling average, saved per player. That means a new `SaveData` field, `SAVE_VERSION` 25 and a migration.
- **Slow word pages to fit it.** On a Scrawler page, if the page would send words faster than about 1.2× that speed, the page clock slows to fit. This hooks into `pageEase` beside `bossEase` and `paceEase`, and goes as low as about 0.3. It only ever slows a page down, so faster players play the course as they do now.
- **Leave the rest alone.** Letter pages, bosses, Free Play and the Daily Page don't change. All the numbers (headroom, floor, how much of the average comes from recent pages) go in `GAME_CONFIG.apprentice`.
- **The usual work around it.** Unit tests in `src/core`, updates to the `CLAUDE.md` map and `ARCHITECTURE.md`, a requirements entry for milestone 49, and a release note for 2.56.0.

**Checking it.** I'll run `npm run beginner` with the usual options and compare against `2026-12-07-full-ink`:
- The slow learner's word-page first tries lost should fall well below 81%.
- The kid should improve a little.
- The quick persona's pace and stars should stay within noise.

If 0.3 isn't low enough for the slow learner, the fallback is to also allow fewer Scrawlers on screen in Learn to Type.

I'd work on `feat/m49-word-page-pace`.

Shall I go ahead with this plan?

*Quick reply: “Yes, go ahead”*

## 🧑 Prompt

> Try headroom 1.3

*Claude ran 6 commands.*

### 🤖 Claude

Headroom 1.3 brought almost no challenge back for the average and kid personas. It made things a little harder for the slow and quick personas.

| Persona | Word-page first tries lost (1.1 → 1.3) | Game overs in 4 h (1.1 → 1.3) | Before milestone 49 |
|---|---|---|---|
| slow | 8% → 13% | 3–7 → 7–10 | 81%, 32–33 |
| kid | 0% → 0% | 0 → 0 | 49%, 15–17 |
| average | 0% → 0% | 0 → 0 | 38%, 21–22 |
| quick | 0% → 4% | 6–12 → 12–20 | 34%, 22–25 |

- **Why average and kid don't notice:** their word pages would normally send about twice what they can type. At either headroom the pages slow a lot, and 18% more speed isn't enough to trouble them. They still get less than one creature past the red line per page.
- **Quick's extra game overs** are mostly on letter pages and bosses, which vary a lot between seeds. One seed finished the course in 196 minutes and the other in 170.
- **Getting further:** to make average and kid players lose some word pages, headroom would need to grow as a player clears pages comfortably. A single fixed number high enough for that would bring back losses for the slow learner.

I've left 1.3 in the code. The results are written up in `docs/beginner-study/2026-12-08-word-pace-13/findings.md`, the `2026-12-08-word-pace` findings point to it, and REQUIREMENTS describes 1.3 as the value that ships. `npm run check` passes. Nothing is committed yet.

Go back to 1.1 instead? It's the gentler choice: the slow learner loses 8% of first tries instead of 13%, for almost no challenge lost elsewhere.

## 🧑 Prompt

> Yes, use 1.1

*Claude ran 1 command.*

### 🤖 Claude

Headroom is back at 1.1. This is the setting the first study run (`2026-12-08-word-pace`) measured, so there's nothing new to test. `npm run check` and `npm run build` both pass.

I've updated the docs to match:
- **REQUIREMENTS:** 1.1 is the value that ships. 1.3 is listed as tried and dropped, with a note that more challenge for comfortable players would need a headroom that grows as they clear pages easily.
- **Findings for 1.3:** the `2026-12-08-word-pace-13` findings now end with the decision to stay at 1.1.
- **Memory:** the beginner-study note now says 1.1.

Milestone 49 (2.56.0) is ready on `feat/m49-word-page-pace`, with nothing committed yet. Committing will also run `npm run transcript` and include the public transcript, which I'll check for private details first.

Shall I commit it?

*Quick replies: “Yes, commit it” → “Merge and tag” → “Yes, push both”*

## 🧑 Prompt

> Let's start the next milestone

### ❓ Claude asked

- Milestone 49 (word pages at the player's speed) is out as 2.56.0. Which should milestone 50 be?
  - Reading pages in Learn to Type
  - Numbers and symbols chapters
  - Feedback and hidden features
  - Headroom that grows

**Answer:** Your questions have been answered: "Milestone 49 (word pages at the player's speed) is out as 2.56.0. Which should milestone 50 be?"="Reading pages in Learn to Type". You can now continue with these answers in mind.

### ❓ Claude asked

- Where should a reading page sit in Learn to Type? (It's a short lowercase passage typed in the Speed Test's view, made only from keys already learned, with no creatures and nothing to lose.)
  - Between chapters (Recommended)
  - A page inside a chapter
- Can a player skip a reading page?
  - Yes, with a quiet Skip (Recommended)
  - No, it's part of the course

**Answer:** Your questions have been answered: "Where should a reading page sit in Learn to Type? (It's a short lowercase passage typed in the Speed Test's view, made only from keys already learned, with no creatures and nothing to lose.)"="Between chapters (Recommended)", "Can a player skip a reading page?"="Yes, with a quiet Skip (Recommended)". You can now continue with these answers in mind.

*Claude ran 5 commands.*

### 🤖 Claude

Here's the plan for milestone 50, reading pages in Learn to Type. They'll sit between chapters and can be skipped, as you chose.

**What a player sees.** Every few chapters, once space is learned, a card appears after the boss is beaten: "A short read", with **Read it** (Enter) and a smaller **Skip**. The passage is 2–4 short lowercase phrases of about 60–120 letters, typed in the Speed Test's view. It has no timer, ghost or records, and nothing can be lost. The result shows stars on the same scale as other Learn to Type pages and earns ink. Then the next chapter starts as usual.

**The phrases**
- I'll write them by hand for each words language (`src/content/<lang>/readings.ts`), in the style of a first reading book: "a sad lad has a flask", "she hides her red skirt". They'll be plain lowercase letters and space, with no capitals or punctuation, because Learn to Type doesn't teach Shift.
- A reading page uses only phrases whose letters the player has already learned. This matters because the layouts teach letters in very different orders. On AZERTY, for example, `a` only comes in chapter 26, while Dvorak and Colemak give lots of vowels early.
- A chapter gets a reading page only if enough phrases fit its keys. A test checks that every layout and words language pair gets reading pages, and that every phrase passes the word filter.
- French and Spanish phrases will be drafts waiting for a native speaker's review, like the other translations.

**Built in three parts, as with The Snob**
- **50a:** the phrases, how they're picked, and how often reading pages appear, all in `src/core` with tests.
- **50b:** the reading page itself, reachable only through a dev link. I'll show you screenshots and wait for your feedback before any polish, as you prefer.
- **50c:** what's left:
  - wire it into the course flow, so Continue and Quit work at the card;
  - teach the beginner-study bot to read or skip, then run `npm run beginner` and compare with `2026-12-08-word-pace`;
  - add the release note, REQUIREMENTS section, docs and snapshots.

I'll work on `feat/m50-reading-pages`. If the reading result needs saving, that means a save version bump, which I'll decide in 50a.

Shall I start on 50a?

## 🧑 Prompt

> Yes, start 50a

*Claude changed 1 file, ran 23 commands.*

### 🤖 Claude

Part 50a is done on `feat/m50-reading-pages`, not committed. The reading phrases exist for all three words languages, and `src/core/reading.ts` picks each reading page's text from them and decides which chapters get one. `npm run check` (895 tests) and `npm run build` pass.

**Where reading pages come.** One may follow every third chapter from the space chapter, never the last: after chapters 10, 13, 16, 19, 22 and 25. A chapter gets one only if at least 6 phrases fit the keys learned so far. For each language on its home layout:

| Layout and language | Reading pages after chapters |
|---|---|
| QWERTY, English | 10, 13, 16, 19, 22, 25 |
| AZERTY, French | 13, 16, 19, 22, 25 |
| Spanish ISO, Spanish | 13, 16, 19, 22, 25 |

Every other layout and language pair gets at least 3. A test checks this coverage. It also checks that every phrase is plain lowercase words (ñ allowed in Spanish), uses only real words from the pack, passes the word filter, and never repeats a longer word on one page.

**Sample pages (English on QWERTY):**
- After chapter 10: "dad shall add a flag a lass had a salad lads dash dad has a flask"
- After chapter 16: "they ate fruit a dusty street rusty keys the sky is dark"
- After chapter 25: "a happy brown bear bubbles pop the fox jumps pass the bread please"

**What's in the change:**
- About 90 English, 85 French and 90 Spanish phrases in `src/content/<lang>/readings.ts`, loaded with each language pack.
- The settings in `GAME_CONFIG.apprentice.reading`.
- A REQUIREMENTS section for milestone 50, and the new files added to the folder maps.

There's no save change yet; whether reading results need saving will be decided in 50c. The French and Spanish phrases are drafts waiting for a native speaker's review. To avoid accents I kept to unaccented words, which makes some of them a little plain ("il fuit", "es de seda").

The early pages are thin on purpose. With only the home row and space, English can manage "a sad lad" sentences, but French and Spanish don't get a reading page until chapter 13.

Shall I start 50b, the reading page behind a dev link, with screenshots for you?

## 🧑 Prompt

> Start 50b

*Claude ran 33 commands, made 7 other tool calls.*

### 🤖 Claude

The 50b prototype works behind the dev link `?reading=N`, which opens the reading page that follows chapter N. The three screenshots above show the reading page after chapter 13, English on QWERTY. Nothing is committed yet.

1. **Offer card:** 📖 "A short read", "Type a few lines with the keys you know.", with **Read it (Enter)** and a quiet **Skip** link that Escape also picks.
2. **The page:** the Speed Test's page, headed "A short read". It shows no speed, clock or byline, only one line of help at the bottom: "Type the lines. Backspace fixes a mistake." Mistakes show in red, as in the Speed Test.
3. **Result card:** "Well read!", or "Beautifully read!" for three stars. It shows the stars on Learn to Type's beginner scale, how many letters were typed, and one button: **Next chapter (Enter)**.

Enter, Escape and Skip all work, with no console errors. `npm run check` and `npm run build` pass. The French and Spanish strings are drafts, and the star drawing is now shared with the game's page cards.

Things I'd like your eye on before 50c:
- **The page looks empty.** The text fills one line out of eleven. The phrases could sit lower, or the page could show a little picture or the scribe, to feel more like a book.
- **The corner button still says "Menu".** On a reading page it skips the reading, so it could read "Skip" instead.
- **Nothing is saved yet**, and no ink is given. That comes in 50c, along with wiring it into the course between chapters.

What would you like changed in how it looks?

## 🧑 Prompt

> Does it actually make sense to phrase this as a "read". I know I said that I was inspired by early readers concept, but this is still a typing game and this mode still kind of functions as a typing test. Do you think we should keep it as read or switch

### 🤖 Claude

I'd switch. "Read" describes what inspired the idea, not what the player does. They're typing lines out the whole time, and "Read it" on a button suggests they'll be shown something to look at. A child who presses it and then has to type may feel misled.

I'd also avoid "test", though. Learn to Type has worked hard to stop beginners feeling graded: stars instead of letter grades, nothing to lose. "Typing test" brings that pressure back, and it clashes with the Speed Test, which really is a test.

The game's own world already has the right words. The Speed Test came from **Fair Copy**: a scribe copying lines into a notebook. A page of real sentences between chapters fits that well. It sells what's new about it (real sentences made only from your keys) without promising reading or threatening a test.

Something like:

| Where | Now | Suggested |
|---|---|---|
| Offer card title | A short read | **A few lines** |
| Offer card line | Type a few lines with the keys you know. | Real sentences, made only from the keys you know. |
| Button | Read it (Enter) | **Write it (Enter)** |
| Page heading | A short read | **A few lines** |
| Result card | Well read! / Beautifully read! | **Nicely written!** / **Beautifully written!** |

The code would follow too: `reading.ts` becomes something like `lines.ts`, and the milestone becomes "Real sentences in Learn to Type". Renaming now is cheap, because nothing is committed or released yet.

Shall I switch to "A few lines", or do you prefer another name?

## 🧑 Prompt

> Yes, A few lines

*Claude ran 9 commands, made 2 other tool calls.*

### 🤖 Claude

It's now called "A few lines" everywhere. The new screenshots are above. Nothing is committed yet.

**What the player sees now**

| Where | English | French | Spanish |
|---|---|---|---|
| Offer card (✍️) | A few lines · "Real sentences, made only from the keys you know." | Quelques lignes · "De vraies phrases, rien qu'avec les touches que tu connais." | Unas líneas · "Frases de verdad, solo con las teclas que conoces." |
| Button | Write it (Enter) | Écrire (Entrée) | Escribir (Intro) |
| Result card | Nicely written! / Beautifully written! | Bien écrit ! / Très bien écrit ! | ¡Bien escrito! / ¡Muy bien escrito! |

**What changed in the code**
- **Renamed:** `src/core/reading.ts` is now `src/core/fewLines.ts`, with its test. The phrase files are `src/content/<lang>/phrases.ts`. The settings are `apprentice.fewLines`, and the strings are `fewLines.*`.
- **Dev link:** it's now `?fewLines=N`.
- **Docs:** the REQUIREMENTS section explains the name: it's named for writing, since the player types the whole time, and avoids "test" because Learn to Type avoids feeling graded. The folder maps are updated too.
- **One phrase removed:** the new name changed the random seed, which turned up "une rose rose". That phrase repeats a word on its own, so the no-repeats test caught it.

`npm run check` and `npm run build` pass, and the card and page work in the browser.

Two things from last time are still open:
- **The page looks empty:** the text fills one line of eleven.
- **The corner button says "Menu"**, though on this page it skips the lines.

Would you like me to change those, or go on to 50c?

## 🧑 Prompt

> Change those first

*Claude ran 10 commands, made 3 other tool calls.*

### 🤖 Claude

Both are changed (screenshot above). Nothing is committed yet.

- **Fuller page:** every page now shows **4 phrases, one per line**, each indented like a new paragraph. They're still typed with a space between, so no Enter is needed. A phrase too long for one line wraps onto the next line without the indent. Pages are capped at 140 letters.
- **Corner button:** it now says **Skip**, with an arrow. It skips the lines and carries on, as Escape does. In French it says "Passer", in Spanish "Saltar".

At first I raised the page length in letters instead. That gave early French and Spanish pages 6–8 tiny fragments ("la sal / el ala / …"), so I switched to a fixed number of lines. Now every page has four, from "le gris / les merles / il skie / le miel" in French after chapter 13 to "a big box of books / the fox jumps / …" in English after chapter 25. Early French and Spanish pages are short, but they look like a page now.

The tests now check that every page has exactly 4 phrases. `npm run check` and `npm run build` pass, and REQUIREMENTS describes the new layout.

The text still uses only the top four of eleven lines. With four short phrases, I think that reads as a page rather than as empty space.

Shall I go on to 50c: wiring A few lines into the course between chapters, saving its stars and ink, teaching the study bot to handle it, and the release?

## 🧑 Prompt

> And either in this part of the milestone or in a future, I want to make sure there there are at least several different practice sentence for each chapter past where this mode is introduced. Ideally we'd have a way for someone to "practice" different phrases each time they come back to that same practice session. Maybe 5 unique sentences? Also I'm debating how this should visually look when selecting a chapter, because right now the list for Learn to Type is just a list of chapters, but I wonder if the player should be able to access that typing practice from the same list maybe as a practice button or some sort of sentence/letter icon button. Give me some suggestions. Basically clicking the chapter item would take them to the full chapter, but there would be another button to practice writing sentences with letters up to those keys. This button wouldn't be visible until after the chapter has been completed.

---

*The conversation grew too long here, so Claude Code summarized the earlier part and carried on from the summary.*

---

*Claude ran 2 commands, made 4 other tool calls.*

### 🤖 Claude

The drawing shows three layouts. I'd go with A: a small pencil button in the corner of each finished chapter card.

## More sentences for each chapter

You suggested five different sessions. A session is 4 phrases, so that needs about **20 phrases that fit each chapter's keys**. Today the early chapters fall short:

| Words language and layout | Fitting phrases, chapters 10–12 | Fitting phrases, chapters 13–16 | Fitting phrases from chapter 17 |
|---|---|---|---|
| English on QWERTY | 13–14 | 26–39 | 45+ |
| French on AZERTY | 0–4 | 7–14 | 24+ |
| Spanish on ISO | 5–12 | 12–13 | 20+ |

Dvorak, Colemak and Spanish on AZERTY are thinner still. On French AZERTY, chapter 10's keys include no vowels at all, so no real sentence can be written there yet.

My suggestion:
- **Grow the phrase lists** until every chapter has 20 fitting phrases. Most of the new ones would go to the early chapters and to AZERTY.
- **Add a test** that fails if any chapter with A few lines has fewer than 20.
- **Show A few lines only where 20 phrases fit**, so a chapter like French AZERTY's 10th simply doesn't offer it.
- **Rotate with a visit count.** Keep a count of visits per chapter in the save. Each visit takes the next 4 phrases in a fixed order, still with the newest keys first. That guarantees 5 different pages before any phrase comes back, then it starts over. The count is a small new save field, so it needs a save version bump.

Remembering every phrase a player has seen would also work, but it's heavier and I don't think it's worth it.

## The Contents list

**A. Corner pencil button (recommended).**
- Clicking the card still opens the chapter.
- The small pencil button opens A few lines with the keys up to that chapter.
- It appears only on finished chapters that have enough phrases.
- It's keyboard-reachable, with a spoken label like "Practise a few lines with keys up to chapter 12".
- It adds no text, so the grid stays calm.

**B. Strip under the stars.** It's clearer to a first-timer because it says "A few lines". But it makes every finished card taller, and a 2-column grid of 27 chapters gets long.

**C. Its own tab.** This is the tidiest split, and it could show "3 of 5 pages written". But it hides practice one step away from the chapter it belongs to, which is the opposite of what you described.

With A, a "Practise a few lines" tooltip can teach the icon the first time it appears, which handles A's one weak point.

The between-chapter offer would stay every 3rd chapter. The button would cover every finished chapter, which is another reason every chapter needs the 20 phrases.

## Where it fits

50c is already big: wiring A few lines into the course, saving stars, the beginner bot, the release and the snapshots. I'd make it:
- **50c:** the course wiring, plus the phrase growth and rotation, since replays already need the variety.
- **50d:** the Contents button.

Should I fold the phrase growth and rotation into 50c and add the Contents button as 50d?

## 🧑 Prompt

> Yes, that split

*Claude ran 3 commands.*

### 🤖 Claude

I've written the new split into the "A few lines" section of [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md):

- **Five different pages per chapter:**
  - A chapter offers A few lines only if at least 20 phrases fit its keys. A test will check that minimum.
  - The save will keep a visit count per chapter. Each visit takes the next 4 phrases in a fixed order, so you get 5 different pages before any phrase comes back.
- **Pencil button on Contents:** a finished chapter with enough phrases shows the pencil in its card's corner. Clicking the card still opens the chapter.
- **50c:**
  - wire A few lines into the course, with Continue and Quit on the result card;
  - grow the phrase lists to 20 per chapter, and add the test;
  - add the rotation, which needs a save version bump;
  - teach the beginner-study bot to write or skip.
- **50d:** the Contents button, then the release, docs and snapshots for the milestone.

I also updated my memory notes with the plan.

Should I start 50c?

## 🧑 Prompt

> Start 50c

*Claude changed 1 file, ran 63 commands, made 14 other tool calls.*

### 🤖 Claude

50c is built and the beginner study's rerun is clean. `npm run check` (898 tests) and `npm run build` pass. Nothing is committed yet.

**Study results**, compared with the last one (2026-12-08-word-pace):
- **It adds a few minutes, more for slower players.** Each A few lines page takes the quick persona about a minute. The average persona takes 1.5–3 minutes and the slow persona 3–6 minutes, with the longest page after chapter 13.
- **The average persona no longer quite finishes the course in 4 hours.** The kid and slow personas reach about the same chapter as before, one fewer in two of the four runs.
- **The quick persona took about 20 minutes longer.** That's mostly extra boss tries at the Finale, which vary from run to run; A few lines itself took about 7 minutes of it.
- **Accuracy is about the same as on the course's ordinary pages.** So the page isn't harder, just a longer stretch at once. Most beginners will see one or two stars.
- **Quitting at a chapter's last card skips the offer for good.** Both kid runs ended a sitting on that card and so missed the page after chapter 16. The Contents pencil in 50d will be the way back.

The write-up is in [findings.md](docs/beginner-study/2026-12-08-few-lines/findings.md). It notes one possible tweak I haven't made: shorter pages for the first offers, if 4–6 minutes is too long for a slow learner.

Should I shorten the first A few lines pages, or leave them as they are and go on to 50d?

## 🧑 Prompt

> Go on to 50d

*Claude changed 1 file, ran 35 commands, made 16 other tool calls.*

### 🤖 Claude

The Contents pencil works, and I've sent you two screenshots: the Contents list with pencils, and the card after a practice page. Before the release steps, I'd like your eye on the look.

- **Where it shows:** every finished chapter from chapter 10 that has 5 different pages gets a small pencil button below its stars. Finished means the next chapter is open, or the course is done. In the screenshot that's chapters 10–16; chapter 17 is open but not finished, so it has none.
- **What it opens:** the pencil goes straight to the page, with no offer card. The corner button says **Back**, and the card says **Back to Contents (Enter)**.
- **Visits:** practice shares the visit count with the between-chapter offer. Practising chapter 13 showed the next page after the one I'd written earlier, and the count went to 2.
- **Leaving early:** Escape or Back returns to Contents and doesn't count a visit.
- **Accessibility:** the spoken label is "Practise a few lines with the keys up to chapter N". It's also the hover tooltip, in English, French and Spanish.
- **Narrow screens:** the single-column layout holds up.
- **Code changes:**
  - The between-chapter offer now checks the every-third-chapter rule itself, and the page-writing is shared by the offer and the pencil.
  - There's a new pencil icon, `fewLines`, drawn in the same style as the other menu icons.
- **A slip I fixed:** I accidentally ran prettier, which isn't part of this project, on `src/render/fairCopyView.ts`. I restored its formatting with a 3-way merge against the last commit. The only differences left are the A few lines changes.

`npm run check` passes with 899 tests. What's left for 50d is the release entry, the version bump, the m50 and latest snapshots, and the progression notes.

Does the pencil look right, or should I change it before the release steps?

## 🧑 Prompt

> Ok one thing is that when writing the lines it is not obvious how to get to the next line. I discovered that pressing space takes me to the next line, but I had to first try and fail with the enter key which seemed more obvious. I think there should be some sort of tip to indicate which button should be pressed. I think using space is fine as a way to get to the next line, but maybe at some point it should transition to the enter key once it has been introduced

*Claude ran 10 commands, made 7 other tool calls.*

### 🤖 Claude

Getting to the next line is now clear, and Enter works too. I tried both in the browser, and `npm run check` passes with 899 tests.

- **The tip:** once a line's last word is typed, a red-pen note with an arrow appears after the word: "Space: next line". It's the same kind of note the Speed Test already uses for "Press Enter" between passages, and it goes away as soon as you move on. French and Spanish have it too.
- **Enter works at a line end:** pressing Enter there counts as the space, so it moves you to the next line without a mistake. I tried it: Enter after "a red fish slides" added the space and counted no error. Enter in the middle of a line is still a mistake, as on the Speed Test.
- **Switching to Enter later:** Learn to Type doesn't teach Enter yet, so for now both keys work and the note says Space. If a later chapter teaches Enter (the numbers and symbols idea), line ends could ask for Enter from then on. I noted that in the requirements.

I've sent a screenshot of the note. Should I go ahead with the release steps for 50d (release note, version bump, snapshots)?

*Quick replies: “Yep go ahead” → “Yes, commit it” → “Merge and tag” → “Yes, push both”*
