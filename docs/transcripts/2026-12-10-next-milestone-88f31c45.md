# Next milestone

Claude Code session started 2026-12-10. 12 prompts, 2 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> start the next milestone

### ❓ Claude asked

- Milestone 50 (A few lines, 2.57.0) was the last one planned in docs/REQUIREMENTS.md, and nothing is lined up for 51. Which of your parked ideas should milestone 51 be?
  - Numbers and symbols
  - Promote hidden features
  - Player feedback
  - Word-page headroom

**Answer:** Your questions have been answered: "Milestone 50 (A few lines, 2.57.0) was the last one planned in docs/REQUIREMENTS.md, and nothing is lined up for 51. Which of your parked ideas should milestone 51 be?"="Numbers and symbols". You can now continue with these answers in mind.

### ❓ Claude asked

- Learn to Type has 27 letter chapters and ends with the Finale boss. Where should the new number and symbol chapters go?
  - Extra part after Finale (Recommended)
  - Before the Finale
- How many digits should each number chapter teach?
  - Two per chapter, by finger (Recommended)
  - One per chapter
- Most symbols (! ? : " and others) need Shift, and so do digits on AZERTY. Learn to Type doesn't teach Shift yet. How should that work?
  - Teach Shift with capitals first (Recommended)
  - Unshifted symbols only
  - Shift tip inside symbol chapters
- Which symbols should the symbol chapters cover?
  - Common punctuation (Recommended)
  - Punctuation plus a few more
  - The whole number row

**Answer:** The user doesn't want to proceed with this tool use. The tool use was rejected (eg. if it was a file edit, the new_string was NOT written to the file). To tell you how to proceed, the user said:
> [From the app, not the user: a chat message closed these questions before their answers were submitted, nothing was refused. Chosen on the card so far: {"Learn to Type has 27 letter chapters and ends with the Finale boss. Where should the new number and symbol chapters go?":"Extra part after Finale (Recommended)","How many digits should each number chapter teach?":"Two per chapter, by finger (Recommended)"}. The user's message follows this result. If you do not see it yet, end your turn now; it will start your next turn. Go by that message, and by these choices where it says nothing else. Do not ask the same questions again.]

*Claude ran 9 commands.*

## 🧑 Sent while Claude was working

> Hmmm maybe we need to pause and reevaluate the overal structure of the course. I didn't realize we also weren't teaching capital letters or shift at all. Could you instead change this milestone to be a reevaluation of the course structure.
>
> What i'd like is for you to research a number of popular free or paid typing courses and try to analyze the progression that they use to teach typing. Start just in qwerty but we may also need bespoke progressions depending on the language or keyboard layout

*Claude changed 3 files, ran 15 commands, made 14 other tool calls.*

### 🤖 Claude

Milestone 51 is now a review of the whole course. The write-up is [docs/course-review/README.md](docs/course-review/README.md), on a new branch, `feat/m51-course-review`.

**What I looked at:** the lesson lists of TypingClub, Typing.com, Ratatype, AgileFingers, How To Type, GNU Typist and Typing.academy, plus keybr, which adds letters as you get faster. The paid tutors (TypingMaster, Typesy, Mavis Beacon) don't publish their lesson order, and the BBC Dance Mat Typing page couldn't be read.

**What most courses do differently from us:**
- **Space comes almost at once.** TypingClub teaches it in lesson 3 and Typing.com in lesson 1. We teach it in chapter 10.
- **Two or three keys a lesson,** usually the same finger on each hand (r u, e i). We teach one key per chapter, so we have 27 letter chapters where they have 11 to 15 groups of keys.
- **Period and comma come with the letters,** so the first sentences can end properly. Enter comes in with the letters or with punctuation.
- **Then Shift, numbers and symbols, in that order.** Capitals are taught with the Shift on the other hand. Numbers go in finger pairs: TypingClub uses 4 7, 3 8, 2 9, 1 0, 5 6. Rare symbols come last, or are left optional.

**How our course compares:** I added `npm run course:coverage` ([scripts/course-coverage.ts](scripts/course-coverage.ts)). It counts how many common words a player can type after each chapter, and compares that with an order that teaches the most useful letters first after space:
- **QWERTY:** under 20% of common words can be typed before chapter 18. n comes 19th, and p comes 25th. The other order reaches half the common words about two chapters sooner.
- **AZERTY:** `a` is taught in chapter 25, and before it only about a third of common French words can be typed. Spanish ISO copies QWERTY's order and puts the rare ñ on the home row.
- **Dvorak and Colemak:** already fine, because their home rows hold the common letters.
- **Bespoke orders:** a separate order for each layout and language makes sense, and AZERTY's digits need Shift, so Shift has to come before numbers. The two choices you made before the switch fit what other courses do: the new chapters go after the Finale, and digits come two a chapter.

I also added milestone 51 to [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) and the new script to [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). `npm run check` and `npm run build` pass. Nothing is committed yet.

The review ends with five questions that decide what gets built next:
1. One key per chapter or two?
2. Teach space straight after f j?
3. Give each layout and language its own letter order? This needs a save migration, because stars and progress are kept by chapter number.
4. Add period and comma to the letters?
5. What should the part after the Finale cover?

Should the letter chapters teach two keys each, mirrored across the hands like most courses, or stay at one key each?

## 🧑 Prompt

> Two keys, mirrored

*Claude ran 2 commands.*

### 🤖 Claude

I've recorded it: letter chapters will teach two keys each, the same finger on both hands (r u, e i). It's in the review's new Decisions section, in [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) and in my notes for this milestone.

The decision raises two points for later:
- **Pacing:** the beginner study was tuned on one key per chapter, so it needs a new run once the new chapters are built.
- **Keys without a partner:** some keys have no match on the other hand. On QWERTY these are the left index finger's extra keys and the leftover pinky keys. They'll need a rule, such as pairing them with the next useful key or giving them a chapter of their own.

This also changes question 3. If each layout and language gets its own order, it would order pairs rather than single letters, so the coverage script would need a pairs mode.

Next is question 2. I'd say yes: TypingClub and Typing.com both bring in space with the first keys. Word targets don't need it, but A few lines and Run-ons can't start until it's learned.

Should space be taught in the first chapters, straight after f j?

## 🧑 Prompt

> Yes, space early

*Claude ran 1 command.*

### 🤖 Claude

I've recorded it in the review, the requirements and my milestone notes. Space now comes straight after f j. Whether it shares chapter 1 with them (as Typing.com does) or gets the next chapter (as TypingClub does) can wait until we build it. A few lines and Run-ons can then start much sooner. The constant that marks the space chapter, the rule for when A few lines appears, and the early chapter plans all shift with it.

Next is question 3: should each layout and language get its own letter order? I'd say yes, with one limit. Keep the home-row pairs first so players start from a fixed hand position. After that, rank the other mirrored pairs by how many common words they unlock for that layout and words language. I'd generate the order with a script, then store it as handmade data so we can still tune it. AZERTY and Spanish ISO gain the most. Players already partway through the course would need a save migration, because their progress would be carried over by the keys they already know.

Should each layout and words language get its own letter order, with the home row first and the other pairs ranked by the common words they unlock?

## 🧑 Prompt

> Yes, own orders

*Claude ran 2 commands.*

### 🤖 Claude

I've recorded it in the review, the requirements and my milestone notes. Each layout and words language gets its own letter order. The home-row pairs come first, then the other mirrored pairs, ranked by how many common words they unlock. A script works out the order, and we store it as data we can still tune.

One thing is left for when we build it. A player can choose any words language on any layout, so there are 15 combinations. We could give every combination its own order, or give only each language's home layout one and let the rest fall back to that layout's English order. Either way, players partway through the course need their saves carried over.

Next is question 4: should period and comma come with the letters? I'd say yes. Every course with a public lesson list teaches them there, and they let A few lines use real sentences. I checked the layouts, and there's one exception:
- **No Shift needed:** period and comma are plain keys on QWERTY, Dvorak, Colemak and Spanish ISO.
- **AZERTY:** comma is a plain key, and the course already teaches it, but period needs Shift. AZERTY's period would wait for the Shift chapters after the Finale.
- **Capitals:** sentences would still start lowercase until Shift is taught.

Should period and comma be taught with the letters, except AZERTY's period, which would wait for Shift?

## 🧑 Prompt

> Yes, with letters

*Claude ran 1 command.*

### 🤖 Claude

I've recorded it. Period and comma come with the letters on every layout where they're plain keys. AZERTY's period waits for Shift. Once this is built, A few lines can end its phrases with a period and use commas. Sentences still start lowercase until Shift is taught.

One related point is noted for when we build it. A few other non-letter keys sit among the letters: `;` on QWERTY and Colemak, and `-` on Dvorak's home row. Each needs a chapter, either with the letters or later with punctuation.

That leaves question 5: what the part after the Finale covers. My suggestion, in order:
1. **Shift and capitals:** using the Shift on the other hand, in the same pairs as the letters. AZERTY's period comes here.
2. **Enter:** A few lines' line ends would then ask for it instead of taking it as a space.
3. **Numbers:** in finger pairs, 4 7, 3 8, 2 9, 1 0, 5 6. While these chapters run, powers can't use the number keys, so players hold Enter to use them.
4. **Sentence punctuation:** ? ! ' " : - and similar.
5. **Rarer symbols** (such as [ ] { } \ | ~ `): left to Free Play, which already has symbol pages.

Should the part after the Finale cover Shift and capitals, Enter, numbers and sentence punctuation, and leave the rarer symbols to Free Play?

## 🧑 Prompt

> How do those other courses handle introducing shift, numbers, and other symbols?

### 🤖 Claude

They mostly agree on the order (letters, then Shift, then numbers, then symbols) but differ in how they pace it. This comes from the lesson lists I gathered earlier.

**Shift and capitals**
- **When:** almost always after all the letters. Typing.com teaches it in lesson 20 of 29, How To Type in lesson 4 of 7 (right after the three letter rows), and TypingClub in lesson 138, after a speed level on the letters. Ratatype's adult course teaches it after a first numbers lesson.
- **How:** everyone teaches the Shift on the opposite hand: the left Shift for right-hand letters, and the reverse. GNU Typist states it directly: the `;` finger presses the right Shift for left-hand letters.
- **Pacing:** TypingClub goes through capitals in the same mirrored pairs as the letters (F J, D K, S L…, with A and `:`, C and `?`). That's 54 lessons, the most thorough. Typing.com and How To Type use a single lesson. AgileFingers is the exception: it adds a "review with Shift" lesson after each row instead of a separate block.
- **Skipping it:** Typing.com's kindergarten course accepts a letter typed with or without Shift, so young children never need it. Typing.academy treats capitals as a setting (from none up to 50% of words).

**Numbers**
- **When:** after Shift in Typing.com, How To Type and TypingClub. Ratatype's adult course teaches them before Shift.
- **How:** by finger. TypingClub's order is 4 7, 3 8, 2 9, 1 0, 5 6. The index fingers come first because they're closest to home. 5 and 6 come last because they're the awkward stretch. How To Type also goes by finger, in one lesson.
- **Pacing:** TypingClub spends 30 lessons on numbers. Each pair gets a lesson, a review and a practice, followed by "travel" drills that move between the number row and home (4 5, 3 2, 1 5…), left-hand and right-hand drills, and a game. AgileFingers does all ten digits in a single lesson. Ratatype mixes the numbers with short words ("learn a pair, then type them among words").

**Symbols**
- **Sentence punctuation first.** How To Type has a punctuation lesson (. , ; : ' " ? ! - and Return) before its symbols lesson. Typing.com has two punctuation lessons and doesn't name any other symbols.
- **TypingClub uses two blocks, far apart.** The first block covers the shifted number row in pairs ($ &, # *, @ (, ! ), % ^). It comes about 70 lessons after the numbers, and finishes with travel drills for each symbol. The second block covers the rest (~ `, ' ", - =, _ +, [ ], { }, \ |, < >). It comes after another speed level, and finishes with reviews of the symbols with and without Shift.
- **AgileFingers groups symbols by kind:** / ? : ' " in one lesson, brackets in another, ` ~ ! - _ + = in a third, and the shifted number row in a fourth.
- **The rarest symbols come very late or not at all.** Ratatype's beginner course stops at comma and period. Typing.com never names brackets or backslash.

**Patterns that matter for us**
- **Shift reuses the letter pairs.** We've chosen mirrored pairs, so Shift chapters could follow the same pairs (TypingClub's way) or be one or two chapters (Typing.com's way). One or two chapters would keep the part after the Finale short.
- **Speed work comes between the blocks.** TypingClub puts passages and speed goals between Shift, numbers and symbols. In our game, Free Play and A few lines could play that role.
- **Travel drills** (moving one finger between the number row and home) are the usual number drill. Our letter pages could do something similar with mixed digits.
- **Enter gets little attention anywhere.** It's taught with Z, or with punctuation, and never as a block of its own.

Sources: [TypingClub](https://www.typingclub.com/student/course/3), [Typing.com](https://www.typing.com/curriculum/keyboarding), [Typing.com kindergarten](https://www.typing.com/whats-new/1785421821/meet-the-new-kindergarten-and-1st-grade-typing-curriculum), [How To Type](https://www.how-to-type.com/for-teachers/), [AgileFingers](https://agilefingers.com/lessons), [Ratatype](https://www.ratatype.com/faq/ratatype-curriculum/), [GNU Typist](https://cgit.git.savannah.gnu.org/cgit/gtypist.git/plain/lessons/q.typ), [Typing.academy](https://www.typing.academy/typing-tutor/lessons).

Should the Shift chapters reuse the letter pairs, as TypingClub does, or be one or two chapters, as Typing.com does?

## 🧑 Prompt

> One or two chapters

*Claude ran 1 command.*

### 🤖 Claude

I've recorded it in the review, the requirements and my milestone notes. In the part after the Finale, Shift and capitals take one or two chapters, using the Shift on the other hand, as every course teaches. AZERTY's period comes with them.

For numbers, you picked two digits per chapter by finger before we switched to this review. That's 4 7, 3 8, 2 9, 1 0, 5 6, the same order as TypingClub, so I've left it as the plan. What's still open is everything else after the Finale:
- **Enter:** other courses give it little time, usually alongside other keys. It could share a chapter with Shift or with punctuation. A few lines' line ends would then ask for it.
- **Sentence punctuation:** ? ! ' " : - in one or two chapters, after the numbers, as How To Type and Typing.com do.
- **Rarer symbols** (such as [ ] { } \ | ~ `): left to Free Play's symbol pages, since the shorter courses skip them too.

Should Enter and sentence punctuation be added after the Finale, with the rarer symbols left to Free Play?

## 🧑 Prompt

> Yes, add both

*Claude ran 1 command.*

## 🧑 Sent while Claude was working

> We could also split the course into different sections like "books" or "novels" almost like the different units of a course. This might make it a bit more interesting rather than one massive chapter list

*Claude ran 2 commands.*

### 🤖 Claude

Enter and sentence punctuation are added after the Finale, and the rarer symbols stay in Free Play's symbol pages. That answers all five questions. The review now has an **agreed shape** section listing both halves of the course, plus the details to settle while building. I've updated [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) and my milestone notes to match.

**Splitting the course into units** fits what the other courses do. None of them shows one long list:
- **TypingClub** has sections (Home Row, Top Row, Bottom Row, Shift Key, Numbers, Symbols), each ending with a game.
- **Typing.com** has units (Starting Out, Reaching Out, The Home Stretch), each ending with a review and a test.
- **AgileFingers** has five modules.

With the agreed shape, a split could look like this:
1. **The home row:** f j, space, then the home-row pairs.
2. **The first reaches:** the first half of the other letter pairs.
3. **The rest of the letters,** with period and comma, ending with the Finale.
4. **Capitals:** Shift and Enter.
5. **Numbers.**
6. **Punctuation.**

Each unit could end with a review page or a longer A few lines page, and Contents would show the units instead of one long list. I've added this to the review as a proposal, not a decision.

**The name needs thought.** The game already calls a course a "notebook", so "books" inside a notebook could confuse. I'd make each unit its own notebook: a stack of short notebooks, each with its own cover. Finishing one would feel like finishing the course does now. The cover splash parked on `feat/book-animations` could open each one.

Nothing is committed yet. All the changes are on `feat/m51-course-review`.

Should the units be called notebooks, books, or something else?

## 🧑 Prompt

> Notebooks

*Claude ran 1 command.*

### 🤖 Claude

The course is split into short notebooks, about six of them, each with its own cover. Finishing one should feel like finishing the course does now. It's recorded in the review, [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) and my milestone notes. The six-way split in the review is still a first guess.

There's a naming clash to sort out when we build it. "Notebook" already means a whole run: Free Write, New Notebook, and the run kept in the save. The words in the game and the save format will both need changes.

That finishes milestone 51's review. [docs/course-review/README.md](docs/course-review/README.md) has the research, the decisions, the agreed shape of the course, and the details to settle while building. `npm run check` still passes.

Nothing is committed yet. Committing means the review, the coverage script and the doc updates on `feat/m51-course-review`, with this session's transcript exported to `docs/transcripts/` as usual.

Shall I commit milestone 51 on `feat/m51-course-review`?

## 🧑 Prompt

> And make sure that our course still includes the line writing feature that we added several milestones ago although it may need to be refactored to fit the new structure

*Claude ran 1 command.*

### 🤖 Claude

I've recorded that A few lines (milestone 50's pages of real sentences between chapters) stays in the new course. I've taken it to be the line-writing feature you mean. It's noted in the review and the requirements, with what has to change:
- **When it's offered:** it now comes after every third chapter, starting from the space chapter. With space taught early and two keys per chapter, it can start much sooner. It could also be tied to the notebooks, for example a longer page at the end of each one.
- **Which phrases fit:** phrases are picked by the keys a player knows, so a new letter order changes which chapters have enough of them. The phrase lists need checking and growing for every layout and words language, and their tests change to match.
- **What phrases can hold:** with period and comma in the first notebooks, phrases can end with a period and use commas. After the Shift chapters they can start with capitals. After Enter is taught, a line end asks for Enter instead of taking it as a space.
- **Saves:** visits are counted by chapter number, so the save migration has to carry those over too. The pencil on finished chapters in Contents also needs to fit inside each notebook.

Nothing is committed yet. All of it is on `feat/m51-course-review`.

Shall I commit milestone 51 on `feat/m51-course-review`, with this session's transcript?

*Quick replies: “Yes, commit it” → “Yes, merge it”*
