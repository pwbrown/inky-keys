# Game creatures and bosses

Claude Code session started 2026-12-04. 32 prompts, 14 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Can you list out and describe the different creates and bosses in this game. I want to refine the selection by removing some and brainstorming some new ones

*Claude ran 7 commands.*

### 🤖 Claude

Here's everything currently in the game. A few internal names differ from what players see: Scrawlers are `blotling` in code, and the full list is in `src/core/config.ts:31` and `src/core/config.ts:49`.

## Creatures

**Base kinds** (`TargetKind`)

| Creature | What it is | Teaches |
|---|---|---|
| **Drip** | A small, fast ink droplet carrying one key. Drips come in swarms and pop with an ink flick. | Single keys and new letters. On some pages they carry symbols or ␣. |
| **Scrawler** | A wobbly ink blot on little legs with a word on its belly. Your first letter locks onto it, Tab lets go, and finishing the word blots it. This is the main wave. | Whole words |
| **Run-on** | A short phrase with spaces that ripples like a centipede. A slip stays red until you Backspace it. Run-ons get their own pages and also turn up now and then on Scrawler pages. | Spaces and fixing mistakes |

**Ink variants** (these go on top of Drips and Scrawlers)

| Variant | What it does |
|---|---|
| **Crimson** | Needs 2 words, one after the other, with dots counting down. Has horns, and slides back after each word. |
| **Violet** | Needs 3 words. Wears a crown. |
| **Ghost (invisible ink)** | Faint and blurred until it's 25–50% of the way across, so you have to wait and then react. |

**Others**
- **Ink bottle**: rolls in when your ink runs low. Typing its word refills your ink, and letting it go costs nothing.
- **Inkmites**: the small Scrawlers the Spill breaks into.
- **Team creature** (co-op only): one word for each player on alternating lanes, joined by a dotted thread.
- *(Misprints were removed in M17.)*

## Bosses

One boss opens the last page of each chapter, and they take turns in this order (`src/core/bosses.ts`):

1. **The Spill**: big, slow and one word long, with 3 lives and higher word complexity. When beaten it splits into 3 fast Inkmites. It costs double ink if it reaches the margin.
2. **The Bookworm**: a chain of 4–6 short-word segments in one lane. Only the head can be typed, and the rest get 12% faster each time a segment pops.
3. **The Shuffler**: one word with 3 lives whose untyped letters swap places every 2.6 seconds. You have to read before each key.
4. **The Inkwell Squid**: a body word in an ink bubble, guarded by 3 tentacle words in nearby lanes. A tentacle left alone flashes red, then squirts ink that hides one lane for about 3 seconds. Type the tentacles to pop the bubble, then the body, which has 2 lives.
5. **The Rival Quill**: a race. A rival pen writes the same word at about 1.5 letters a second, sped up or slowed down with the page's speed. If it finishes first it splashes you for 12 ink and a new word starts. You need 3 wins.

## Overlaps worth a look before cutting

- **Spill, Shuffler and Quill are built the same way**: a 3-life word in the middle lane plus one twist. Spill's twist (splitting) is the weakest, and the Inkmites are a lot like the Bookworm's short words.
- **The Shuffler works against touch typing.** It rewards stopping to re-read, not flowing, and players at the learner end will probably find it the most frustrating. It's the boss I'd look at cutting first.
- **The Bookworm and the Squid** are the two bosses with real spatial play (several parts, an order to type them in). The Quill is the only one about pace. Those three feel distinct.
- **The Ghost variant** mostly asks you to wait. It's fine as a variant, but the difference is small.

## New ideas

These stay in the ink-and-stationery theme and each one tests a different typing skill.

**Creatures**
- **Paperclip**: two short words clipped together and typed with a space between them. A small step from Scrawlers towards Run-ons.
- **Paper Plane**: a short word that's quick and drifts between lanes as it flies, for aiming under pressure.
- **Stamp**: a word with a capital or symbol in it, to practise Shift. It could hop like the old Misprints did.
- **Correction-tape bug**: if you pause too long while locked on, it whites out the letters you've typed. This teaches steady rhythm without being a whole boss.
- **Firefly (highlighter)**: an optional bonus creature that's worth extra points and flees early. It's a reward, not a threat.
- **Carbon Copy**: when beaten it leaves a copy of itself in the next lane, so you type the same word twice in a row. Good for building muscle memory.

**Bosses**
- **The Typesetter**: lays out a sentence one word per lane, and you type it in reading order. It tests reading ahead, and it's a better "read carefully" boss than the Shuffler.
- **The Librarian ("Shh!")**: an accuracy boss. Each mistake heals it or adds a letter. Clean typing beats it quickly.
- **The Origami Crane**: the opposite of the Spill. Each life folds the word shorter, but the crane speeds up, so it goes from long and slow to short and fast.
- **The Ink Moth**: flits between lanes and can only be typed while it's landed. It's a tracking-and-timing boss in place of the Ghost-style "wait" mechanic.
- **The Metronome Pen**: letters light up on a beat, and typing on the beat does more damage. It teaches rhythm the way the Quill teaches speed.
- **The Paper Shredder**: a long word cut into strips across several lanes, typed in order. It works like the Bookworm, but you track it across lanes, not along one.

If you cut the Shuffler and the Spill, a good set of five would be: Bookworm (order), Squid (priority), Quill (speed), Typesetter (reading ahead) and Librarian (accuracy). Each one then tests a different skill.

Which ones do you want to drop, and which of these new ones should I sketch out in more detail?

## 🧑 Prompt

> So I like my base variants including the ghost, but for the ghost I would make one change. If the ghost is the last creature in the page it should be revealed immediately. There is no point in waiting.
>
> * Let's get rid of the bookworm or replace it with something else. It's not really that different from just typing a bunch of words in a row.
> * Let's get rid of the quill and the scrambler. I'm just not a big fan of the mechanics.
> * I like the name Spill, but I don't really like the mechanics of the character too much. I want the Spill to constantly spill drips behind it (this would be an exception to the rule that drips and scrawlers don't appear on the same page). The violet stage of the Spill would drip crimson drips, the crimson stage would drip standard drips and then once you defeat the crimson stage, the standard scrawler that appears would no longer drip.
> * I want to introduce a new boss that duplicates itself on defeat. I don't know what the name would be but it would be similar to the Spill, but when you defeat the violet stage, it would break apart into 2 crimson scrawlers, each of those crimson scrawlers would then break into 2 standard scrawlers of their own. So in total you are defeating 1 violet, 2 crimson, and 4 standard.
>
>
> Let's also try and brainstorm some more bosses. I kind of like the carbon copy idea to help build muscle memory, but I really want to focus on bosses that either test a more advanced or helpful typing technique, or offer a real challenge to the player. Factor in as many of the existing mechanics or new ones as you brainstorm this

### ❓ Claude asked

- What should the new boss that splits on defeat be called? It starts as 1 violet Scrawler, breaks into 2 crimson, and each of those breaks into 2 plain ones.
  - The Rorschach (Recommended)
  - The Splotch
  - The Doubler
  - The Copycat
- With the Bookworm, Shuffler and Rival Quill gone, the rotation is just the Spill, the Squid and the new splitting boss. Should this plan also build some of the new bosses from the brainstorm?
  - Rework first (Recommended)
  - Add Carbon Copy too
  - Add two new bosses
- When should a ghost show its word straight away? The Spill's drips and the splitting boss's children can arrive after the page's last ordinary creature, so the rule matters.
  - Nothing else to type (Recommended)
  - Last one spawned

**Answer:** Your questions have been answered: "What should the new boss that splits on defeat be called? It starts as 1 violet Scrawler, breaks into 2 crimson, and each of those breaks into 2 plain ones."="The Doubler", "With the Bookworm, Shuffler and Rival Quill gone, the rotation is just the Spill, the Squid and the new splitting boss. Should this plan also build some of the new bosses from the brainstorm?"="Rework first (Recommended)", "When should a ghost show its word straight away? The Spill's drips and the splitting boss's children can arrive after the page's last ordinary creature, so the rule matters."="Nothing else to type (Recommended)". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Boss roster rework: new Spill, the Doubler, and ghosts that reveal at the end

## Context

The boss line-up is being narrowed down. The Bookworm feels like typing words in a row, and the Shuffler and Rival Quill have mechanics you don't enjoy, so all three go. The Spill keeps its name but gets a new mechanic. A new boss, **the Doubler**, splits when you beat it. Ghosts stop making you wait when there's nothing else on the page to type. That leaves three bosses taking turns: **Spill → Squid → Doubler**. New bosses from the brainstorm (at the end) come in a later round, once these three have been played.

Branch: `feat/boss-rework`. Release **2.48.0**.

## 1. Ghosts show once nothing else is left (`src/core/world.ts`)

- Add `revealLoneGhosts(world)` to `stepWorld`, after the spawner runs. It acts when all of these are true:
  - `page.spawned >= params.size`
  - `!page.hasBoss || page.bossSpawned`
  - every target left that isn't a bottle is a ghost that hasn't shown yet (`!isRevealed(t)`)
- When it acts, it sets `t.revealX = REVEALED_X` on those ghosts.
- A Spill that's still dripping, or any Doubler part, isn't a ghost, so the rule waits for them on its own.
- The renderer's `applyGhost` (`src/render/creatures/common.ts:350`) already fades the word in. Co-op already syncs `revealX` (`coopSync.ts:325`). No random number is drawn, so seeded Daily and co-op runs play out the same.
- Test in `src/core/world.test.ts`. Last creature is a ghost: it shows straight away. A ghost while more creatures are still to come: no change. Two ghosts at the end: both show.

## 2. Remove the Bookworm, Shuffler and Rival Quill

**Core**
- `config.ts:49-50`: `BossKind = 'spill' | 'squid' | 'doubler'`; `BOSS_KINDS = ['spill', 'squid', 'doubler']`.
- `config.ts`: delete the `shuffler`, `bookworm` and `quill` settings and `scale.segment`.
- `bosses.ts`:
  - Delete `spawnBookworm`, `shuffleRest`, the head tracking, the shuffler and quill steps, `quillSpeed`, `stepQuill` and the bookworm branch in `onBossPartDone`.
  - Simplify `canStart`. `bossNextLife` is now empty, so remove it and its call at `world.ts:988-993`.
  - Remove the bookworm exclusion from `costsBossInk`.
- `world.ts`:
  - Drop the `head` and `rival` Target fields and the `bossShuffled` and `quillWins` events.
  - Drop the bookworm branch in `sizeScale` (around 638-643).
- `mechanics.ts`: remove `bookworm`, `shuffler` and `quill` from the union, `MECHANICS`, `TIP_STYLE` and `mechanicsForPage`. Saved `tutorials.seen` entries are dropped by `sanitizeTutorials`, the same way `misprint` was, so no save migration is needed.
- `coopSync.ts:276`: build `BOSSES` from `BOSS_KINDS` instead of a separate list, and remove the `rival` field (336-337).

**Rendering**
- `render/creatures/blotling.ts`: delete the shuffler arrows, the bookworm neck and glasses, and the quill race line (70-102, 142-160, 246-256).
- `renderer.ts`: delete the `bossShuffled` and `quillWins` handlers (632-659) and update the tutorial portraits (235-242).

**Strings**
- Delete the `banner.boss.*`, `tutorial.*`, `how.boss.*` and `banner.quillWins` entries for these three bosses in `en.ts`, `es.ts` and `fr.ts`.

**Keep**
- The `bookworm` Fair Copy sticker, the `quill` nib, `swiftQuill`, and historical release notes.

**Tests**
- Delete the Shuffler, Bookworm and Quill tests in `bosses.test.ts` and the Bookworm case in `pushBack.test.ts:110`.
- Change `stickers.test.ts:72` to use `bossesBeaten: ['squid']`.

**Side effects to note in the release**
- The **Boss Collector** sticker now needs the Spill, the Squid and the Doubler. A sticker already earned stays.
- Which chapter (and which Daily) gets which boss shifts with the shorter rotation.

## 3. The new Spill: drips as it goes

- The Spill keeps 3 lives, so it looks violet, then crimson, then plain (`variantOf`, `common.ts:115`).
- In `stepBosses` (`bosses.ts`), the Spill's main target (not while `entering`) runs a `bossTimerMs` drip timer while `lives >= 2`. Each time the timer runs out, it calls `spawnTarget(world, {...})` with:
  - `kind: 'drip'`
  - `lives: t.lives - 1`, so the violet stage drops crimson drips, the crimson stage drops plain drips, and the plain stage drops none
  - `ghost: false`
  - `x`: just behind the Spill's tail (`t.x + estimateWidth(...)`)
  - `lane`: the Spill's lane or one next to it (chosen with `rngFor(world, 'spillDrip', …)`, kept on the page)
- `spawnTarget` already sets the drip's speed and ink loss relative to the Scrawler page, and takes its key from the page pool.
- This is an intended exception to "no drips on Scrawler pages". Lock-on already picks a target by its first key, so a drip and a word can share the page. Check this in play: a drip and a word starting with the same letter.
- Remove `splitBoss` (`world.ts:1010`) and the `splits` and `splitSpeedFactor` settings. `onBossPartDone` for the Spill now just sends `bossDefeated`.
- Config: `boss.spill: { dripMs: 1600, laneSpread: 1 }`, with the numbers to be adjusted in play.
- Add a `spillDrip` event for a small splash in `renderer.ts`.
- Strings: rewrite `tutorial.spill.body` and `how.boss.spill` (en, es, fr), for example "It drips as it goes: crimson drips, then plain ones. Beat its three words." Drop the "Inkmites" wording, and in `docs/DESIGN.md:65` too.
- Tests: the violet stage spawns crimson drips (lives 2), the crimson stage spawns plain drips, the plain stage spawns none, and drips stop when the Spill is beaten.

## 4. The Doubler (new boss)

- **Spawn** (`spawnBoss` default branch): a violet boss Scrawler (`lives: 3, maxLives: 3, bossKind: 'doubler'`) in the middle lane, using `bossWord`.
- **Splitting**, in `onBossPartDone` (runs on the part's last word):
  - If `(target.maxLives ?? 1) > 1`, spawn 2 children with `lives = maxLives - 1`, `maxLives = maxLives - 1`, `boss: true`, `bossKind: 'doubler'`, `partOf: root id`, at `target.x`.
  - Lane spread is ±2 for the crimson pair and ±1 for each plain pair: lanes m−3, m−1, m+1, m+3, with the 2s clamped to the page and not doubling up.
  - Words: crimson children get `bossWord` at the page's complexity; plain children get `partWord`.
  - Speed: the parent's speed × `boss.doubler.speedStep` (1.15).
  - Spawn the children **before** counting what's left, so `bossDefeated` fires only after the 1 violet, 2 crimson and 4 plain have all been beaten.
- **Ink:** `costsBossInk` stays true only for the root (`partOf === undefined`); the children cost normal ink.
- Reuse the `split` event for the burst animation.
- **Look** (`blotling.ts`): a boss Scrawler with a faint fold line down the middle and mirrored eyes. Each child is a smaller copy (`scale.part`). Show screenshots before polishing, as with any new design.
- **Teaching:**
  - Add mechanic `doubler` (card) with the briefing "Boss: the Doubler. Beat it and it splits in two. Twice."
  - Add `banner.boss.doubler`, `how.boss.doubler` and the portrait in `renderer.ts` and `ui/menu.ts:881`.
  - Strings go in en, es and fr.
- **Tests** (`bosses.test.ts`): the 1 → 2 → 4 split, child lives and lanes, `bossDefeated` only after the 7th part, `canStart` true for every part.

## 5. Release, docs, dev hook

- `package.json` → 2.48.0.
- Release entry in `releases.ts`, with player notes:
  - "The Spill drips as it goes."
  - "New boss: the Doubler."
  - "The Bookworm, Shuffler and Rival Quill have retired."
  - "A ghost left alone shows its word."
- Update `README.md:81-84`, `docs/DESIGN.md:35`, `docs/REQUIREMENTS.md` (new section for this rework) and `site/en/how-to-play.html:85-88`.
- A DEV-only `?boss=spill|squid|doubler` param in `main.ts` (next to the other dev params, around line 2689), which starts a Free Write page with that boss, for testing and screenshots.

## Verification

- `npm run check` and `npm run build`.
- `npm run dev`, then open `?boss=spill`, `?boss=doubler` and `?boss=squid` in the browser pane:
  - The Spill drops crimson, then plain drips, and the plain stage is quiet.
  - The Doubler splits 1 → 2 → 4, and the page clears after the last part.
  - Typing a drip and a word that start with the same letter works.
  - A ghost as the last creature shows straight away.
- Screenshots of the new Spill drips and the Doubler, for your feedback before any visual polish.
- Check that the How to play boss list, the briefing cards and es/fr strings show correctly.

---

## Brainstorm: future bosses (not in this round)

Each idea lists the typing skill or challenge it tests and the existing mechanics it reuses.

| Boss | Skill / challenge | How it plays | Builds on |
|---|---|---|---|
| **Carbon Copy** | Muscle memory | One word, repeated 4–5 times. Each copy comes in faster on a new lane, and the last copy is in invisible ink, so you type it from memory. | Lives, ghost, push-back, speed |
| **The Nemesis** | Weak keys | Its words come from your least-mastered keys and bigrams, so the boss is different for every player. Beating it counts strongly toward mastery. | `mastery.ts`, weak-key focus |
| **Vanishing Ink** | Reading whole words | The word fades as soon as you type its first letter, so you read the whole word and then type it. The Highlighter counters it. | Ghost, Highlighter |
| **Correction Tape** | Steady rhythm | Pause mid-word and it rolls back over your typed letters one by one. A steady pace beats bursts and stops. | Push-back stall, lock-on |
| **The Red Pen** | Accuracy and fixing slips | A run-on sentence boss. Each slip you leave unfixed at a space heals it. It could add Ctrl/Alt+Backspace (delete a word), which isn't supported yet. | Run-on buffer, Backspace, `editing.ts` |
| **The Postmaster** | Using Shift properly | Its words have capitals and punctuation. A capital only hurts it when typed with the Shift on the *other* hand. `KeyboardEvent.code` tells ShiftLeft from ShiftRight; you'd need a hand map per layout. | Capital tick marks, symbols pool |
| **The Lamp-snuffer** | Real challenge | Darkens the page so only creatures near its lantern can be read, mixing in ghost-style hiding. | Ghost, Night paper |
| **The Bottle Imp** | Managing ink | Drains ink while it's on the page and drinks the ink bottles. Each word typed on it gives ink back. | Ink, bottles, mistake ink |
| **The Finale** (last chapter) | Endurance | The Spill, then the Doubler, then the Squid, back to back on one page. | Every boss |

Strongest fits for "an advanced or helpful technique": Carbon Copy, the Nemesis, Correction Tape and the Postmaster. Strongest for "a real challenge": the Lamp-snuffer and the Finale.


</details>

*Claude changed 2 files, ran 54 commands, made 22 other tool calls.*

### 🤖 Claude

I've made all the boss changes. `npm run check` (736 tests) and `npm run build` pass, and I played each boss in the browser. Nothing is committed; it's all on the `feat/boss-rework` branch as release 2.48.0.

**Ghosts:** once nothing more is coming on a page and every creature left is a hidden ghost, they show their word at once. A bottle doesn't hold this up. In play, a lone ghost at the end of the page showed straight away.

**Removed:** the Bookworm, Shuffler and Rival Quill are gone from the game code, the drawings, the strings in all three languages, How to play, the website pages and the docs. Three side effects:
- Saved tips for those bosses are dropped automatically when a save loads.
- The Boss Collector sticker now needs the Spill, the Squid and the Doubler. Anyone who already earned it keeps it.
- The rotation is now three bosses, so which chapter (and which Daily) gets which boss shifts.

**The Spill:** while violet it drips crimson drips, while crimson it drips plain ones, and once plain it stops. It no longer splits into Inkmites. While it can still drip, drops gather under its belly.
- **A change from what you described:** drips now land in the Spill's own lane or two lanes away. In play, drips one lane over were faster than the Spill and slid right across its big body. A drip in its own lane can't overtake it, so it trails behind.

**The Doubler:** a violet boss Scrawler with a Rorschach-style fold down its middle. In play it went 1 violet → 2 crimson (two lanes either side) → 4 plain (one lane either side), each a little faster than its parent. The page cleared after the 7th part with no errors. It has its own tip card, banner and How to play entry.
- Only the first violet one costs extra boss ink if it reaches the margin.
- Play also showed two plain parts starting with the same letter ("backs" and "bell"). I fixed that, so the first key always picks the one you meant.

**Also changed:**
- The co-op protocol version is now 7, because boss data sent between devices changed shape. Players on different versions will be asked to update before playing together.
- In co-op, the Spill's drips appear too. Normally co-op has no drips, since two players can go for the same one; the existing grace for that kind of clash covers it.
- `?boss=spill`, `?boss=squid` or `?boss=doubler` starts a boss page straight away, in development builds only.
- The brainstormed future bosses are now in `docs/REQUIREMENTS.md`.

**Looks to review before I polish them:**
- The Doubler's fold is hard to see on its spiky crimson halves.
- Boss pages get busy once the Spill's drips join the ordinary Scrawlers.
- The drip spacing (`dripMs: 1600`) is a first guess; play it and tell me if it's too much or too little.

Shall I commit it (with the transcript export, per the project rules)?

## 🧑 Prompt

> The doubler is not correct. Here is the exact breakdown of steps:
>
> * Violet scrawler comes in. Once it is defeated it is pushed back and then splits into 2 crimson creatures
> * The first crimson creature is typed, and then it splits into 2 standard scrawlers
> * The second crimson creature is typed and then it splits into 2 standard scrawlers
> * Each of the 4 scrawlers can then be typed and they don't spawn anything afterwards

*Claude ran 3 commands.*

### 🤖 Claude

Now updating `bosses.ts`: the spawn, the slide-back-then-split step, and one word per part.

## 🧑 Prompt

> Actually I want to change this one more time to make it a little more difficult.
>
> * When the violet scrawler is beaten, it is pushed back and turns into a crimson scrawler. At the same time it is defeated it spawns in 2 more crimson scrawlers (the doubling).
> * Then each crimson scrawler in turn will go through a similar process. When each crimson is defeated it will be pushed back like a standard crimson scrawler does but also spawns in 2 additional standard scrawlers.
> * Additionally that first violet scrawler when it becomes a crimson should also spawn two additional standard scrawlers on its defeat.
> * So here is a tree representation of that breakdown:
>    * Type 1 word for the initial scrawler. This now generates 3 crimson scrawlers including itself
>       * Type 1 word for crimson scrawler 1: This now generates 3 standard scrawlers including itself
>          * Type 3 words for each of the standard scrawlers
>       * Type 1 word for crimson scrawler 2: This now generates 3 standard scrawlers including itself
>          * Type 3 words for each of the standard scrawlers
>       * Type 1 word for crimson scrawler 3: This now generates 3 standard scrawlers including itself
>          * Type 3 words for each of the standard scrawlers
> * Based on the tree above I would expect this boss to require typing 13 individual words
>
>
> Let's try this first and then I might decide that the boss fight should not include any additional scrawlers on that page.
>
> We should also internally rank the boss difficulties so they can appear in the game in a sensible order

*Claude ran 6 commands, made 5 other tool calls.*

### 🤖 Claude

The Doubler now works as you described. In the browser it took exactly 13 words: 1 violet, then 3 crimson, then 9 plain, with no errors, and the page cleared after the last one. `npm run check` (737 tests) and `npm run build` pass.

**How it plays now:**
- Each word on a violet or crimson part steps it down one colour and pushes it back, like an ordinary crimson creature. Two copies in the new colour appear alongside it and slide back with it.
- The violet word leaves 3 crimson creatures, three lanes apart. Each crimson word leaves 3 plain ones, so the plain stage fills 9 neighbouring lanes. Plain ones bring nothing more.
- The original part keeps the longer boss words and is the only part that costs extra ink at the margin. The copies carry ordinary words, each starting with a different letter.
- Parts shrink as they step down, and each round of copies is a little faster.

**Difficulty ranking:** each boss now has a rank, and the rotation is sorted by it, so a notebook meets them easiest first. A test checks the order.
1. **Spill:** three words in one spot, plus its drips.
2. **Squid:** five words in a set order, plus squirts that hide lanes.
3. **Doubler:** thirteen words spreading across the page.

I've updated the tip card, How to play, the release note and the website pages in all three languages.

At the plain stage, all 9 creatures sit at the same distance across the page, so they form a solid wall and their hats and eyes overlap the lane above (screenshot above). That's partly the 13-word challenge working as intended, but it's crowded to read. Whether boss pages should also bring ordinary Scrawlers is still your call once you've played it. Use `?boss=doubler` in the dev build to try it.

Should I stagger the copies a little, so the plain stage reads as a spread-out swarm instead of a wall?

## 🧑 Prompt

> Yes, stagger them

*Claude ran 2 commands, made 2 other tool calls.*

### 🤖 Claude

The Doubler's copies are now staggered. `npm run check` and `npm run build` pass, and I checked both stages in the browser (screenshots above).

- **Stagger:** the copy above each part lands a little behind it and the copy below a little ahead (70px, in `config.ts`). The plain stage now reads as a diagonal swarm, with every word clear. Copies are kept on the page if the parent is near the edge.
- **Sizes:** each part now keeps the size it arrived at. The original stays big, the crimson copies are medium and the plain copies are normal size. I fixed the docs that said it shrinks.
- **Still a little tight:** at the plain stage some hats and antlers just touch the word above (for example over "tars"). The step is a single number to raise if you want more room.

I noticed you were typing in the preview as well, so the half-typed word in the first screenshot is yours.

It's ready for you to play with `?boss=doubler` and decide whether boss pages should also bring ordinary Scrawlers. Nothing is committed yet.

## 🧑 Prompt

> Remove the extra scrawlers from boss pages

*Claude ran 16 commands, made 5 other tool calls.*

### 🤖 Claude

Boss pages now bring only the boss. `npm run check` and `npm run build` pass, and in the browser a Spill page had nothing on it but the Spill and its crimson drips (screenshot above).

- **No ordinary creatures:** the last page of a chapter now holds only the boss and what it brings (the Spill's drips, the Doubler's copies). This applies to Learn to Type, Free Play and the Daily. There are also no tip cards or practice creatures for ordinary creatures on those pages.
- **Counter and grade:** on a boss page the counter counts the boss's words: 3 for the Spill, 5 for the Squid and 13 for the Doubler. In play it read "0/3". The page writing and the end-of-page grade go by those words as well.
- **Text:** I merged this into one release note with the retired bosses, since a release can have at most 4 notes. The README, the design and requirements docs, and the website pages in all three languages now say a boss page is the boss alone, easiest first.
- **New tests:** a boss page brings only its boss and clears once it's beaten, and each boss's word count is right.

In that Spill run, one drip that landed two lanes above still touched the top of the Spill's big body as it went past. Raising the drip lanes from ±2 to ±3 in `config.ts` would clear it.

When I closed the extra browser tab I opened for testing, the whole preview pane closed. Your earlier game tab seems to have gone already. Reopen it with `npm run dev` or the preview button, then go to `?boss=spill`, `?boss=squid` or `?boss=doubler`.

Nothing is committed yet.

## 🧑 Prompt

> Raise the drip lanes to ±3

*Claude ran 1 command, made 3 other tool calls.*

### 🤖 Claude

The Spill's drips now land three lanes above or below it, or trail behind it in its own lane. In the browser, drips that pass it now clear its body (screenshot above). `npm run check` and `npm run build` pass.

It's a one-number change in `config.ts`, and I updated the comment there and the line in `docs/REQUIREMENTS.md`. Everything is still uncommitted on `feat/boss-rework`.

*Quick reply: “commit this and merge it into main”*

## 🧑 Prompt

> Let's wait to push and instead move onto brainstorming more bosses

### 🤖 Claude

Here are boss ideas built around a typing skill or a real challenge, reusing the game's existing mechanics where possible.

Boss pages now hold nothing but the boss, so each boss has to fill a whole page. These are sized at roughly 8–15 words, like the Doubler's 13.

## Skills worth practising

**1. Carbon Copy: muscle memory**
- One word, stamped out again and again: five copies arrive one after another on different lanes, each a little faster.
- If you type a copy faster than the one before, it gets pushed back further. If you slow down, the next copy comes in sooner.
- The last two copies are in invisible ink, so you type them from memory.
- **Builds on:** ghosts, push-back, copies arriving in waves like the Doubler's.
- **Rank:** 2. It's easy to read, and the challenge is your own speed.

**2. The Nemesis: your weakest keys**
- Its words are built from your three least-mastered keys, so every player meets a different boss.
- Each colour stage (violet, crimson, plain) leans on a different one of those keys.
- Afterwards the page card says which key got better.
- **Builds on:** key mastery tracking and the weak-key word choice the game already does.
- **Rank:** it adjusts itself; I'd place it around 2.

**3. Vanishing Ink: reading whole words**
- A word is clear as it comes in, but fades out the moment you type its first letter, so you have to read the whole word first and then type it. That's the habit that separates hunting for letters from real typing.
- The violet stage fades straight away, crimson after a short delay, and plain never fades.
- The Highlighter power counters it.
- **Builds on:** invisible ink, played the other way round.
- **Rank:** 3.

**4. Correction Tape: steady rhythm**
- A few long words. If you pause too long between keys, the tape rolls back over your last typed letter, and keeps going one letter per beat until you type again.
- An even pace beats bursts and stops.
- **Builds on:** the hold-still timing from push-back, run the other way.
- **Rank:** 2. It's harsh on beginners, but the pause allowed can stretch on Relaxed.

**5. The Red Pen: accuracy and fixing slips**
- A Run-on boss: a sentence typed in phrases, with Backspace.
- Any slip you leave unfixed when you press space heals it back up a stage. Fixing slips quickly is what wins.
- It could also teach Ctrl or Alt+Backspace to delete a whole word. That's a real advanced technique, but the game doesn't support it yet.
- **Builds on:** Run-ons and the Backspace editing.
- **Rank:** 4.

**6. The Postmaster: proper Shift**
- Its words have capitals and punctuation, like the address on a letter.
- A capital only hurts it when typed with the Shift on the other hand from the letter. Browsers can tell left Shift from right; we'd need a left/right-hand map for each keyboard layout.
- Using the wrong-hand Shift could just do less damage, so it isn't a wall.
- **Builds on:** the capital tick marks and the symbols key pool.
- **Rank:** 3.

**7. The Ledger: numbers and symbols**
- The top row of the keyboard, typed without looking: prices, dates and sums (for example "£4.50", "12/03", "7+5").
- **Builds on:** the separate symbol pages.
- **Rank:** 2–3, and only once a player has learned those keys.

## A real challenge

**8. The Lamp-snuffer**
- It darkens the page, so only words near its lantern can be read. It drifts between lanes, lighting different creatures.
- It drops drips like the Spill, and the drips sit in the dark until the lantern passes.
- **Builds on:** ghost-style hiding and the Spill's drips.
- **Rank:** 4.

**9. The Bottle Imp**
- It drains your ink the whole time it's on the page and drinks any bottles that roll by.
- Every word typed on it gives some ink back, so it's a race against the drain.
- **Builds on:** ink, bottles, mistake ink.
- **Rank:** 2.

**10. The Finale**
- Every boss you've met, one after another on a single page.
- Only on the last chapter of Learn to Type, or every tenth chapter in Free Play.
- **Rank:** 5.

## Fitting them into the order

With more bosses, each one comes round less often. I'd tie rank to when a boss first shows up: rank 1–2 from the first boss chapter, rank 3 a few chapters later, rank 4 later still, and the Finale only where noted. The rotation stays easiest first and keeps widening as you progress.

My picks for the next round would be **Carbon Copy** and **Vanishing Ink**. They teach the two most useful habits (repetition and reading whole words), and both reuse a lot of what's already built.

Which of these do you want to develop further, or are there any you'd change or drop?

## 🧑 Prompt

> * I like carbon copy, but I think I want to see it first before I commit to it.
> * I like the Vanishing Ink, but I think there needs to be a mechanic to allow the letters to be revealed if someone gets stuck or makes repeated mistakes. One that doesn't rely on an ability alone.
> * I'm having trouble understanding what correction tape looks like, but it sounds interesting
> * I like the idea of the Lamp snuffer but I'm guessing it will need some fine tuning once it is built
> * I like the Finale idea as well

*Claude made 2 other tool calls.*

### 🤖 Claude

In the mockups, the pause meter fills as you hesitate and the tape erases a letter roughly every 0.4 seconds after a 0.9-second pause. Vanishing Ink brings letters back after a slip, and brings back the rest of the word after a second slip.

For the other two you liked:
- **Lamp-snuffer:** I'd build it with the lantern size, the darkness and its speed between lanes all as settings in the config file. Then the fine tuning is changing numbers while you play.
- **Finale:** it would be the Spill, then the Squid, then the Doubler on one page, about 21 words. Each boss arrives only once the one before is beaten, so they stay readable. It would come at the end of Learn to Type, plus every tenth chapter in Free Play.

For Carbon Copy, I suggest building it as a test version only: in the game, but reachable only through `?boss=carbon` in the dev build, and left out of the boss rotation. You'd play it and look at screenshots before deciding whether it joins the line-up.

Shall I build the Carbon Copy test version now?

## 🧑 Prompt

> Yes, build it

---

*The conversation grew too long here, so Claude Code summarized the earlier part and carried on from the summary.*

---

*Claude ran 27 commands, made 14 other tool calls.*

### 🤖 Claude

Carbon Copy is ready to try. Open `?boss=carbon` in the dev build (`http://localhost:5173/?boss=carbon`). It's left out of the normal boss rotation, How to play and the stickers. `npm run check` (745 tests) and `npm run build` pass. Nothing is committed; the work is on `feat/carbon-copy`.

**How it plays:**
- Two words, each stamped 5 times, for 10 words in all.
- Each copy comes in on a free lane, about 12% faster than the one before.
- A new copy comes every 2.2 s, or at once when no copy is on the page.
- The last 2 copies of each word are **blank**: a dash for each letter, and the letters appear as you type them.
- A wrong key on a blank copy shows its word again.
- Every copy is drawn with a faint carbon sheet peeking out behind it, offset up and back.

**What I changed after playing it:** the first version let blank copies arrive while a copy with its letters showing was still on the page, so you could read the word off that one. Now:
- A blank copy waits until no copy with its letters showing is left.
- The second word waits until all copies of the first are gone.
- I made the copies a little smaller, because neighbouring lanes overlapped.

**Played in the browser:** in the dev build I went through all 10 words and the page cleared. A deliberate wrong key on a blank copy brought its word back. In the screenshot above, the top creature has its word back after that slip and the bottom one is still blank.

**Things to tune once you've tried it** (all numbers are in `GAME_CONFIG.boss.carbon`):
- **Timer:** 2.2 s between copies.
- **Speed step:** 12% faster per copy.
- **Copies:** 5 per word, 2 of them blank.
- **Carbon sheet:** quite faint on the dark body, and in the tip card's portrait it's barely visible.
- **One edge case:** if the timer brings the second blank copy while you're still on the first, they arrive together.

How does it feel when you play it?

*Quick reply: “Feels good”*

## 🧑 Prompt

> Add it as 2.49.0

*Claude ran 4 commands, made 4 other tool calls.*

### 🤖 Claude

Carbon Copy is now a regular boss in 2.49.0, on `feat/carbon-copy`. `npm run check` (745 tests) and `npm run build` pass. I checked How to play in the browser and it shows Carbon Copy with its portrait, between the Squid and the Doubler.

What changed:
- **Order:** bosses now go Spill → Squid → Carbon Copy → Doubler. Because the line-up is longer, which chapter and which Daily gets which boss shifts again.
- **Boss Collector sticker:** it now needs Carbon Copy too. Players who already earned it keep it.
- **How to play:** a Carbon Copy entry in the game in en/es/fr, and on the site's how-to-play pages in all three languages.
- **Release:** version 2.49.0, with one note: "New boss: Carbon Copy. Type its words again and again, the last ones from memory."
- **Docs:** the README and DESIGN updated, plus a "Carbon Copy (2.49.0)" section in REQUIREMENTS.
- **Trials:** the trial list in `config.ts` is still there but empty, so the next new boss can start as a dev-only trial the same way.

Should I commit this and merge it into `main`?

*Quick reply: “Yes, commit and merge”*

## 🧑 Prompt

> Let's move onto the other bosses

*Claude ran 14 commands, made 7 other tool calls.*

### 🤖 Claude

Vanishing Ink is ready to try at `http://localhost:5173/?boss=vanish` in the dev build. It's on trial, so it stays out of the normal game. `npm run check` (750 tests) and `npm run build` pass. The work is on a new branch, `feat/vanishing-ink`; nothing is committed.

**How it plays:**
- **Three stages:** a violet boss (violet → crimson → plain), one long word per stage, three words in all.
- **The word vanishes once you start it:** you see the whole word until you type its first letter. After that only your typed letters show, and a faint dot marks each hidden letter.
- **Seep-back, so nobody gets stuck:**
  - Each pause of 1.5 s brings one more letter back.
  - The first slip brings back the next letter.
  - A second slip on the same word shows the rest.
  - The pause is shorter on Relaxed (1 s) and longer on Hard (2 s) and Expert (2.5 s).
- **Each new word starts hidden again,** once you type its first letter.
- **The Highlighter** shows the whole word while it's on.
- **Look:** wisps of ink drift up off its back as it evaporates.

**What I saw in the browser:** "breeders" vanished to "b" and dots, and after two pauses "bre" had come back. The second slip showed the whole word. The boss stepped down to crimson with a new word ("icicle"), which was hidden again.

Testing found one bug, now fixed: after the first letter seeped back, later pauses stopped bringing more back.

**Still open:**
- **Combo bonus:** I left out "hinted words earn no combo bonus" for now. Tell me if you want it.
- **Rank:** I put it second, between the Spill and the Squid. That only matters once it joins the rotation.
- **Tuning:** while you sit and wait, the whole word comes back after about 8 × 1.5 s, which may be too generous on Hard and Expert.

How does it feel when you play it?

*Quick reply: “Feels good”*

## 🧑 Prompt

> Keep it as a trial

*Claude ran 8 commands, made 8 other tool calls.*

### 🤖 Claude

Correction Tape is ready to try at `http://localhost:5173/?boss=tape` in the dev build. It's on trial, so it stays out of the normal game. I tested in a separate browser tab, since you had been using the first one. `npm run check` (754 tests) and `npm run build` pass. The work is on `feat/correction-tape`, which builds on the Vanishing Ink branch; nothing is committed yet.

**How it plays:**
- **Three stages,** like the Spill: violet → crimson → plain, one long word each.
- **Pausing rolls the tape back:** stop mid-word for 0.9 s and the tape rolls back over your typed letters, one every 0.38 s.
- **The next right key stops it,** and you carry on from wherever it got to. It stops by itself once nothing typed is left.
- **The pause is set per difficulty:** 1.3 s on Relaxed, 0.9 s on Normal, 0.75 s on Hard and 0.6 s on Expert.
- **Look:**
  - A roll of correction tape on its tail.
  - While rolling, a small roller rides along its top edge.
  - A pale strip of tape marks the letters it has undone.

**What I saw in the browser:**
- I typed "pebbli", waited, and the tape rolled it back to "pebb".
- I then typed all three words ("pebbling", "Strutting", "grouts") with no errors, and the page cleared.
- Fixed while playing: the roller first sat on top of the next letter you needed to type, so I moved it up to the top edge.

**Things to tune once you've tried it** (all numbers are in `GAME_CONFIG.boss.tape`):
- How long a pause it allows.
- How fast it rolls back.
- Points: letters it undoes keep the points they earned, so retyping them scores again. Easy to change if that feels wrong.
- **Rank:** I placed it third, after Vanishing Ink.

How does it feel when you play it?

## 🧑 Prompt

> I don't like it, let's forget about that boss and move on to the next

*Claude ran 17 commands, made 8 other tool calls.*

### 🤖 Claude

The Lamp-snuffer is ready to try at `http://localhost:5173/?boss=lamp` in the dev build. It's on trial, so it stays out of the normal game. `npm run check` (752 tests) and `npm run build` pass. The work is on `feat/lamp-snuffer`, which builds on the Vanishing Ink branch; nothing is committed yet. Correction Tape is gone: its changes and branch are deleted.

**How it plays:**
- **The page goes dark** as it walks in, except for a strip by the margin.
- **It stops about two-thirds of the way across** and holds up a lantern on a crooked pole, with a pool of light round it that flickers.
- **Six shadow Scrawlers step out of its light,** one every 2.6 s, two or three lanes away from it. They walk off into the dark and can be read again in the strip by the margin, so nobody is truly stuck.
- **Its own word is faded until every shadow is gone.** Then it walks on, and its three words are typed like any boss: nine words in all.
- **When it's beaten, the dark fades away.** The Highlighter thins the dark while it's on.

**What I changed after the first look:**
- The dark was see-through enough to read the shadows, so I made it darker.
- I moved the light down onto the boss.
- I kept shadows two or more lanes away, because the nearest lane overlapped its body.
- I kept the dark off the score and page counter.

**Numbers to tune** (all in `GAME_CONFIG.boss.lamp`):
- How big the light is.
- How wide the margin strip is.
- How dark the page gets.
- How many shadows, and how often they come.
- How fast they walk.
- Where it stops.

How does it feel when you play it?

## 🧑 Prompt

> It would be cooler if the creature was almost like an angler fish with the light but the creature is always slowly moving across the screen, but the light is moving any way to expose different parts of the screen. The scrawlers spawned by the boss are a level down from its current state, so the violet state of the boss spawns crimson, the crimson spawns standards, and the standard spawns drips. Those spawned creatures should come in more frequently. Also the light by the margin should look like it is coming from the nib. Also the transitions from light to dark should like more like a gradient

*Claude ran 9 commands, made 3 other tool calls.*

### 🤖 Claude

I reworked the Lamp-snuffer as you described; try it at `http://localhost:5173/?boss=lamp`. `npm run check` (753 tests) and `npm run build` pass. It's still a trial on `feat/lamp-snuffer`, with nothing committed.

**What changed:**
- **Angler fish:** a long stalk arches from its head to a glowing lure. It has fangs under its front, below its word.
- **Always moving:** it swims slowly across the page without stopping, taking about 30 seconds to cross.
- **The light sweeps the page:** the lure swings far ahead of it, between 100 and 480 px, and well up and down, so the light keeps uncovering different parts of the page. The Angler itself is mostly in the dark; you can read its word when the lure swings back near it.
- **Spawns step down a stage:** crimson while it's violet, plain while it's crimson, drips while it's plain. One comes every 1.7 s instead of 2.6 s. They come out of its mouth, two or three lanes away from it. When I let them come out of the lure, they could appear right next to the margin, which wasn't fair.
- **It can be typed at any time,** like the Spill, and its extra creatures don't count towards its words.
- **Nib glow:** the margin strip is now a glow from the Nib that follows it up and down.
- **Gradients:** both lights fade smoothly into the dark.

**What I saw in the browser:** the lure light and the Nib glow fade softly, and creatures came out of its mouth as crimson. I played it through: its three words beat it, the page cleared, and the dark faded away.

**Things to tune** (all in `GAME_CONFIG.boss.lamp`):
- **Load:** the violet stage brings a crimson creature every 1.7 s, which is a lot of two-word creatures at once.
- **Darkness:** at 0.97 you can just make out faint word shapes in the dark. 1.0 would hide them completely.
- **Name:** with the new look, "the Angler" might fit better than "the Lamp-snuffer".

How does it feel when you play it?

## 🧑 Prompt

> The light coming from the creature is too far the left side of the page along with the creatures. the light should float closer to the creature so it's own text can be seen as well

*Claude ran 3 commands, made 1 other tool call.*

### 🤖 Claude

The light now stays near the Angler; try it at `http://localhost:5173/?boss=lamp`. `npm run check` and `npm run build` pass. It's still a trial on `feat/lamp-snuffer`, with nothing committed.

- **Closer lure:** it swings from 120 px back over its own body to at most 200 px ahead of its nose (before, it reached up to 480 px ahead). The up-and-down swing is narrower too: 150 px each way instead of 230.
- **Its word is lit:** in the screenshots, its word ("ergonomic") sits in the light much of the time.
- **Spawns stay nearby:** what it spits out starts near it, so they begin in or near the light.

The light's reach is set by `reach` and `sway` in `GAME_CONFIG.boss.lamp.lure`, if you want it tighter still.

How does it feel now?

## 🧑 Prompt

> Let's make it so that the current state of the create spawns the same state. So violet spawns violet, crimson spawns crimson, and standard spawns standard.

*Claude ran 3 commands, made 1 other tool call.*

### 🤖 Claude

The change is in: the Angler now spits out Scrawlers in its own ink, so violet brings violet, crimson brings crimson, and plain brings plain. `npm run check` and `npm run build` pass. I updated the tests and the tip card (en/es/fr) to match. It's still a trial on `feat/lamp-snuffer`, with nothing committed.

Sorry: I reloaded the preview tab with `?boss=lamp` while you were playing in it, so I may have cut your game short. The screenshot I took a few seconds later showed you'd started playing again, with the boss at its plain stage spitting out plain Scrawlers. I've left the tab alone since then, and from now on I'll test in a separate tab.

How does it feel now?

*Quick reply: “Feels good”*

## 🧑 Prompt

> Keep as trial

*Claude ran 19 commands.*

### 🤖 Claude

The first boss's arrival got counted twice: it was still in the event list when the loop began. Clearing the list first:

## 🧑 Sent while Claude was working

> I just noticed that the background text writing on some of the bosses looks crazy. Like on the lamp snuffer the background text almost seems to rewrite itself on every word

*Claude ran 4 commands, made 7 other tool calls.*

### 🤖 Claude

I found and fixed the background writing bug, and the Finale is ready to try at `http://localhost:5173/?boss=finale`. `npm run check` (756 tests) and `npm run build` pass. Nothing is committed yet.

**The background writing bug:** this was a real bug, and it's in the released game too. The writing starts over whenever it thinks you restarted the page. It decided that from "nothing has spawned on this page yet, but creatures have been cleared". On a boss-only page nothing ordinary ever spawns, so each time you cleared one of the boss's own creatures, it wiped the writing. That's the Lamp-snuffer's Scrawlers, but also the **Spill's drips, so it has been happening since 2.48.0**. It now only starts over if the boss hasn't arrived yet either. With the fix, the writing kept growing on a Lamp-snuffer page while I cleared six of its Scrawlers.

**The Finale (on trial):**
- **One page, back to back:** the Spill, then the Squid, then the Doubler. Each comes 1.5 s after the last is beaten, and the page clears after the last one.
- **One counter:** it covers all 21 words, so the background writing fills across the whole fight.
- **Tip card:** "The Finale: every boss, one after another, on one page."
- **Where it would go:** the last Learn to Type chapter and every 10th Free Play chapter. That rule is in place and tested, but switched off while it's on trial.
- **In the browser:** I played it through: all three bosses in order, 21 of 21 words, no errors, and the page cleared.

**Branches:** the writing fix sits on `feat/finale` alongside the Finale, and that branch builds on the two trial commits. To get the fix to players separately, I can put it on its own branch from `main` as a 2.49.1 bug-fix release, leaving the trials and the Finale where they are.

One question for later: Carbon Copy joined the rotation after the Finale was planned. Should it be part of the Finale too?

Should I ship the writing fix on its own as 2.49.1?

*Quick reply: “Not now”*

## 🧑 Prompt

> The finale doesn't include the newer bosses, is that on purpose?

### 🤖 Claude

Partly. I used the line-up from the brainstorm (Spill → Squid → Doubler), which we settled before Carbon Copy existed. So leaving out Carbon Copy wasn't a real decision; I flagged it at the end of my last message. Leaving out Vanishing Ink and the Lamp-snuffer was on purpose: they're still trials, and the Finale should only bring bosses players have already met in the rotation.

My suggestion: build the Finale's line-up from the rotation itself (`BOSS_KINDS`, easiest first) instead of a fixed list. Then it would be Spill → Squid → Carbon Copy → Doubler today, and any trial boss would join automatically once it's moved into the game.

The catch is length. With Carbon Copy it's 3 + 5 + 10 + 13 = 31 words, up from 21, and every boss added later makes it longer. If that gets too long, a cap could keep it to the hardest few.

Should the Finale use the whole rotation?

## 🧑 Prompt

> Keep it fixed

### 🤖 Claude

The Finale keeps its fixed line-up: the Spill, the Squid and the Doubler, 21 words. Nothing changes. If you ever want a different set, it's one list in `GAME_CONFIG.boss.finale.bosses` (`src/core/config.ts`).

## 🧑 Prompt

> Keep the Finale as a trial and commit it

*Claude ran 3 commands.*

### 🤖 Claude

The Finale is committed as a trial: `92c27a6` on `feat/finale`. The background writing fix is in the same commit, and the trial section in REQUIREMENTS now covers the Finale.

Nothing is merged into `main` yet. The three trial commits sit in a chain on top of 2.49.0:
- `a38cb31` Vanishing Ink (on `feat/vanishing-ink`)
- `8f7282a` the Lamp-snuffer (on `feat/lamp-snuffer`)
- `92c27a6` the Finale and the writing fix (on `feat/finale`)

Because the writing fix sits on top of those, players won't get it until `feat/finale` is merged. `main` and the `v2.48.0` and `v2.49.0` tags also haven't been pushed.

*Quick reply: “merge it into main”*

## 🧑 Prompt

> Yes, add 2.49.1

*Claude ran 4 commands.*

### 🤖 Claude

2.49.1 is released locally: `00a1bd5` adds the release entry, which shows as "bug fixes", and bumps the version. It's merged into `main` and tagged `v2.49.1`, and the `fix/boss-page-writing` branch is deleted. `npm run check` (756 tests) and `npm run build` pass. The transcript is updated in the commit, and the scan found nothing private.

Nothing is pushed yet. `main` and the tags `v2.48.0`, `v2.49.0` and `v2.49.1` are only on your machine.

Should I push `main` and the three tags?

*Quick reply: “Yes, push”*

## 🧑 Prompt

> Quick inventory on current bosses which ones are live vs trail and path forward to make them all live

### 🤖 Claude

**Live in the rotation**, in order:

| Boss | Words | Rank |
|---|---|---|
| The Spill | 3 | 1 |
| The Inkwell Squid | 5 | 3 |
| Carbon Copy | 10 | 4 |
| The Doubler | 13 | 5 |

**On trial** (dev builds only):

| Boss | Words | Rank | Try it |
|---|---|---|---|
| Vanishing Ink | 3 | 2 | `?boss=vanish` |
| The Lamp-snuffer | 3, plus its Scrawlers | 6 | `?boss=lamp` |
| The Finale (a page, not a boss) | 21 | none | `?boss=finale` |

**Moving a trial boss into the game** (the same steps as Carbon Copy):
1. Remove it from `BOSS_TRIALS` in `config.ts`. It then joins the rotation at its rank, and the Boss Collector sticker automatically needs it.
2. Add an entry to How to play: a `how.boss.*` string in en/es/fr, plus the list in `src/ui/menu.ts`.
3. Add a line to the site's `how-to-play.html` in all three languages.
4. Update the README, DESIGN and REQUIREMENTS.
5. Add a release entry and bump the version.
6. Raise the co-op protocol version. The trials added new creature fields that sync between players (`seepTo`, `slips`, `lureMs`), and different versions mixing would disagree about them. I haven't tested either boss in co-op yet.

**Moving the Finale into the game:** set `finale.onTrial` to false. It then takes the last Learn to Type chapter and every 10th Free Play chapter, and needs a release entry and a short note in How to play.

**Decisions still open:**
- **Vanishing Ink:**
  - Should hinted words lose the combo bonus? I left that out.
  - Is the pause before a letter seeps back right on Hard and Expert?
- **The Lamp-snuffer:**
  - Rename it "the Angler"?
  - The violet stage may bring too many creatures at once.
  - At darkness 0.97 you can still faintly see word shapes.
- **The Finale:** the line-up stays fixed (your call).
- **Rotation shift:** with both trials in, the rotation becomes Spill → Vanishing Ink → Squid → Carbon Copy → Doubler → Lamp-snuffer, so which chapter and which Daily gets which boss shifts again.

**Suggested path:** play each trial a bit more, then settle the open decisions. After that, move all three in together as one release (2.50.0), with a single co-op protocol bump and a co-op test of both new bosses.

## 🧑 Prompt

> * Hinted words should not lose the combo bonus.
> * The pause should be longer for letters seeping back in on hard/expert
> * Let's quickly brainstorm the lamp snuffer name because Angler is also not really on theme.
> * For lamb-snuffer, violet stage should spawn less creatures, but crimson would spawn more, and even more on standard.
> * I think the current darkness level is fine.
> * Finale lineup is good for now.
>
>
> And yes go through the process of trialing each one again before we commit to a release

*Claude ran 6 commands.*

### 🤖 Claude

Both tuning changes are in, and `npm run check` (757 tests) and `npm run build` pass:
- **Vanishing Ink:** the pause before a letter seeps back is now 2.8 s on Hard (was 2 s) and 3.8 s on Expert (was 2.5 s). Relaxed and Normal stay at 1 s and 1.5 s.
- **The Lamp-snuffer:** it spits out a Scrawler every 2.6 s while violet, every 1.7 s while crimson and every 1.1 s while plain. The timings are `everyMs` in `GAME_CONFIG.boss.lamp`. This needs your play-test; I haven't checked it in the browser.

This is on a new branch, `feat/boss-trials-2`, with nothing committed.

**Name ideas for the Lamp-snuffer**, kept to the ink, desk and late-night-writing theme:
1. **Midnight Oil** (my pick): lamps burned oil for writing late into the night ("burning the midnight oil"). That fits a dark page lit by one small flame.
2. **The Night Writer:** a pun on night writing, for a boss you read in the dark.
3. **The Blackout:** the page goes black, like a line of ink blacked out.
4. **The Wick:** its lure is a candle wick on a stalk.
5. **The Inkdeep:** a deep-sea creature from the bottom of the inkwell, like the Inkwell Squid.
6. **Lights Out:** what it does to the page.

**Trials, one at a time.** Vanishing Ink is first, with the longer pauses. To feel the change, set the difficulty to Hard or Expert in Settings, then open `http://localhost:5173/?boss=vanish`. After that come the Lamp-snuffer, then the Finale. Tell me how each one feels and I'll adjust before we move on.

Which name do you want for the Lamp-snuffer?

## 🧑 Prompt

> The Night Writer

*Claude ran 3 commands.*

### 🤖 Claude

The Lamp-snuffer is now **the Night Writer**:
- **English:** "The Night Writer!" on its banner and "Boss: the Night Writer" on its tip card.
- **French and Spanish:** "Le Scribe de minuit" and "El Escritor Nocturno". The pun doesn't survive translation, so these keep the late-night writing idea instead.
- **Code and docs:** the comments, tests and REQUIREMENTS use the new name. The internal id stays `lamp`, so the dev link is still `?boss=lamp`.

`npm run check` (757 tests) and `npm run build` pass. Everything is on `feat/boss-trials-2`, uncommitted.

**Trial 1 of 3: Vanishing Ink.** Set the difficulty to Hard or Expert in Settings so you get the longer pauses (2.8 s and 3.8 s), then open `http://localhost:5173/?boss=vanish`.

How does Vanishing Ink feel?

*Quick replies: “Feels good” → “Feels good”*

## 🧑 Prompt

> The finale feels fine, but let's quickly tweak the spill. The spill should spill drips at the same level as the main boss. So violet spills violet drips and so on. It should also drip a little faster, and it would be nice it there was some visual effect to make it look like the drip is actually coming from the boss. Same visual type effect should be applied to the doubler and the lamp boss.

*Claude ran 14 commands, made 6 other tool calls.*

### 🤖 Claude

I've made all three changes to the Spill, and the same birth effect now applies to the Doubler and the Night Writer. `npm run check` (758 tests) and `npm run build` pass. Everything is on `feat/boss-trials-2`, uncommitted.

**The Spill:**
- **Drips in its own ink:** violet drips while it's violet, crimson while it's crimson, and plain once it's plain. It now keeps dripping in its plain stage too, where before it stopped.
- **Faster:** one drip every 1.2 s instead of 1.6 s.
- **Updated text:** the tip card, How to play, the site pages (en/es/fr), the README and DESIGN say this now.

**The birth effect:** whatever a boss brings out of itself starts small at the boss and swells out to its place over about a third of a second. It trails a thread of ink in its own colour back to the boss, and its first spot is marked with a small splash.
- **The Spill:** from its belly, where the drops gather.
- **The Night Writer:** from its mouth.
- **The Doubler:** from its middle, along its fold line.

In my own tab I paused the game partway through the effect to check each one, and all three come out of the right place. Players who turn on reduced motion skip the effect.

The Spill is already in the game, so these changes will reach players with the next release. That release can be 2.50.0, along with Vanishing Ink, the Night Writer and the Finale.

Try `?boss=spill`, `?boss=doubler` and `?boss=lamp`, and tell me how they feel.

## 🧑 Prompt

> one thing is that some of the spills drips get completely stuck behind the boss. It would be nice if they scooted out of the way once covered

---

*The conversation grew too long here, so Claude Code summarized the earlier part and carried on from the summary.*

---

*Claude ran 10 commands, made 5 other tool calls.*

### 🤖 Claude

I fixed the stuck drips: a drip that ends up under the Spill or stuck behind it now slides over to a free lane two or three lines away and picks its normal speed back up. Checks, build and all tests pass, including a new one for this.

I watched a Spill page in a separate tab and left yours alone. The drips that dropped right behind its tail didn't stay there; they cleared off to other lanes. I only took screenshots a few seconds apart, though, so I haven't seen the glide itself up close.

- **Why they got stuck:** a creature can never go faster than the one ahead of it in its lane. A drip that fell into the Spill's own lane was stuck crawling behind it at the Spill's pace.
- **What a drip does now:** it moves away when it's under the Spill's body (its own line or the lines just above and below), or when it's behind it in the same line and going slower than usual. It tries two lines down, then two up, then three down, then three up, and takes the first one with room. If the new line has a slower creature ahead, the drip stays behind that one.
- **The glide:** the drip slides to its new line at 260 px a second instead of jumping.
- **Where:** the new code is in `src/core/bosses.ts`, and the slide speed and lane order are in `GAME_CONFIG.boss.spill` if you want to tune them.

Everything is still uncommitted on `feat/boss-trials-2`, along with the earlier Spill, Doubler and Night Writer changes, ready for you to play.

*Quick reply: “Feels good, commit it”*

## 🧑 Prompt

> Yes, check it

*Claude ran 9 commands.*

### 🤖 Claude

Hinted words already keep the combo, so the game didn't need changing. I added a test so it stays that way, and all 760 tests and the build pass.

- **What the code does:** the combo resets in only two places. One is a wrong key; the other is a creature reaching the margin, which in co-op breaks everyone's combo. On Vanishing Ink, letters that seep back during a pause only change which letters show. They never touch the combo, so a hinted word keeps it.
- **Slips:** a wrong key still breaks the combo, as it does everywhere. On Vanishing Ink it also brings back the next letter, and a second wrong key brings back the whole word. Those letters cost nothing more, but the combo already broke on the wrong key itself.
- **Why it wasn't in the code:** the first Vanishing Ink design said "hinted words earn no combo bonus". That penalty was never built, which is why I couldn't find it last time.
- **The new test** is in `src/core/bosses.test.ts`. It waits until every letter of a Vanishing Ink word has seeped back, types the rest, and checks that the combo grew by one for each letter and never broke.

The test isn't committed yet; it sits on `feat/boss-trials-2` on top of `c5511aa`.

Should I commit the test?

*Quick reply: “Yes, commit it”*

## 🧑 Prompt

> Before we start 2.50.0 I noticed some bad contrast issues with certain combinations of the color theme and the background. Can you go through and analyze each combination of background (notebook vs holiday paper vs graph) and each color theme (night, high contrast, and any other) and just check that the font is readable in each configuration and make changes where necessary

*Claude changed 1 file, ran 37 commands, made 12 other tool calls.*

### 🤖 Claude

I checked all 15 combinations (3 colour themes × 5 papers). Night on the parchment and holiday papers was nearly unreadable, and I fixed it along with three smaller problems. Every combination now reaches at least 4.5:1, the usual readability standard for text. Checks pass (778 tests), the build works, and I looked at the worst cases in a separate tab.

| Theme | Plain / graph | Parchment | Harvest | Winter |
|---|---|---|---|---|
| Classic | fine | fine | fine | fine |
| High contrast | fine | fine | fine | fine |
| **Night** | fine | **4.0 → 10.6** | **5.2 → 11.6** | **2.3 → 11.0** |

The numbers are how strongly the main ink stands out from the paper; text should be 4.5 or more.

**What was wrong and what changed:**
- **Night on parchment and the holiday papers:** those papers mixed a light colour into Night's dark paper, turning it mid-grey under pale ink. Night now has dark versions of each: a dark warm brown for parchment and harvest, and dark navy for winter.
- **Fair Copy letters still to type:** these used the faded ink, at only 2.3–3.4 on every theme. They now have their own colour that still looks lighter than typed letters.
- **Small red-pen text** on Classic (Fair Copy wrong letters, the combo count, the "letters typed" note) was about 3.0–3.5 against the paper. It now uses a deeper red; the margin line and big handwriting such as grades and callouts keep the old red.
- **Wrong letters on a Run-on under Night** were salmon on a pale body (1.8). They now get a colour chosen to stand out on the creature's body, on every theme.

I left typed letters on creatures dim on purpose, since that's what shows they're done. The menus and dialogs don't change with the paper, so they weren't part of this.

**Also added:**
- `src/render/theme.test.ts` checks every theme on every paper, so a new paper or theme can't bring the problem back.
- Dev-only `?theme=` and `?paper=` links, for viewing any combination without changing your settings or save.
- A short note in `docs/DESIGN.md`.

This is on a new branch, `fix/theme-contrast`, stacked on `feat/boss-trials-2`, and isn't committed yet. Players will notice it, so it needs a release note; it can go in with 2.50.0.

Should I commit it?

*Quick reply: “Commit”*

## 🧑 Prompt

> Merge both branches into main

*Claude ran 2 commands.*

### 🤖 Claude

I merged both branches into `main` (fast-forward, no merge commits) and deleted both branches locally. `main` is now at `0cfb2bd`, 3 commits ahead of `origin/main`, and isn't pushed yet:

- `c5511aa` Boss trial tweaks: the Night Writer, and the Spill drips in its own ink
- `539a04a` Test that hinted Vanishing Ink words keep the combo
- `0cfb2bd` Readable text on every theme and paper

`feat/book-animations`, the parked book-menus work, is untouched.

Next up is the 2.50.0 release, which takes Vanishing Ink, the Night Writer and the Finale off trial. It would also:
- add release notes covering the Spill changes and the readability fixes;
- bump the co-op version number, since the boss data sent between devices has changed;
- get a co-op test before it ships.

Should I start the 2.50.0 release?

## 🧑 Prompt

> Start 2.50.0

*Claude ran 42 commands, made 26 other tool calls.*

### 🤖 Claude

2.50.0 is ready on `feat/release-2.50`, but not committed yet. All 779 tests and the build pass, and I checked How to play in the browser.

The co-op part is tested with unit tests only: I haven't played a party between two devices. The `?coop=demo` link uses local bots and never goes through the network.

**What players get:**
- **Vanishing Ink and the Night Writer** join the rotation. Bosses now come in this order, easiest first: the Spill, Vanishing Ink, the Squid, Carbon Copy, the Doubler, the Night Writer.
- **The Finale** (Spill, then Squid, then Doubler on one page) is now the boss page of the last Learn to Type chapter and of every tenth Free Play chapter.
- **How to play** lists all seven bosses with pictures, in English, Spanish and French, and so do the website pages.
- **Release notes:**
  - New boss: Vanishing Ink.
  - New boss: the Night Writer.
  - The Finale.
  - Text is easier to read on every theme and paper.

  The limit is four notes, so the Spill changes and other fixes are covered by the "Bug fixes and small improvements" line. Like recent releases, the notes are in English only.

**Things that change for existing players:**
- With six bosses instead of four, which boss a given chapter or Daily gets shifts.
- The Boss Collector sticker now needs all six bosses. Anyone who already earned it keeps it, and its text now says "Beat every kind of boss" instead of "all five".

**Fixes I made along the way:**
- **Co-op Finale:** a guest's device threw away the Finale's list of bosses still to come, so guests wouldn't get the Finale's briefing card. It now comes through, checked like everything else, with a test.
- **Co-op version:** bumped from 7 to 8, since the boss data sent between devices changed. A device on 2.50 won't join a party run on an older version.
- **Pictures:** the Night Writer's picture showed "lamp", its internal name; it now says "night". The Finale had no picture, so it now has a violet boss labelled "finale". I first tried its three bosses overlapping, but their words ran into each other.

**Also updated:**
- README boss list and order.
- A note in `docs/REQUIREMENTS.md` that these three were kept in 2.50.0.
- The version in `package.json`.

Should I commit 2.50.0, merge it into `main` and tag it? Pushing would wait for your go-ahead.

*Quick reply: “ship it”*
