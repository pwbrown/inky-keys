# Try the page again (2.52.2), 2026-12-07

The same study as `2026-12-07-no-walls` (`--personas average,kid,quick,slow --seeds 2 --hours 4 --speed 15`), after one change: a lost Learn to Type page is now tried again on its own, starting with at least the ink the chapter began with. Before, a lost page sent the player back to the chapter's first page.

## Results

| Run | Chapter reached (before) | Replayed pages (before) | Game overs (before) | Moments they'd want a grown-up (before) | Longest losing streak |
|---|---|---|---|---|---|
| average-s1 | 25 (22) | 14 (47) | 34 (25) | 6 (5) | |
| average-s2 | 24 (21) | 17 (53) | 40 (25) | 11 (5) | |
| kid-s1 | 18 (17) | 24 (41) | 23 (19) | 11 (4) | |
| kid-s2 | 19 (17) | 23 (43) | 26 (21) | 6 (5) | |
| quick-s1 | 27, in 171 min (220) | 11 (51) | 24 (33) | 0 (0) | |
| quick-s2 | 27, in 172 min (213) | 14 (58) | 20 (22) | 0 (0) | |
| slow-s1 | 17 (16) | 9 (43) | 51 (30) | 35 (13) | 15, ch 14 page 2 |
| slow-s2 | 17 (16) | 8 (47) | 55 (35) | 40 (19) | 29, ch 13 page 2 |

Replayed pages means ordinary pages played again after they'd already been cleared.

- **Everyone gets further.** The average persona reached 2 or 3 chapters further, kid and slow one or two. The quick persona finished the course about 45 minutes sooner. Replays of pages already cleared fell from 383 to 120.
- **The slow learner now loses the same page over and over.** slow-s2 lost chapter 13's page 2 29 times in a row, and slow-s1 lost chapter 14's page 2 15 times. Game overs went up overall (210 to 273), and the slow learner's moments of wanting help went from 13–19 to 35–40. These walls were there before, but the old loop hid them: each restart began with a page 1 it could win, which broke up the run of losses.
- **The wall is the Scrawler page.** Page 2 of chapters 13 and 14 is a Scrawler page. There the slow learner types at about 5 wpm with 55–67% accuracy and lets 6 or 7 Scrawlers reach the red line, which empties the ink well. This happens at the slowest pace `paceEase` allows (half speed).

## Findings

**1. Keep the page retry.** It does what it was for: no more replaying cleared pages, and every persona gets further in the same time.

**2. The slow learner's real wall is now in plain view: Scrawler pages from about chapter 12 on.** Half speed isn't slow enough for it. The next step is the one held back last time: let `paceEase` go slower (`minScale` from 0.5 to about 0.35). Another option is to make a page that's been lost several times in a row shorter or sparser, so a losing streak can't run to 29.

**3. "Moments they'd want a grown-up" counts game overs in a row,** so it rose even though progress improved. Read it together with chapter reached and longest losing streak.
