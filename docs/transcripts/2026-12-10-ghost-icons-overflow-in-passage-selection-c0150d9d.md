# Ghost icons overflow in passage selection

Claude Code session started 2026-12-10. 1 prompt, 1 quick reply.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> When multiple ghosts icons are visible on the passage selection list, they go beyond the width of the popup.

*Claude ran 10 commands, made 11 other tool calls.*

### 🤖 Claude

The ghost buttons now stay inside the popup. `npm run check` and `npm run build` both pass.

**Cause:** the list grew to fit its longest row. The panel is 504px wide inside its padding, but once rows showed a best ("✓ 123 WPM") plus a ghost button, the list grew to 556px and pushed the ghosts past the right edge.

**Fix** ([menu.css](src/ui/menu.css), 3 lines):
- `.pl-body` gets `min-width: 0`, so the list can't make the panel wider than it is.
- `.pl-list` gets `grid-template-columns: minmax(0, 1fr)`, so long text in a row shortens to "…" instead of widening the list.

I checked it in the browser by giving all 27 passages a best, at a narrow window (600px) and at 1280px. In both, the ghosts sit inside the panel and line up with the intro text. Long author names are now cut short with "…".

The change isn't committed, and it's on `main`. Since players will see this fix, it needs a "bug fixes" entry in `src/core/releases.ts` and a version bump when it's committed.

Should I move it to a `fix/passage-ghost-overflow` branch and commit it with the release entry?

*Quick reply: “ship it”*
