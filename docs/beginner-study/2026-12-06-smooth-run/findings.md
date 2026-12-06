# Stepping up later (2.51.0), 2026-12-06

The same study (`--personas average,kid,quick,slow --seeds 2 --hours 4 --speed 15`), after two changes from `2026-12-06-beginner-first`:
- Chapters 1–5 don't count toward stepping up, and a smooth chapter may let one creature past the red line (`smoothRun`).
- The first power fired by a number key says which it was (the `oneKey` tip).

## Results

| Run | Chapter reached | Pages on Relaxed (first study → now) | Level steps now | Hardest boss now (first study) |
|---|---|---|---|---|
| average-s1 | 22 | 84% → 100% | none | lamp ch 8: 8 tries (lamp ch 14: 9) |
| average-s2 | 22 | 83% → 100% | none | doubler ch 13: 10 tries (lamp ch 14: 14) |
| kid-s1 | 17 | 100% → 100% | none | lamp ch 8: 15 tries (14) |
| kid-s2 | 17 | 86% → 100% | none | lamp ch 8: 9 tries (19) |
| quick-s1 | 27, in 206 min (216) | 79% → 92% | up in ch 11, down in ch 13 | lamp ch 14: 7 tries (lamp ch 20: 7) |
| quick-s2 | 27, in 215 min (214) | 81% → 97% | up in ch 10, down in ch 11 | lamp ch 14: 7 tries (lamp ch 20: 7) |
| slow-s1 | 16 | 85% → 100% | none | lamp ch 8: 8 tries (lamp ch 14: 18) |
| slow-s2 | 16 | 94% → 100% | none | lamp ch 14: 33 tries, 43 min (47 tries, 73 min) |

- **The early bounce is gone.** Nobody steps up after the two-key chapters any more.
- **Progress is the same.** Every persona reached the same chapter. quick-s1 finished 10 minutes sooner.
- **The worst walls are smaller.** slow-s2's Night Writer went from 47 tries to 33. kid-s2's went from 19 to 9, and slow-s1's from 18 to 8. kid-s1 is about the same (14 → 15).
- **The one-key tip came once per player, as meant.** For most runs it came in chapter 11, the first time a slip fired a power.
  - average-s1 had its first slip in chapter 22.
  - kid-s1 never fired a power.
  - quick-s2 has no tip logged at all, though it fired powers. Its first slip probably came while another toast was showing.
  - Powers fired by slips: 33, about the same as before.

## Findings

**1. Normal is too big a step for these beginners.**
- Only the quick persona ever earns a step up, and it falls back within 1–2 chapters both times.
- Everyone else stays on Relaxed for all 4 hours. Even the quick persona grades half its pages below C.
- So the hidden level now behaves mostly like "always Relaxed". The help that adapts is the pace and boss easing below Relaxed, not the level.
- → Options:
  - Leave it. Relaxed suits a beginner, and Normal stays in Free Play.
  - Add steps between Relaxed and Normal, so the course can speed up a little at a time.
  - Judge "ready for more" by speed rather than by nothing getting past (the parked finish-distance idea).

**2. The Night Writer at chapter 14 is still the wall for the slow persona** (33 tries). It has been the hardest boss in every study since 2.50.1.
