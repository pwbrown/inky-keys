# Ease a lost page from the second try (2.52.4), 2026-12-07

The same study as `2026-12-07-streak-ease` (`--personas average,kid,quick,slow --seeds 2 --hours 4 --speed 15`), after one change: a lost Learn to Type page now gets gentler from its second try, not its third (`apprentice.streakEase.afterLosses` 1, was 2).

## Results

| Run | Chapter reached (before) | Game overs (before) | Longest losing streak (before) | Moments they'd want a grown-up (before) |
|---|---|---|---|---|
| average-s1 | 26 (25) | 33 (35) | 2 (3) | 2 (3) |
| average-s2 | 26 (25) | 43 (38) | 7, the Doubler at ch 14 (3) | 9 (8) |
| kid-s1 | 19 (18) | 21 (22) | 2 (3) | 5 (6) |
| kid-s2 | 19 (19) | 23 (22) | 2 (2) | 3 (2) |
| quick-s1 | 27, in 164 min (163) | 19 (23) | 1 (3) | 0 (0) |
| quick-s2 | 27, in 173 min (170) | 28 (24) | 4 (3) | 0 (0) |
| slow-s1 | 20 (19) | 40 (46) | 3 (3) | 16 (22) |
| slow-s2 | 19 (19) | 36 (46) | 3 (3) | 15 (24) |

- **The slow learner's moments of wanting help fell by about a third** (46 to 31), and its game overs by 16. Across all runs these moments fell from 65 to 50.
- **Everyone else gets the same or a little further.** The average persona reached chapter 26 (was 25) and kid-s1 reached 19 (was 18).
- **The quick persona isn't helped along.** It finished in the same time, with as many or more pages graded A or B (15 and 25, before 9 and 19).
- **average-s2's seven losses in a row were a boss page** (the Doubler, chapter 14). Boss pages have their own easing, unchanged here, and the same boss took 2 tries in other runs, so this looks like seed noise.

## Findings

**1. Keep it.** Starting one try sooner helps the slow learner most and changes little for anyone else.

> **Correction (later the same day):** the "moments they'd want a grown-up" in this study (and in `retry-page` and `streak-ease`) counted game overs since the last finished chapter, not in a row. Recounted from the page results, the slow learner had one run of three losses in a row in each run (the longest was 3), and the only longer runs were average-s2's boss page (7) and quick-s2's (4). It loses 38–42% of its first tries at a new page, against 20–30% for the others. See `docs/beginner-study/README.md`.

**2. The slow learner still has 15–16 moments of wanting help in 4 hours,** mostly runs of three losses, each new page tried once at full strength and then eased. That's about one every 15 minutes. Further help for it would mean a gentler first try, which is the open "Normal is too big a step" and Relaxed-floor question, not streak easing.
