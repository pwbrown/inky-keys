# A full ink well on every Learn to Type page (2.54.0), 2026-12-07

The same study as `2026-12-07-beginner-stars` (`--personas average,kid,quick,slow --seeds 2 --hours 4 --speed 15`), after one change: each Learn to Type page starts with a full ink well, in place of carrying ink across the chapter (`apprentice.fullInkEachPage`). That study found lost first tries at word pages started with about 45% ink, won ones with about 85%.

## Results

| Run | Chapter reached (before) | Game overs (before) | Longest losing run (before) | Pages with 1 / 2 / 3 stars |
|---|---|---|---|---|
| average-s1 | 27 (26) | 21 (34) | 2 (2) | 2% / 89% / 9% |
| average-s2 | 27 (26) | 22 (31) | 2 (2) | 4% / 80% / 16% |
| kid-s1 | 20 (17) | 17 (19) | 2 (2) | 18% / 72% / 10% |
| kid-s2 | 20 (19) | 15 (23) | 2 (2) | 20% / 72% / 9% |
| quick-s1 | 27, in 161 min (169) | 22 (28) | 2 (5) | 0% / 74% / 26% |
| quick-s2 | 27, in 161 min (164) | 25 (29) | 4 (4) | 1% / 75% / 25% |
| slow-s1 | 20 (19) | 32 (38) | 2 (3) | 49% / 46% / 4% |
| slow-s2 | 20 (19) | 33 (41) | 2 (3) | 45% / 51% / 4% |

First tries at ordinary pages lost (before):

| Persona | All | Letter pages | Word pages |
|---|---|---|---|
| slow | 34% (38%) | 1 of 69 (6 of 68) | 38 of 47, 81% (36 of 43, 84%) |
| kid | 19% (29%) | 0 of 70 (4 of 66) | 22 of 45, 49% (26 of 37, 70%) |
| average | 20% (30%) | 0 of 84 (3 of 82) | 34 of 90, 38% (46 of 83, 55%) |
| quick | 18% (24%) | 1 of 84 (4 of 84) | 31 of 92, 34% (38 of 92, 41%) |

## Findings

**1. Keep it.** Every persona has fewer game overs (2 to 13 fewer in 4 hours), the kid and the slow learner get one to three chapters further, and nobody loses a page more than twice in a row except one quick run (4). A child can't lose a page now because of the one before.

**2. Faster players aren't made comfortable.** The quick persona finishes the course 3–8 minutes sooner, and its hidden level still steps up to Normal. It earns three stars on fewer pages (25–26%, was 36–41%), probably because with fewer losses its pages are slowed less often. Nobody had six top pages in a row.

**3. The slow learner's word pages are still too fast for it.** With a full well it still loses about four in five first tries at a word page, now with about 10 Scrawlers reaching the red line (before: 5, on half a well). Most are in chapters 16 and later (25 of 36 first tries there lost). Its simulated speed is 7–9 wpm, while those pages send about 25 words a minute (`spawnIntervalMs` ~2.2 s, up to 5 on screen). The kid improved most (70% to 49% of word pages lost), the slow learner hardly at all. This is the next lever: word pages paced to the player's typing speed, or fewer Scrawlers on screen in Learn to Type, rather than ink.

**4. The slow learner's one-star share rose** (39–42% to 45–49%). It reaches chapters 19–20 more often, where it's least accurate; not a sign of harm.
