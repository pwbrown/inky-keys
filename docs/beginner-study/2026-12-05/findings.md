# Beginner study, 2026-12-05: findings

The first baseline: 8 simulated careers (4 personas × 2 seeds, 4 simulated hours each, at 15×), Layer 1 only (no LLM persona yet). The numbers are in [summary.md](summary.md). `kid-s1` stopped at 175 minutes because its browser was taken over from outside (see "Harness notes").

## The short version

1. **The chapter-3 boss (the Spill) is a wall for most beginners.** It's a speed check, not an accuracy check. The average player needed 32–42 tries (56–72 minutes), the kid 59–75 tries (2¼–2¾ hours), and the slow learner never beat it in 123–124 tries over almost 4 hours.
2. **Nothing in Learn to Type reacts when a player fails over and over.** Every run had 70–120 moments where a child would have wanted help (3–6 game overs in a row), and the game never eased off, gave a hint or suggested something else.
3. **The game never suggests another mode** to anyone, including the quick learner.
4. **The first 15 minutes are busy but in order:** about 16 distinct new things, about one per page. The two heavy ones come early: a three-key power chord at minute 5 and a boss at minute 9, while the player knows only F, J, D and K.
5. **It never gets too easy.** No run ever had six top grades in a row, and 30–80% of pages were D, F or game over.

## Q1: Can a beginner start with little outside help?

**Getting started: yes.** The welcome flow (name, keyboard, "New to typing?") leads straight into Learn to Type at F and J, and the main menu put Learn to Type first on every one of the 72 visits. An earlier worry, that a returning player's menu highlights Free Play, did not reproduce in this run.

**Keeping going: not without help.** The first "I'd want a grown-up" moment (more game overs in a row than the persona's patience) came at minute 15–19 for every persona except the kid (minute 26), all of them at the Spill. From then on, help moments came every 2–3 minutes for as long as the player stayed on a boss wall.

## Q2: Is there enough information at every stage?

What this run can say (the persona walkthrough, Layer 2, will say more):
- Every new creature, boss and power gets a one-line card the first time it appears, on the page where it appears. That matches the "teach as it happens" rule.
- After a boss loss, the only option is **Retry chapter (Enter)**, which replays the whole chapter (3 pages, 4 from chapter 8). Nothing tells the player *why* they lost. Every Spill loss was the same story: about 10 drips leaked in about 28 seconds. The player never learns that speed is the problem, and the accuracy they see (70–80%) suggests they're doing fine.
- The unlock dialog stays open after **Use it now** and changes to **Using it ✓**, so it needs a second press to close. It's small, but it happened 4–6 times per run, and a beginner may not know what to press.
- Page 1 is graded F for nearly everyone (39–70% accuracy). For someone who has just found F and J, an F on the very first page is a discouraging first message.

## Q3: Too easy, or too hard too fast?

**Too hard, at specific points.** The difficulty doesn't creep up; it jumps at two bosses:

| Boss | Chapter | average | kid | slow | quick |
|---|---|---|---|---|---|
| Spill | 3 | 32 / 42 tries | 75 / 59 tries | 124 / 123, never beaten | 11 / 12 tries |
| Night Writer (Lamp) | 8 | 64 (not beaten) / 39 tries | 10 (not beaten, run ended) | – | 18 / 22 tries |
| Lamp again | 14 | – | – | – | 54 / 52, never beaten |

Every other boss (Vanishing Ink, Squid, Carbon Copy, Doubler) fell in 1 to 6 tries.

**Why the Spill is a wall:** it drips a new letter every 1.2 s (`src/core/config.ts:386`, `dripMs: 1200`). At chapter 3 a beginner types about 6–7 wpm on the page, roughly one correct key every 1.5–2 s while hunting. Drips pile up faster than they can be cleared. In losses the median was 10 leaks and 5 errors, and accuracy (70–80%) was no worse than on pages they cleared. The wins look like luck: a run of easy letters with fewer drips.

**Why the Lamp is a wall:** the lure speeds up as the boss loses lives (`everyMs { 3: 2600, 2: 1700, 1: 1100 }`, `src/core/config.ts:436`). Even the quick learner, at 84–92% accuracy and 27 wpm, lost to it 52–54 times at chapter 14. The study **understates** this: the bot can read text in the dark, which a real player can't.

**Between the walls, pages are hard, not easy:** 30% (quick) to 80% (slow) of all pages were D, F or game over, and nobody ever had six A/A+ in a row. There is no "too easy" stretch anywhere for a beginner.

## Q4: Bombarded with features, or well paced?

In the first 15 minutes there were 13–17 new things (16 for the average player), counting each card, toast and unlock once. In order:

- Minutes 0–1: three welcome steps, then F and J.
- Minutes 1–4: drips and Scrawlers cards, the First Page sticker, a margin note and a guide.
- Minute 4.6: D, and **the Blotter** ("Hold Enter, press 3, let go"), a chord for someone still hunting for D.
- Minute 6: Level 2 unlock dialog, then "Score ×2!".
- Minute 9: K, and **the first boss**.

The rate (about one thing per page) is fine. The *order* front-loads two hard things: a power that needs a key chord, and a boss after only four keys. After the Spill, the next new things are spread out (powers at 32 and 223 minutes, one boss card per chapter), so the middle game is well paced.

## Q5: Does the game suggest other modes and react to the player?

- **Suggestions: none, in any run.** Nudges only come in Free Play from chapter 5 with A/A+ grades (`src/core/nudges.ts:46`), and Learn to Type players never get there.
- **Reacting to struggle: none.** 70–124 help moments per run, and nothing changed: no easier retry, no hint, no "practise these keys first", no pointer to the Type Case's catch-up keys (the only adaptive feature, `src/ui/typeCase.ts:288`).
- **Reacting to success: never triggered**, but no one did well enough for long enough to tell whether it would.

## Suggested fixes, most useful first

1. **Ease a boss after repeated losses** (`src/core/campaign.ts`, tuning in `config.ts`). For example, after 3 losses in a row, slow the Spill's drips (1200 → 2000+ ms) and the Lamp's lure, and say so in one line ("The Spill is slower this time"). This removes the slow learner's dead end and roughly halves the average player's wall.
2. **Retry the boss page, not the whole chapter**, after a boss loss. Three extra pages per try is most of the time spent at the walls (99–130 pages per Spill wall for the average player).
3. **Say why a boss page was lost** on the game-over card, in one line (for example "Too many drips got away: try the easy ones first"). Speed losses need a different hint from accuracy losses.
4. **Move the Spill later, or start it gentler** (`bossFor` in `src/core/campaign.ts:132`). With four keys known and about 7 wpm, a boss whose whole idea is speed comes too early.
5. **React to a stuck Learn to Type player** (`src/core/nudges.ts`). After N losses on the same page, offer the Type Case for those keys, or a short practice page.
6. **Move the Blotter's first appearance** after the first boss, or to a page with fewer creatures.
7. **Don't grade the first page or two**, or grade them on finishing ("Page done!") rather than on accuracy.
8. **Close the unlock dialog on "Use it now"**, or make the second button clearly "Done".

## Limits of this run

- The bot can read hidden text (Vanishing Ink) and text in the dark (Night Writer), so those bosses are harder for real players than shown here.
- The personas aren't calibrated against a real child yet (see "Checking the typist against a real beginner" in the README).
- Layer 2 (screens judged by an LLM in character) hasn't been run, so Q2 rests on what the logs show, not on what a beginner understood.

## Harness notes

- `kid-s1` hung at 175 minutes. Its headless Chrome's tab was replaced by an outside web page (a shopping-deals site with ad trackers), opened as a new tab. Neither the harness nor the game goes beyond localhost, so another program on the machine most likely connected to the browser's open debugging port. Since this run, the browser resolves only localhost, takes a port the OS picks, times out every call after 60 s, and a career ends if its tab leaves the game.
