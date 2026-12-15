# Typing test passage selection and history

Claude Code session started 2026-12-01. 4 prompts, 3 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Can we brainstorm a way to allow a user to select a specific passage to type during the typing test or at least see scores from their previous runs? This would also allow them to play against their ghost if they close and reopen the window. I would want the default experience to be that they get a random passage, but there should be some sort of way to get to it

*Claude ran 5 commands.*

### 🤖 Claude

Here's how it works today, and what I'd suggest.

## What exists now

- **Passages:** 68 of them (27 English, 20 French, 21 Spanish). They're dealt from a shuffled deck held in memory, so reloading the page reshuffles it.
- **Saved results:** only one best per kind of test (`passage`, `30`, `60`), plus a list of passage ids you've finished (`copied`, used for the Bookworm sticker). Nothing is saved per passage.
- **Ghost:** since 2.42.1 it's only a pace: character count, time and WPM ([ghost.ts](src/core/ghost.ts)). It lives on the session object, so it's gone once you leave the test or close the window.

That last point makes your idea cheap. A saved ghost is just "how long this passage took", so keeping a best per passage keeps its ghost too. Milestone 40 originally planned stored ghosts with a "last run" option, so this finishes that plan.

## Proposal: a passage list in the Speed Test menu

**1. Save a record per passage** (save version 18, with a migration):
```ts
passages: Record<passageId, { best: { wpm, accuracy, ms, at }, last?: {...}, runs: number }>
```
`copied` can stay as it is, or be worked out from this. Existing saves start with an empty record. They still have their overall bests, but there's no per-passage history to rebuild.

**2. Keep random as the default.** In the Speed Test menu, "One passage" stays the first button and still deals at random. Add a quieter button below the timed tests, something like **"Choose a passage"** (shortcut letter `C`). It opens a plain DOM list in `src/ui/`, which keeps it accessible:

| | Passage | Length | Your best |
|---|---|---|---|
| ✓ | Pride and Prejudice · Austen | 410 chars | 68 WPM · 97% |
| | Moby-Dick · Melville | 380 chars | |

- Arrow keys and Enter to pick. One short line at the top, like "Your best on each passage is kept, so you can race it again."
- Passages you've played show the best, and picking one starts a run **against that ghost** straight away. Unplayed passages start a plain run.
- The list only shows the current words language, matching how bests already work.

**3. A way in from the result card:** a small "Passages" button next to Retry / Ghost / Home. That's where people will want to look at their scores, right after a run.

**4. Ghost by default on any passage with a best.** Once ghosts are saved, a random draw that lands on a passage you've played can race your best too. The pacing ghost is understated enough that this shouldn't annoy anyone. A setting is the fallback if it does.

## Smaller extras (optional)

- **Unplayed passages first:** after a reload, the random deck could deal passages you haven't played yet before repeats. That also nudges people toward Bookworm.
- **Timed tests:** keep the 30s and 60s best pace too, so their ghost pace bar also comes back after a reload. Each needs only one extra number.
- **Later:** let the host pick the passage for an Ink Race. I'd leave this out for now.

## Open questions

- Should the list show **last run** as well as best, or only best? I'd show only best, to keep it simple.
- Should finishing every passage in a language get its own sticker, or does Bookworm cover it?

My recommendation: build points 1–4 as one milestone. The saved per-passage record does most of the work, and the list and the saved ghost both come out of it.

Should I write this up as milestone 45 in `docs/REQUIREMENTS.md`?

## 🧑 Prompt

> Yes let's write that up and do it and also include those first 2 extras. For the open questions, keep only the best, and just use the bookworm sticker that's already there

*Claude ran 43 commands, made 20 other tool calls.*

### 🤖 Claude

I've written this up as milestone 46 and built it as version 2.43.0, on the branch `feat/m45-passages`. Milestone 45 was already taken by Inkwell Watch, so this one is 46; the branch name still says m45. Checks pass (686 tests), the build passes, and I tested it in the browser.

**What a player sees**
- **Choose a passage** sits in the Speed Test menu below the 30 and 60 second tests (shortcut C, or E in Spanish). It lists every passage in your words language with its title, author and word count. Once you've finished a passage it shows a ✓ and your best speed. Arrow keys and Enter work, and Esc goes back to the Speed Test menu.
- **The result card** has a "Choose a passage (C)" button where "Race your ghost (G)" used to be. "Try again" now races your best, so the ghost button wasn't needed.
- **Your best is the ghost by default**, on chosen and random passages alike. I checked that it's still there after a reload: "Ghost: 80 WPM · 42 letters ahead". The 30 and 60 second tests race their saved best too. Bests set before this update don't have a time saved, so they get one worked out from their speed.
- **Random passages** now deal the ones you haven't finished yet first. Finishing all of them is still the existing Bookworm sticker, as you asked.
- Only the best run on each passage is kept, not the last run.

**Under the hood**
- **Save format:** it goes to version 18 ([schema.ts](src/storage/schema.ts)), with a migration and checks on the new data. Each passage keeps its best result plus how long the run took, so it can be raced as a ghost. Timed-test bests now keep that time too.
- **Where the code is:** the ghost is read back from the save in [ghost.ts](src/core/ghost.ts). The deck change is in [fairCopy.ts](src/core/fairCopy.ts) and the list page is in [menu.ts](src/ui/menu.ts).
- **Strings:** added in English, French and Spanish, so the French and Spanish ones need the usual native-speaker review.
- **Housekeeping:** added the release note and version bump. The screenshot script used to press G for the ghost; it now presses R and also captures the new list. The M46 entry in [docs/progression/README.md](docs/progression/README.md) uses two screenshots.
- **Screenshot changes to look over:** the `latest/` snapshots were all retaken, and about 35 of them changed. Have a look before committing them.

Shall I commit this, with the transcript export?

## 🧑 Prompt

> I'd like for the UI to much more of a condensed list instead of big blocky options. Also right now there is no visual indicator that you can scroll, so add the bouncy arrows from the settings menu to this list. For each list item, the default click experience should be to play it, but for ones that have a score, there should be a smaller ghost button off to the side that allows you to play against the ghost

*Claude ran 15 commands, made 8 other tool calls.*

### 🤖 Claude

The Settings arrows still appear when there's more to scroll. Updating the docs to match, then retaking the screenshots:

## 🧑 Sent while Claude was working

> On the speed test menu, let's split the buttons into 2 groups. A group to represent the single passage, either random or chosen, and then a second group to represent the timed options

*Claude ran 6 commands, made 4 other tool calls.*

### 🤖 Claude

I've made all three changes and the Speed Test menu split. Checks and the build pass, and I tested each change in the browser, at phone width too.

**Passage list** ([menu.ts](src/ui/menu.ts), [menu.css](src/ui/menu.css))
- **Condensed list:** each passage is now one slim row with its title, author and word count. Passages you've finished show "✓ 61 WPM" on the right. On a phone the author drops under the title.
- **Scroll arrows:** the bobbing arrows from Settings now sit at the top and bottom of the list, and the edge fades while there's more to scroll. I moved them into a shared [scrollArrows.ts](src/ui/scrollArrows.ts) so Settings and the list use the same code. Settings still works the same.
- **Ghost button:** clicking a row plays the passage with no ghost. Rows with a best get a small ghost button beside them that races it. Up and down move between rows (staying on the ghost buttons if you're on one), and left and right move between a row and its ghost button.
- **"Try again" keeps your choice:** if you started without the ghost, retrying is also without it. "Next passage" (random) goes back to racing your best by default.

**Speed Test menu**
- It's now in two shaded groups, styled like the main menu's Learn, Play and Test: **One passage** (Random passage, Choose a passage) and **Timed** (30 seconds, 60 seconds).
- Because the group heading now says "One passage", I renamed that button to **Random passage**, in French and Spanish too. The P shortcut is unchanged.

I've updated the milestone in `docs/REQUIREMENTS.md`, the M46 section of the progression page (it now includes a screenshot of the grouped menu), and the screenshot tour.

Shall I commit this, with the transcript export?

*Quick replies: “yes commit it” → “Yes, merge and tag” → “push main and the tag”*
