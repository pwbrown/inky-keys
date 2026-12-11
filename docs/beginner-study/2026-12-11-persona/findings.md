# Persona walkthrough (Layer 2) on 2.61.0, 2026-12-11

A 90-minute career as the kid persona (seed 1, 15×). Claude Sonnet plays a seven-year-old who has never typed, on each new screen. Since `2026-12-07-persona-cards`, the course has changed a lot: mirrored letter pairs (milestone 52), part two (53), six units on Contents (54), and in this milestone Contents carries on the chapter in progress, with "page X of Y" on it.

It saw 31 new screens. It understood 16 and partly understood 15, and none left it lost (before: 13, 14 and 0 of 27). It wanted a grown-up on 9 screens (before: 16). It reached chapter 10 of the pair course with 2 game overs (before: chapter 12 of the old one-key course, 9 game overs). The answers are in `inbox/kid-s1/NNN.answer.json` (git-ignored), and `summary.md` has the table.

## Resuming

- **The child goes back in through Continue on the main menu** (12, 18): "The Continue one is the biggest and says Learn to Type, so I press it." So this child never needed Contents to find its place.
- **"Page X of Y" is read and used** (28): "Chapter 9 says page 5 of 5, so I try it again to finish." It picked the chapter in progress, not a locked one. It still asked "How do I open chapter 10?" (stuck): nothing on Contents says that finishing chapter 9 opens chapter 10.
- **Units are understood** (25–27): "The first has a check so it's done. Number 2 is next with few stars, so I press it." "Stars out of 54 is a big number."
- The "isn't finished" card never came up: the child always opened the chapter in progress.

## Still open (small)

- **Carbon Copy** (13): "How can a word have no letters?" The 2.52.5 wording fixed "blank" but not the idea.
- **The main menu is busy** (12, 18): "Way too many buttons and words." Seen in every persona run; Continue being the biggest button is what saves it.
- **Words a child doesn't know:** "Level 2 Scribbler", "splatter", "blot", "sentence", "Unit".
- **A losing card with numbers** (17): "Wrong keys 40 is a lot … I get sad that I lost."

## What to do next

1. A locked chapter could say what opens it ("Finish chapter 9 first").
2. Carbon Copy's tip could show it instead of saying it (a word, then an empty copy of it).
