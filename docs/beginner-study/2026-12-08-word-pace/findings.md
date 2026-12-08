# Word pages at the player's speed (2.56.0, milestone 49), 2026-12-08

The same study as `2026-12-07-full-ink` (`--personas average,kid,quick,slow --seeds 2 --hours 4 --speed 15`), after one change: Learn to Type measures how fast the player types on its word pages, and a word page that would send letters faster than 1.1× that speed runs slower to fit, down to 30% (`apprentice.wordPace`, `src/core/wordPace.ts`).

A first version counted all the time words were on the page. On a slowed page, though, a fast typist spends that time waiting for the next word, which held the quick persona's measured speed down. This run counts time only while the player is typing a word or words are waiting. The quick persona's results hardly changed between the two versions.

## Results

| Run | Chapter reached (before) | Minutes (before) | Game overs (before) |
|---|---|---|---|
| average-s1 | 27 (27) | 229 (235) | 0 (21) |
| average-s2 | 27 (27) | 239 (240) | 0 (22) |
| kid-s1 | 19 (20) | 240 | 0 (17) |
| kid-s2 | 19 (20) | 240 | 0 (15) |
| quick-s1 | 27 (27) | 176 (161) | 12 (22) |
| quick-s2 | 27 (27) | 171 (161) | 6 (25) |
| slow-s1 | 21 (20) | 240 | 7 (32) |
| slow-s2 | 21 (20) | 240 | 3 (33) |

First tries at ordinary pages lost (before):

| Persona | Letter pages | Word pages | Creatures past the red line, per word-page first try |
|---|---|---|---|
| slow | 4 of 72 (1 of 69) | 4 of 51, 8% (38 of 47, 81%) | 5.5 (9.2) |
| kid | 0 of 67 (0 of 70) | 0 of 41, 0% (22 of 45, 49%) | 0.8 (8.0) |
| average | 0 of 83 (0 of 84) | 0 of 92, 0% (34 of 90, 38%) | 0.7 (7.9) |
| quick | 6 of 84 (1 of 84) | 0 of 92, 0% (31 of 92, 34%) | 0.3 (6.7) |

## Findings

**1. It fixes the slow learner's word pages.** It now loses 8% of first tries at word pages (was 81%), with 3–7 game overs in 4 hours (was 32–33), and gets one chapter further.

**2. Everyone else now clears every word page.** The average and kid personas had no game overs at all in 4 hours, and fewer than one creature per page reaches the red line. Their remaining game overs, and the quick persona's, are on letter pages and bosses. Word pages may now be too comfortable: the next thing to try is more `headroom` (1.1 here), so pages run a little ahead of the player. `2026-12-08-word-pace-13` tries 1.3.

**3. The quick persona is slowed too.** Its word pages were also too fast for it (it lost 34% of first tries), so they slow down as well. Each word page takes about half as long again, and the course takes 10–15 minutes longer (171–176, was 161). It now earns fewer poor pages (50%, was 70–80%).

**4. The kid gets one chapter less far** (19, was 20). With no losses it spends longer on each word page instead of retrying shorter, sparser ones.
