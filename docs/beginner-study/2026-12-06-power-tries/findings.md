# Powers one at a time (2.52.0), 2026-12-06

The same study (`--personas average,kid,quick,slow --seeds 2 --hours 4 --speed 15`), after two changes from `2026-12-06-smooth-run`. Both come from the persona walkthrough's finding 2: powers were never used.
- The powers to press come 5, 6 and 7 chapters apart: the Paperweight at chapter 7, the Blotter at 12, the Highlighter at 18 and Pen Pals at 25.
- Each power gets one try. On the page after its card, the game slows down and asks for the power's key ("Press 1 now!"). The bot now answers after 2.5 s, as a beginner reading the note would.

## Results

| Run | Chapter reached | Powers by 4 h (before → now) | Paperweight / Blotter card (min) | Hardest boss now (before) |
|---|---|---|---|---|
| average-s1 | 22 | 3 → 3 | 22 / 57 | lamp ch 14: 11 tries (lamp ch 8: 8) |
| average-s2 | 22 | 3 → 3 | 23 / 61 | lamp ch 14: 10 tries (doubler ch 13: 10) |
| kid-s1 | 17 | 3 → 2 | 46 / 116 | lamp ch 14: 10 tries (lamp ch 8: 15) |
| kid-s2 | 17 | 3 → 2 | 47 / 115 | lamp ch 14: 8 tries (lamp ch 8: 9) |
| quick-s1 | 27, in 215 min (206) | 4 → 4 | 18 / 42 | lamp ch 14: 7 tries (7) |
| quick-s2 | 27, in 206 min (215) | 4 → 4 | 17 / 43 | lamp ch 8: 7 tries (lamp ch 14: 7) |
| slow-s1 | 16 | 3 → 2 | 35 / 112 | lamp ch 8: 17 tries (8) |
| slow-s2 | 16 | 3 → 2 | 35 / 112 | lamp ch 8: 9 tries (lamp ch 14: 33) |

- **Every power card got its try, and every try was answered.** That's 22 tries across the runs, so each power was used on purpose at least once.
- **Kid and slow learners now meet two powers in 4 hours, not three.** Their second power comes about 70 minutes after the first. Before, it came 20 minutes after.
- **Fewer slips fire powers.** Powers used without being asked fell from 33 to 15. Most of the 15 are the quick persona's Highlighter (key 2), which it gets at chapter 18.
- **Progress is the same.** Every persona reached the same chapter as before.
- **Boss walls moved around but didn't grow.** slow-s2's Night Writer at chapter 14 went from 33 tries to under 9. slow-s1's chapter 8 Night Writer went from 8 tries to 17. These moves look like seed noise: the bot only uses powers when asked or by a slip, so the change can't help it at a boss.
- **The first 30 minutes are a little calmer.** New things in the first 15, 30 and 60 minutes dropped by 1 or 2 for most runs.

## Findings

**1. The try works as meant in the study.** Whether it reads well to a real beginner needs the persona walkthrough (Layer 2) or a real child.

**2. The bot never uses a power after its try.** Real players might. The study can't tell whether the try makes powers stick, only that each one was seen working once.

**3. The number keys don't follow the unlock order.** The first power is 1 and the second is 3 (the Blotter). Renumbering would match the order a beginner learns them, but would move keys that current players know.
