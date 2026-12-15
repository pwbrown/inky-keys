# App milestone screenshots and progression

Claude Code session started 2026-11-14. 2 prompts, 3 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Can you recreate the app at each different milestone so far and grab screenshots from different parts so I can see the progression and then document that going forward. For funsies

*Claude ran 31 commands, made 23 other tool calls.*

### 🤖 Claude

Shots look good. Now curating a few per milestone and sizing them for the repo.

## 🧑 Sent while Claude was working

> especially highlight the differences between versions

*Claude changed 4 files, ran 15 commands, made 7 other tool calls.*

### 🤖 Claude

I rebuilt Inkling at every milestone from its own commit (M1 through M14, plus the current build) and played each one in headless Chrome to capture screenshots. The result is [docs/progression/README.md](docs/progression/README.md).

**Side by side.** Following your follow-up message, the page opens by putting the same screen next to itself across versions, with a caption saying what changed:
- **Creatures:** a placeholder blob (M1), then letter drips (M2), word Blotlings (M3), flat Run-ons and Misprints (M8), creatures with faces (M11), and spiky crimson and crowned violet ones (M14).
- **Font:** the system font in M9 against Atkinson Hyperlegible in M10.
- **First screen:** the "Press Enter" card, then the difficulty picker, then the main menu as it gained Apprentice, Desk, players and the new tagline.
- **Type Case:** the wooden keyboard, then mastery bars, then today's typewriter.
- **End of page:** plain stats, then a red-pen grade, then stars, then ink and level-ups.
- **Chapter card:** the 10-chapter home-row card against today's 27-chapter card with the hands guide.
- **Settings and pause menus.**

**Milestone by milestone.** After the comparisons, each milestone has a section with one or two shots and what it added or changed.

**How the shots were made:**
- A small auto-typer plays the pages, so every grade is an A+.
- The "lineup" shots are staged. They swap the creatures on screen for one of every kind so looks can be compared, even in versions where crimson and violet creatures only appear chapters later. The page says this.
- The repo now holds about 2.3 MB of PNGs. I kept only the ones the page uses.

**From now on:**
- `npm run snapshots -- m15` starts the dev server and headless Chrome, plays through the menus, the Type Case, a staged lineup, the pause menu, a chapter card and a full page, and writes the shots to `docs/progression/m15/`. It needs Chrome and Node 22 or later.
- I added a line to `CLAUDE.md` saying to run it at the end of each milestone and add the result to the gallery. The README links to the gallery.

`npm run check` and `npm run build` pass. Everything is on `chore/progression-gallery` and nothing is committed; the temporary worktrees are removed.

*Quick replies: “Commit” → “Merge to main” → “push it”*
