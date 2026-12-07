# A page lost again and again gets gentler (2.52.3), 2026-12-07

The same study as `2026-12-07-retry-page` (`--personas average,kid,quick,slow --seeds 2 --hours 4 --speed 15`), after one change. After two lost tries in a row at the same ordinary Learn to Type page, each further try brings 15% fewer creatures, further apart, and one fewer on screen. It stops at 40% of the page and two on screen (`apprentice.streakEase`).

## Results

| Run | Chapter reached (before) | Longest losing streak (before) | Game overs (before) | Moments they'd want a grown-up (before) |
|---|---|---|---|---|
| average-s1 | 25 (25) | 3 (5) | 35 (34) | 3 (6) |
| average-s2 | 25 (24) | 3 (6) | 38 (40) | 8 (11) |
| kid-s1 | 18 (18) | 3 (8) | 22 (23) | 6 (11) |
| kid-s2 | 19 (19) | 2 (2) | 22 (26) | 2 (6) |
| quick-s1 | 27, in 163 min (171) | 3 (3) | 23 (24) | 0 (0) |
| quick-s2 | 27, in 170 min (172) | 3 (3) | 24 (20) | 0 (0) |
| slow-s1 | 19 (17) | 3 (15) | 46 (51) | 22 (35) |
| slow-s2 | 19 (17) | 3 (29) | 46 (55) | 24 (40) |

- **The wall is gone.** No one lost a page more than three times in a row. Before, the slow learner lost one page up to 29 times.
- **The slow learner gets two chapters further,** to 19, and spends far less time stuck.
- **Moments of wanting help fell by about a third overall** (109 to 65). The slow learner still has 22–24, because its patience runs out at three game overs in a row, the point where the easing has only just started.
- **Nobody is made too comfortable.** Faster players' results barely changed, because their pages are rarely lost twice in a row.

## Findings

**1. Keep it.** It ends long losing streaks without changing anything for players who aren't stuck.

**2. Easing could start one try sooner.** With `afterLosses` at 1, the second try would already be gentler, and the slow learner's streaks of three would mostly go. The cost is that a single unlucky loss also eases the page. Worth trying if the slow learner's 22–24 still looks too high.

**3. Since 2.52.0, the slow learner went from chapter 16 to 19 in the same 4 hours.** Its worst wall went from 17 tries at the Night Writer (`2026-12-06-power-tries`) to three lost tries in a row, and the quick persona was barely affected.
