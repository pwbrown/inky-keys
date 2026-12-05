# Beginner study, 2026-12-05 (fixes 1–4): against the baseline

The same 8 careers as the [baseline](../2026-12-05/findings.md) (4 personas × 2 seeds, 4 simulated hours, 15×), with fixes 1–4 from `feat/boss-easing`:
1. Bosses slow down after repeated losses.
2. A lost boss page is retried on its own.
3. The game-over card says why the page was lost.
4. The Squid opens the boss order, and the Spill moves to chapter 6.

Numbers are in [summary.md](summary.md).

## The walls are mostly gone

| Run | Chapter at 60 / 120 min (before → after) | Furthest chapter | Worst boss, before | Worst boss, after |
|---|---|---|---|---|
| average-s1 | 3 / 8 → 8 / 11 | 8 → 14 | Lamp ch 8: 64 tries, 152 min, not beaten | Lamp ch 8: 18 tries, 13 min |
| average-s2 | 3 / 8 → 8 / 11 | 13 → 14 | Spill ch 3: 42 tries, 71 min | Lamp ch 8: 19 tries, 14 min |
| kid-s1 | 3 / 3 → 6 / 8 | 3 → 8 | Spill ch 3: 75 tries, 160 min | Lamp ch 8: 42 tries, not beaten (run stopped early) |
| kid-s2 | 3 / 3 → 6 / 8 | 8 → 11 | Spill ch 3: 59 tries, 132 min | Spill ch 6: 26 tries, 20 min |
| quick-s1 | 8 / 14 → 12 / 16 | 14 → 17 | Lamp ch 14: 54 tries, not beaten | Lamp ch 14: 9 tries, 4 min |
| quick-s2 | 8 / 14 → 12 / 16 | 14 → 17 | Lamp ch 14: 52 tries, not beaten | Lamp ch 14: 17 tries, 11 min |
| slow-s1 | 3 / 3 → 6 / 6 | 3 → 6 | Spill ch 3: 124 tries, not beaten | Spill ch 6: 42 tries, not beaten (run stopped early) |
| slow-s2 | 3 / 3 → 6 / 6 | 3 → 6 | Spill ch 3: 123 tries, not beaten | Spill ch 6: 42 tries, not beaten (run stopped early) |

The Squid and Carbon Copy fell in 1–5 tries for everyone, the slow learner included. Every boss wall that remains is minutes long, not hours. The exception is the slow learner at the Spill. At 3–5 wpm, even half speed (`boss.ease.minScale`) is too fast for them.

## A new problem: ordinary pages from chapter 6 on

Game overs on ordinary (non-boss) pages went from 0–9% to 30–58%. The share of ordinary pages graded C or better fell from about 50% to about 20% for the average persona.

The cause is not the fixes making pages harder. Before, the hour or more stuck at the chapter-3 Spill was accidental practice: the average player reached chapter 8 at 13 wpm. Now they reach it at 10.5 wpm. Creature speed rises about 10% a chapter from chapter 5 (79 → 91 → 105 → 116), faster than a beginner's skill grows. Ordinary-page game overs start where that speed outruns them:

- average: chapters 8–13 (about half the pages lost)
- kid: chapters 5–11
- slow: chapter 6, where page 1 was lost 38 times out of 62
- quick: chapters 13–17

Two runs were stopped early by the study's stuck-screen guard, which counted repeated game overs as a frozen screen. That's fixed in the harness now.

## What's next

- **Fix 5 ("Tricky chapter?", built after this run)** offers Relaxed after 3 game overs in a row in one chapter. That's exactly this case: it should catch the slow learner at chapter 6 and the average player at chapter 8. Rerun with fixes 5–8 to check.
- If Relaxed isn't enough: let Learn to Type's creature speed follow the player more closely past chapter 5. For example, extend `apprentice.easeChapters` beyond 8, or slow the speed growth for players on Relaxed.
- The slow learner's Spill: a lower `boss.ease.minScale` (0.35?), or let "Try Relaxed" also apply to boss speed. It does already, since boss pages use the page's difficulty, so check this in the rerun first.
