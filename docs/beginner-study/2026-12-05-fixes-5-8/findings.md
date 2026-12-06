# Beginner study, 2026-12-05 (fixes 1–8): against the fixes 1–4 run

The same 8 careers as the [baseline](../2026-12-05/findings.md) and the [fixes 1–4 run](../2026-12-05-fixes/findings.md) (4 personas × 2 seeds, 4 simulated hours, 15×). This run adds fixes 5–8:
5. "Tricky chapter?" offers Relaxed after 3 game overs in a row in a Learn to Type chapter.
6. The Blotter unlocks at chapter 5.
7. The first chapter isn't graded.
8. The unlock dialog closes after the last "Use it now".

It also has the harness fix, so repeated game overs no longer end a run as a "stuck screen". The study's decider always accepts the offer; a real player can press "Keep going".

Numbers are in [summary.md](summary.md).

## Everyone gets further, and ordinary pages stop ending in game overs

| Run | Chapter at 60 / 120 min (fixes 1–4 → 1–8) | Furthest chapter | Game overs on ordinary pages | Longest boss wall |
|---|---|---|---|---|
| average-s1 | 8 / 11 → 10 / 14 | 14 → 17 | 37% → 8% | Lamp ch 14: 92 tries, 101 min |
| average-s2 | 8 / 11 → 10 / 14 | 14 → 17 | 37% → 15% | Lamp ch 14: 39 tries, 41 min |
| kid-s1 | 6 / 8 → 6 / 9 | 8 → 14 | 28% → 6% | Lamp ch 14: 46 tries, not beaten |
| kid-s2 | 6 / 8 → 6 / 10 | 11 → 14 | 35% → 12% | Lamp ch 14: 29 tries, not beaten |
| quick-s1 | 12 / 16 → 14 / 19 | 17 → 25 | 27% → 12% | Lamp ch 8: 11 tries |
| quick-s2 | 12 / 16 → 14 / 19 | 17 → 25 | 25% → 12% | Lamp ch 20: 9 tries |
| slow-s1 | 6 / 6 → 8 / 8 | 6 → 12 | 31% → 10% | Lamp ch 8: 101 tries, 123 min |
| slow-s2 | 6 / 6 → 6 / 8 | 6 → 12 | 31% → 6% | Lamp ch 8: 96 tries, 111 min |

Relaxed did what it was meant to: game overs on ordinary pages fell from 25–37% to 6–15%, and the slow learner got past the chapter-6 Spill (14 and 41 tries) for the first time. Grades barely moved. Pages graded C or better are about the same as before (average 14–18%, kid and slow under 10%), because Relaxed slows creatures but grades accuracy the same.

## New problems

**1. Everyone ends up on Relaxed for good, the quick player included.** All 8 careers took the offer, in chapter 4 (slow), 5 (kid) or 6 (average and quick), and none went back. That's about 90% of pages on Relaxed. The quick player reaches chapter 25 on Relaxed. The offer comes too easily, and nothing ever suggests going back up: "Ready for more?" only runs in Free Write.
- Count only ordinary pages toward the offer. Boss losses already have boss easing, and the slow learner's offer came from the chapter-4 Carbon Copy.
- Offer Normal again after a run of good pages on Relaxed. That could be a Learn to Type version of "Ready for more?" (`nudges.ts`).

**2. The Lamp is the new wall, at chapters 8 and 14.** The slow learner needs about 100 tries (nearly 2 hours) at chapter 8, even on Relaxed with boss easing at its limit. The average player and the kid need 30–90 tries at chapter 14. Losses are to leaks: 10 creatures past the margin in 30–75 seconds, at 2.5–6 wpm. The Lamp keeps sending Scrawlers (13–22 per try), so slowing time doesn't reduce how much there is to type.
- Let boss easing also space out the Lamp's Scrawlers (`boss.lamp.everyMs`), or lower `boss.ease.minScale` for the Lamp.
- Or move the Lamp later in Learn to Type, as the Spill was.

## Unchanged
- New things in the first 15 / 30 / 60 minutes are about the same (14–28 / 24–36 / 30–52).
- The summary's "First page" column still shows a grade (mostly F). That's the grade the game works out internally; since fix 7, players in chapter 1 no longer see it.
