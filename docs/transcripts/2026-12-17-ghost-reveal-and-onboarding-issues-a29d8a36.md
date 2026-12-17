# Ghost reveal and onboarding issues

Claude Code session started 2026-12-17. 4 prompts.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> I noticed a couple things while playing:
>
> * When a ghost crimson or violet creature is finally revealed and they are hit quick enough, their next stage sometimes gets pushed back and then turns into a ghost for a brief amount of time again. I would like that as soon as a ghost is revealed it can never become a ghost again.
> * The other issue was the onboarding. I started inky keys on a new computer and I got hung up on the initial options to choose what playing level you have. I think there should be a final more subtle option or link to just take you to the menu, or maybe a skip button. I'm not sure
>
>
> Help me plan this out

*Claude ran 11 commands.*

### 🤖 Claude

I found the cause of both problems. Here's a plan for each.

## 1. A ghost that has shown its word should stay shown

**Why it happens:** the game doesn't remember whether a ghost has already shown its word. It just checks its position on every frame: if the creature is left of its reveal line ([world.ts:833](src/core/world.ts:833)), the word shows. When you finish a word on a crimson or violet ghost, `knockBack` slides it about 90px to the right ([pushBack.ts:25](src/core/pushBack.ts:25)). If you typed fast, the creature hasn't got far past the line yet, so the slide puts it back on the hidden side and it turns into a ghost again.

**Fix:** in `knockBack`, if the creature is a ghost, set its `revealX` to `REVEALED_X`. That's the same value the Highlighter and `revealLoneGhosts` already use for "always shown." You can't type a hidden word ([input.ts:282](src/core/input.ts:282)), so any ghost that gets knocked back has already been revealed. Using `revealX` has two advantages:
- It already syncs in L-Ink co-op ([coopSync.ts:327](src/core/coopSync.ts:327)), so guests get the fix without a protocol change.
- The renderer's fade-in ([common.ts:360](src/render/creatures/common.ts:360)) goes straight to fully visible, which is right for a word you've just typed.

**Tests:** add a case to `pushBack.test.ts`: a crimson ghost just past its reveal line gets knocked back and is still revealed. Also check that non-ghost creatures are unchanged.

## 2. A way out of the "New to typing?" question

**What happens now:** the welcome has three steps: name and ink, keyboard and language, then the level question. The only way to skip is Escape, which nobody would guess. It also throws away the name and keyboard choices from the first two steps, because `endWelcome` keeps the defaults ([main.ts:3283](src/main.ts:3283)).

**Recommendation:** add a quiet "Skip — take me to the menu" link under the three answers on step 3. I'd suggest that exact wording, styled `linkish` like "Bring your progress." It would:
- Save the name, ink, keyboard and language already picked (the useful part of `finishWelcome`)
- Leave difficulty, keys and tips at their defaults, start nothing, and land on the main menu
- Mark the welcome as done so it doesn't come back, as Escape does now

Changes:
- `welcomeDialog.ts`: the link, plus a new `onMenu(choices)` callback
- `main.ts`: a `skipToMenu` path that applies the choices and then calls `endWelcome`
- Escape could reuse that path from step 2 onward, so it also stops discarding choices
- `en.ts`, `fr.ts` and `es.ts`: one new string
- A welcome dialog test

I'd leave out a Skip button on every step. Steps 1 and 2 are quick and already have defaults, and the level question is where you got stuck.

## Housekeeping
- One branch, `fix/ghost-reveal-and-welcome-skip`. Both changes are small and player-facing, so they'd go out together as a patch release (2.64.2) with a short release note.
- This touches onboarding, so I'd run `npm run beginner` and compare it with the last study. The skip link shouldn't change any numbers.
- I'd check both changes in the browser. The ghost fix needs a page with crimson ghosts (chapter 2 or later); the welcome needs a fresh browser profile.

Should I go ahead and build both on that branch?

## 🧑 Prompt

> Yep build both and then ship it

*Claude ran 23 commands, made 1 other tool call.*

### 🤖 Claude

Those map changes are my own edits. Running the checks, build and beginner study.

## 🧑 Sent while Claude was working

> how long will that beginner study take?

*Claude ran 2 commands, made 8 other tool calls.*

### 🤖 Claude

The beginner study is still running (about 40 minutes in all). I'll compare its summary when it finishes, then commit, merge, tag and push.

## 🧑 Prompt

> skip the beginner study and ship it. It's a very simple change that we can evaluate at a later time

*Claude ran 1 command, made 1 other tool call.*
