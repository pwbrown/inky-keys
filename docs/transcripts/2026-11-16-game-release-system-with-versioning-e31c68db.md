# Game release system with versioning

Claude Code session started 2026-11-16. 1 prompt, 2 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> I want to develop a release system for this game with git tags, semantic versions and release notes within the game itself. The release notes in the game should only really include details about features that change the game for the player and everything else can just be labeled as bug fixes. I want you to help me decide the transition between major, minor, and patch versions as it makes sense to you, and maybe even go back and tag and document previous milestones. It would be nice if the release notes popped up on the browser if the player was upgraded to a newer version since they last time they played. Also the version should be displayed somewhere. Maybe on the about page, and the release notes should be brief and accessible.

*Claude changed 1 file, ran 31 commands, made 11 other tool calls.*

### 🤖 Claude

I've built the release system, and the game is now at **2.6.0**. Players see a short "What's new" card after an update, and the About page shows the version and every release's notes. I also tagged each past milestone in git. Typecheck, lint, tests and the build all pass, and I checked it in the browser. Nothing is committed yet: the work is on a new branch, `feat/releases`, because `main` shouldn't be worked on directly.

## How I chose the numbers
There's no API to break, so "breaking" here means breaking for a returning player:
- **Major:** the game changes shape, like a new main way to play or progress that can't carry over. That has happened once: 2.0.0, when the Apprentice course took over from the endless notebook.
- **Minor:** something new a player can see or do. Every milestone is at least a minor.
- **Patch:** only fixes and tuning.
- **Before 1.0:** milestones 1 to 6 are 0.1 to 0.6. 1.0.0 is M7, where the first plan was finished.

The history now has 19 tags, v0.1.0 to v2.5.0. The playtest fixes became 2.1.1 and 2.2.1. The word filter, hands guide and typewriter Type Case became 2.3.0. M15 and M16 are 2.4.0 and 2.5.0. Each tag is dated like its commit, and its message is that release's notes. The full table is in [docs/RELEASING.md](docs/RELEASING.md). The rename, new domain and icons, plus this work, make up **2.6.0**.

## What players see
- **After an update:** a "What's new" card lists every release since the version that browser last ran. It shows up to three in full and folds older ones under "Earlier versions".
  - Brand-new players see nothing.
  - Players from before versions were tracked see only the current release.
  - The last version seen is stored per browser in `localStorage`, so there's no save-format change. If storage is blocked, the card stays hidden rather than showing on every visit.
- **On the About page:** "Version 2.6.0" under the heading, and a **What's new** button (shortcut N) that shows every release.
- **The notes themselves:** one short line each, at most four per release, written for kids. Anything that isn't a player-facing change becomes "Bug fixes and small improvements." Tests enforce the line length and the per-release limit.

## How releases work from now on
1. Add the release's notes and bump the version. A test fails if the version and the notes disagree.
2. After merging to `main`, run `npm run release:tag`. It refuses to run on a dirty tree, a version mismatch, or a branch other than `main`.
3. Push the tag. A new workflow, [release.yml](.github/workflows/release.yml), turns it into a GitHub Release with the same notes.

I added a line about this to `CLAUDE.md`.

## Before you commit or push
- **Pushing:** the 19 old tags exist only on this machine. Pushing them all at once (`git push origin --tags`) would create 19 GitHub Releases. If you'd rather not, push only the new tag once it exists.
- **Tagging 2.6.0:** that tag doesn't exist yet. It should be made after this branch is merged.
- **Wording:** please read through the notes in [en.ts](src/i18n/en.ts) (the `release.*` entries). I wrote them from the commit history, so a few may not match how you'd describe things.

Committing will also export the transcript, as the project requires.

*Quick replies: “Commit” → “merge tag and push”*
