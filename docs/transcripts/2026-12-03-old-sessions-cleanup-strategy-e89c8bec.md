# Old sessions cleanup strategy

Claude Code session started 2026-12-03. 2 prompts.

Exported with `npm run transcript`. Tool output, hidden reasoning and system prompts are left out; commands are cut short when long. Private details (email, home folder) are removed.

---

## 🧑 Prompt

> Let's start by cleaning up old sessions. Is it just a matter of deleting them or is it better to keep them around

<details><summary>4 tool calls</summary>

- **list_sessions** `{"limit":100}`
- **get_storage_usage** `{}`
- **Shell:** Check whether worktree branches are merged and clean

  ```bash
  for b in claude/m34-espanol-16812e claude/m33-francais-c7e01f claude/infallible-elgamal-cca286; do echo "$b: $(git branch --merged main --list $b | wc -l | tr -d ' ') merged, $(git -C .claude/worktrees/${b#claude/} status --porcelain 2>/dev/null | wc -l | tr -d ' ') dirty"; done
  ```
- **Shell:** Count worktree branch commits missing from main

  ```bash
  for b in claude/m34-espanol-16812e claude/m33-francais-c7e01f claude/infallible-elgamal-cca286; do echo "$b: $(git rev-list --count main..$b) commits not on main; cherry: $(git cherry main $b | grep -c '^+') unique"; done
  ```

</details>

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

<details><summary>38 tool calls</summary>

- **archive_session** `{"session_id":"local_f32d880d-3e23-4e29-8be2-d4ab51feabd6","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_e027cbdf-0f5d-49ce-b0e7-fc2a1b53e959","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_128bfc7e-fba5-4ed8-bc91-c3c9bf8538fc","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_d68bf470-a642-40f1-825b-2e52ea9b2e01","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_ea72bdb8-dcdc-416b-a37b-02edb78d7d70","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_89da226f-cbce-4d02-b16d-11219159988c","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_a24f31ca-f52f-4d1f-9b2f-f71c2d2a7f59","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_f4a607d4-eb34-4ef3-809e-413e7d1b3caa","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_4f4957ea-8bc3-4aab-9d47-9423f02d79d4","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_c2e0780d-c0da-41c5-8d53-88ac118da47a","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_57a87306-a8cc-45e3-bea7-3c148b7b15ef","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_6019587e-e06f-4654-a79f-15e860e2c006","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_5eb597e2-35ab-4259-9364-4d5a89956a11","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_5025e45e-93d1-433e-904b-4d84c8ef8303","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_606c0186-544d-407c-81fe-8b9ea4c1d7df","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_6461589e-2422-484e-8fe4-cd21a810849b","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_91995116-2080-4d11-8204-1e1a8af953ea","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_d1dddd7b-35b6-47b1-8f0f-baa138b787b9","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_0d3c04f9-f275-4a2d-8bee-39e906332f0d","reason":"Cleanup: sessions before Dec 1"}`
- **archive_session** `{"session_id":"local_f32d880d-3e23-4e29-8be2-d4ab51feabd6","reason":"Cleanup: sessions before Dec 1","session":"\"Typing test passage selection and history\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-12-01 (local_f32d880d-3e23-4e29-8be2-d4ab51feabd6)"}`
- **archive_session** `{"session_id":"local_e027cbdf-0f5d-49ce-b0e7-fc2a1b53e959","reason":"Cleanup: sessions before Dec 1","session":"\"Game menu and multiplayer party redesign\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-30 (local_e027cbdf-0f5d-49ce-b0e7-fc2a1b53e959)"}`
- **archive_session** `{"session_id":"local_128bfc7e-fba5-4ed8-bc91-c3c9bf8538fc","reason":"Cleanup: sessions before Dec 1","session":"\"Multiplayer experience alternatives\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-30 (local_128bfc7e-fba5-4ed8-bc91-c3c9bf8538fc)"}`
- **archive_session** `{"session_id":"local_d68bf470-a642-40f1-825b-2e52ea9b2e01","reason":"Cleanup: sessions before Dec 1","session":"\"Multiplayer support planning\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-27 (local_d68bf470-a642-40f1-825b-2e52ea9b2e01)"}`
- **archive_session** `{"session_id":"local_ea72bdb8-dcdc-416b-a37b-02edb78d7d70","reason":"Cleanup: sessions before Dec 1","session":"\"Settings menu improvements\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-25 (local_ea72bdb8-dcdc-416b-a37b-02edb78d7d70)"}`
- **archive_session** `{"session_id":"local_89da226f-cbce-4d02-b16d-11219159988c","reason":"Cleanup: sessions before Dec 1","session":"\"Milestone 34: Español\" (title set by an agent), worktree m34-espanol-16812e, last active 2026-11-22 (local_89da226f-cbce-4d02-b16d-11219159988c)"}`
- **archive_session** `{"session_id":"local_a24f31ca-f52f-4d1f-9b2f-f71c2d2a7f59","reason":"Cleanup: sessions before Dec 1","session":"\"Milestone 33: Français\" (title set by an agent), worktree m33-francais-c7e01f, last active 2026-11-22 (local_a24f31ca-f52f-4d1f-9b2f-f71c2d2a7f59)"}`
- **archive_session** `{"session_id":"local_f4a607d4-eb34-4ef3-809e-413e7d1b3caa","reason":"Cleanup: sessions before Dec 1","session":"\"French and Spanish language support\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-22 (local_f4a607d4-eb34-4ef3-809e-413e7d1b3caa)"}`
- **archive_session** `{"session_id":"local_4f4957ea-8bc3-4aab-9d47-9423f02d79d4","reason":"Cleanup: sessions before Dec 1","session":"\"Free copy game mode polish\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-20 (local_4f4957ea-8bc3-4aab-9d47-9423f02d79d4)"}`
- **archive_session** `{"session_id":"local_c2e0780d-c0da-41c5-8d53-88ac118da47a","reason":"Cleanup: sessions before Dec 1","session":"\"Free copy feature visibility\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-20 (local_c2e0780d-c0da-41c5-8d53-88ac118da47a)"}`
- **archive_session** `{"session_id":"local_57a87306-a8cc-45e3-bea7-3c148b7b15ef","reason":"Cleanup: sessions before Dec 1","session":"\"Fair Copy typing-test prototype (M31)\" (title set by an agent), worktree infallible-elgamal-cca286, last active 2026-11-20 (local_57a87306-a8cc-45e3-bea7-3c148b7b15ef)"}`
- **archive_session** `{"session_id":"local_6019587e-e06f-4654-a79f-15e860e2c006","reason":"Cleanup: sessions before Dec 1","session":"\"Milestone feedback and typing mode\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-20 (local_6019587e-e06f-4654-a79f-15e860e2c006)"}`
- **archive_session** `{"session_id":"local_5eb597e2-35ab-4259-9364-4d5a89956a11","reason":"Cleanup: sessions before Dec 1","session":"\"Game SEO and holiday skins\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-19 (local_5eb597e2-35ab-4259-9364-4d5a89956a11)"}`
- **archive_session** `{"session_id":"local_5025e45e-93d1-433e-904b-4d84c8ef8303","reason":"Cleanup: sessions before Dec 1","session":"\"Datamuse alternatives and targets page atmosphere\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-19 (local_5025e45e-93d1-433e-904b-4d84c8ef83
… (5 more characters)`
- **archive_session** `{"session_id":"local_606c0186-544d-407c-81fe-8b9ea4c1d7df","reason":"Cleanup: sessions before Dec 1","session":"\"Menu redesign and content streamlining\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-18 (local_606c0186-544d-407c-81fe-8b9ea4c1d7df)"}`
- **archive_session** `{"session_id":"local_6461589e-2422-484e-8fe4-cd21a810849b","reason":"Cleanup: sessions before Dec 1","session":"\"Game competitiveness and sharing\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-17 (local_6461589e-2422-484e-8fe4-cd21a810849b)"}`
- **archive_session** `{"session_id":"local_91995116-2080-4d11-8204-1e1a8af953ea","reason":"Cleanup: sessions before Dec 1","session":"\"Inky Keys milestones\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-16 (local_91995116-2080-4d11-8204-1e1a8af953ea)"}`
- **archive_session** `{"session_id":"local_d1dddd7b-35b6-47b1-8f0f-baa138b787b9","reason":"Cleanup: sessions before Dec 1","session":"\"Game release system with versioning\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-16 (local_d1dddd7b-35b6-47b1-8f0f-baa138b787b9)"}`
- **archive_session** `{"session_id":"local_0d3c04f9-f275-4a2d-8bee-39e906332f0d","reason":"Cleanup: sessions before Dec 1","session":"\"Game name change feasibility (fork)\" (auto-generated title), folder /Users/[removed]/projects/inky-keys, last active 2026-11-16 (local_0d3c04f9-f275-4a2d-8bee-39e906332f0d)"}`

</details>

### 🤖 Claude

I archived all 19 sessions from before Dec 1. The three most recent are still in the sidebar: [Teaching tip wheel persistence bug](#local_bb9e1388-1298-4496-9ff7-6f72a188b21e), [User feedback changes](#local_3e4a6d01-0d67-4df4-a3d6-d80002bef3fc) and [Collaborative multiplayer game mode](#local_0a61ca04-36cf-4961-9e43-8f296f303ed7).

One thing to check: those 19 include [Inky Keys milestones](#local_91995116-2080-4d11-8204-1e1a8af953ea), which I'd earlier suggested keeping for reference. If you want it back in the sidebar, you can restore it from the Archived list, or I can do it.

Nothing was deleted, so every archived conversation can still be searched and restored later.
