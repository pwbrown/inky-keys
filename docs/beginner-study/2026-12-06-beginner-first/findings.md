# Beginner-first Learn to Type (2.51.0), 2026-12-06

The same study as before (`--personas average,kid,quick,slow --seeds 2 --hours 4 --speed 15`), on `feat/beginner-first-course`:
- a hidden course level that steps by itself (`courseStep`);
- no difficulty picker;
- a plain page card until chapter 6;
- one-key powers.

Compared with `2026-12-05-pace-spill`.

The run started before one fix: starting a chapter used to change Free Play's difficulty. That fix doesn't change how Learn to Type plays.

## Results

| Run | Chapter reached (before → now) | Pages on Relaxed (before → now) | Level steps | Powers fired |
|---|---|---|---|---|
| average-s1 | 22 → 22 | 88% → 84% | up after ch 2, down in ch 8 | 0 → 1 |
| average-s2 | 21 → 22 | 80% → 83% | up after ch 2, down in ch 8 | 0 → 2 |
| kid-s1 | 17 → 17 | 87% → 100% | none | 0 → 0 |
| kid-s2 | 17 → 17 | 87% → 86% | up after ch 2, down in ch 6 | 0 → 0 |
| quick-s1 | 27 in 219 min → 27 in 216 min | 69% → 79% | up after ch 2, down in ch 10 | 0 → 20 |
| quick-s2 | 27 in 218 min → 27 in 214 min | 76% → 81% | up after ch 2, down in ch 9 | 0 → 9 |
| slow-s1 | 16 → 16 | 85% → 85% | up after ch 2, down in ch 6 | 0 → 1 |
| slow-s2 | 16 → 16 | 84% → 94% | up after ch 2, down in ch 5 | 0 → 1 |

- **Progress is the same or a little better.** Every persona reached the same chapter, and the quick persona finished 2–4 minutes sooner. Grades are unchanged: most pages are still below C.
- **The hardest boss moved.** The Night Writer is still the wall, but where it bites changed:
  - kid: its chapter 8 visit, at 14 and 19 tries (it was chapter 14, at 8 tries);
  - slow-s2: chapter 14, at 47 tries and 73 minutes (it was 10 tries at chapter 8). This is the worst wall in this run.

## Findings

**1. The level steps up too early, then never again.**
- Seven runs of eight went up to Normal after chapters 1 and 2. Those chapters have two or three keys and almost nothing gets past, so they prove little.
- Every one came back down 3–8 chapters later.
- None went up again. Later chapters almost always let something past the red line, so "two chapters in a row with nothing past" never happens again.
- Overall, the time on Relaxed went up for the quick persona (69–76% → 79–81%), which is the opposite of the plan's expectation.
- → Options:
  - Don't count chapters before `apprentice.statsFromChapter` (or the first boss) toward stepping up.
  - Allow a leak or two in a "smooth" chapter.
  - Or use a skill signal such as how far from the red line words are finished (a parked idea).

**2. Slips onto the number row now fire powers.**
- The simulated typist sometimes presses a physical neighbour of the key it wants. For q, w and e, that's 1, 2 and 3.
- Those slips used to count as mistakes. Now they fire a power when one is ready: 21 Highlighters, 7 Paperweights and 6 Blotters across the runs, all by accident. The bot never presses a number on purpose.
- That's kinder than a mistake, but a beginner may not know why the page suddenly slowed down or turned yellow. It also spends charges they might have wanted later.
- → Options:
  - Keep it. A free power is a nice surprise, and it shows the power.
  - Fire only on a deliberate press (for example, not within a short time after another key).
  - Show a one-line "You used the Highlighter (2)" toast the first time.

**3. The plain card and one-key tips can't be judged here.** The bot doesn't read cards or choose to use powers. The Layer 2 persona walkthrough (kid, about 120k Sonnet tokens) would show whether a seven-year-old reads "Letters typed", and whether it presses 3 on purpose.
