# src/render: the PixiJS play field

Rendering reads `World` and never changes game state; clicks become intents that `src/main.ts` applies. Overview and recipes: `docs/ARCHITECTURE.md`. `src/contextMaps.test.ts` checks that this map lists every file.

## Files
- `renderer.ts`: `createRenderer(host, actions, display)` returns a `Renderer` with these methods:
  - `sync(world, alpha, frameMs)`, `rebuild({keepCard})`, `portrait(id)`, `setWheel`, `setCoach`, `showOff` (the Nib shows off a new look after "Use it now").
  - It also draws the Nib, shots, smudges, squid and dark-boss effects, and builds `portraitTarget` (the creatures on tutorial cards; Carbon Copy's card draws its word and a blank copy side by side).
  - Other exports: `DisplayOptions`, `drawPage(paperStyle)`, `splatterColor`.
- `hud.ts`: `Hud`, which shows the ink well, score, combo, page progress and the pause button.
- `overlay.ts`: `Overlay`, the cards drawn in the canvas (page graded, chapter complete, game over). Also exports `overlayContent`, `themedHandsArt` and `difficultyLabel`. A chapter's end card can name a hidden feature (`OverlayContext.discovery`, milestone 57b): a chip and a `discovery` button. The course's last card can ask a grown-up what they think (`OverlayContext.feedbackAsk`, milestone 58): a chip and a `feedback` button (T) that opens the website's feedback page.
- `effects.ts`: `Effects`, short-lived visuals (splatters, popups, rings, banners, margin stains).
- `shots.ts`: `InkShots`, the drops the Nib flicks. `aim.ts`: `intercept()`, the lead-aim maths for those shots.
- `manuscript.ts`: the faint handwriting on the page (`Manuscript`), plus pure helpers `buildManuscript`, `revealWords` and `blotSpot`.
- `scribe.ts`: `Scribe`, the quill drop under the last lane. It wears the look's hat or trimming.
- `seasonDecor.ts`: `SeasonDecor`, the look's corner (kept above the Pause button) and its drifting leaves, snow, petals or fireflies; the first day of summer's sun rises in.
- `holidayArt.ts`: fixed holiday colours (`HOLIDAY`), `artLook` (which art a look uses: a first day dresses as its season), the `draw*` helpers for hats, leaves, blossoms, the sun and fireflies, `drawEyeShades` (summer sunglasses, drawn over `drawFace`'s eyes by each creature), and `accessoryFor`, which picks from the target id so it never changes mid-page (in a season, one creature in `GAME_CONFIG.seasons.trimmingEvery`).
- `abilityWheel.ts`: `AbilityWheel`, shown while Enter is held, plus the "Hold Enter" coach note.
- `teamNibs.ts`: `TeamNibs`, the Nibs and underlines for co-op teammates and Pen Pals.
- `cardButton.ts`: buttons on canvas cards (`cardButton`, `layoutButtons`, `cornerButton`, `iconSprite`).
- `fairCopyView.ts`: `FairCopyView`, the Speed Test page, and `formatClock`. With `fewLines` in its setup it's Learn to Type's few-lines page (milestone 50): no speed, clock or byline, and a card with stars and one button (Next chapter, or Back to Contents with `fewLines.practice`).
- `stars.ts`: the page-card star (`star`, `starPoints`, `starRow`), shared by `overlay.ts` and the few-lines card.
- `raceView.ts`: `RaceView`, a party Speed Test (track, roster, countdown, results). Also exports `badgeColor` and `initialOf`.
- `handDrawing.ts`: SVG path data for the hands picture. `handsArt.ts`: `handsArt()`, which builds the "where do my fingers go" SVG string.
- `theme.ts`: themes and colours: `ThemeId`, `THEMES`, `PALETTES`, the mutable `COLORS`, `setTheme`, `paperColor`, `TEXT_FONT`, `DISPLAY_FONT`, `prefersReducedMotion`, `keyLabel`.
- `tween.ts`: easing, `approach`, `mix`, `Punch`, `Tweens`.
- `creatures/index.ts`: `createCreature(target, scale, season, tint)` picks the right view for `target.kind`.
- `creatures/common.ts`: shared parts: `CreatureView`, `FrameContext`, `MoodTracker`, `drawFace`, `drawPips`, `bodyColor`, `variantOf`, `applyGhost`, `labelStyle`.
- `creatures/drip.ts` (one character), `creatures/blotling.ts` (the Scrawler with a word; boss looks are a switch on `bossKind`), `creatures/runon.ts` (the centipede with a phrase), `creatures/bottle.ts` (the ink refill).

## Flow
`sync` runs these steps:
1. It handles each `world.events` entry (manuscript, effects, shots), then empties `world.events`. `src/main.ts` reads the events *before* calling `sync`.
2. It draws smudges.
3. For each target, it finds or creates a creature view and calls `view.update`.
4. It draws squids and darkness, then team Nibs, the Nib and shake.
5. It updates effects, then the manuscript, scribe and decor, then the hud, the wheel and the overlay.

`rebuild()` makes the views again. Call it after a theme or display change, because `setTheme` mutates `COLORS`.

## Gotchas
- Colour is never the only signal: lives also differ in shape, and teammates get initials.
- `theme.test.ts` enforces WCAG 4.5:1 contrast for every theme and every paper.
- The colours in `src/ui/dialog.css` and the paper hexes in `src/ui/art.ts` copy `PALETTES` by hand, so keep them in sync.
- `DISPLAY_FONT` (Caveat) is never used for text the player types.
- Fonts must load before the renderer is created, because canvas text is drawn once.
- Holiday art uses fixed colours, not theme colours.
