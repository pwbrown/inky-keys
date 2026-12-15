# Scrawler defeat bug in typing lesson

Claude Code session started 2026-12-10. 2 prompts.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Just hit a random issue while in the second chapter of the learn to type where my son was hitting a scrawler with "jj" and it would not defeat it. The only way I got it to work is to hit the space bar. Please investigate this issue if you can and fix it and ship it

*Claude changed 3 files, ran 27 commands, made 9 other tool calls.*

### 🤖 Claude

I fixed it and shipped it as **2.58.1**. It's on `main` and tagged; the Release workflow has finished and Deploy and CI were still running when I last checked.

**What went wrong:** chapter 2 is the chapter that teaches the space bar, so its keys are f, j and space. There aren't enough real words for those keys yet, so the game makes up Scrawler words from the chapter's keys, and the space key was one of them. That Scrawler was really "jj " with a trailing space you can't see. After "jj" it was still waiting for the space, which is why the space bar finished it. My test also turned up Scrawlers made of nothing but spaces.

**The fix:** made-up words now use only the non-space keys. That covers Scrawlers and the words inside Run-ons. The change is a few lines in `src/content/contentSource.ts`, plus a test that reproduced the bug before the fix. In the running game I generated 5,000 chapter-2 words with the fix in place, and none had a space. `npm run check` and `npm run build` both pass.

**How it shipped:**
- I did it on `fix/scrawler-space` in a separate worktree off `main`, so your uncommitted m53 work wasn't touched.
- I merged it into `main` with a fast-forward, made the `v2.58.1` tag, pushed both, then deleted the branch and the worktree.
- It's a "bug fixes" release with no new notes, and the transcript export is included (scanned, nothing private in it).

**Two things to know:**
- **`feat/m53` doesn't have the fix yet.** When you rebase it onto `main`, expect small conflicts in `package.json` and `src/core/releases.ts`.
- **I skipped `npm run beginner`.** This touches early Learn to Type content, but the study takes about 7 hours. The change only removes invisible spaces, so I didn't think it was worth it for this.

Should I add the same fix to `feat/m53`'s working tree now?

## 🧑 Prompt

> Yes, add it

*Claude ran 3 commands.*

### 🤖 Claude

The fix is now in `feat/m53`'s working tree, and `npm run check` passes there.

- **Same change as 2.58.1:** I copied the code fix and its test from the release commit. It merged cleanly with your m53 changes to `src/content/contentSource.ts`.
- **Enter is covered too:** the filter leaves out all whitespace keys, so once m53 adds Enter, a newline can't end up in a made-up word either.
- **Not committed:** it's with your other uncommitted m53 changes. When you rebase `feat/m53` onto `main`, these two files should match the release commit. Only the `package.json` and `src/core/releases.ts` conflicts should remain.
