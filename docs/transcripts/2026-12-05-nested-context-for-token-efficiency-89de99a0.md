# Nested context for token efficiency

Claude Code session started 2026-12-05. 2 prompts, 3 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> I think that you are using way too many tokens on each new milestone by having to scan the repo to understand how systems work. Is there a way that you could build nested context that describes different aspects of the functionality of the game, to help reduce the scanning required by each new milestone. Is this actually helpful in reducing token usage?

<details><summary><strong>📋 Plan for approval</strong></summary>

# Plan: nested context maps to cut per-milestone exploration

## Context
Each milestone starts with Claude re-discovering how systems work (grep, open 10–20 files across `src/core`, `src/render`, `src/ui`…). The codebase is ~32k lines in ~125 source files; only one 28-line root `CLAUDE.md` exists, plus REQUIREMENTS/DESIGN docs that describe *what* to build, not *where it lives*. Goal: short, accurate maps so a new milestone reads one or two summaries instead of scanning.

**Does it help?** Yes, with limits:
- Claude Code auto-loads a subdirectory's `CLAUDE.md` the first time it reads a file in that folder, so per-folder notes cost nothing until relevant. The root `CLAUDE.md` is loaded every turn, so it must stay lean.
- It saves the *finding* phase (which file owns X, what touches what). It does not save reading the files actually being edited.
- Stale maps are worse than none, so there's a cheap automated guard (below).
- Expected effect: noticeably fewer exploratory reads per milestone; not a precise number. We can compare with `/explain-usage` on the next milestone.

## Changes (branch `chore/context-maps`)

1. **Per-folder `CLAUDE.md`**, ≤ ~60 lines each, in `src/core/`, `src/render/`, `src/ui/`, `src/content/`, `src/storage/`, `src/net/` (and `src/core/net/` folded into `src/net`'s note or core's). Each has:
   - Purpose + invariants (e.g. core: no DOM/Pixi; render reads state only).
   - File map: one line per file, what it owns and its main exports.
   - Key flows (e.g. game loop tick → world → mechanics → render; save load → schema migration).
   - Gotchas learned in past milestones (taken from existing comments/commit history, not invented).
   - Small folders (`audio`, `input`, `i18n`) get a line in the top-level map instead.

2. **`docs/ARCHITECTURE.md`**: one-page system map (entry `src/main.ts`, sessions `raceSession.ts`/`fairCopySession.ts`, how folders connect) plus **change recipes** — checklists of files touched for common work: new mechanic/ability, new boss, new sticker/reward, new setting, new save field (SAVE_VERSION + migration), new player-facing string, release.

3. **Root `CLAUDE.md`**: add two lines only — "Read `docs/ARCHITECTURE.md` before planning a milestone" and "When you add, move or rename a source file or change a flow, update the nearest folder `CLAUDE.md` in the same commit."

4. **Drift guard**: a vitest (e.g. `src/contextMaps.test.ts`) that lists every non-test `.ts` file under each mapped folder and fails if its filename isn't mentioned in that folder's `CLAUDE.md`. Runs in `npm run check`, so new files can't go undocumented.

## How it's built
- One Explore subagent per large folder (core, render, ui; then content/storage/net) to summarise exports and flows, so the raw file reads stay out of the main context. I then write and spot-check each map against the source.
- No game code changes, no release entry or version bump (nothing player-facing).

## Verification
- `npm run check` and `npm run build` pass (including the new drift test; temporarily rename a file locally to confirm it fails).
- Spot-check: pick 3 recipes and confirm every listed file exists and is the right one.
- Next milestone: run `/explain-usage` and compare against a previous milestone's session.


</details>

*Claude changed 10 files, ran 12 commands, made 3 other tool calls.*

### 🤖 Claude

Yes, it helps, though only with part of the cost. I've built the maps on `chore/context-maps`, uncommitted. `npm run check` (792 tests) and `npm run build` both pass.

**How much it saves.** Most of a milestone's exploration goes on *finding*: which file owns what, which seven files a new boss touches, what can't break. Short maps answer that in a few hundred lines instead of thousands. They don't remove the need to read the files I actually change. Cost stays low because Claude Code only loads a folder's `CLAUDE.md` the first time it opens a file in that folder. Only the root `CLAUDE.md` is loaded on every turn, so I added just two lines there. I can't give you a percentage yet. The fair test is to compare the next milestone's usage with a past one.

**What's there:**
- **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**: how the folders connect, boot and per-frame flow, and change checklists. These cover a new boss, ability, sticger or cosmetic, season, creature, setting, save field, dialog, keyboard layout, words language, party message, and a release.
- **Folder maps** in `src/core`, `src/render`, `src/ui`, `src/content`, `src/storage` and `src/net`. Each has one line per file, the main flow, and gotchas collected from comments in the code. Examples: seeded pages must use `rngFor`, the dialog CSS colours copy the theme palettes by hand, and `PROTOCOL_VERSION` must be bumped when a message changes shape.
- **Root [CLAUDE.md](CLAUDE.md)**: read the architecture doc and the relevant folder map before searching, and update the maps when files or flows change.
- **[src/contextMaps.test.ts](src/contextMaps.test.ts)** stops the maps going stale, since a wrong map costs more than none. It fails `npm run check` if a source file is missing from its folder's map, or a map names a file that doesn't exist. I checked it with a throwaway file, and it failed as it should.

**Limits:**
- The test catches missing or renamed files, not descriptions that have gone out of date. Those rely on the rule in the root `CLAUDE.md`.
- `src/main.ts` is about 2,800 lines and does a lot of the wiring, so it's still the most expensive file to work in. It would be worth splitting at some point.

I checked a few recipe details against the code: the How to play boss list, the `?boss=` comment, the settings redraw check and the save migrations. This change adds nothing players will see, so it needs no release entry or version bump.

Shall I commit it and merge into `main`?

*Quick replies: “Commit” → “Yes, merge it” → “push it”*

## 🧑 Prompt

> Start the next milestone

*Claude made 2 other tool calls.*

### 🤖 Claude

The next milestone is running in its own session: [Start the next milestone](#local_a9766cfd-f6fc-4340-a7bb-f5686b8608d1). It will use the new code maps and bring you a plan to approve before it starts coding.
