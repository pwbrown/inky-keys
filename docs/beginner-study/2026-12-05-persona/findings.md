# Persona walkthrough (Layer 2), 2026-12-05

A 90-minute career as the kid persona (seed 1, 15×), on 2.50.1. Each screen the player hadn't seen before went to Claude Sonnet playing a seven-year-old who has never typed. It saw only the screenshot and the screen's text, chose what to press, and said what it thought the screen meant, what confused it, what it would ask a grown-up, and its mood. Screens seen before got the scripted choice.

It saw 27 new screens. It understood 4, partly understood 18, and didn't understand 5. The answers are in `inbox/kid-s1/NNN.answer.json` (git-ignored); `summary.md` has the table.

The menu returns at 16, 32, 49, 67 and 82 minutes are the study's breaks between sittings, like coming back the next day. Continue was offered every time. The Contents screen at 49 and 67 minutes was opened by the study's script, not the child, so its "why am I here?" isn't a game problem.

## Findings, most important first

**1. The tips are too long, and their words are too hard.** This is the most common complaint, and it gets worse as the tips go on.
- Boss tips: Carbon Copy (11), the Spill (17) and the Night Writer (22) were "not understood". The child skipped most of the text: "Too many words … I just want to know which letters to press." Words that lost it include copies, blank, from memory, violet, crimson, plain, lure and "what it brings".
- Chapter 1's intro (4): "home row" and "index finger" were too long to read. The child wanted someone to point at the real F key.
- The Scrawler tip (7): "Tab lets go of it". What's Tab, and what's letting go?
- The game-over card (12): "margin" and "type the ones nearest it first" meant nothing. Nothing explained the red rings on s, k and d.

The tips that worked were short and showed the thing: the spacebar tip (24, "the cup shape means press the spacebar", fully understood) and the Drip tip (5).

→ For boss tips: one line on what to type, then let the fight teach the rest. Use colour words a seven-year-old knows (purple, red), or show the colour. Explain "margin" once, or call it "the red line", which is what the child called it.

**2. Powers are a chord a beginner can't play, and are never used.** The Blotter (13), Paperweight (18) and Highlighter (27) each say "hold Enter, press a number". The child: "sounds hard … Which hand? Do I have to do this?" It never used one. By the third it said "I never used the others so I'll probably forget this one too." Moving the Blotter to chapter 5 didn't change that: three powers arrive in the first 90 minutes.
→ Space the powers out much further in Learn to Type, or give them a one-key way in for beginners. Then show each in use once (as the guided tries do for creatures), not only as a card.

**3. The page card's numbers mean nothing yet.** On the first page card (6): "What is WPM and accuracy? 'Wrong keys 19 · −285' is weird. Is 41% bad? … Did I do good or bad?" Chapter 1 has no grade now, but the card still shows the numbers. The "keys to watch" (j, f) weren't understood either.
→ In the first chapters, show one plain thing ("You typed 14 letters!" or a smile, a sticker, ink earned) and bring the numbers in later. That fits the parked idea of a hidden difficulty for Learn to Type.

**4. Unlocks feel like nothing happens.** The child loved the prizes (8, 20), but "Use it now" had no visible effect it could see. By the third (25) it pressed "Keep going": "Last time 'use it now' didn't seem to do much."
→ Show the new item straight away: a short preview on the card, or a puff on the Nib when it changes.

**5. Setup asks a non-typist to type.** Step 1 (1) asks for a name: "I don't know how to type my name yet." Step 2 (2) lists QWERTY, Dvorak and Colemak: "What do I pick?" The child pressed Next both times, which works because the guesses are right.
→ Let the name be skipped or picked (it already has colours), and hide the layout choice behind "Not right?" unless the guess is unsure.

**6. Boss arrivals worry it.** At the Squid (9) and Vanishing Ink (14): "What do I type first?", "How do I pause?", "My ink bar is low and red, am I going to lose again?" It was nervous more than confused. Finding 1's fix (say what to type first) covers most of this.

## What worked
- **"Tricky chapter?" (15)** was clear and a relief: "The turtle says slower creatures, so that sounds easier."
- **The spacebar tip (24)** was the one tip fully understood.
- **Prizes and stickers** kept it going (6, 8, 20): "I got a prize!"
- **Continue** was easy to find after the first return to the menu (26): "I know the big dark Continue button takes me back."

## Notes on the method
- About 120k tokens on Sonnet for 27 screens, in about 10 minutes of the persona's time. The game waits while a question is open.
- The child pressed the obvious button every time, so it didn't wander into other menus. Real children might.
- The run didn't write the `done` file the persona waits for. That's fixed in `scripts/beginner/persona.ts`.
