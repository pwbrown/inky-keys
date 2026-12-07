# No boss walls (2.52.1), 2026-12-07

The same study as `2026-12-06-power-tries` (`--personas average,kid,quick,slow --seeds 2 --hours 4 --speed 15`), after Learn to Type stopped using the Spill and the Night Writer (`GAME_CONFIG.boss.apprenticeLeavesOut`). Its bosses now take turns as the Squid, Carbon Copy, Vanishing Ink and the Doubler, and its Finale is Vanishing Ink, the Squid and the Doubler. The card changes in the same release (the plainer game-over card and the Backspace keycap) don't affect the bot.

## Results

| Run | Chapter reached (before) | Hardest boss now (before) | Moments they'd want a grown-up (before) | First one at (min) |
|---|---|---|---|---|
| average-s1 | 22 (22) | squid ch 11: 2 tries (lamp ch 14: 11) | 5 (18) | 68 (20) |
| average-s2 | 21 (22) | doubler ch 14: 2 tries (lamp ch 14: 10) | 5 (21) | 72 (20) |
| kid-s1 | 17 (17) | carbon ch 16: 1 try (lamp ch 14: 10) | 4 (24) | 63 (41) |
| kid-s2 | 17 (17) | doubler ch 14: 2 tries (lamp ch 14: 8) | 5 (24) | 61 (42) |
| quick-s1 | 27, in 220 min (215) | doubler ch 10: 5 tries (lamp ch 14: 7) | 0 (1) | |
| quick-s2 | 27, in 213 min (206) | vanish ch 17: 1 try (lamp ch 8: 7) | 0 (3) | |
| slow-s1 | 16 (16) | doubler ch 14: 2 tries (lamp ch 8: 17) | 13 (36) | 40 (27) |
| slow-s2 | 16 (16) | doubler ch 10: 4 tries (lamp ch 8: 9) | 19 (34) | 38 (27) |

Across all eight runs:

| | Before | Now |
|---|---|---|
| Game overs | 368 | 210 |
| Game overs on a boss page | 217 | 22 |
| Boss page tries | 375 | 179 |
| Minutes on boss pages | 308 | 155 |

- **The walls are gone.** No boss took more than 5 tries. Most took 1 or 2.
- **Far fewer moments of wanting help.** These moments, more game overs in a row than the persona's patience, fell by about three quarters, from 161 to 51. The first one now comes after about an hour instead of 20 minutes (average) or 40 minutes (kid).
- **Progress is the same.** Every persona reached the same chapter, give or take one. The quick persona finished the course a few minutes later. The time saved on bosses went into ordinary pages: 1,039 of them instead of 953. How far a player gets is set by how fast their typing grows, not by the bosses.
- **The slow learner still struggles most.** It hit 13 to 19 of those moments, all on ordinary pages from about chapter 8 on. That's the open "Normal is too big a step" and pacing question, not a boss.

## Findings

**1. Leaving the two bosses out worked.** It cut game overs by 43% and frustration by three quarters, without slowing anyone down.

**2. What's left is ordinary pages for the slow learner.** The next lever is Learn to Type's pacing (`apprentice.pace` and the easing in `config.ts`), not more boss changes.

**3. The bot can see through hidden text.** It reads the words Carbon Copy and Vanishing Ink hide, so those two may still be harder for a real child than the study shows. The persona found Carbon Copy's "words I cannot see" confusing (`2026-12-06-persona`).
