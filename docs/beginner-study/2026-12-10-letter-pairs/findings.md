# Letters in pairs (milestone 52), 2026-12-10

The same study as `2026-12-08-few-lines` (`--personas average,kid,quick,slow --seeds 2 --hours 4 --speed 15`), after milestone 52 rebuilt Learn to Type: 15 chapters instead of 27. Chapter 1 is f j, chapter 2 is space, and each later chapter teaches a mirrored pair (the same finger on both hands), period and comma included, in an order for the layout and words language. The study plays US QWERTY with English words. Pacing was retuned for the shorter course (`apprentice.pace` 0.47, and the chapters that bring in powers, creatures and run-ons roughly halved). Nothing was changed after this run.

## Results

| Run | Chapter reached (before, of 27) | Share of the course | Minutes (before) | Game overs (before) | A few lines written (before) |
|---|---|---|---|---|---|
| average-s1 | 15 (27) | finished (all but finishing) | 196 (240, not finished) | 0 (0) | 3 (6) |
| average-s2 | 15 (27) | finished (all but finishing) | 174 (240, not finished) | 0 (0) | 5 (4) |
| kid-s1 | 13 (18) | 87% (67%) | 240 | 0 (0) | 3 (2) |
| kid-s2 | 13 (19) | 87% (70%) | 240 | 1 (0) | 3 (2) |
| quick-s1 | 15 (27) | finished | 129 (197) | 9 (14) | 5 (6) |
| quick-s2 | 15 (27) | finished | 128 (192) | 9 (10) | 5 (6) |
| slow-s1 | 13 (20) | 87% (74%) | 240 | 11 (1) | 4 (4) |
| slow-s2 | 14 (21) | 93% (78%) | 240 | 10 (6) | 4 (4) |

New things in the first 15 / 30 / 60 minutes stayed about the same (average 22 / 34 / 45, before 20 / 31 / 46; kid 16 / 25 / 40, before 14 / 22 / 34).

## Findings

**1. The course is about a third shorter, as intended.** The average persona now finishes in 3–3¼ hours, where before it hadn't finished after 4. The quick persona finishes in about 2 hours 10 minutes instead of 3¼. Kid and slow personas reach chapter 13–14 of 15 in 4 hours, meaning they've learned every letter but q p z (and, for slow-s2, v m too). Before, after 4 hours they still lacked 8–10 letters.

**2. The end of the course is no harder than before, but slower players now reach it.** The Finale's creatures move at the same speed as before (109.7), and chapter 13 runs at 102, a step the old slow persona never reached in 4 hours. That's where its game overs are: 2, 2 and 6 in chapters 11–13 (slow-s1), with at most 2 losses in a row and no runs of 3 or more. The kid persona, slower but more accurate, lost only once. This is the course doing its job sooner, so nothing was tuned. If real slow learners find chapters 11–13 a wall, the place to ease them is `apprentice.pace` (each 0.04 lowers the Finale by about one step).

**3. Chapters take longer, since each teaches two keys.** Chapters 9–14 have five pages (a drip page, then four Scrawler pages), and the average persona spends 12–28 minutes on each, against 6–22 before. The quick persona's hardest boss took 2 tries, against 6–8 before.

**4. Chapters restarted after a break (seen before too).** When the scripted player comes back from a break between sittings, it starts its chapter over from page 1 instead of resuming. That inflates some chapters' page counts (kid-s1's chapter 9: 13 pages over three sittings, 52 minutes). The old study shows the same pattern at about the same rate (kid-s1 restarted chapters 11 times), so it comes from how the bot goes back in, not from this milestone. Worth checking separately whether a real player returning to Learn to Type lands on Continue.

**5. A few lines comes more often per chapter and about as often per hour.** It's offered every 2 chapters now (was 3), from chapter 6. Pages were written at chapters 6, 8, 10, … Accuracy is like before (the kid's first page, chapter 6, 48%; the average persona 62–80%).
