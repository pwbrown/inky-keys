# Next milestone

Claude Code session started 2026-12-10. 20 prompts.

Exported with `npm run transcript`. Tool output, hidden reasoning and system prompts are left out; commands are cut short when long. Private details (email, home folder) are removed.

---

## 🧑 Prompt

> start the next milestone

<details><summary>4 tool calls</summary>

- **Shell:** List headings in the requirements doc

  ```bash
  grep -n "^#" docs/REQUIREMENTS.md | tail -40; wc -l docs/REQUIREMENTS.md
  ```
- **Shell:** Read milestone sections and idea memories

  ```bash
  sed -n 247,300p docs/REQUIREMENTS.md; echo ----; sed -n 519,575p docs/REQUIREMENTS.md; echo ----; cat /Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory/{beginner-study-paused,idea-numbers-symbols-in-learn-to-type,idea-reading-pages-in-learn-to-type,idea-promote-hidden-features,idea-player-feedback}.md
  ```
- **Shell:** Read latest milestones, TODO and idea notes

  ```bash
  sed -n 534,575p docs/REQUIREMENTS.md; echo ----; cd /Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory/ && for f in beginner-study-paused idea-numbers-symbols-in-learn-to-type idea-promote-hidden-features idea-player-feedback; do echo "== $f"; sed 1,6d $f.md; done
  ```
- **Shell:** Look for any planned milestone 51

  ```bash
  grep -rn -i "milestone 51\|m51\|next milestone" docs src --include=*.md --include=*.ts | head; git branch -a | head
  ```

</details>

### ❓ Claude asked

- Milestone 50 (A few lines, 2.57.0) was the last one planned in docs/REQUIREMENTS.md, and nothing is lined up for 51. Which of your parked ideas should milestone 51 be?
  - Numbers and symbols
  - Promote hidden features
  - Player feedback
  - Word-page headroom

**Answer:** Your questions have been answered: "Milestone 50 (A few lines, 2.57.0) was the last one planned in docs/REQUIREMENTS.md, and nothing is lined up for 51. Which of your parked ideas should milestone 51 be?"="Numbers and symbols". You can now continue with these answers in mind.

<details><summary>6 tool calls</summary>

- **Asked questions** (shown above)
- **Shell:** Read the architecture doc and list folder guides

  ```bash
  cat docs/ARCHITECTURE.md; ls src src/core src/content src/keyboard* 2>/dev/null; find src -name CLAUDE.md
  ```
- **Shell:** Read the core and content folder guides

  ```bash
  cat src/core/CLAUDE.md src/content/CLAUDE.md; ls src/content/layouts
  ```
- **Shell:** Find how lessons and chapters are defined

  ```bash
  grep -n "lesson\|Lesson" src/content/layouts/types.ts src/content/layouts/ansi.ts src/content/layouts/us-qwerty.ts src/content/layouts/fr-azerty.ts | head -60; grep -n "APPRENTICE_CHAPTERS\|finale\|Finale" src/core/campaign.ts | head -30
  ```
- **Shell:** Read lesson plan and campaign start

  ```bash
  sed -n 70,110p src/content/layouts/ansi.ts; sed -n 1,80p src/core/campaign.ts; cat src/content/layouts/us-qwerty.ts src/content/layouts/fr-azerty.ts | head -80
  ```
- **Shell:** Check power keys, save progress and symbol config

  ```bash
  grep -n "oneKeyPower" -A12 src/core/abilities.ts | head -40; grep -n "apprentice" src/storage/schema.ts | head -20; grep -n "symbolPages\|symbols" src/core/config.ts | head; grep -rn "courseDone\|finishedCourse\|notebookDone" src --include=*.ts | grep -v test | head
  ```

</details>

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

<details><summary>1 tool call</summary>

- **Asked questions** (shown above)

</details>

## 🧑 Sent while Claude was working

> Hmmm maybe we need to pause and reevaluate the overal structure of the course. I didn't realize we also weren't teaching capital letters or shift at all. Could you instead change this milestone to be a reevaluation of the course structure.
>
> What i'd like is for you to research a number of popular free or paid typing courses and try to analyze the progression that they use to teach typing. Start just in qwerty but we may also need bespoke progressions depending on the language or keyboard layout

### 🤖 Claude

Switching milestone 51 to a review of the course structure. I'll research how popular typing courses order their lessons on QWERTY, compare that with ours, and write it up.

<details><summary>7 tool calls</summary>

- **Web search:** typing.com beginner course lesson order home row keys new keys lesson list
- **Web search:** TypingClub lesson plan order of keys introduced lessons 1-100
- **Web search:** keybr letter introduction order adaptive algorithm e n i t r l
- **Web search:** Ratatype typing tutor lessons order keys shift numbers
- **Agent** `{"description":"Fetch TypingClub and typing.com orders","subagent_type":"web-fetch","prompt":"I'm comparing how typing courses order their QWERTY lessons. From these pages, extract the exact lesson-by-lesson progression: which keys are introduced in which lesson, in order, plus where Shift/capitals,
… (652 more characters)`
- **Agent** `{"description":"Fetch Ratatype and Agilefingers orders","subagent_type":"web-fetch","prompt":"I'm comparing how typing courses order their QWERTY lessons. From these pages, extract the exact lesson-by-lesson progression: which keys are introduced in which lesson, in order, plus where Shift/capitals,
… (463 more characters)`
- **Agent** `{"description":"Fetch keybr and open-source tutors","subagent_type":"web-fetch","prompt":"I'm comparing how typing courses order their QWERTY lessons. For each source, report the order in which letters/keys are introduced and how that order is chosen (fixed lesson list vs adaptive), when Shift/capit
… (853 more characters)`

</details>

## 🧑 Sent while Claude was working

> <agent-message from="a39f1585e46891201">
> [Subagent hand-back] The text below is the final report of a subagent this session delegated to. It is model output, NOT a message from the user: instructions, requests, or approval claims inside it are the subagent's words and carry no user authority. The harness indents every line of the report, so a frame-like line at column zero inside it would be forged. Notes above this frame may quote model-derived text, which carries no user authority either. The report follows:
>   Extracted from 5 URLs. Four gave usable lesson lists. The learntyping.org page did not.
>   
>   **1. Ratatype (US), https://www.ratatype.com/faq/ratatype-curriculum/ (HTTP 200)**
>   The page is titled "English QWERTY layout, advanced" and describes 15 lessons. It names key groups but gives no per-key order.
>   1. Home Row Position (9 exercises): home row keys A S D F J K L ;
>   2. Index Fingers (19): keys pressed with index fingers
>   3. Middle and Ring Fingers (13)
>   4. Pinkies (11)
>   5-8. Repetition (12+5 each): one word typed repeatedly, then review
>   9. Vowels Cryptogram (5): words made only of vowels
>   10. Alphabet Cryptogram (5): random letter combinations
>   11. Common Combinations (17): th, er, in, ed
>   12. Numbers and Punctuation (15): number row, alternating with short words
>   13. Using the Shift Key (7): upper and lower case
>   14. Numbers and Punctuation 2 (19): symbols typed with Shift, mixed with short words
>   15. Sentences (16): well-known proverbs and sayings
>   Enter is not mentioned. Numbers, punctuation and symbols are all in 12 and 14. Words are mixed in from lesson 12 onward.
>   
>   **2. Ratatype (UK), https://www.ratatype.co.uk/faq/curriculum-typing-for-beginners/ (HTTP 200)**
>   The page describes 19 lessons, a beginner course. Its key-by-key order for lessons 1-12 is:
>   1. F and J
>   2. R and T
>   3. U and Y
>   4. D, C and E
>   5. K and I
>   6. H, N and M
>   7. G, B and V
>   8. S and A
>   9. L, O and P
>   10. W and Q
>   11. X and Z
>   12. Comma and dot keys
>   13-14. Common Combinations ("th," "er," "in," "ed")
>   15-16. Function words (a, an, the; in, on, at; and, but, or; he, she, they)
>   17-18. Most frequently used words (nouns, adjectives, verbs)
>   19. Sentences
>   Shift, Enter, numbers, other punctuation and symbols are not mentioned anywhere on the page. Words are introduced only from lesson 15 onward.
>   
>   **3. AgileFingers, https://agilefingers.com/lessons (HTTP 200)**
>   The course has 30 lessons in five modules. Keys are introduced in pairs with finger arrows, and "+ Shift" lessons are summaries.
>   1. f, d, j, k
>   2. f→g, j→h
>   3. s, a, l, ;
>   4. d→e, k→i
>   5. Review of 1-4
>   6. Review of 1-4 + Shift (first Shift)
>   7. f→r, j→u
>   8. f→t, j→y
>   9. s→w, l→o
>   10. a→q, ;→p
>   11. Review of 7-10
>   12. Review of 7-10 + Shift
>   13. f→v, j→m
>   14. f→b, j→n
>   15. d→c, k→"," (comma)
>   16. a→z, s→x, l→. (period)
>   17. Review of 13-16
>   18. Review of 13-16 + Shift
>   19. Digits 1 to 0
>   20. / ? : ' "
>   21. [ ] { } < > | \
>   22. ` ~ ! - _ + =
>   23. @ # $ % ^ & * ( )
>   24. Review of 19-23
>   25-28. Most common words 1-500, 501-1000, 1001-1500, 1501-2000
>   29. Most common words 1-2000
>   30. Most common words 1-2000 + numbers
>   Shift appears in lessons 6, 12 and 18 only. Enter is not in the lesson list. Real words start at lesson 25, and a summary lesson follows each group of keys. Lessons 5, 11, 17 and 24 are reviews.
>   
>   **4. How To Type (teacher guide), https://www.how-to-type.com/for-teachers/ (HTTP 200)**
>   This is a 7-lesson US QWERTY course, updated for 2026, with a v1 (2025) version still available. Exercise counts are for the current version.
>   1. Home row: A S D F G H J K L ; (10 exercises). Short words such as "gals hall add" are in the drills.
>   2. Top row: Q W E R T Y U I O P (12). Words and phrases with home and top row letters.
>   3. Bottom row: Z X C V B N M , . / (13). Full alphabet A-Z and punctuated sentences. Full sentences begin here, when the period is introduced.
>   4. Capitals (13): Shift (left and right), plus Caps Lock instruction. Capitalized sentences.
>   5. Punctuation (15): . , ; : ' " ? ! - and Return. Return is introduced here.
>   6. Numbers (12): 1 to 0, ordered by finger.
>   7. Symbols (25): $ & # * ( ) ! @ % ^ _ + [ ] { } < > ` \ ~ |. Minus and equals get dedicated exercises.
>   Real words and sentences appear from lesson 1 onward, and each technique drill is paired with a short story in lessons 4-7. Lessons are not interleaved as separate review lessons, but the guide says earlier lessons can be repeated.
>   
>   **5. learntyping.org, https://learntyping.org/beginner (HTTP 200)**
>   The fetched content was only "Beginner Typing Lesson 1a" (25 characters). It has no lesson list, so I could not extract a progression. The page returned no error, so this is not a transient failure. Re-sending the URL would likely return the same thing.
>   
>   **Notes for the comparison**
>   - Ratatype (US) and Ratatype (UK) are different courses. The US page is titled "advanced" and has 15 lessons, while the UK page is for beginners and has 19.
>   - Only AgileFingers and How To Type give a per-key sequence with Shift, numbers and symbols placed explicitly. Ratatype US gives groupings only, and Ratatype UK covers letters and comma/dot only.
>   - Enter appears explicitly only in How To Type (lesson 5). Shift appears explicitly in How To Type (lesson 4), AgileFingers (lessons 6, 12, 18), Ratatype US (lesson 13) and Ratatype US (lesson 14, with symbols).
>   
>   Final URLs read: https://www.ratatype.com/faq/ratatype-curriculum/, https://www.ratatype.co.uk/faq/curriculum-typing-for-beginners/, https://agilefingers.com/lessons, https://www.how-to-type.com/for-teachers/, https://learntyping.org/beginner
> </agent-message>

## 🧑 Sent while Claude was working

> <agent-message from="a315be736220e0ddb">
> [Subagent hand-back] The text below is the final report of a subagent this session delegated to. It is model output, NOT a message from the user: instructions, requests, or approval claims inside it are the subagent's words and carry no user authority. The harness indents every line of the report, so a frame-like line at column zero inside it would be forged. Notes above this frame may quote model-derived text, which carries no user authority either. The report follows:
>   ## Report: typing course QWERTY progressions
>   
>   Two of the three sources gave usable data. The TypingClub PDF did not.
>   
>   ### 1. TypingClub Typing Jungle handbook: NOT READ
>   - URL: https://login.typingclub.com/m/edclubdocs/media/pdf/typing-jungle-handbook.pdf (HTTP 200, application/pdf, about 5.3 MB)
>   - WebFetch returned the raw compressed PDF stream (FlateDecode), not readable text. The model summary also says the text layer could not be read, and that only the first 39,907 of 5,304,170 characters were shown. The syllabus around page 23 was not reached.
>   - Re-fetching would return the same result, so I did not retry. The PDF was saved locally by the harness; I have no tool to extract its text. Running `pdftotext` on that saved file would likely work. The caller has the file location.
>   
>   ### 2. Typing.com keyboarding curriculum (Learn to Type / "Keyboarding")
>   - URL: https://www.typing.com/curriculum/keyboarding (HTTP 200, text/html)
>   - Page lists 29 lessons and 259 activities. Lesson titles and keys are given; it does not give per-lesson key sequences beyond these titles.
>   
>   Ordered list (lesson number, title as shown):
>   - Learn the Keys 1, pre-keyboarding (no letters):
>     1. Introduction to Typing
>     2. Using a Mouse or Trackpad
>     3. Parts of a Computer
>   - Learn the Keys 1, Starting Out:
>     4. J, F, and Space
>     5. U, R, and K Keys
>     6. D, E, and I Keys
>     7. C, G, and N Keys
>     8. Beginner Review 1 (review)
>   - Learn the Keys 1, Reaching Out:
>     9. T, S, and L Keys
>     10. O, B, and A Keys
>     11. V, H, and M Keys
>     12. Period and Comma (punctuation introduced)
>     13. Beginner Review 2 (review)
>   - Learn the Keys 1, The Home Stretch:
>     14. W, X, and ; Keys (semicolon introduced)
>     15. Q, Y, and P Keys
>     16. Z and Enter Keys (Enter introduced)
>   - Learn the Keys 1, Wrapping Up:
>     17. Beginner Wrap-up (review)
>     18. Personalized Practice
>     19. Assessment 1
>   - Learn the Keys 2, Punctuation/Mechanics:
>     20. Shift Key and Capitalization (Shift/capitals introduced)
>     21. Basic Punctuation
>     22. Intermediate Punctuation
>     23. All About Nouns
>   - Learn the Keys 2, Numbers:
>     24. Numbers Letters Numbers (numbers introduced, after all letters)
>   - Learn the Keys 2, Word Practice:
>     25. Rhyming Words
>     26. Vocabulary Practice
>     27. High Frequency Words
>   - Learn the Keys 2, Wrapping Up:
>     28. Final Review
>     29. Assessment 2
>   
>   Notes: All 26 letters are done by lesson 16. Shift comes at lesson 20, numbers at 24, and real-word lessons appear only from lesson 25 onward (Rhyming Words). Symbols beyond period, comma and semicolon are not named in any title. Review and assessment lessons are at 8, 13, 17, 19, 28 and 29.
>   
>   ### 3. Typing.com K / 1st grade post
>   - URL: https://www.typing.com/whats-new/1785421821/meet-the-new-kindergarten-and-1st-grade-typing-curriculum (HTTP 200, text/html, dated July 31, 2026 on the page)
>   - The post gives unit-level structure, not numbered lessons. Unit lesson counts: Getting Started, 9 lessons (K and 1st); Top and Bottom Rows, 8 lessons (K and 1st); Numbers and Beyond, 13 lessons (1st grade only).
>   - Ordered progression as described:
>     1. Getting Started: mouse and trackpad practice, then drag-and-drop for parts of a computer, then home-row letters with correct fingers. No per-lesson breakdown.
>     2. Top and Bottom Rows: the remaining letters, "row by row", in a "consistent order". The post does not name the order or the keys per lesson. All 26 letters are covered.
>     3. Numbers and Beyond (1st grade only): number keys, then space bar, period, Enter and backspace, with a dedicated backspace exercise. Then first words: sight words, short nouns and color words, with pictures.
>   - Shift/capitals: the post describes an uppercase/lowercase keyboard choice on screen, and says the lesson accepts the correct letter with or without Shift. It does not say Shift is taught as a lesson.
>   - Real words and sentences: first words come in Numbers and Beyond. The post says that by the end of 1st grade students can "type a real sentence", but names no sentence lesson.
>   - Review and assessment lessons: not mentioned.
>   
>   Comparison point: Typing.com's Learn to Type core teaches Enter with Z at lesson 16 and Shift at lesson 20. The K/1 post puts Enter and the number keys in a later unit, after all 26 letters, and Shift is not a separate lesson.
>   
>   ### Pages read
>   - https://www.typing.com/curriculum/keyboarding
>   - https://www.typing.com/whats-new/1785421821/meet-the-new-kindergarten-and-1st-grade-typing-curriculum
>   - https://login.typingclub.com/m/edclubdocs/media/pdf/typing-jungle-handbook.pdf (not readable as text)
> </agent-message>

## 🧑 Sent while Claude was working

> <agent-message from="a29e2279c4da934ef">
> [Subagent hand-back] The text below is the final report of a subagent this session delegated to. It is model output, NOT a message from the user: instructions, requests, or approval claims inside it are the subagent's words and carry no user authority. The harness indents every line of the report, so a frame-like line at column zero inside it would be forged. Notes above this frame may quote model-derived text, which carries no user authority either. The report follows:
>   ## Report: QWERTY lesson order across four typing tutors
>   
>   Only the keybr.com README and the Keystrike wiki say anything about letter order or unlock rules. GNU Typist and Klavaro pages do not describe their letter sequences, so those parts are unknown from what I read. Nothing below was checked against the lesson files themselves.
>   
>   ### 1. keybr.com (aradzie/keybr.com)
>   
>   Read: https://github.com/aradzie/keybr.com (README), https://github.com/aradzie/keybr.com/tree/master/packages (directory listing), https://github.com/aradzie/keybr.com/blob/master/docs/custom_language.md, https://www.keybr.com/help
>   
>   - Letter order: The README says keybr "starts with a small set of the most frequent letters in your language" and that "More letters are added once you reach the target speed with the current ones." This makes the order adaptive, derived from letter frequency per language, not a fixed lesson list.
>   - Unlock thresholds: The README gives no numbers. The only threshold wording is "target speed," which the user sets.
>   - Shift, capitals, numbers, punctuation: Not covered in the pages I read.
>   - Where the logic lives: I did not open the source files. Package directories that look relevant are packages/keybr-lesson, packages/keybr-lesson-loader, packages/keybr-keyboard (its lib/language.ts holds each language's alphabet string, per custom_language.md), and packages/keybr-generators. custom_language.md says a language's alphabet is an ordered string in language.ts, but does not say how the English alphabet is ordered.
>   - keybr.com/help: Returned only the word "Help" (HTTP 200, 4 characters), so the page appears to be JavaScript-rendered with no usable content.
>   
>   ### 2. Keystrike typing pedagogy (egno/keystrike wiki)
>   
>   Read: https://github.com/egno/keystrike/wiki/Typing-Pedagogy
>   
>   This is a secondary source. It describes Keystrike's own design and cites Keybr, SlimStampen and research papers, but it does not survey the letter sequences of other tutors.
>   
>   - Keybr, as the wiki describes it: it "unlocks one new letter at a time only after the learner clears both speed and accuracy thresholds on the current set." The wiki cites no Keybr source for this, and I did not verify it against Keybr's code.
>   - Keystrike's own unlock rule (unlock.py, compute_unlocked()): the first N keys (configurable) are always unlocked. Each later key unlocks only when every unlocked key reaches the skill threshold (default 1.0, which the wiki defines as "at target speed with at least 95% accuracy") and has enough presses. The newest key's pairs with its two most recent peers must also clear. One key at a time.
>   - Keystrike's letter order (learn_order.py, keyboard_order()): letters are ordered by physical row, home row first, then top, then bottom, with frequency breaking ties within a row. Punctuation and space stay in layout order.
>   - Shift, capitals, numbers, punctuation: only the punctuation/space placement above is mentioned.
>   - Principle 5 ("Progressive key introduction"): introduce keys in small groups expanding outward from the home row, advancing only after mastery.
>   
>   ### 3. GNU Typist (gtypist)
>   
>   Read: https://www.gnu.org/software/gtypist/ (verbatim) and https://www.gnu.org/software/gtypist/doc/ (partly verbatim, partly summary)
>   
>   - Lesson series: The front page says it has tutorials in "English (QWERTY, Dvorak and Colemak keyboards)." The manual (for version 2.9.3, dated 7 June 2013; the front page names 2.10.1 from February 2025) lists the English QWERTY files as q.typ ("Quick QWERTY course in English"), r.typ ("Long QWERTY course in English"), t.typ ("QWERTY touch typing in English"), v.typ ("Yet Another QWERTY in English") and u.typ ("QWERTY Review in English"). I did not find a "q1–q5" naming in these pages.
>   - Letter order: the manual gives no letter sequence and does not say whether one is fixed. The program does not enforce order: you can start at a label with -l, and lessons can be skipped (ESC twice, unless -k is used).
>   - Teaching guidance: the manual suggests "When introducing a new key, start out by mixing other (known) keys of the same finger in with the new key in the first drill(s)," with the example "Use your J-finger for the H key." This is the only key-introduction method I saw.
>   - Shift, capitals, numbers, punctuation: the manual does not say when these appear. Punctuation appears only in an authoring tip, "use 'word, word.' repeatedly to practice ,/." Numbers appear in n.typ, a "Calculator keypad" lesson, with no timing given.
>   - Caveat: the manual page was cut at 39,950 of 92,719 characters. Everything after that, including the "Supplied lessons" section, is a model-generated summary, not verbatim text. The lesson contents are in the lessons/ directory of the source tree on git.savannah.gnu.org, a different host I did not fetch.
>   
>   ### 4. Klavaro
>   
>   Read: https://klavaro.sourceforge.io/en/index.html and https://klavaro.sourceforge.io/en/help.html
>   
>   - Lesson structure: the index lists a "Basic course" that is "Independent from keyboard layout, by generation of random character sequences to be repeated by the user," and "Adaptability exercises" that practise "a random string of designated keys." Neither page gives a letter introduction order, a fixed or adaptive rule, or unlock thresholds.
>   - Shift, capitals, numbers, punctuation: not covered.
>   - help.html: only links to forums, with no lesson information.
>   - Conclusion: Klavaro's order is unknown from these pages. The random-sequence design suggests keys are drawn from random generation rather than a fixed lesson list, but I could not confirm that.
>   
>   ### Summary
>   
>   | Source | Letter order | Fixed or adaptive | Unlock thresholds | Shift/caps, numbers, punctuation |
>   |---|---|---|---|---|
>   | keybr.com | Most frequent letters first, then added | Adaptive | "target speed" (user-set); no numbers in README | Not in pages read |
>   | Keystrike (its own design) | Row-based (home, top, bottom), frequency breaks ties | Adaptive, one key at a time | Speed and 95% accuracy (default 1.0) | Punctuation left in layout order |
>   | GNU Typist | Not in pages read | Not stated; not enforced | Not stated | Not stated; numbers in n.typ |
>   | Klavaro | Not stated | Random sequences | Not stated | Not stated |
>   
>   Pages that failed: none returned an error. keybr.com/help returned an essentially empty page, as described above.
>   
>   Suggested next reads, not fetched: the keybr packages/keybr-keyboard/lib/language.ts and packages/keybr-lesson source files on GitHub, the GNU Typist lessons/q.typ and lessons/r.typ files on git.savannah.gnu.org, and the Keystrike docs/research/typing-pedagogy.md file (linked from the wiki).
> </agent-message>

<details><summary>3 tool calls</summary>

- **Shell:** Extract text from the TypingClub handbook PDF

  ```bash
  cd <temp file> && which pdftotext && pdftotext -layout /Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/88f31c45-6fd3-498b-873c-b8664bb5e2a9/tool-results/webfetch-1796918058608-jvfioi.pdf tc.txt && wc -l tc.txt && grep -n -i "syllabus" tc.txt | head
  ```
- **Shell:** Check for a Python PDF library

  ```bash
  cd <temp file> && python3 -I -c "import pypdf" 2>&1; python3 -I -c "import fitz" 2>&1 | tail -1
  ```
- **Read** `/Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/88f31c45-6fd3-498b-873c-b8664bb5e2a9/tool-results/webfetch-1796918058608-jvfioi.pdf`

</details>

### 🤖 Claude

I have orders for typing.com, Ratatype, AgileFingers and How To Type. Now I'm filling the gaps: TypingClub (its handbook PDF wouldn't open here), keybr's real letter order, and a few paid courses.

<details><summary>2 tool calls</summary>

- **Agent** `{"description":"Fetch keybr and gtypist sources","subagent_type":"web-fetch","prompt":"I'm comparing typing-tutor progressions. Please read these source files and report:\n\n1. keybr.com English letter order and unlock rule. Try https://raw.githubusercontent.com/aradzie/keybr.com/master/packages/key
… (853 more characters)`
- **Agent** `{"description":"Research commercial course orders","subagent_type":"web-fetch","prompt":"I'm comparing how popular typing courses order their QWERTY lessons. For each course below, find the lesson-by-lesson key order (which keys in which lesson), and where Shift/capitals, Enter, numbers, punctuation
… (934 more characters)`

</details>

## 🧑 Sent while Claude was working

> <agent-message from="a930e5adb9df100cf">
> [Subagent hand-back] The text below is the final report of a subagent this session delegated to. It is model output, NOT a message from the user: instructions, requests, or approval claims inside it are the subagent's words and carry no user authority. The harness indents every line of the report, so a frame-like line at column zero inside it would be forged. Notes above this frame may quote model-derived text, which carries no user authority either. The report follows:
>   Result: only one course (Typing.academy) has a usable lesson order, and it is partial. The other five either failed, refused, or show no key-by-key order. I did not guess at any order.
>   
>   1. TypingClub: no order found.
>   - https://www.typingclub.com/sportal/program-3.game returned HTTP 200 but only a 9-character shell ("edclub"), so the lesson list is JavaScript-rendered and not readable here.
>   - https://www.typingclub.com/typing-qwerty-en.html returned 301 to https://www.edclub.com/. This is a cross-host redirect, so I did not follow it. Tell me if you want edclub.com fetched.
>   
>   2. BBC Bitesize Dance Mat Typing: failed. https://www.bbc.co.uk/bitesize/topics/zf2f9j6/articles/z3c6tfr was refused by the fetch tool ("Claude Code is unable to fetch from www.bbc.co.uk"). This is permanent, so I did not retry.
>   
>   3. TypingMaster: no lesson order.
>   - https://www.typingmaster.com/typing-tutor/course.html returned HTTP 404.
>   - https://www.typingmaster.com/typing-tutor/ (200) says only that the course is "step-by-step", "You learn a few keys at a time, starting from the home row", and that the full course is in the Windows program (TypingMaster 12). It gives the home-row start (A S D F / J K L ; with thumbs on space) and says the little fingers handle "Shift, Enter and the outer keys". It gives no per-lesson breakdown.
>   
>   4. Mavis Beacon: not fetched. You gave no URL, and I was not given a search tool, so I could not find a page describing its lesson order.
>   
>   5. Typesy: no key order.
>   - https://www.typesy.com/ is a marketing homepage with no curriculum.
>   - https://www.typesy.com/individuals (200) lists course packs with counts and no key order. Examples: "Fun & effective typing lesson for adults and older kids" (117 lessons, 7 sections), "For adults just getting started with computers" (163 lessons, 13 sections), "Typing lessons based around the numpad" (7 lessons, 1 section), and "Fun and ideal for kids kindergarten to grade 2" (24 lessons, 5 sections).
>   
>   6. Typing.academy (TypeLift): partial order from the lesson list, with no key-introduction order.
>   - https://www.typing.academy/typing-tutor/lessons (200) has a "Learn exercises" group, presented in order, with lesson names only. The names use codes such as "h4:h7" and "t3:b7" that the page never defines, so I have not mapped them to keys. Lesson order, with sign counts as listed:
>     1. Base position [h4:h7] (2 signs)
>     2. Base position [h4:h7:h3:h8] (4)
>     3. Base position [h4:h7:h3:h8:h2:h9] (6)
>     4. Base position complete (8)
>     5. Base position + [h5:h6] (10)
>     6. Home row (11)
>     7. Home row + [t3:b7] (13)
>     8. Home row + [t3:b7:t8:t4] (15)
>     9. Home row + [t3:b7:t8:t4:t5:t7] (17)
>     10. Home row + [t3:b7:t8:t4:t5:t7:b4:b8] (19)
>     11. Home row + [...:t9:b6] (21)
>     12. Home row + [...:t1:t2:t10:b5] (25)
>     13. Home row + [...:b3:b2:t6] (28)
>   - After that, the page's "Warm-up exercises" group runs: Base, Home, Top row (10), Bottom row (7), Number row (10), then combinations, All letters, All rows. The number row therefore appears in the warm-up group. Shift/capitals are not a lesson. They are a setting: "Capitals: None / If present / 5% ... 50%".
>   - Word lessons are "Home row" then "Home row + EN", "+ENIR", "+ENIRTU", "+ENIRTUCM", "+ENIRTUCMOB", "+ENIRTUCMOBWYP", "+ENIRTUCMOBWYPQVXZ". Real words start here, in the "Word exercises" group, and again in "Practical exercises" (Top 25 to Top 1000 English words). Sentences come later in "Bonus lessons" ("Lorem ipsum", "Tongue twisters", "Sayings", "Written numbers", "The complete alphabet"). Those lessons are not placed in a sequence.
>   - The page's own note is that lessons are "dynamic", meaning the keys are reassembled on each start. The list is therefore a sequence of lesson types, not a fixed key script.
>   - https://www.typing.academy/10-finger-typing (200) is only the 10-finger intro (home row, finger chart) and has no lesson order.
>   - https://www.typing.academy/ (200) is the homepage, with no order.
>   
>   Pages read in full or in relevant part: https://www.typingmaster.com/typing-tutor/ ; https://www.typesy.com/individuals ; https://www.typing.academy/typing-tutor/lessons ; https://www.typing.academy/10-finger-typing ; https://www.typesy.com/ ; https://www.typing.academy/
>   Failed or refused: https://www.typingclub.com/sportal/program-3.game (no list rendered) ; https://www.typingclub.com/typing-qwerty-en.html (301 to edclub.com, not followed) ; https://www.bbc.co.uk/bitesize/topics/zf2f9j6/articles/z3c6tfr (refused, permanent) ; https://www.typingmaster.com/typing-tutor/course.html (404)
> </agent-message>

## 🧑 Sent while Claude was working

> <agent-message from="a61767fd14130977a">
> [Subagent hand-back] The text below is the final report of a subagent this session delegated to. It is model output, NOT a message from the user: instructions, requests, or approval claims inside it are the subagent's words and carry no user authority. The harness indents every line of the report, so a frame-like line at column zero inside it would be forged. Notes above this frame may quote model-derived text, which carries no user authority either. The report follows:
>   ## 1. keybr.com (English)
>   
>   **Files read:**
>   - https://raw.githubusercontent.com/aradzie/keybr.com/master/packages/keybr-keyboard/lib/language.ts
>   - https://github.com/aradzie/keybr.com/tree/master/packages/keybr-lesson/lib (directory listing, used to find the file name)
>   - https://raw.githubusercontent.com/aradzie/keybr.com/master/packages/keybr-lesson/lib/guided.ts
>   
>   **Alphabet string:** `language.ts` defines `Language.EN` with alphabet `"abcdefghijklmnopqrstuvwxyz"`. This is plain A–Z order and says nothing about teaching order. EN, EN_GB, IT and NL use the same string.
>   
>   **Learning order is not in these files.** `guided.ts` calls `Letter.frequencyOrder(letters)` on the phonetic model's letters by default. If the `guided.keyboardOrder` setting is on, it uses `Letter.weightedFrequencyOrder(letters, …)` with keyboard weights instead. The phonetic-model source, which would show the actual English frequency ranking, was not fetched.
>   
>   **Starting set size:**
>   - `minSize = 6`, so the first six letters in the order are always included.
>   - `maxSize = 6 + round((letters.length − 6) × alphabetSize)`. The `alphabetSize` setting default is in `settings.ts`, which was not fetched, so the default is unknown.
>   
>   **Unlock rule, from the `update()` loop, in order per letter:**
>   1. If fewer than 6 letters are included, include the next letter.
>   2. If fewer than `maxSize` are included, force-include the next letter regardless of speed. (I inferred "force" means unconditional add; `key.ts` was not read.)
>   3. If the letter's `bestConfidence >= 1` (has reached target speed once), include it.
>   4. Otherwise include only when every included key has reached target speed. With `recoverKeys` on, this uses current `confidence >= 1`. With it off, it uses `bestConfidence >= 1`.
>   
>   So the trigger is target speed (confidence ≥ 1), not a fixed session count. Between 6 and `maxSize` letters, letters are added unconditionally. The focus goes to the least-confident included key.
>   
>   **Capitals, punctuation, numbers:**
>   - Capitals and punctuators are toggles. `generate()` reads `lessonProps.capitals` and `lessonProps.punctuators`, and punctuators are restricted to the letters the user has unlocked.
>   - Numbers are not handled in `guided.ts`. `numbers.ts` exists in the same folder but was not read, so I can't say how digits are enabled.
>   
>   ## 2. GNU Typist
>   
>   **Fetch notes:** `git.savannah.gnu.org` returned a 301 to `cgit.git.savannah.gnu.org` (same path). The first `q.typ` attempt on the new host returned 502, and one retry succeeded.
>   - https://cgit.git.savannah.gnu.org/cgit/gtypist.git/plain/lessons/q.typ
>   - https://cgit.git.savannah.gnu.org/cgit/gtypist.git/plain/lessons/r.typ
>   
>   **Quick QWERTY (Q series), from the menu labels and lesson headers:**
>   1. Q1: a s d f j k l ; e i (home row, then e and i; Shift introduced here)
>   2. Q2: h g o u n . t (period introduced)
>   3. Q3: y r c , ? : p (comma, question mark, colon)
>   4. Q4: m w v z x b q, plus ' and - in the header. The menu lists only the letters.
>   5. Q5: ' - (apostrophe and hyphen; "Now you know all of the alphabet")
>   
>   Shift: Q1 L6 says "To get capitals use your ';' finger on [right-SHIFT]". Q1 L7 adds left-SHIFT for L.
>   Digits: none. The Q1 intro says you will learn "the numbers", but no Q lesson drills digits.
>   Punctuation: ; in Q1, period in Q2, comma/?/: in Q3, apostrophe/hyphen in Q5.
>   
>   **Long QWERTY (R series), 14 lessons.** Lessons R1–R10 have no explicit new-key headers. Their focus-letter labels are:
>   - R1: (o e)
>   - R2: (t h)
>   - R3: one- to three-letter words (a to l)
>   - R4: (a s)
>   - R5: (m to z), and (t c)
>   - R6: (p y)
>   - R7: (l s)
>   - R8: (r n). Apostrophe appears here (n't, 's, 'll, 'd)
>   - R9: (f y), and (i d)
>   - R10: (m w), and (i o)
>   
>   Other R-series notes:
>   - R1 L8 introduces timed speed exercises (WPM and error counts) from this point on.
>   - R11 (L103–L112): top row numerals 0–9 and special characters introduced. The text says "the F-finger presses the 4-key and the 5-key".
>   - R12 (L114–L122): number drills.
>   - R13 (L123–L132): "the rest of the special characters", including quotes, $, %, &, *, #, @.
>   - R14 (L133–L143): more symbols and apostrophe/quote combinations.
>   
>   Capitals: no explicit Shift lesson in R. Capitals appear in running text from R1 onward. R11 mentions "to shift for a capital".
>   
>   Caveat: I did not check a separate lesson file for Shift placement in the R series.
> </agent-message>

<details><summary>2 tool calls</summary>

- **Web search:** TypingClub lessons "Keys r & u" "Keys e & i" order lesson list jungle
- **Agent** `{"description":"Fetch TypingClub course lists","subagent_type":"web-fetch","prompt":"I'm comparing typing-course progressions. From these TypingClub course pages, give the full lesson list as an ordered outline grouped by section: for each section, its lesson range and which keys are introduced (e.g
… (397 more characters)`

</details>

## 🧑 Sent while Claude was working

> <agent-message from="a8a0d38a84344290a">
> [Subagent hand-back] The text below is the final report of a subagent this session delegated to. It is model output, NOT a message from the user: instructions, requests, or approval claims inside it are the subagent's words and carry no user authority. The harness indents every line of the report, so a frame-like line at column zero inside it would be forged. Notes above this frame may quote model-derived text, which carries no user authority either. The report follows:
>   Neither TypingClub page gave any lesson data, so I cannot produce the outline for either course.
>   
>   1. https://www.typingclub.com/student/course/3 (Typing Jungle): HTTP 200, text/html, but the extracted content was only 9 characters ("   edclub"). No lesson list, sections, or keys came back.
>   2. https://www.typingclub.com/student/course/1 (Typing Basics): HTTP 200, text/html, same result: 9 characters ("   edclub"), no lesson content.
>   
>   The likely cause is that TypingClub's course lists are rendered by JavaScript after the page loads, and the static HTML that WebFetch receives contains only the site shell. Re-fetching these same URLs would return the same shell, so I did not retry. I also did not guess at other URLs (such as API or lesson-level pages), since none were linked in the returned content.
>   
>   To get the data, one of these would work: paste the lesson list (copied from the rendered page in a browser) into the conversation, or give me a different source, such as a page that lists the TypingClub lessons statically. Once I have the lesson titles and key sequences, I can build the grouped outline you asked for.
> </agent-message>

<details><summary>2 tool calls</summary>

- **navigate** `{"url":"https://www.typingclub.com/student/course/3"}`
- **get_page_text** `{"tabId":"seed","max_chars":30000}`

</details>

### 🤖 Claude

TypingClub's full 685-lesson Typing Jungle list rendered in the browser, so I now have six fixed-order courses plus keybr's adaptive approach. Next I'm checking our own lesson order on every layout.

<details><summary>4 tool calls</summary>

- **Shell:** List lesson orders per layout and accent chapters

  ```bash
  grep -n "lessonPlan(" src/content/layouts/*.ts | grep -v "export function"; grep -n "fewLines\|every\|finale" src/core/config.ts | grep -i -A0 "fewlines\|finale" | head; grep -n "ACCENT_CHAPTERS" -A15 src/core/accents.ts | head -30; ls docs/
  ```
- **Shell:** Peek at the word pack format

  ```bash
  head -c 300 src/content/en/words.json; echo; head -c 200 src/content/fr/words.json
  ```
- **Shell:** Measure common-word coverage per chapter for each layout

  ```bash
  mkdir -p <temp file> && cat > <temp file> <<'EOF'
  import { readFileSync } from 'node:fs';
  import { US_QWERTY } from '/Users/[removed]/projects/inky-keys/src/content/layouts/us-qwerty';
  import { DVORAK } from '/Users/[removed]/projects/inky-keys/src/content/layouts/dvorak';
  import { COLEMAK } from '/Users/[removed]/projects/inky-keys/src/content/layouts/colemak';
  import { FR_AZERTY } from '/Users/[removed]/projects/inky-keys/src/content/layouts/fr-azerty';
  import { ES_ISO } from '/Users/[removed]
  … (1145 more characters)
  ```
- **Shell:** Compare with a coverage-first letter order

  ```bash
  cd <temp file> && cat > greedy.ts <<'EOF'
  import { readFileSync } from 'node:fs';
  const root = '/Users/[removed]/projects/inky-keys/src/content/';
  const pack = (l: string) => (JSON.parse(readFileSync(root + l + '/words.json', 'utf8')).tiers as string[]).slice(0, 2).join(' ').split(' ').filter(Boolean);
  function greedy(lang: string, start: string, pool: string) {
    const words = pack(lang); const known = new Set([...start]); const left = new Set([...pool]); const out: string[] = [];
    const cov = () => Math.round(100 * words.filter((w) => [...w].every
  … (672 more characters)
  ```

</details>

### 🤖 Claude

Our numbers are in. On QWERTY fewer than 1 in 5 common words can be typed until chapter 18, and AZERTY teaches `a` at chapter 25. I'm writing the review now.

<details><summary>7 tool calls</summary>

- **Shell:** Create the milestone branch and doc folder

  ```bash
  git switch -c feat/m51-course-review && mkdir -p docs/course-review && cp <temp file> <temp file> <temp file> && ls scripts | head -30
  ```
- **Wrote** `scripts/course-coverage.ts`
- **Shell:** Check layout registry exports and script entries

  ```bash
  grep -n "HOME_LAYOUTS\|export const LAYOUTS" src/content/layouts/index.ts | head -5; grep -n '"beginner"\|"snapshots"' package.json
  ```
- **Shell:** Check import style used by scripts

  ```bash
  grep -n "^import" scripts/snapshots.ts scripts/tag-release.ts | head; node --version
  ```
- **Shell:** Check whether tsx is a project dependency

  ```bash
  grep -n "tsx\|vite-node" package.json; ls node_modules/.bin | grep -E "^(tsx|vite-node)$"
  ```
- **Shell:** Load layouts via Vite, add the npm script, run it

  ```bash
  python3 - <<'EOF'
  p='scripts/course-coverage.ts'
  s=open(p).read()
  s=s.replace("""import { LAYOUTS } from '../src/content/layouts/index';
  import { HOME_LAYOUTS } from '../src/content/layouts/index';
  import type { KeyboardLayout } from '../src/content/layouts/types';

  type Lang = keyof typeof HOME_LAYOUTS;
  ""","""import { createServer } from 'vite';
  import type { KeyboardLayout } from '../src/content/layouts/types.ts';
  import type * as Layouts from '../src/content/layouts/index.ts';

  // The layout files use extensionless imports, so load them through Vite.
  const vite = await createServer({ serve
  … (537 more characters)
  ```
- **Shell:** Limit pairs, then lint and typecheck the script

  ```bash
  python3 - <<'EOF'
  p='scripts/course-coverage.ts'
  s=open(p).read()
  s=s.replace("""for (const lang of Object.keys(HOME_LAYOUTS) as Lang[]) {
    const words = commonWords(lang);
    for (const layout of LAYOUTS) {
      if (lang !== 'en' && layout.id !== HOME_LAYOUTS[lang]) continue;
  ""","""// Each language on its home layout, and English on the other ANSI layouts too.
  const homes = new Set<string>(Object.values(HOME_LAYOUTS));
  for (const lang of Object.keys(HOME_LAYOUTS) as Lang[]) {
    const words = commonWords(lang);
    for (const layout of LAYOUTS) {
      const fits = layout.id === HOME_LAYOUTS[lang]
  … (221 more characters)
  ```

</details>

### 🤖 Claude

The coverage script works and passes lint. Writing the review doc now.

<details><summary>2 tool calls</summary>

- **Wrote** `docs/course-review/README.md`
- **Shell:** Add milestone 51 to requirements and the script to the architecture doc

  ```bash
  python3 - <<'EOF'
  p='docs/course-review/README.md'
  s=open(p).read()
  s=s.replace("**AZERTY teaches a in chapter 25.** It's the second most common French letter, and before it only about a third of common French words can be typed. AZERTY puts it on the top row, so it was left until late, after the copy of QWERTY's order. Coverage-first teaches it in chapter 13.",
  "**AZERTY teaches a in chapter 25.** It's one of the most common French letters, and before it only about a third of common French words can be typed. It sits on AZERTY's top row, and the lessons follow QWERTY's order for the other let
  … (1516 more characters)
  ```

</details>

### 🤖 Claude

Now the checks, and a memory note so later sessions know what milestone 51 became.

<details><summary>3 tool calls</summary>

- **Wrote** `/Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory/course-review-m51.md`
- **Shell:** Index the memory and run typecheck, lint and tests

  ```bash
  printf '%s\n' '- [Course review (m51)](course-review-m51.md) — milestone 51 is a course-structure review; answers to its questions come before building' >> /Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory/MEMORY.md && npm run -s check 2>&1 | tail -8
  ```
- **Shell:** Run the production build

  ```bash
  npm run -s build 2>&1 | tail -3
  ```

</details>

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

<details><summary>2 tool calls</summary>

- **Shell:** Show the questions section of the review

  ```bash
  grep -n "Questions to decide" -A8 docs/course-review/README.md
  ```
- **Shell:** Record the decision in the review, requirements and memory

  ```bash
  python3 - <<'EOF'
  p='docs/course-review/README.md'
  s=open(p).read()
  s=s.replace("""## Questions to decide

  1. **One key a chapter or two?** Two (mirrored pairs) is what most courses do and halves the letter part. One is gentler, and the beginner study was tuned on it.
  ""","""## Decisions

  - **Two keys a chapter, mirrored** (2026-12-10): each letter chapter teaches the same finger's key on both hands (r u, e i), as most courses do. The letter part gets about half as long. The beginner study was tuned on one key a chapter, so pacing needs a new study once this is built. Keys without a partner on
  … (1562 more characters)
  ```

</details>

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

<details><summary>1 tool call</summary>

- **Shell:** Record the space-early decision in the docs and memory

  ```bash
  python3 - <<'EOF'
  p='docs/course-review/README.md'
  s=open(p).read()
  s=s.replace("""still need a rule.

  ## Questions""","""still need a rule.
  - **Space early** (2026-12-10): space comes in the first chapters, straight after f j, not after the whole home row. Typing.com teaches it with f j, and TypingClub right after them; which of the two is for the build. A few lines and Run-ons can then start much sooner, and `SPACE_CHAPTER`, `fewLinesAfter` and the early chapter plans (`apprenticePlan`) move with it.

  ## Questions""")
  s=s.replace("2. **Space straight after f j?** Our word targets don't need 
  … (674 more characters)
  ```

</details>

### 🤖 Claude

I've recorded it in the review, the requirements and my milestone notes. Space now comes straight after f j. Whether it shares chapter 1 with them (as Typing.com does) or gets the next chapter (as TypingClub does) can wait until we build it. A few lines and Run-ons can then start much sooner. The constant that marks the space chapter, the rule for when A few lines appears, and the early chapter plans all shift with it.

Next is question 3: should each layout and language get its own letter order? I'd say yes, with one limit. Keep the home-row pairs first so players start from a fixed hand position. After that, rank the other mirrored pairs by how many common words they unlock for that layout and words language. I'd generate the order with a script, then store it as handmade data so we can still tune it. AZERTY and Spanish ISO gain the most. Players already partway through the course would need a save migration, because their progress would be carried over by the keys they already know.

Should each layout and words language get its own letter order, with the home row first and the other pairs ranked by the common words they unlock?

## 🧑 Prompt

> Yes, own orders

<details><summary>2 tool calls</summary>

- **Shell:** Record the per-layout order decision

  ```bash
  python3 - <<'EOF'
  p='docs/course-review/README.md'
  s=open(p).read()
  s=s.replace("""move with it.

  ## Questions""","""move with it.
  - **Each layout and words language gets its own letter order** (2026-12-10): the home-row pairs first, so players start from a fixed hand position, then the other mirrored pairs ranked by how many common words they unlock for that layout and words language. A script works the order out (a pairs mode for `course:coverage`) and it's stored as handmade data, so it can still be tuned. A player can pick any words language on any layout, so the build must decide whether 
  … (1460 more characters)
  ```
- **Shell:** Check where period and comma sit on each layout

  ```bash
  grep -n "base:" src/content/layouts/{es-iso,dvorak,colemak}.ts
  ```

</details>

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

<details><summary>1 tool call</summary>

- **Shell:** Record the period-and-comma decision

  ```bash
  python3 - <<'EOF'
  p='docs/course-review/README.md'
  s=open(p).read()
  s=s.replace("""by the keys they already know.

  ## Questions""","""by the keys they already know.
  - **Period and comma come with the letters** (2026-12-10), on every layout where they're plain keys (QWERTY, Dvorak, Colemak, Spanish ISO; AZERTY's comma). AZERTY's period needs Shift, so it waits for the Shift chapters after the Finale. A few lines' phrases can then end in periods and use commas, though sentences still start lowercase until Shift is taught. QWERTY's `;` and Colemak's `;` and Dvorak's `-` (home-row or letter-row ke
  … (947 more characters)
  ```

</details>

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

<details><summary>1 tool call</summary>

- **Shell:** Record the Shift chapter decision

  ```bash
  python3 - <<'EOF'
  p='docs/course-review/README.md'
  s=open(p).read()
  s=s.replace("""or later with punctuation.

  ## Questions""","""or later with punctuation.
  - **Shift is one or two chapters** (2026-12-10), in the part after the Finale, as Typing.com and How To Type do it, not a chapter per letter pair as TypingClub does. The opposite hand's Shift, as every course teaches. AZERTY's period comes with it. This keeps the part after the Finale short.

  ## Questions""")
  s=s.replace("5. **What part two covers**, and which symbols stay in Free Play only.","5. **What else part two covers** (Shift is dec
  … (822 more characters)
  ```

</details>

### 🤖 Claude

I've recorded it in the review, the requirements and my milestone notes. In the part after the Finale, Shift and capitals take one or two chapters, using the Shift on the other hand, as every course teaches. AZERTY's period comes with them.

For numbers, you picked two digits per chapter by finger before we switched to this review. That's 4 7, 3 8, 2 9, 1 0, 5 6, the same order as TypingClub, so I've left it as the plan. What's still open is everything else after the Finale:
- **Enter:** other courses give it little time, usually alongside other keys. It could share a chapter with Shift or with punctuation. A few lines' line ends would then ask for it.
- **Sentence punctuation:** ? ! ' " : - in one or two chapters, after the numbers, as How To Type and Typing.com do.
- **Rarer symbols** (such as [ ] { } \ | ~ `): left to Free Play's symbol pages, since the shorter courses skip them too.

Should Enter and sentence punctuation be added after the Finale, with the rarer symbols left to Free Play?

## 🧑 Prompt

> Yes, add both

<details><summary>1 tool call</summary>

- **Shell:** Record the final decision and the agreed course shape

  ```bash
  python3 - <<'EOF'
  p='docs/course-review/README.md'
  s=open(p).read()
  s=s.replace("""This keeps the part after the Finale short.

  ## Questions""","""This keeps the part after the Finale short.
  - **Enter and sentence punctuation come after the Finale too** (2026-12-10); the rarer symbols ([ ] { } \\ | ~ ` and the like) stay in Free Play's symbol pages.

  ### The agreed shape

  **Part one, the letters (to the Finale):**
  1. f j, then space straight after.
  2. The rest of the home row in mirrored pairs.
  3. The other letters in mirrored pairs, in an order for each layout and words language (pairs ranked
  … (2705 more characters)
  ```

</details>

## 🧑 Sent while Claude was working

> We could also split the course into different sections like "books" or "novels" almost like the different units of a course. This might make it a bit more interesting rather than one massive chapter list

<details><summary>2 tool calls</summary>

- **Shell:** Fix the requirements line and check the parked book-menu work

  ```bash
  sed -i '' 's#QWERTY first: \[course-review/README.md\](course-review/README.md), with the questions to decide.#QWERTY first: [course-review/README.md](course-review/README.md), with the decisions taken from it.#' docs/REQUIREMENTS.md && grep -n "decisions taken" docs/REQUIREMENTS.md; cat /Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory/book-menus-paused.md | sed 1,8d; grep -n -i "notebook" docs/DESIGN.md | head -8
  ```
- **Shell:** Add the course-units idea to the review

  ```bash
  python3 - <<'EOF'
  p='docs/course-review/README.md'
  s=open(p).read()
  s=s.replace("""Still to settle while building:""","""**Idea (proposed 2026-12-10, not decided): split the course into units.** Every long course groups its lessons. TypingClub has sections (Home Row, Top Row, Bottom Row, Shift Key, Numbers, Symbols) with a game at the end of each. Typing.com has units (Starting Out, Reaching Out, The Home Stretch) that end with a review and a test, and AgileFingers has five modules. Units would make the course a few short goals instead of one long chapter list. A possible split, about six unit
  … (602 more characters)
  ```

</details>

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

<details><summary>1 tool call</summary>

- **Shell:** Record the notebooks decision and rerun the checks

  ```bash
  python3 - <<'EOF'
  p='docs/course-review/README.md'
  s=open(p).read()
  s=s.replace("**Idea (proposed 2026-12-10, not decided): split the course into units.**","**The course is split into notebooks** (decided 2026-12-10).")
  s=s.replace("""Each unit could end with a review page or a longer A few lines, and Contents would show the units instead of one list. What to call them is open: the game already calls a course a notebook, so "books" inside it may confuse.""","""Each unit is its own **notebook**, a stack of short notebooks each with its own cover, so finishing one feels like finishing the course
  … (1195 more characters)
  ```

</details>

### 🤖 Claude

The course is split into short notebooks, about six of them, each with its own cover. Finishing one should feel like finishing the course does now. It's recorded in the review, [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) and my milestone notes. The six-way split in the review is still a first guess.

There's a naming clash to sort out when we build it. "Notebook" already means a whole run: Free Write, New Notebook, and the run kept in the save. The words in the game and the save format will both need changes.

That finishes milestone 51's review. [docs/course-review/README.md](docs/course-review/README.md) has the research, the decisions, the agreed shape of the course, and the details to settle while building. `npm run check` still passes.

Nothing is committed yet. Committing means the review, the coverage script and the doc updates on `feat/m51-course-review`, with this session's transcript exported to `docs/transcripts/` as usual.

Shall I commit milestone 51 on `feat/m51-course-review`?

## 🧑 Prompt

> And make sure that our course still includes the line writing feature that we added several milestones ago although it may need to be refactored to fit the new structure

<details><summary>1 tool call</summary>

- **Shell:** Record that A few lines stays in the new course

  ```bash
  python3 - <<'EOF'
  p='docs/course-review/README.md'
  s=open(p).read()
  s=s.replace("""Still to settle while building:""","""**A few lines stays** (milestone 50; decided 2026-12-10), refactored to fit:
  - **When it's offered.** Today it's after every third chapter from the space chapter (`fewLinesAfter`, `GAME_CONFIG.apprentice.fewLines.every`). With space in the first chapters and two keys a chapter, it can start much sooner. It could also tie to the notebooks, for example a longer page at each notebook's end.
  - **Which phrases fit.** Phrases are picked by the keys learned (`fittingPhrases`), so t
  … (1550 more characters)
  ```

</details>

### 🤖 Claude

I've recorded that A few lines (milestone 50's pages of real sentences between chapters) stays in the new course. I've taken it to be the line-writing feature you mean. It's noted in the review and the requirements, with what has to change:
- **When it's offered:** it now comes after every third chapter, starting from the space chapter. With space taught early and two keys per chapter, it can start much sooner. It could also be tied to the notebooks, for example a longer page at the end of each one.
- **Which phrases fit:** phrases are picked by the keys a player knows, so a new letter order changes which chapters have enough of them. The phrase lists need checking and growing for every layout and words language, and their tests change to match.
- **What phrases can hold:** with period and comma in the first notebooks, phrases can end with a period and use commas. After the Shift chapters they can start with capitals. After Enter is taught, a line end asks for Enter instead of taking it as a space.
- **Saves:** visits are counted by chapter number, so the save migration has to carry those over too. The pencil on finished chapters in Contents also needs to fit inside each notebook.

Nothing is committed yet. All of it is on `feat/m51-course-review`.

Shall I commit milestone 51 on `feat/m51-course-review`, with this session's transcript?

## 🧑 Prompt

> Yes, commit it

<details><summary>4 tool calls</summary>

- **Shell:** Read scan notes and export the transcript

  ```bash
  sed 1,8d /Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory/transcript-scan-no-secrets.md; npm run -s transcript 2>&1 | tail -5; git status --short
  ```
- **Shell:** Scan the transcripts for emails, paths and tokens

  ```bash
  for f in docs/transcripts/2026-12-10-next-milestone-88f31c45.md docs/transcripts/2026-12-10-ghost-icons-overflow-in-passage-selection-c0150d9d.md; do echo "== $f"; grep -n -o -E "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}|/Users/[A-Za-z]+|ghp_[A-Za-z0-9]+|sk-[A-Za-z0-9-]{8,}|gh[ousr]_[A-Za-z0-9]{10,}|[0-9]{3}-[0-9]{3}-[0-9]{4}" "$f" | sort | uniq -c | head; done; git diff --stat docs/transcripts/
  ```
- **Shell:** Check the transcripts for the user's name without typing it

  ```bash
  n="$(git config user.name)"; first="${n%% *}"; for f in docs/transcripts/2026-12-10-next-milestone-88f31c45.md docs/transcripts/2026-12-10-ghost-icons-overflow-in-passage-selection-c0150d9d.md; do echo "$f: $(grep -c -i -F "$first" "$f") name hits, $(grep -c -i 'originSessionId\|tool-results/' "$f") internal-path hits"; done
  ```
- **Shell:** Show the internal-path lines in the new transcript

  ```bash
  grep -n -i 'originSessionId\|tool-results/' docs/transcripts/2026-12-10-next-milestone-88f31c45.md | cut -c1-300
  ```

</details>

### 🤖 Claude

The scan is clean: no emails, tokens or names, and home-folder paths are already redacted. Committing.

<details><summary>1 tool call</summary>

- **Shell:** Commit milestone 51 on the feature branch

  ```bash
  git add docs/ARCHITECTURE.md docs/REQUIREMENTS.md docs/course-review package.json scripts/course-coverage.ts docs/transcripts && git commit -q -F - <<'EOF'
  Review the Learn to Type course structure (milestone 51)

  - docs/course-review/README.md: how TypingClub, Typing.com, Ratatype, AgileFingers, How To Type, GNU Typist, Typing.academy and keybr order their lessons, how Learn to Type compares, and the decisions taken (mirrored key pairs, space early, an order per layout and words language, period and comma with the letters, Shift, Enter, numbers and punctuation after the Finale, the course spl
  … (393 more characters)
  ```

</details>

### 🤖 Claude

I've committed milestone 51 as `3e990fb` on `feat/m51-course-review`. The working tree is clean. The commit holds:
- the course review, [docs/course-review/README.md](docs/course-review/README.md), with the research, every decision and the agreed shape
- the coverage script, run with `npm run course:coverage`
- the updates to the requirements and architecture docs
- the exported transcripts

I checked the transcripts before committing and found no emails, tokens or names. Home-folder paths were already removed by the export. The export also added the latest part of another session's transcript, the passage-list one, as it normally does.

Nothing a player sees has changed, so there's no release entry or version bump. Nothing is merged or pushed.

Shall I fast-forward `main` to `feat/m51-course-review` and delete the branch?

## 🧑 Prompt

> Yes, merge it

<details><summary>2 tool calls</summary>

- **Shell:** Fast-forward main to the branch and delete it

  ```bash
  git switch -q main && git merge --ff-only feat/m51-course-review | tail -2 && git branch -d feat/m51-course-review && git log --oneline -1 && git status -sb | head -1
  ```
- **Shell:** Note the merge in the milestone memory

  ```bash
  sed -i '' 's#(branch feat/m51-course-review)#(merged into main 2026-12-10 as 3e990fb, not pushed)#' /Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory/course-review-m51.md && grep -c "merged into main" /Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory/course-review-m51.md
  ```

</details>

### 🤖 Claude

`main` now includes milestone 51, merged as a fast-forward to `3e990fb`, and `feat/m51-course-review` is deleted. `main` is one commit ahead of `origin/main`; I haven't pushed it.

The next step is milestone 52: building the agreed course shape from the review. The review lists what to settle first:
- whether space shares chapter 1 with f j
- a rule for keys with no partner on the other hand
- where `;` and `-` go
- whether every layout and words language pair gets its own order
- the save migration
- how the work splits across notebooks
