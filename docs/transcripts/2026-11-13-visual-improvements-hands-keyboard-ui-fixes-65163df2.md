# Visual improvements: hands, keyboard, UI fixes

Claude Code session started 2026-11-13. 6 prompts, 2 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Let's start another round of visual improvements:
>
> * It would be nice if we could incorporate a visual of actual hands above a keyboard, so when the apprentice is learning new keys they can see the actual finger highlighted and the new key(s) highlighted as well.
> * Along with that I'd like to enhance the keyboard visual for the key selection a little bit more to look like either an actual old school keyboard or a typewriter
> * On the profile list page, the border around each list item is cut off.
> * On the main menu, the profile icon is slightly cut off at the bottom
> * On the main menu, let's revise the text under the title. Right now it's cut and dry, but maybe something more whimsical. Like "A typing game that follows your journey", but give me some ideas

*Claude changed 1 file, ran 28 commands, made 39 other tool calls.*

### 🤖 Claude

Four of the five items are done on a new branch, `feat/hands-typewriter`. The fifth, the tagline, needs your pick. `npm run check` and `npm run build` pass, and I checked each change in the browser, on desktop and phone widths. Nothing is committed yet.

**Hands over the keyboard**
- New file [handsArt.ts](src/render/handsArt.ts) draws two hands from above, resting on the home row of a typewriter-style keyboard. The finger for each new key reaches up onto it and is shaded yellow, and the key gets a red ring around it. For Space, both thumbs light up.
- It shows up in two places:
  - **Each Apprentice chapter's first card:** under the "New keys" line, in [overlay.ts](src/render/overlay.ts).
  - **The Type Case "Ready to learn g + h?" box:** in [typeCase.ts](src/ui/typeCase.ts).
- The number row only appears when a new key is on it. On the chapter card the picture appears a moment after the card opens.
- I added tests in [handsArt.test.ts](src/render/handsArt.test.ts).

**Typewriter keyboard** ([dialog.css](src/ui/dialog.css))
- The keyboard now has a glossy black body with a gold pinstripe and a strip of roller at the top.
- Keys are round cream caps in silver rims, sitting on a short shadow like a key's lever. A selected key sinks down a little.
- The ink colour for selected keys, the practice bar and the gold edge for mastered keys all work as before.
- On phone widths the round keys don't fit, so they become rounded squares.

**Fixes**
- **Profile list:** the list's scroll box was cutting off the border and the red focus ring. It now has a little padding inside ([menu.css](src/ui/menu.css)).
- **Main menu icon:** the round bottom of the ink-drop badge drew below the edge of its picture area, so it was clipped. I made that area taller in [art.ts](src/ui/art.ts), which fixes it everywhere the badge appears.

I also added a short note on the typewriter and hands guide to `docs/DESIGN.md`.

**Tagline ideas** (the current line is "A typing game where you choose the keys."):
1. "Learn to type, one blot at a time."
2. "Every key you learn leaves a mark."
3. "A typing game that grows with every key you learn."
4. "Little ink creatures, one keystroke at a time."
5. "Your fingers write the story."
6. "Where every keystroke leaves an inkling."
7. "A notebook of ink creatures, and the keys that tame them."

I'd lean toward 1 or 2, since both play on the ink theme. Pick one, or send your own wording, and I'll put it in.

## 🧑 Prompt

> I like the 3rd option. And let's do some more work to refine those hands. They look really crude. I also don't necessarily need the fingers to move to the key that they need to reach. The hand should stay over the home row at all times, but find another way to indicate that a specific finger is associated with a specific key. Use this photo for inspiration: https://www.speedtypingonline.com/images/HomePosition_wHands.svg

*Claude changed 1 file, ran 11 commands, made 21 other tool calls.*

### 🤖 Claude

I've changed the tagline to "A typing game that grows with every key you learn." and redrawn the hands. `npm run check` and `npm run build` pass, and I checked both places in the browser. Nothing is committed yet; it's all still on `feat/hands-typewriter`.

**How the hands look now**
- I based them on your reference picture: each finger is shaped and tapers to a rounded tip, with a fingernail and two knuckle creases.
- The finger bases touch, the palms are broad and narrow into wrists, and the thumbs rest on the space bar. The hands cast a soft shadow on the keys.
- They're filled with a pale ink wash instead of paper. With the paper fill, they disappeared into the card and only the outlines showed. The wash fits the notebook look, isn't any particular skin tone, and follows the colour theme (including night mode).

**How a new key is shown, with the hands still on the home row**
- The finger stays in place and is shaded in highlighter.
- The new key is shaded and circled in red pen. It's drawn over the hands, so a key under a finger (like `b` or `v`) still shows.
- When the key isn't the one already under that finger (`e`, `g`, `b`, `5`), a dashed red arrow runs from the fingertip to the key.
- For the space bar, both thumbs light up and the bar is circled.

The tests now also check that the hand pose is the same whatever key is being taught, and that arrows appear only for keys off the home row. I updated `docs/DESIGN.md` to match.

## 🧑 Prompt, with an annotated screenshot of the game

> These still look super unnatural. Weird cutoffs and gaps and the hands don't curve at all. What system are you using the render those hands and would there be something better?

### 🤖 Claude

Right now the hands are generated by code. [handsArt.ts](src/render/handsArt.ts) builds each finger as a straight, tapered capsule between a knuckle point and a fingertip point. The palm is a separate rough shape, and the thumb is another capsule. All the pieces are stacked: their outlines are drawn first, then their fills on top, which merges them into one silhouette.

That approach is why it looks wrong:

- **Notches and gaps** (the two you circled): each piece is its own shape. Where a finger or thumb meets the palm, the edges don't line up, so you get a step instead of a smooth join. Moving numbers around shifts the gaps but never removes them.
- **No curve:** every finger is a straight line from knuckle to tip. Real fingers bend and the hand arches, and you can't get that from capsules without effectively drawing a hand anyway.

**What would work better:** a drawn illustration instead of generated geometry.

1. **A hand-drawn SVG of one left hand, mirrored for the right (my recommendation).** The outline would be one smooth path drawn with curves: fingers that curl, a palm that arches, a thumb that grows out of the palm. Each finger would also have its own matching shape on top, so the highlighter and arrow approach still works exactly as it does now. The keyboard stays generated, and the hand is just placed so its fingertips land on A S D F. I can draw this myself and refine it in the browser against your reference. The pose would be my own drawing, though; I can't copy the speedtypingonline image, because it's their copyrighted artwork.
2. **An openly licensed illustration** (Wikimedia Commons, OpenMoji and similar). Typing hands seen from above are rare in CC0 or CC-BY form. Anything under a share-alike license would need checking against Inkling's license, and it would need an entry in `CREDITS.md`. The style probably wouldn't match the ink-and-paper look either.
3. **Artwork you supply.** If you or an artist draw the hand in a vector tool like Figma, Illustrator or Inkscape, I'd wire it in. The only requirement is that each finger is its own path, so I can highlight it.
4. **A 3D hand model rendered to an image.** It would look the most realistic, but it's heavy and it clashes with the hand-drawn feel. I wouldn't recommend it.

I'd go with option 1. The code that places the hand, highlights the finger and draws the arrow stays the same; only the drawing of the hand itself changes. Should I draw it, or would you rather supply artwork?

## 🧑 Prompt

> go with option 1, draw it yourself

*Claude changed 1 file, ran 8 commands, made 15 other tool calls.*

### 🤖 Claude

I've redrawn the hands as a real illustration. The cut-offs and gaps you circled are gone, and the hands now have curves and some depth. `npm run check` and `npm run build` pass, and I checked the result on the chapter card and in a large render. Nothing is committed yet; it's all still on `feat/hands-typewriter`.

**How it's drawn now**
- The new file [handDrawing.ts](src/render/handDrawing.ts) holds one left hand that I drew as curves, in a fixed position with the fingertips on A S D F. The right hand is the same drawing flipped.
- The whole hand outline is one continuous line. The old version was separate pieces stacked together, which is what caused the notches; now there are no joins to show.
- Each finger, and the thumb, has a matching area built from the same curves as the outline. Shading a finger in highlighter fills it exactly, with nothing spilling over.

**What changed in how it looks**
- Fingers taper to rounded tips and have nails. The pinky is shorter and the middle finger longest.
- There's webbing between the fingers, joint lines at two places on each finger, and a knuckle line where each finger meets the hand.
- The thumbs angle up to rest on the space bar, with a crease at the base. Only the visible part of the thumb lights up.
- A faint shade just inside the edge gives the hands some roundness, and a soft shadow falls on the keys.
- The hands never move. The highlighted finger, the red ring around the key and the dashed arrow work as before.

[handsArt.ts](src/render/handsArt.ts) now only places the drawing and adds the highlights; the old code that generated the shapes is gone. The tests now check that the hand outline is identical whichever key is being taught.

If any part of the drawing still looks off, like the thumb angle or the finger lengths, say which and I'll adjust that part of the drawing directly.

## 🧑 Prompt

> @"/Users/[removed]/Downloads/Hands_1735262710.svg"
> Can you use this svg instead to build the hands?

*Claude ran 10 commands, made 19 other tool calls.*

### 🤖 Claude

The hands are now built from your SVG. `npm run check` and `npm run build` pass, and I checked it on the chapter card and with several different keys. It isn't committed, and it can't be until it's credited (see the last point).

**How it works**
- **The drawing:** [handDrawing.ts](src/render/handDrawing.ts) holds your left hand's three shapes (skin, nails and the black outline) exactly as drawn, with the Inkscape-only data stripped out. Your right hand mirrors the left to within a few pixels, so I bundle only the left and flip it.
- **Placement:** I measured where the five nails are in your drawing. [handsArt.ts](src/render/handsArt.ts) then works out the scale and rotation that land the four fingertips on A S D F (and on J K L ; for the right hand).
  - Your hand is spread wide, so the fit tilts it about 24°.
  - Each fingertip ends up within about a third of a key of its home key, and the thumbs land on the space bar.
  - The shape of the drawing isn't changed at all.
- **Highlights:** your file has one shape for the whole hand rather than one per finger. So I recorded the points between the fingers, and a highlight fills one finger's area cut to the edge of the skin. It shades exactly that finger. I checked pinky, ring, index and thumbs on both hands.
- **Colors:** I recolored it to the game's palette: an ink outline, the pale ink-wash fill and paper-colored nails, so it matches the cards and works in night mode. Your original peach skin tone would be a one-line change if you'd rather keep it.
- **Tests:** I added one for the fitting math.

**Before this can be committed:** the project rules require every bundled third-party asset to have a license that allows redistribution and an entry in `CREDITS.md`. The file only says it was made in Inkscape; there's no author or license inside it. Once you tell me where it came from, I'll add the credit. If it's your own drawing, I'll note that instead.

## 🧑 Prompt

> I downloaded it from here: https://freesvg.org/hands-1

*Claude ran 3 commands, made 1 other tool call.*

### 🤖 Claude

The hands are fine to use. FreeSVG lists "Hands 1" by Stipo as "Public Domain (CC0)", "free for commercial use, no attribution required." FreeSVG's terms say every image on the site is released under CC0. The only limits they mention are trademarks, recognizable people, and implying the author endorses you. None of those apply to a drawing of hands.

I've added the credit even though it isn't required:
- **`CREDITS.md`** has a new "Hands picture" section. It says what the picture is used for, links to the FreeSVG page and author, states the CC0 license, and lists my changes (left hand only, mirrored for the right, Inkscape data removed, recolored).
- **`src/render/handDrawing.ts`** names the source and license in its header comment.

`npm run check` passes. This round's work is still uncommitted on `feat/hands-typewriter`: the tagline, the profile-list and badge fixes, the typewriter keyboard and the hands.

*Quick replies: “commit this and merge to main” → “push it”*
