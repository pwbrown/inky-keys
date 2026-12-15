# Old sessions cleanup strategy

Claude Code session started 2026-12-03. 2 prompts.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Let's start by cleaning up old sessions. Is it just a matter of deleting them or is it better to keep them around

*Claude ran 2 commands, made 2 other tool calls.*

### 🤖 Claude

I'd archive them rather than delete. Here's why, and what you have.

**Archive or delete?**
- **Archive** takes a session out of the sidebar but keeps its conversation. You can still search it, restore it, or export its transcript later. Your CLAUDE.md has you export transcripts into `docs/transcripts/` for the public build history, so keeping the source conversations around has real value.
- **Delete** removes the conversation for good. The only reason to do that is disk space, and that isn't an issue here. All 31 sessions together take about 299 MB, almost all of it conversation history, and the disk has 150 GB free. By comparison, the app's web cache is 1.3 GB, and you can clear it from Settings › System › Storage.

**What you have:** 22 sessions in the sidebar, all idle, from Nov 16 to Dec 2. Three of them ran in their own worktrees: Milestone 33: Français, Milestone 34: Español and Fair Copy typing-test prototype (M31). Their branches no longer exist and their worktrees take 0 bytes, so archiving them can't lose any uncommitted work.

**My suggestion:** archive everything older than a few days. I'd keep the last two or three in the sidebar ([Teaching tip wheel persistence bug](#local_bb9e1388-1298-4496-9ff7-6f72a188b21e), [User feedback changes](#local_3e4a6d01-0d67-4df4-a3d6-d80002bef3fc), [Collaborative multiplayer game mode](#local_0a61ca04-36cf-4961-9e43-8f296f303ed7)). Also keep any session you go back to for reference, like [Inky Keys milestones](#local_91995116-2080-4d11-8204-1e1a8af953ea).

Should I archive the 19 sessions from before Dec 1 and keep the three most recent?

## 🧑 Prompt

> Yes, archive them

*Claude made 38 other tool calls.*

### 🤖 Claude

I archived all 19 sessions from before Dec 1. The three most recent are still in the sidebar: [Teaching tip wheel persistence bug](#local_bb9e1388-1298-4496-9ff7-6f72a188b21e), [User feedback changes](#local_3e4a6d01-0d67-4df4-a3d6-d80002bef3fc) and [Collaborative multiplayer game mode](#local_0a61ca04-36cf-4961-9e43-8f296f303ed7).

One thing to check: those 19 include [Inky Keys milestones](#local_91995116-2080-4d11-8204-1e1a8af953ea), which I'd earlier suggested keeping for reference. If you want it back in the sidebar, you can restore it from the Archived list, or I can do it.

Nothing was deleted, so every archived conversation can still be searched and restored later.
