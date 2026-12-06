# Beginner study, 2026-12-05 (fixes 1–11): Learn to Type keeps pace

The same 8 careers as the earlier runs (4 personas × 2 seeds, 4 simulated hours, 15×). This run adds fix 11 to the [fixes 1–10 run](../2026-12-05-steady-lamp/findings.md):

11. Learn to Type keeps pace with the player (`apprentice.paceEase`). Each lost ordinary page adds one to a saved count, and each chapter cleared takes one off. From 3, Learn to Type's pages run 10% slower per step, down to half speed.

Why: past chapter 8, creature speed on Relaxed is flat (about 79), and wrong keys cost no ink. Pages were lost to leaks, from more and longer words than a beginner could keep up with.

Numbers are in [summary.md](summary.md).

## Fewer lost pages, and everyone gets further

| Run | Lost ordinary pages from ch 9 (1–10 → 1–11) | Furthest chapter | Chapter at 60 / 120 min |
|---|---|---|---|
| average-s1 | 28% → 17% | 17 → 22 | 11 / 16 → 11 / 16 |
| average-s2 | 27% → 16% | 17 → 21 | 10 / 15 → 10 / 16 |
| kid-s1 | 32% → 22% | 16 → 17 | 8 / 11 → 6 / 11 |
| kid-s2 | 31% → 21% | 16 → 16 | 6 / 11 → 6 / 11 |
| quick-s1 | 20% → 13% | 25 → 27, **finished the course** in 218 min | 13 / 19 → 13 / 20 |
| quick-s2 | 20% → 14% | 25 → 27, **finished the course** in 203 min | 14 / 19 → 14 / 20 |
| slow-s1 | 39% → 24% | 13 → 15 | 6 / 9 → 6 / 9 |
| slow-s2 | 43% → 26% | 13 → 14 | 7 / 9 → 6 / 9 |

Every persona saw the "Slower for now" toast twice over 4 hours. That's quiet enough not to nag. The quick persona is the first to finish all 27 chapters.

## The Spill became the slow learner's wall

At chapter 12 the slow learner took 53 and 78 tries (69 and 94 minutes) at the Spill. Before, it took 13–17 tries. The Spill drips every 1.2 s whatever the difficulty, as the Night Writer used to. Its tries were lost to about 20 drops reaching the margin, at 2–5 wpm. A slower page gives more time per drop, but slowing it doesn't cut the number of drops.

Fix (made after this run): the Spill's drips are now spaced like the Night Writer's, by difficulty and easing (`spillWaitMs`). Checked in the [next run](../2026-12-05-pace-spill/findings.md).
