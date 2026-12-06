# Beginner study, 2026-12-05 (fixes 1–10): against the fixes 1–8 run

The same 8 careers as the earlier runs (4 personas × 2 seeds, 4 simulated hours, 15×). This run adds two fixes from the [fixes 1–8 findings](../2026-12-05-fixes-5-8/findings.md):

9. "Tricky chapter?" counts only ordinary pages, and "Ready for more?" offers the next difficulty up after 2 smooth Learn to Type chapters in a row below Normal (`nudges.steady`).
10. The Night Writer sends fewer Scrawlers on easier difficulties and while it's eased (`lampWaitMs`).

The study's decider always takes "Tricky chapter?". Only the quick persona takes "Ready for more?".

Numbers are in [summary.md](summary.md).

## The Lamp wall is gone

| Run | Chapter at 60 / 120 min (1–8 → 1–10) | Furthest chapter | Lamp, worst (1–8 → 1–10) | Longest boss wall now |
|---|---|---|---|---|
| average-s1 | 10 / 14 → 11 / 16 | 17 → 17 | 92 tries, 101 min → 8 tries, 14 min | Lamp ch 8: 8 tries |
| average-s2 | 10 / 14 → 10 / 15 | 17 → 17 | 39 tries, 41 min → under 10 tries | Spill ch 6: 18 tries, 17 min |
| kid-s1 | 6 / 9 → 8 / 11 | 14 → 16 | 46 tries, not beaten → under 10 tries | Spill ch 12: 11 tries, 28 min |
| kid-s2 | 6 / 10 → 6 / 11 | 14 → 16 | 29 tries, not beaten → 14 tries, 25 min | Lamp ch 8: 14 tries, 25 min |
| quick-s1 | 14 / 19 → 13 / 19 | 25 → 25 | 12 tries → 7 tries | Lamp ch 8: 7 tries |
| quick-s2 | 14 / 19 → 14 / 19 | 25 → 25 | 9 tries → 8 tries | Lamp ch 8: 8 tries |
| slow-s1 | 8 / 8 → 6 / 9 | 12 → 13 | 101 tries, 123 min → 17 tries, 28 min | Spill ch 6: 42 tries, 54 min |
| slow-s2 | 6 / 8 → 7 / 9 | 12 → 13 | 96 tries, 111 min → under 10 tries | Spill ch 12: 13 tries, 39 min |

No boss now takes more than 18 tries, except the slow learner's chapter-6 Spill in one seed (42 tries, 54 min; the other seed took 16). The kid and the slow learner each reach 2 chapters further.

## The offers

- **"Tricky chapter?" comes later.** It now waits for losses on ordinary pages: chapter 5–6 for the slow learner and the kid, chapter 8 for the average player, chapter 11 for the quick player (before, chapters 4–6 for everyone). Still, 76% (quick) to 92% (slow) of pages are on Relaxed, against about 90% before.
- **"Ready for more?" never came, and that's right for these players.** Nobody had 2 chapters in a row on Relaxed with nothing past the margin. Even the quick player lets things past the margin in almost every chapter from 12 on, and loses pages in most. The last run's "everyone stays on Relaxed" was the course outpacing every persona, not the offer being too eager.
- **The cost of the later offer:** a few more game overs on ordinary pages before it comes, 13–30% (was 6–15%). The slow learner's chapters 9–13 lose 4–24 pages each, even on Relaxed.

## What's next

- **Learn to Type past chapter 8 outpaces everyone, even on Relaxed.** The quick persona still loses pages there. The course's creature speed keeps rising about 10% a chapter, the problem first seen in the [fixes 1–4 run](../2026-12-05-fixes/findings.md). Options: let `apprentice.easeChapters` follow the player for longer, or cap speed growth on Relaxed.
- **The Spill for the slow learner** varies a lot between seeds (16 vs 42 tries). Watch it in the next run before changing it.
