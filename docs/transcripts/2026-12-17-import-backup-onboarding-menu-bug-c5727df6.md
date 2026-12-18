# Import backup onboarding menu bug

Claude Code session started 2026-12-17. 1 prompt.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> I found another issue. Clicking the "import a backup" option during onboarding seems to select the saves menu in the background, but the onboarding menu does not go away. I also tested this where I hit the "import a backup" button and then went through the menu options as if defeated that it wouldn't work, and when I hit the "skip to menu" link, the onboarding dissappeared and it took me to the saves page, not the menu. I think fixing the first issue will solve both.
>
> Please fix this and ship it. Don't run a beginner study this time

*Claude ran 18 commands, made 5 other tool calls.*

### 🤖 Claude

I fixed it and shipped it as 2.64.3. The fix is merged into `main`, and `main` and the `v2.64.3` tag are pushed. As you asked, I didn't run a beginner study.

**The cause:** the welcome card sits on a higher layer than other dialogs, so Saves opened underneath it. Saves stayed open behind the welcome. That's also why skipping the welcome took you to Saves instead of the menu, so you were right that one fix covers both.

**The fix:** clicking "import a backup" now hides the welcome while Saves is open. If you close Saves without importing, the welcome comes back where you left it, with the focus on the "import a backup" link. If the import goes through, the welcome closes as before. The change is in [welcomeDialog.ts](src/ui/welcomeDialog.ts) and [main.ts](src/main.ts).

**Checked in the browser on a fresh profile:**
- Saves now opens in front.
- Pressing Escape closes Saves and brings the welcome back.
- Pressing Escape again goes to the title menu, with no Saves left behind.
- I didn't import a real backup file, because I can't use the file picker. That part of the code didn't change.

`npm run check` (1,061 tests) and `npm run build` pass.

**Also in the release:**
- 2.64.3's release note is only the standard "Bug fixes and small improvements."
- Adding it pushed 2.58.0 out of the latest 10 releases, so 2.58.0 now has its own "Letter pairs" release group, in English, French and Spanish.
- The `src/ui` folder notes say how the backup link works now.
- The transcripts are updated, and I checked them for private details.

I've added to my memory notes that 2.64.3 also shipped without a beginner study.
