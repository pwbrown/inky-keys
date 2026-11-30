# Game menu and multiplayer party redesign

Claude Code session started 2026-11-30. 6 prompts.

Exported with `npm run transcript`. Tool output, hidden reasoning and system prompts are left out; commands are cut short when long. Private details (email, home folder) are removed.

---

## 🧑 Prompt

> I want to start brainstorming some game improvements before we move onto to additional multiplayer game modes:
>
> * The first will be a slight redesign to our menus and text. I had multiple people get confused by the menu options and I think it's because we've been using Theme names to describe different game modes, but we need some more straightforward names to make it super obvious.
>    * I like having the Profile and Language selection at the top but I want a brand new browser to onboard a new user instead of just prefilling a name and color.
>    * Let's braintstorm reworking the Multiplayer session management:
>       * I want to rename it to "L-Ink" which is thing is clever, but I want it to be a more prominent button near the top like with the language and profile selection.
>       * I am inspired by the way that Rocket League and other games manage their multiplayer "Party" connections where you can be a part of a party and continue to navigate around the menu structure or even play on your own while you wait for the host to start a game round.
>       * So there would be two workflows. You are either the host and you create the party and manage the connections, or you are joining an active party and you are waiting for the host to start games:
>       * I think for this to not be obtrusive, the non-hosts (clients) of the party should report back to the host if they are actively in a game so the host can wait to start a game until they have finished.
>       * It would also be nice if all players in a party could see the names of all other players in the party even if they cannot manage those players as the non-host client.
>       * So on the main menu, when you are not in a game, you would click on the "L-Ink" button to host or join a party, and then once you are in the party, the main menu option would change to show how many people are in the party and have an indication to show that you are either the host or not. The client should also be given the opportunity to leave a party.
>    * Let's rework the multiplayer "L-Ink" connection strategy.
>       * The playing/listening strategy for connection does not really work so let's completely get rid of it.
>       * When you choose to host a party it should guide you step by step using the QR code (as the primary connection method with the code copy as the secondary method) process to add one player at a time. You should be able to see the list of players and add or remove up to 3 others. Likewise, the clients in the party should also see when new players are added with their name and ink color. (Future ink customization options should be reflected here as well)
> * Let's also go back and revisit all the wording in the game in general. Multiple people complained about the instructions being far too verbose especially in the popup tips.
> * Let's update the gameplay a bit in the currently named "free write" mode. This is based on user feedback.
>    * It is not obvious that the margin is something to be avoided so let's add a tip to that just like how the tip works for the space bar and creatures.
>    * Let's make it so that the goal is to not let the creatures "pass" the red margin, so they won't affect the score until they completely pass the margin.
>    * Let's also add a push back effect. In Typer Shark when you typed a letter on the shark it would stop it in its tracks for a split second, so if you typed fast enough it basically wouldn't move. This shouldn't shake the creature because we already had issues with that before, but it should either stop or slow it down. Let's brainstorm this a bit more.
>    * Let's add a reward of a push back affect for crimson and violet creatures. This means that for every word that you finish (1 for crimson and 2 for violet) it would send the push the creature back a little.
> * Let's add a new ghost feature to the typing test mode. This would keep track of your previous run and basically let you race yourself kind of like a timed ghost from Mario Kart or other similar racing games.
> * Let's also do another round of difficulty scaling. It's still reported to get too difficult too early, but let's wait to do this until after the gameplay changes above have been adjusted because I suspect that those will help a bit.
> * Let's also update the text that is written at the start of each page to include the total page count as well. So it will read something like "Chapter 1[ of #] * Page 1 of #"
>
>
> Break these up into logical milestones

<details><summary>3 tool calls</summary>

- **Shell:** Survey milestones, source layout and mode strings

  ```bash
  cd /Users/[removed]/projects/inky-keys; grep -n "^#" docs/REQUIREMENTS.md | tail -40; ls src/core src/ui src/net; grep -nE "mode|Mode" src/i18n/en.ts | head -60
  ```
- **Shell:** Read recent milestones and menu labels

  ```bash
  cd /Users/[removed]/projects/inky-keys; sed -n 247,345p docs/REQUIREMENTS.md; grep -nE "'menu\.(mode|play|button)[^']*'" src/i18n/en.ts | head -40; grep -nE "chapterPage|'hud\.(chapter|page)" src/i18n/en.ts | head
  ```
- **Shell:** List menu strings and chapter label

  ```bash
  cd /Users/[removed]/projects/inky-keys; grep -nE "^\s*'menu\.[a-zA-Z.]+'" src/i18n/en.ts | head -50; grep -rn "Chapter {" src/i18n/en.ts | head; grep -n "margin" src/core/config.ts | head
  ```

</details>

### 🤖 Claude

I put these in an order where each milestone sets up the next. The wording changes come first so everything after is written in the new style. L-Ink goes between the gameplay changes and the difficulty pass, which gives players time to try the new rules before you retune.

## Round 6 milestones

### 37 · Clear names, shorter words
- **Plain mode names on the menu.** My suggestions:
  - Apprentice → **Lessons**
  - Free Write → **Practice**
  - Daily Page → **Daily Challenge**
  - Fair Copy → **Speed Test**
  - Ink Race → **Race**
  
  The themed names could stay as small subtitles, or go away completely. One thing to know: milestone 17 renamed *Practice* to *Free Write*, so we'd be going back on that. It's still probably right if people are confused.
- **Wording audit.** Rewrite all the briefings, tips, How to play and card text with a length limit, e.g. one idea per tip and about 12 words per line. French and Spanish need re-translating and another native-speaker review, which is the slow part of this milestone.
- **Page heading.**
  - Free Write: `Chapter 3 · Page 2 of 5`. Free Write never ends, so there's no chapter total to show.
  - Lessons: `Chapter 3 of 27 · Page 2 of 5`
  - Daily: `Page 1 of 3`

### 38 · First-run onboarding
A brand-new browser gets a short welcome instead of a prefilled player. The steps:
1. Your name
2. Your ink colour
3. Keyboard layout and words language, guessed from the browser so most people just confirm them
4. "New to typing?", which sends beginners to Lessons and everyone else to Practice

The first step also offers "Already play on another device?", which opens a transfer link or a save import. Existing saves skip all of this.

### 39 · Free Write: the margin
- **Creatures score only once they're fully past the red margin.** Reaching it isn't enough any more. That's easier by itself, and it makes the line easy to understand: it's the goal line you're defending.
- **A margin tip**, like the space bar and creature tips. It shows the first time a creature gets close.
- **Typing push-back.** Three options:
  - **Stall (my recommendation):** each correct key freezes the creature for about 150 ms. The freeze restarts on each key instead of adding up. Someone typing faster than one key every 150 ms (about 80 WPM) keeps it still, as in Typer Shark. Nothing shakes.
  - **Slow:** each key cuts its speed, and the speed eases back. It feels gentler but is harder to read.
  - **Nudge:** each key moves it back a few pixels. It reads clearly, but at speed it looks too much like the shaking we removed.
  
  The stall time per difficulty would go in `config.ts`, with smaller values for bosses.
- **Word knockback.** Each finished word on a crimson creature (1) or violet creature (2) slides it back a set distance with an eased glide and a small ink trail. It can't go past the right edge.
- **Which modes?** You asked for Free Write. These rules come from the shared creature engine, so I'd apply them to Lessons and Daily too. Old bests won't be comparable, so the release notes should say scores changed.

### 40 · Ghost runs in the typing test
- **Recording.** Save a timeline of each passage run (character position over time, stored compactly). Changing the save format means bumping the save version, adding a migration, and keeping it per language.
- **Showing it.**
  - Show a faint ghost cursor in the passage. We can reuse the Ink Race track strip, with the ghost as a pale drop.
  - The 30 and 60 second tests use random text, so there the ghost is a pace bar ("ghost: 42 WPM") instead of a position.
- **Which run to race.** Mario Kart races your best run. I'd default to best, with "last run" as an option.
- **The name.** "Ghost" is already a creature variant. In the typing test it's probably clear enough, but "Shadow" or "Your best" would avoid the clash.

### 41 · L-Ink parties: hosting and joining
- **Remove sound pairing completely.** That means the modem code, the audio worklet and the microphone permission prompt. The QR code becomes the main way to connect, with copying the code as the backup.
- **Top-bar button** next to Profile and Language:
  - When you're not in a party it says **L-Ink**.
  - When you are, it shows the party size and your role, e.g. **L-Ink · 3 · Host** or **L-Ink · 3 · Joined**.
- **Hosting is a guided flow, one player at a time.** There's no server, so each join needs two scans:
  1. The guest scans the host's QR code.
  2. The host scans the guest's answer code back.
  
  The guide should say this clearly. The host sees the player list and can add or remove up to three players.
- **Everyone sees the full list** of names and ink colours. The host sends a list entry for each player whenever it changes. Each entry includes a versioned "look" field, so future ink customization can be added without breaking the format.
- **Guests can leave.** The host can remove guests. Names go through the same filter as challenge links.
- **A limit to state plainly:** the party only lives in the open tab. Reloading the page means leaving, and joining again means scanning again.

### 42 · L-Ink: staying together while you roam
- **Guests stay connected** while they browse menus or play on their own.
- **Each guest reports their status** to the host: in the menu, or playing (which mode, which page).
- **When the host starts, they see who's busy**, e.g. "Sam is in Practice, page 3", and can choose:
  - **Start when everyone's free**, which starts the round automatically. This is the friendly default.
  - **Start anyway.**
  
  Busy guests get a quiet "Race starting, join?" when their page ends.
- **Ink Race moves onto the party system**, and the old Play together screen goes away.
- **Milestone 41 works without this one**, but this is what makes the Rocket League-style flow work.

### 43 · Difficulty pass
- Retune once 39 has been played for a while.
- Before retuning, check where runs actually end (chapter and page) on your own testers' devices. That avoids guessing, and nothing is sent anywhere.

### 44 · Inkwell Watch
Moved down from 37+.

## Open decisions
1. **Mode names.** Do the five plain names above work? Should the themed names stay as subtitles?
2. **Push-back scope.** Free Write only, or every creature mode?
3. **Ghost.** Race the best run or the last run, and keep the name "Ghost"?
4. **Order.** Would you rather do L-Ink (41–42) before the gameplay changes (39–40)? That gets multiplayer done sooner, but the difficulty pass would then get less real play on the new rules.

## 🧑 Prompt

> Discuss first

### 🤖 Claude

Sure. Here's where I lean on each open decision, so you have something to react to:

1. **Mode names.** I'd make the plain name the button and drop the themed name from the main menu. It can still show on the mode's own screen, where the theme adds flavour without confusing anyone. Two names I'm least sure of:
   - **Practice** for Free Write: it undoes milestone 17's rename, and "Practice" could sound like a warm-up rather than the main mode. "Endless" or "Your keys" are other options.
   - **Lessons** for Apprentice: clear, but a bit school-like. "Learn to type" is even clearer.
2. **Push-back scope.** Every creature mode. One set of rules is easier to explain in the new shorter tips, and Lessons is where beginners need the help most.
3. **Ghost.** Race your best run by default, with "last run" as an option. I'd still call it "Ghost", since nothing about it overlaps with the ghost creature in play.
4. **Order.** Keep the gameplay changes before L-Ink. The margin and push-back changes are what players actually complained about. Doing them first also gives the most real play before the difficulty pass.

A couple of things I'd also like your view on:

- **The two-scan join.** Every guest has to scan the host's code, then the host has to scan the guest's answer back. Is that acceptable, or does it feel like too much for a "Rocket League-style" party? There's no way round it without a server, but the guide can make it feel quick.
- **The first-run "New to typing?" step.** Should it only choose where you start, or should it also set a starting difficulty?
- **Wording audit.** Do you have specific tips people complained about? Those would be good test cases for the length rule.

Pick any of these, or something I haven't raised, and we can dig in.

## 🧑 Prompt

> The push back scope is fine, the ghost is good, the order is good. I want to brainstorm the mode names again, but I think the two scan join is fine for now since it's unavoidable without a server. Let's also discuss the new to typing question, and for wording it was mostly around the beginning of the game where there are constant tips about each new creature and feature and the text is pretty verbose. I think the menu tips might be ok

<details><summary>3 tool calls</summary>

- **Shell:** List early-game briefing and tip strings

  ```bash
  cd /Users/[removed]/projects/inky-keys; grep -nE "^\s*'(briefing|intro|tip|guided)[^']*'" src/i18n/en.ts | head -80
  ```
- **Shell:** Find string prefixes and briefing strings

  ```bash
  cd /Users/[removed]/projects/inky-keys; grep -noE "^\s*'[a-zA-Z]+\." src/i18n/en.ts | awk -F"'" '{print $2}' | sort | uniq -c | sort -rn | head -30; grep -nE "'brief[^']*'" src/i18n/en.ts | head -60
  ```
- **Shell:** Show tutorial tip strings

  ```bash
  cd /Users/[removed]/projects/inky-keys; grep -nE "^\s*'tutorial\." src/i18n/en.ts
  ```

</details>

### 🤖 Claude

Good, so push-back goes to every creature mode, the ghost races your best run and keeps its name, the order stays, and the two-scan join is fine. Here are the other three topics.

## Mode names

It helps to name each mode for what the player gets out of it, not for what happens on screen:

| Now | What it is to a player | Options |
|---|---|---|
| Apprentice | "Teach me from scratch" | **Learn to Type**, Lessons, Typing Course, Start Here |
| Free Write | "Play with the keys I pick, forever" | **Free Play**, Arcade, Endless, Practice |
| Daily Page | "Today's puzzle, same for everyone" | **Daily Challenge**, Today's Page, Daily |
| Fair Copy | "How fast am I?" | **Speed Test**, Typing Test |
| Ink Race | "Race my friends" | **Race** |

My picks are the bold ones. "Free Play" changes only one word from "Free Write", so current players will still recognise it. Unlike "Practice", it doesn't sound like a warm-up.

Another idea: group the main menu under three small headings, **Learn** (Learn to Type), **Play** (Free Play, Daily Challenge) and **Test** (Speed Test). The headings explain the menu even before anyone reads the button names.

The rename has two knock-on effects:
- The keyboard shortcut letters need reshuffling. For example, "Daily" would want `d`, which Desk already uses.
- French and Spanish need equally plain names, not literal translations of the themed ones.

## "New to typing?"

I'd make it one question with three answers. Each answer only sets things you can already change later:

- **"I'm new to typing"** → starts Learn to Type at chapter 1, with every tip on.
- **"I know my way around"** → starts Free Play on All letters, Easy.
- **"I type quickly"** → starts Free Play on Everything, Normal. It skips the most basic tips (drips, the spacebar) but keeps the creature and boss tips.

Under the three answers, add **"Not sure? Take a 30-second test"**. It runs a short Speed Test and picks an answer from the WPM. This stays optional, because a test as the first thing a new player sees is a lot of friction.

The answer can also decide which mode the menu highlights first. Nothing gets locked, and the save format doesn't need to change, since the answer is just applied to existing settings.

## Early tips

I read them all. The problem is partly length (most are 30–45 words, each in a box you must click "Got it" to close) and partly how many arrive at once. The first pages teach drips, the ink well, the margin, the spacebar, Scrawlers, Tab, multipliers, mistakes and recovery close together.

1. **One line each.** A title, one sentence of about 12 words, and the existing hint. Details move to How to play. For example:
   - *Drips:* "Type the letter on each drip before it crosses the red margin." (That's also the new margin tip, so it doesn't need a separate one.)
   - *Scrawlers:* "Type the whole word. Tab switches target."
   - *Crimson:* "Two words to beat. The dots show how many are left."
   - *Spill:* "Big and slow. Three long words, then it splits into three small ones."
2. **Teach things when they happen, not before the page.** Multipliers, mistakes costing ink and winning ink back don't need a box up front. Show a one-line toast the first time each one happens ("×2! Keep the run going"), with no interruption.
3. **At most one popup per page.** Anything else new waits for the next page or becomes a toast.
4. **Show more, say less.** The slowed guided try with its hint already teaches better than the text does. When a tip has a guided try, the text can be very short.

The tips I'd keep as full boxes are the ones where you have to *do* something unusual: the spacebar, Backspace on Run-ons, the power keys and each boss. Everything else becomes a toast or moves to How to play.

Which mode names feel right to you, and do you like the Learn / Play / Test grouping? And does turning some tips into toasts go too far, or is it the kind of change you were picturing?

## 🧑 Prompt

> I like the suggested names and the grouped headings. I also like the suggested for new to typing but leave out the typing test suggestion for onboarding. For the tips, even on the crimson and violet ones don't include the blurb about the dots. "Two words to beat" is perfect on its own. Oh and yes I like the teach things when they happen approach more. Less popups is greatly preferred. One popup per page sounds good, and I like show more say less in general.

<details><summary>2 tool calls</summary>

- **Wrote** `/Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory/terse-player-text.md`
- **Shell:** Add memory index entry

  ```bash
  cd /Users/[removed]/.claude/projects/-Users-[removed]-projects-inky-keys/memory; echo "- [Terse player text](terse-player-text.md) — one-line tips, ≤1 popup per page, teach as it happens" >> MEMORY.md
  ```

</details>

### 🤖 Claude

Great, that settles the open decisions. Here's what Round 6 now includes.

**Milestone 37: clear names, shorter words**
- **New mode names:** Learn to Type, Free Play, Daily Challenge, Speed Test and Race.
- **Menu headings:** the modes sit under **Learn**, **Play** and **Test**.
- **Shortcut letters** get reshuffled to match the new names.
- **Tips** are a title plus one short line, using the hint where there is one. For example, the crimson tip is just "Two words to beat." and violet is "Three words to beat." with nothing about the dots.
- **At most one popup per page.** Full boxes stay only for the spacebar, Backspace on Run-ons, the power keys and the bosses.
- **Multipliers, ink lost to mistakes and winning ink back** are taught with a one-line toast the first time each happens.
- **The menu text** stays as it is.

**Milestone 38: onboarding.** You give your name, ink colour, and keyboard layout and words language (guessed from the browser). Then you pick one of three answers:
- **"I'm new to typing"** starts Learn to Type at chapter 1, with every tip on.
- **"I know my way around"** starts Free Play on All letters, Easy.
- **"I type quickly"** starts Free Play on Everything, Normal, and skips the drip and spacebar tips.

There's no typing test in onboarding.

I've saved the short-tips style to memory, so new mechanics later (the margin tip, push-back, the ghost) will be written the same way.

## 🧑 Prompt

> Yes, write it

<details><summary>6 tool calls</summary>

- **Shell:** Create branch and find milestone 37 references

  ```bash
  cd /Users/[removed]/projects/inky-keys; git switch -c chore/round-6-milestones && grep -rn "37" docs/*.md | grep -iE "milestone|inkwell watch|37\+" 
  ```
- **Read** `docs/REQUIREMENTS.md`
- **Edited** `docs/REQUIREMENTS.md`
- **Edited** `docs/REQUIREMENTS.md`
- **Shell:** Check cross-references, formatting and diff size

  ```bash
  cd /Users/[removed]/projects/inky-keys; grep -rn "13e\|Round 5" docs README.md | grep -v "^docs/REQUIREMENTS.md:3[0-9][0-9]" | head; npx prettier --check docs/REQUIREMENTS.md 2>&1 | tail -2; git diff --stat
  ```
- **Shell:** Check whether the file already failed Prettier on main

  ```bash
  cd /Users/[removed]/projects/inky-keys; git show main:docs/REQUIREMENTS.md > "$TMPDIR/req.md" 2>/dev/null || git show main:docs/REQUIREMENTS.md > <temp file> npx prettier --check <temp file> 2>&1 | tail -1; grep -n "md" package.json | head -3
  ```

</details>

### 🤖 Claude

Checking a Prettier warning on the new section.

<details><summary>1 tool call</summary>

- **Shell:** Compare Prettier output with the edited file

  ```bash
  cd /Users/[removed]/projects/inky-keys; S=<temp file> git show main:docs/REQUIREMENTS.md > $S/main.md; npx prettier --check $S/main.md 2>&1 | tail -1; npx prettier docs/REQUIREMENTS.md > $S/fmt.md; diff docs/REQUIREMENTS.md $S/fmt.md | head -30
  ```

</details>

### 🤖 Claude

I've added Round 6 to [REQUIREMENTS.md](docs/REQUIREMENTS.md) as a new section, §13f, on a new branch `chore/round-6-milestones`. Nothing is committed yet.

**The milestones (37–43)**

| # | Milestone |
|---|---|
| 37 | Clear names and shorter words |
| 38 | First-run onboarding |
| 39 | Free Write: the margin |
| 40 | Ghost runs |
| 41 | L-Ink parties |
| 42 | L-Ink: roam together |
| 43 | Difficulty pass |

**Detail sections under the table**
- **Mode names:** the Learn / Play / Test grouping and the new names.
- **Tips:** one line each, at most one popup per page, toasts when things first happen. Crimson and violet are just "Two words to beat." and "Three words to beat."
- **Onboarding answers:** the three answers, with no typing test.
- **Push-back:** the stall on each correct key, plus the slide back after each finished crimson or violet word. It applies to every creature mode, and Daily scores won't compare with earlier days.
- **L-Ink parties:** the two-scan join, the top-bar button, the party list with a field for future ink looks, the "wait until everyone's free" start, and a note that a party only lasts while the tab is open.

Inkwell Watch was "37+" and is now milestone 44, after Round 6, using L-Ink parties.

The file doesn't pass Prettier's check, but it doesn't on `main` either, so I didn't reformat it.

When you commit, the project rules also call for running `npm run transcript` and including the updated transcripts.

## 🧑 Prompt

> Commit the working tree changes with a sensible message.

<details><summary>1 tool call</summary>

- **Shell:** Export the session transcript

  ```bash
  cd /Users/[removed]/projects/inky-keys; npm run transcript 2>&1 | tail -5; git status --short
  ```

</details>
