# Part two (milestone 53), 2026-12-10

The same personas and seeds as `2026-12-10-letter-pairs` (`--personas average,kid,quick,slow --seeds 2 --speed 15`), but with 7 hours of play instead of 4 so that players reach part two: chapters 16–25 teach capitals (each hand's Shift), the numbers in pairs, `? !`, `' " : -`, and end with a review chapter and a second Finale. A few lines asks for Enter at each line's end from chapter 17. The study plays US QWERTY with English words. Two harness fixes came first: the bot now sends a real Enter key for a line end (it sent an unknown key before), and only the course's last Finale ends a run (the letters' Finale leads on to chapter 16). Nothing in the game was changed after this run.

## Results

| Run | Chapter reached (of 25) | Letters done at (min; before) | Course done at (min) | Part two minutes | Part two game overs | A few lines in part two |
|---|---|---|---|---|---|---|
| average-s1 | 25 | 206 (196) | 280 | 74 | 1 | 4 written, 75–84% |
| average-s2 | 25 | 178 (174) | 257 | 80 | 0 | 4 written, 68–82% |
| kid-s1 | 17 | 413 | – | – | 0 | – |
| kid-s2 | 17 | 408 | – | – | 0 | – |
| quick-s1 | 25 | 123 (129) | 179 | 57 | 7 | 3 written, 80–89% |
| quick-s2 | 25 | 132 (128) | 192 | 60 | 13 | 4 written, 86–93% |
| slow-s1 | 19 | 383 | – | – | 0 | 1 written, 65% |
| slow-s2 | 16 | 419 | – | – | 0 | – |

The letter chapters run as in the last study (the same seeds finish them within ten minutes of before), so the first hour, new things in 15 / 30 / 60 minutes included, is unchanged.

## Findings

**1. Part two is short and gentle, as planned.** The average persona takes about 75–80 minutes for all ten chapters (5–13 minutes each, mostly four pages a chapter), with one game over between the two runs and two or three stars on every page. Its accuracy holds at 72–85% and its page speed at 9–14 wpm, about where it ended the letters. Capitals, numbers and marks don't slow it down: the typist model charges extra time for a capital and for each key's first presses, and the chapters still clear first time. Creatures stay at one level (102, a step below the letters' Finale), as `apprentice.partTwo.effectiveChapter` sets. The chapter 25 rows show a lower creature speed (66–88) only because that chapter has no drip page: the table's column is each chapter's first page, and word pages keep to the player's speed.

**2. Enter at line ends works for the bot, and A few lines stays as accurate.** Pages after chapters 17, 19, 21 and 23 were written by every run that reached them, at 68–93% accuracy, the same as or better than the letter chapters' pages (average 63–79%, quick 74–90%). Enter is one more key the typist has to find, and its slips are counted like any other.

**3. The quick persona loses more in part two, on Normal.** Both quick runs took "Ready for more?" again at chapters 18–19, so they played part two on Normal (creatures at 136) and lost 7 and 13 pages. Most were drip pages full of the new numbers (pages 1 and 3), and four were chapter 22's boss (the Doubler, 4 tries, the only run of three losses). They still finished the course in about 3 hours. This is the player choosing a harder setting; nothing was tuned. If real quick learners find the number drips too hard on Normal, `apprenticePlan` could give part two's chapters one drip page instead of two.

**4. Slower players don't reach part two in 7 hours.** Kid and slow personas reach chapter 15–19 (kid 17, slow 16 and 19), much as they reached 13–14 in 4 hours before. slow-s1 played chapters 16–18 with no game overs. Part two doesn't change their first 7 hours.

**5. Restarting a chapter after a break now costs the slow persona hours (seen before).** slow-s2 spent 169 minutes on chapter 15 (48 pages, 24 game overs). It loses pages 2–4 about twice each, and after every break between sittings the bot starts the chapter again from page 1, so it never reaches the Finale page in one sitting. The last study noted the same restart pattern (finding 4); this run shows how much it can cost on a long chapter. It comes from how the bot goes back in (the newest chapter from Contents), so whether a real player returning to Learn to Type lands on Continue is worth checking separately.
