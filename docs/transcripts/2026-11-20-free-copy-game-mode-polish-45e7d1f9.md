# Free copy game mode polish

Claude Code session started 2026-11-20. 1 prompt, 3 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> I want to quickly revisit the free copy game mode. It doesn't really feel like it's tied to the rest of the game visually. It feels like a separate thing. Maybe because we took a different prototyping approach. Also when in the 30/60 second challenge mode it's a little unclear what key needs to be pressed to transition between passages. Can we either commit to a space or enter key and then add a visual note so the user knows what key to press to move on. Could you also list out the passages of a literature so I can see what they are. I have a feeling that we need some more variety or maybe we just need to revisit the random picking of the passages because I frequently got the same passage multiple times. Also the alignment of the text to the lines is sometimes off and I wonder if we should also remove the scribe character so we can move the text a bit closer together. I think the scribe adds character but I wonder if it also makes it more distracting

*Claude changed 1 file, ran 29 commands, made 11 other tool calls.*

### 🤖 Claude

I've made all the changes in the dev build and checked them in the browser. `npm run check` and `npm run build` pass.

**Why passages repeated:** there were only 3 passages. Every launch started on *Pride and Prejudice*, and a 60-second test went through all 3 and then looped back to the first.
- There are now 27 passages, dealt from a shuffled deck: you see all of them before any repeats, and never the same one twice in a row.
- A timed test never repeats a passage within itself.

**Moving to the next passage:** I went with **Enter**. Each new passage already starts on a new indented line, so Enter feels natural there. Passages used to be joined by a hidden space, which is why it was unclear.
- A faint ↵ now sits at the end of each passage.
- While you're on that line, a red handwritten "← Press Enter" bobs beside it, in the same style as the game's "Press the spacebar" note.
- Pressing Space there counts as a mistake. The timed-test hint and the How to play page mention Enter too.

**Looking like the rest of the game:** Fair Copy was drawing its own bare page. It now uses the game's page, so it picks up:
- your paper choice and the seasonal leaves or holly
- your ink splatter colour
- the scribe's holiday hat
- the same HUD and footer text sizes as the main game

**Line spacing and the scribe:** text now sits on every ruled line instead of every other one, so it's much tighter. The scribe has moved into the left margin and steps down line by line, instead of walking under each letter between the lines. I couldn't reproduce a specific misalignment. With single spacing the text sits on the rules the same way everywhere, so if you still see it, tell me where.

The scribe in the margin still adds character without moving under your eyes. Removing it completely is a one-line change; the question box has both options.

**Things to know:**
- **Bookworm sticker:** it means "copy out every passage", so it now needs 27 instead of 3. Anyone who already has it keeps it.
- **Short passages leave a lot of empty page.** One passage now fills only the top third. I can make the text bigger if that looks bare to you.
- **Check the wording:** I wrote the passages from memory of the Project Gutenberg texts. It's worth checking them against the originals before release.
- **Not done yet:** the release entry and version bump are waiting until you've decided about the scribe. Nothing is committed.

**The passages** (★ = already there before):
1. ★ *Pride and Prejudice*, Jane Austen
2. ★ *A Tale of Two Cities*, Charles Dickens
3. ★ *Adventures of Huckleberry Finn*, Mark Twain
4. *Moby-Dick*, Herman Melville
5. *Anna Karenina*, Leo Tolstoy (the Garnett translation, which is public domain)
6. *Alice's Adventures in Wonderland*, Lewis Carroll
7. *Jane Eyre*, Charlotte Brontë
8. *The Great Gatsby*, F. Scott Fitzgerald
9. *Peter Pan*, J. M. Barrie
10. *The Wonderful Wizard of Oz*, L. Frank Baum
11. *A Christmas Carol*, Charles Dickens
12. *Frankenstein*, Mary Shelley
13. *A Scandal in Bohemia*, Arthur Conan Doyle
14. *Little Women*, Louisa May Alcott
15. *The Secret Garden*, Frances Hodgson Burnett
16. *The Wind in the Willows*, Kenneth Grahame
17. *The Call of the Wild*, Jack London
18. *The Picture of Dorian Gray*, Oscar Wilde
19. *Great Expectations*, Charles Dickens
20. *Emma*, Jane Austen
21. *Black Beauty*, Anna Sewell
22. *The Jungle Book*, Rudyard Kipling
23. *The Time Machine*, H. G. Wells
24. *Heart of Darkness*, Joseph Conrad
25. *The Railway Children*, E. Nesbit
26. *A Little Princess*, Frances Hodgson Burnett
27. *Mrs Dalloway*, Virginia Woolf

To see it yourself in dev, open `?fairCopy=60`. Add `&passage=<id>` to start on a particular passage, or `&season=thanksgiving` to see the seasonal decor.

The main changes are in [fairCopy.ts](src/core/fairCopy.ts), [fairCopyView.ts](src/render/fairCopyView.ts) and [fairCopySession.ts](src/fairCopySession.ts).

*Quick replies: “Keep it in the margin” → “Yes, commit it” → “Push both”*
