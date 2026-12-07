# Slower pace wear-off (tried, not kept), 2026-12-07

The same study as `2026-12-07-ease-sooner` (`--personas average,kid,quick,slow --seeds 2 --hours 4 --speed 15`), with one change tried on a branch: a cleared Learn to Type chapter took half a loss off `paceLosses` instead of one (`paceEase.recoverPerChapter` 0.5). The aim was fewer lost first tries at new pages for the slow learner. Both studies are counted the new way: game overs in a row, from the page results.

## Results

| Run | Chapter reached (before) | First tries lost (before) | Longest losing run (before) | Game overs (before) |
|---|---|---|---|---|
| average-s1 | 26 (26) | 29% (30%) | 2 (2) | 31 (33) |
| average-s2 | 25 (26) | 31% (28%) | 2 (7, a boss) | 30 (43) |
| kid-s1 | 19 (19) | 26% (27%) | 2 (2) | 19 (21) |
| kid-s2 | 18 (19) | 26% (28%) | 1 (2) | 21 (23) |
| quick-s1 | 27, in 178 min (164) | 22% (20%) | 2 (1) | 22 (19) |
| quick-s2 | 27, in 192 min (173) | 20% (26%) | 2 (4) | 25 (28) |
| slow-s1 | 20 (20) | 41% (42%) | 3 (3) | 40 (40) |
| slow-s2 | 20 (19) | 43% (38%) | 3 (3) | 36 (36) |

## Findings

**1. It didn't help the slow learner.** It still lost about 4 in 10 first tries, had the same number of game overs, and reached the same chapters. Its slowdown is probably at the half-speed floor either way, so wearing off more slowly changes nothing for it.

**2. It cost the quick persona 15–20 minutes** to finish the course. An early stumble kept its pages slow for longer than it needed.

**3. Not kept.** `recoverPerChapter` stays at 1. The slow learner's first tries are lost at the pace floor, so the remaining lever is the floor itself or the pages, not how fast the slowdown wears off. Its losing runs are short (three at most), so this may be as far as easing needs to go.
