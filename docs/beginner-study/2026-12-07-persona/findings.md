# Persona walkthrough (Layer 2) on 2.52.4, 2026-12-07

The same run as `2026-12-06-persona`: a 90-minute career as the kid persona (seed 1, 15×). Claude Sonnet plays a seven-year-old who has never typed, on each new screen. The last walkthrough was on 2.52.0. Since then:
- the game-over card shows only what went wrong, and the Run-ons card shows a Backspace keycap (2.52.1);
- the Spill and the Night Writer are out of Learn to Type (2.52.1);
- a lost page is tried again on its own (2.52.2), and gets gentler from the second try (2.52.3, 2.52.4).

It saw 24 new screens (before: 24). It understood 13 and partly understood 11, and none left it lost (before: 13, 11 and 0). It wanted a grown-up on 8 screens (before: 11). It reached chapter 12 in 90 minutes (before: 11), with 9 game overs (before: 24). Both powers it met got their try ("Press 1 now!", then "Press 3 now!") and were used. As before, the bot pressed those keys: the persona can't see notes drawn during play. The answers are in `inbox/kid-s1/NNN.answer.json` (git-ignored), and `summary.md` has the table.

The Contents screens at 48 and 64 minutes came at the start of a sitting and were opened by the study's script, as before ("Why am I in this list again instead of playing?"). They aren't a game problem.

## What changed

- **The game-over card works now** (17). It was understood: "I lost because too many drips got past the red line. I try the page again." Last time the same card brought "WPM and wrong keys numbers make no sense; why is wrong keys negative?" The only question left was "What are the keys to watch?", and the child guessed right: "probably the ones I got wrong".
- **The Run-ons card is understood** (22): "If I make a mistake I press Backspace, which is top right of the letters." The child still asked "Where exactly is Backspace?" The keycap names the key and says where, but doesn't show it on a keyboard.
- **No more scary boss tips.** The Night Writer's card ("It is scary and dark") doesn't come in Learn to Type any more. The Doubler (13) and Vanishing Ink (12) were fully understood.
- **Far fewer lost pages:** 9 game overs instead of 24, and no "Why did I lose? It was too fast".

## Still unclear

- **Carbon Copy** (11): "The last ones have no letters, how do I type them?" This was the same last time. It's now the only boss tip that loses the child.
- **The Squid** (9): "What do I type for the arms?" Last time it was understood; this time partly.
- **"Use it now" is never tried** (8, 16, 21). The child takes "Keep going" every time and asks "What does Use it now do?" The show-off (2.51.1) still hasn't been seen by a child.
- **The main menu is busy** (10): "Too many buttons and words." Continue is on top, and the child always takes it.
- **Setup and chapter 1** are unchanged: "What is QWERTY?" and "Which finger goes where?" Next was the obvious choice both times.

## What to do next

1. **Carbon Copy:** tell a child what to do about words it can't see. One idea is "Type them from memory: you've seen them before!", plus a picture of a copy with its letters fading. The bot reads hidden text, so the Layer 1 study can't judge this boss.
2. **"Use it now":** make the button say what it does. For example "Wear it now" for a pen and "Try the red ink" for a colour. Or show the item on the card, so there's nothing to wonder about.
3. **Backspace:** to answer "where exactly?", show a small keyboard outline with the key lit, as the chapter cards do for letters.
