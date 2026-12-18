# Desk menu height consistency

Claude Code session started 2026-12-18. 1 prompt.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> I want the same treatment to the desk as with the settings tabs. We made it so that when you switched tabs in the settings menu, the height didn't change. Look at how you did that and apply those changes to the desk menu. ship it when you finish

*Claude changed 2 files, ran 20 commands, made 12 other tool calls.*

### 🤖 Claude

The Desk now stays the same height when you switch tabs, like Settings. It's shipped as 2.66.1: merged into `main`, tagged, and the branch and tag are pushed.

**How Settings does it:** the panel has a fixed height (up to 720px, or the screen height minus a margin, whichever is smaller). Each tab scrolls inside that box, with the bobbing "there's more" arrows, so the tab bar and the close button never move.

**What changed on the Desk:**
- It uses the same fixed height and inner scrolling, and the same arrows ([menu.ts](src/ui/menu.ts), [menu.css](src/ui/menu.css)).
- When you pick something on a tab, the Desk redraws. I made it keep that tab's scroll position, so the list doesn't jump back to the top.

**Checked in the browser:** the panel was 720px on all four tabs, and the tab bar and Back sat at the same position on each. Pen is long enough to scroll; picking a splatter ink there left the scroll position where it was. The other tabs fit without scrolling. `npm run check` and `npm run build` pass.

**Release:** 2.66.1, listed as bug fixes only. Since only 10 releases keep their own entry, 2.60.0 moved into a new release group, "Learn to Type in units", with English, French and Spanish text. I also updated `src/ui/CLAUDE.md` and the transcripts; the transcript scan found nothing private.
