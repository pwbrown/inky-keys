# Persona walkthrough (Layer 2) on 2.52.0, 2026-12-06

The same run as `2026-12-05-persona`: a 90-minute career as the kid persona (seed 1, 15×), with Claude Sonnet playing a seven-year-old who has never typed on each new screen. The last run was on 2.50.1. Since then, the five findings it raised have each had a fix (2.50.2 to 2.52.0).

It saw 24 new screens (before: 27). It understood 13 and partly understood 11; it didn't understand none (before: 4 yes, 18 partly, 5 no). It wanted a grown-up on 11 screens (before: 16). It reached chapter 11 in 92 minutes, as before. The answers are in `inbox/kid-s1/NNN.answer.json` (git-ignored), and `summary.md` has the table.

The Contents screens at 58 and 90 minutes were opened by the study's script after the breaks between sittings, as last time ("I did not ask for this list"). They aren't a game problem.

## The five findings from 2026-12-05

**1. Tips too long and too hard: mostly fixed.** Every boss tip was understood or partly understood. Before, three weren't understood at all. Vanishing Ink and the Spill were fully understood. What's left:
- **Carbon Copy** (11): "How do I type words I cannot see?"
- **The Night Writer** (19): "What about the words I cannot see?" and "It is scary and dark". It's also the wall in play: 12 tries over 20 minutes at chapter 8.
- **Chapter 1's hands picture** (4): "What bumps? Which finger is the pointer finger exactly?"
- **The Scrawler tip** (7): "What is a scrawler?" The tip names the creature without saying which one it is.

**2. Powers never used: fixed for the first power.** Only one power came in 90 minutes (before: three). The card (16, "Press 1. Everything crawls.") was fully understood, with one question: "When should I use it?". The power's try ran on the next page at 37 minutes, and the Paperweight was used. That answer came from the bot, not the persona: the "Press 1 now!" note is drawn during play and isn't a screen, so the persona never saw it. The try answers "when should I use it?" once, but nothing here shows whether a child would read it in time.

**3. Page card numbers: fixed for the first chapters, back at chapter 6.** The first page card (6) worked: "I typed 14 letters". It still asked "What is ink for? What are grades?" The first game-over card (14, chapter 6, where the numbers return) brought the old complaint back: "WPM and wrong keys numbers make no sense; why is wrong keys negative?" and "Why did I lose? It was too fast".

**4. "Use it now" shows nothing: not tested.** The child pressed "Keep going" on both unlocks (8, 18), so the show-off never ran. Both cards left it asking what the prize does: "What does Splatter Ink do?" and "What does the pen do?"

**5. Setup asks a non-typist to type: fixed.** The name step was understood ("I can skip"). The keyboard step was partly understood ("QWERTY is a weird word"), but Next was the obvious choice and the guess was right.

## New this time

- **The Run-ons tip (23) says "Backspace" but doesn't show where it is**: "Which key is Backspace?" The spacebar tip (21) shows its key and was fully understood.
- **The main menu is busy** (10): "Lots of buttons, I do not know most of them. What is Desk?" Continue was on top every time and the child always took it, so this didn't cost anything.
- **Chapter 6 (the Spill) is the second wall**: 7 tries and 6 game overs. The tip was understood, so the problem there is speed, not words.

## What to do next

1. The game-over card from chapter 6 on: drop or explain the negative "wrong keys" score, and say plainly why the page was lost ("Too many reached the red line").
2. Show where Backspace is on the Run-ons tip, as the spacebar tip does.
3. The Night Writer and Carbon Copy tips: tell a child what to do about the words it can't see. The Night Writer is still the hardest boss, both here and in Layer 1.
4. For the study: ask the persona about in-play notes too, starting with the power try, so the next walkthrough can judge "Press 1 now!".
