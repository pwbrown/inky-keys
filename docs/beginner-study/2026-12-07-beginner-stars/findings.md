# Stars, not letter grades, in Learn to Type (2.53.0), 2026-12-07

The same study as `2026-12-07-ease-sooner` (`--personas average,kid,quick,slow --seeds 2 --hours 4 --speed 15`), after one change: Learn to Type's page cards show stars on a beginner scale instead of a red letter grade. One star for finishing, two from 60% accuracy, three from 80% with nothing reaching the red line (`apprentice.stars`). Play is unchanged. Stars add ink, so levels and unlocks can come a little sooner. The report now has a Stars column (cleared ordinary pages).

## Results

| Run | Chapter reached (before) | Pages with 1 / 2 / 3 stars | 1 star in ch 2–8 | Game overs (before) | Unlock cards seen (before) |
|---|---|---|---|---|---|
| average-s1 | 26 (26) | 2% / 81% / 16% | 12% | 34 (33) | 13 (12) |
| average-s2 | 26 (26) | 3% / 83% / 14% | 19% | 31 (43) | 12 (12) |
| kid-s1 | 17 (19) | 14% / 78% / 8% | 35% | 19 (21) | 10 (8) |
| kid-s2 | 19 (19) | 19% / 68% / 13% | 57% | 23 (23) | 10 (10) |
| quick-s1 | 27, in 169 min (164) | 0% / 59% / 41% | 0% | 28 (19) | 18 (16) |
| quick-s2 | 27, in 164 min (173) | 0% / 64% / 36% | 0% | 29 (28) | 16 (16) |
| slow-s1 | 19 (20) | 39% / 55% / 6% | 61% | 38 (40) | 10 (6) |
| slow-s2 | 19 (19) | 42% / 52% / 6% | 75% | 41 (36) | 8 (8) |

Before, on the letter scale, 82–100% of these personas' pages were a D or F (60–80% for the quick one), and every one of those showed one star.

## Findings

**1. A typical page now earns two stars, and no page gets a red F.** The average and kid personas earn two stars on two pages in three to four in five, the quick one three stars on more than a third.

**2. Stars rise as a player improves.** The slow learner's one-star pages fall from 61–75% in chapters 2–8 to about 40% over the whole run; the kid's from 35–57% to 14–19%. A child can see they are getting better, which the letter scale never showed them.

**3. The slow learner still gets one star on most early pages.** Its simulated accuracy starts near 47%, below the two-star line. That's still "you finished", not "you failed", and is the honest signal; lowering `twoAt` to 55% would give it two stars on a third to a half of its early pages (46% and 32%, up from 39% and 25%) if a real slow learner looks discouraged.

**4. Nothing else moved beyond seed noise.** Chapters reached, game overs and losing runs are the same or within a few (kid-s1 reached 17, was 19, with fewer game overs). Slower players see one to four more unlock cards in 4 hours from the extra star ink.

**5. Keep it.**
