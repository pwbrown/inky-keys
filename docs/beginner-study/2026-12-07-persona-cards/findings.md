# Persona walkthrough (Layer 2) on 2.52.5, 2026-12-07

The same run as `2026-12-07-persona`: a 90-minute career as the kid persona (seed 1, 15×). Claude Sonnet plays a seven-year-old who has never typed, on each new screen. Three cards changed since that run, following its "What to do next":
- the Carbon Copy tip says "When one is blank, type that word again!";
- the unlock card's button says what it does ("Write with this pen", "Splat in this color");
- the Run-ons card shows a small keyboard with Backspace lit.

It saw 27 new screens (before: 24). It understood 13 and partly understood 14, and none left it lost (before: 13, 11 and 0). It wanted a grown-up on 16 screens (before: 8). It reached chapter 12 with 9 game overs, the same as before. The three extra screens are the unlock card after its button was pressed ("Using it ✓"), which the child never saw before. The answers are in `inbox/kid-s1/NNN.answer.json` (git-ignored), and `summary.md` has the table.

The help count roughly doubled, but mostly because this child asked more small questions ("What is Level 2 Scribbler?", "Run-ons is a hard word"). No screen went from understood to not understood.

## What changed

- **The unlock buttons get pressed** (8, 17, 23). Before, the child took "Keep going" all three times and asked "What does Use it now do?" Now it pressed "Splat in this color" and "Write with this pen" every time, and saw the result: "My pen on the left changed to the quill!" The questions left are about the item itself: "What does splat do?" and "What does the pen change?"
- **The Backspace keyboard answers "where?"** (25). Understood: "If I make a mistake I press Backspace, the yellow key at the top right." Before, it asked "Where exactly is Backspace?" The only confusion left is the name: "Run-ons is a hard word."
- **Carbon Copy is still partly understood** (12), but the question moved. Before: "The last ones have no letters, how do I type them?" Now the child knows what to do ("If one is empty I type the word again") and asks "What does blank mean? Which one is blank?" The word "blank" is the problem now.

## New

- **A red grade shows behind the unlock card** (18, 24). The card now stays up after the button is pressed, so the child looks at the page behind it: "There is a red D on the page. Is D bad?" and "A big red F on the page. That looks bad, like a school grade. Did I fail?" The page behind is the end-of-page card, where this child gets D and F most of the time (it types at 3–5 wpm). The child is sad at screen 24 for the first time in this run. Last time the child left the unlock card at once, so it never got this far.

## What to do next

1. **Carbon Copy:** swap "blank" for a word a child knows, and say which one. For example "When a word has no letters, type it again!"
2. **The grade behind the unlock card:** hide or dim the page card while the unlock card is up, or show the unlock card after the page card is closed. The bigger question is whether a seven-year-old should see red D and F grades at all in the first chapters of Learn to Type; showing stars instead is one option.
3. **What an item does:** a small preview on the unlock card (the pen's line, the splat's colour) would answer "What does splat do?" without more words.
