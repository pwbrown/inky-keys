# Resume from Contents (milestone 55), 2026-12-11

The same personas and seeds as `2026-12-10-part-two` (`--personas average,kid,quick,slow --seeds 2 --hours 7 --speed 15`). Two changes in the game:

- Opening the chapter in progress from Contents carries on the saved notebook, and Contents shows "page X of Y" on it.
- A resumed Learn to Type page starts with a full ink well.

Word-page comfort was switched off for this run (`comfortSteps: 0`), so this is the baseline for `2026-12-11-comfort`. The bot is unchanged: it still goes Learn to Type → Contents → the newest chapter, which is what a real player would do. It is not told to press Continue.

## Results

| Run | Course done at (min; before) | Chapter reached (before) | Longest losing run |
|---|---|---|---|
| average-s1 | 226 (280) | 25 (25) | 0 |
| average-s2 | 226 (257) | 25 (25) | 1 |
| kid-s1 | 333 (–) | 25 (17) | 3 |
| kid-s2 | 343 (–) | 25 (17) | 1 |
| quick-s1 | 166 (179) | 25 (25) | 3 |
| quick-s2 | 176 (192) | 25 (25) | 2 |
| slow-s1 | 390 (–) | 25 (19) | 2 |
| slow-s2 | 398 (–) | 25 (16) | 4 |

## Findings

**1. Every persona now finishes the course in 7 hours.** Kid and slow players got stuck at chapters 16–19 before. They now finish in 5.5–6.6 hours. Chapter 15 (the letters' Finale chapter) took the slow persona 169 minutes before and takes 40–50 minutes now. Average and quick players finish 15–55 minutes sooner, because they no longer restart long chapters after a break.

**2. A resumed page used to start with nearly no ink (a bug, fixed).** An earlier run of this study (thrown away) found that the notebook is saved for the next page with the ink left on the last one. Learn to Type fills the ink well only when a page turns, so a resumed page started almost empty, and every retry restored that same low ink. slow-s1 lost the chapter 15 Doubler 216 times in a row. The main menu's Continue tile already had this bug; resuming from Contents would have made it common. `continueNotebook` now fills the ink well in Learn to Type, and no run loses more than 4 pages in a row.

**3. The first hour is unchanged** (new things in 15 / 30 / 60 min within one or two of before).
