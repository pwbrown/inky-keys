# Scrawler defeat bug in typing lesson

Claude Code session started 2026-12-10. 2 prompts.

Exported with `npm run transcript`. Tool output, hidden reasoning and system prompts are left out; commands are cut short when long. Private details (email, home folder) are removed.

---

## 🧑 Prompt

> Just hit a random issue while in the second chapter of the learn to type where my son was hitting a scrawler with "jj" and it would not defeat it. The only way I got it to work is to hit the space bar. Please investigate this issue if you can and fix it and ship it

<details><summary>5 tool calls</summary>

- **Shell:** Show status, main log, and architecture doc

  ```bash
  git status --short | grep -v progression | head -50 && git log --oneline -3 main && sed -n 1,200p docs/ARCHITECTURE.md | head -150
  ```
- **Shell:** Find scrawler references

  ```bash
  grep -rn -i "scrawler" src --include=*.ts -l | head -30; grep -n -i "scrawl" src/core/CLAUDE.md src/core/world.ts | head -30
  ```
- **Shell:** Scrawler references in core files

  ```bash
  grep -n -i "scrawl" src/core/bosses.ts src/core/input.ts src/core/campaign.ts src/core/config.ts src/content/contentSource.ts | head -60
  ```
- **Shell:** Read input.ts on main

  ```bash
  git show main:src/core/input.ts | sed -n 1,400p
  ```
- **Shell:** Read rest of typeChar on main

  ```bash
  git show main:src/core/input.ts | sed -n 400,560p
  ```

</details>

### 🤖 Claude

I'm reading how Learn to Type's chapter 2 makes its Scrawler strings, to see why typing "jj" didn't finish one.

<details><summary>14 tool calls</summary>

- **Shell:** Read scrawler word generation on main

  ```bash
  git show main:src/content/contentSource.ts | grep -n -i -B3 -A40 "generated string, for a Scrawler" | head -120
  ```
- **Shell:** Read nextWord implementation

  ```bash
  git show main:src/content/contentSource.ts | grep -n -A60 "  nextWord(difficulty" | head -150; git show main:src/content/contentSource.ts | grep -n "function generat\|madeUp\|function nonsense\|gibberish" 
  ```
- **Shell:** Read word making helpers

  ```bash
  git show main:src/content/contentSource.ts | sed -n 106,262p
  ```
- **Shell:** Read generateString

  ```bash
  grep -rn "export function generateString" src/content; f=$(grep -rln "export function generateString" src/content); git show main:$f | grep -n -B5 -A40 "export function generateString"
  ```
- **Shell:** Read generator candidate and campaign space handling

  ```bash
  git show main:src/content/generator.ts | sed -n 1,50p; git show main:src/core/campaign.ts | grep -n -i "space\|' '" | head -30
  ```
- **Shell:** Find generateString callers and tests

  ```bash
  grep -rn "generateString\|generatedLength" src scripts --include=*.ts | grep -v "^src/content/generator.ts"; ls src/content/generator*; git diff --stat main -- src/content/generator.ts src/content/contentSource.ts
  ```
- **Shell:** Find callers and m53 diff of contentSource

  ```bash
  grep -rn "generateString\|generatedLength" src scripts | grep -v "^src/content/generator.ts"; git diff main -- src/content/contentSource.ts | head -120
  ```
- **Shell:** Read release process and latest release entries

  ```bash
  cat docs/RELEASING.md; git show main:package.json | grep '"version"'; git show main:src/core/releases.ts | sed -n 1,60p
  ```
- **Shell:** Create fix worktree off main and view tests

  ```bash
  git worktree add -b fix/scrawler-space ../inky-keys-fix main 2>&1 | tail -2 && cd ../inky-keys-fix && ln -s ../inky-keys/node_modules node_modules && sed -n 1,60p src/content/generator.test.ts && grep -n "describe\|^import" src/content/contentSource.test.ts | head -20
  ```
- **Shell:** View first content source tests

  ```bash
  cd /Users/[removed]/projects/inky-keys-fix && sed -n 6,54p src/content/contentSource.test.ts
  ```
- **Edited** `/Users/[removed]/projects/inky-keys-fix/src/content/contentSource.test.ts`
- **Read** `/Users/[removed]/projects/inky-keys-fix/src/content/contentSource.test.ts`
- **Edited** `/Users/[removed]/projects/inky-keys-fix/src/content/contentSource.test.ts`
- **Shell:** Run the new test to see it fail

  ```bash
  cd /Users/[removed]/projects/inky-keys-fix && npx vitest run src/content/contentSource.test.ts 2>&1 | tail -25
  ```

</details>

### 🤖 Claude

Reproduced: the test even produced a Scrawler that was just two spaces. Now fixing it so made-up words only use letter keys.

<details><summary>5 tool calls</summary>

- **Shell:** Locate lines to change

  ```bash
  cd /Users/[removed]/projects/inky-keys-fix && grep -n "const unique = \|generateString(unique" src/content/contentSource.ts
  ```
- **Read** `/Users/[removed]/projects/inky-keys-fix/src/content/contentSource.ts`
- **Edited** `/Users/[removed]/projects/inky-keys-fix/src/content/contentSource.ts`
- **Edited** `/Users/[removed]/projects/inky-keys-fix/src/content/contentSource.ts`
- **Shell:** Run content tests after fix

  ```bash
  cd /Users/[removed]/projects/inky-keys-fix && npx vitest run src/content 2>&1 | tail -6
  ```

</details>

### 🤖 Claude

Fix passes. Now the release entry (2.58.1, fixes only) and the full checks.

<details><summary>1 tool call</summary>

- **Shell:** Add 2.58.1 release, bump version, run check and build

  ```bash
  cd /Users/[removed]/projects/inky-keys-fix && python3 - <<'EOF'
  p='src/core/releases.ts'
  s=open(p).read()
  s=s.replace("export const RELEASES: readonly Release[] = [\n","export const RELEASES: readonly Release[] = [\n  {\n    version: '2.58.1',\n    date: '2026-12-10',\n    notes: [],\n    fixes: true,\n  },\n",1)
  open(p,'w').write(s)
  EOF
  npm version 2.58.1 --no-git-tag-version >/dev/null && git diff --stat && (npm run check 2>&1 | tail -8) && (npm run build 2>&1 | tail -4)
  ```

</details>

### 🤖 Claude

Check and build pass. Now a quick in-game check of chapter 2 from the fix worktree.

<details><summary>6 tool calls</summary>

- **Shell:** Check launch config and dev URL params

  ```bash
  cat .claude/launch.json 2>/dev/null; grep -n "searchParams.get\|params.get(" src/main.ts | head -30
  ```
- **Shell:** Find dev hooks for chapter and world access

  ```bash
  cd /Users/[removed]/projects/inky-keys-fix && grep -n "params.get('chapter\|params.get('apprentice\|params.has(\|window as.*inkling\|inkling\.\w* =" src/main.ts | head -20; git -C /Users/[removed]/projects/inky-keys check-ignore -v .claude/launch.json
  ```
- **Read** `.claude/launch.json`
- **Edited** `.claude/launch.json`
- **preview_start** `{"name":"inky-keys-fix-dev"}`
- **javascript_tool** `{"action":"javascript_exec","text":"const m = await import('/src/content/contentSource.ts'); const c = m.createContentSource({ keys: ['f','j',' '] }); let bad = []; for (let i=0;i<5000;i++){ const w=c.nextWord(Math.random(), Math.random); if(!/^[fj]+$/.test(w)) bad.push(JSON.stringify(w)); } ({ vers
… (214 more characters)`

</details>

### 🤖 Claude

In the running fixed build, 5,000 chapter-2 Scrawler words came out with zero spaces. Quick console and screen check:

<details><summary>5 tool calls</summary>

- **read_console_messages** `{"onlyErrors":true}`
- **computer** `{"action":"screenshot","scale":0.5}`
- **read_network_requests** `{"urlPattern":"node_modules","limit":3}`
- **preview_stop** `{"serverId":"9cdaa847-4f7b-46e0-a52a-c9754389bf1a"}`
- **Edited** `.claude/launch.json`

</details>

### 🤖 Claude

Now committing (with the transcript export), merging to main, and tagging.

<details><summary>2 tool calls</summary>

- **Shell:** Export transcripts in the fix worktree

  ```bash
  cd /Users/[removed]/projects/inky-keys-fix && npm run transcript 2>&1 | tail -5; git status --short
  ```
- **Shell:** Scan transcript export for emails, paths, tokens

  ```bash
  cd /Users/[removed]/projects/inky-keys-fix && f="docs/transcripts/2026-12-10-scrawler-defeat-bug-in-typing-lesson-5b44ad68.md"; git diff docs/transcripts > <temp file> cat "$f" >> <temp file> grep -nEo "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}|/Users/[a-z]+|gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|eyJ[A-Za-z0-9_-]{20,}" <temp file> | sort | uniq -c | head
  ```

</details>

### 🤖 Claude

Scan is clean. Committing, merging, tagging:

<details><summary>1 tool call</summary>

- **Shell:** Commit fix, fast-forward main, make release tag

  ```bash
  cd /Users/[removed]/projects/inky-keys-fix && git add docs/transcripts package.json package-lock.json src/content/contentSource.ts src/content/contentSource.test.ts src/core/releases.ts && git commit -q -F - <<'EOF'
  Keep the space key out of made-up Scrawler words (2.58.1)

  - From Learn to Type chapter 2 (f, j and space), made-up Scrawler strings
    could include the space key, so "jj " looked done after "jj" but waited
    for an invisible space (some were nothing but spaces)
  - Generated words now use only the non-space keys; Run-on words too
  - Test for chapter 2's keys; release 2.58.1 (bug fi
  … (228 more characters)
  ```

</details>

### 🤖 Claude

The untracked `node_modules` symlink made the tree look dirty; removing it and retrying.

<details><summary>1 tool call</summary>

- **Shell:** Remove symlink, tag release, delete merged branch

  ```bash
  cd /Users/[removed]/projects/inky-keys-fix && rm node_modules && git status --short && node /Users/[removed]/projects/inky-keys-fix/scripts/tag-release.ts 2>&1 | tail -3 && git tag --points-at HEAD && git branch -d fix/scrawler-space
  ```

</details>

### 🤖 Claude

Pushing `main` and the tag, since you asked to ship it:

<details><summary>2 tool calls</summary>

- **Shell:** Push main and the v2.58.1 tag

  ```bash
  cd /Users/[removed]/projects/inky-keys-fix && git fetch -q origin && git log --oneline -1 origin/main && git push origin main v2.58.1 2>&1 | tail -4
  ```
- **Shell:** Remove fix worktree and check deploy runs

  ```bash
  git worktree remove ../inky-keys-fix && git worktree list && sleep 20; gh run list --limit 3 2>&1 | head -5
  ```

</details>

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

<details><summary>2 tool calls</summary>

- **Shell:** Apply the fix patch to the m53 working tree

  ```bash
  git diff 4ed86a3 48f5cf0 -- src/content/contentSource.ts src/content/contentSource.test.ts > <temp file> && git apply --3way <temp file> 2>&1; git diff --stat -- src/content/contentSource.ts src/content/contentSource.test.ts; grep -n "wordKeys" src/content/contentSource.ts
  ```
- **Shell:** Apply patch to working tree only

  ```bash
  git apply <temp file> 2>&1; grep -n "wordKeys" src/content/contentSource.ts; grep -n "never puts the space key" src/content/contentSource.test.ts
  ```

</details>

### 🤖 Claude

Applied cleanly. Since m53 adds Enter, it's worth knowing the `\s` filter keeps a newline out of made-up words too. Running the checks:

<details><summary>1 tool call</summary>

- **Shell:** Run typecheck, lint and tests on m53

  ```bash
  npm run check 2>&1 | grep -E "error|FAIL|Test Files|Tests " | head -20
  ```

</details>

### 🤖 Claude

The fix is now in `feat/m53`'s working tree, and `npm run check` passes there.

- **Same change as 2.58.1:** I copied the code fix and its test from the release commit. It merged cleanly with your m53 changes to `src/content/contentSource.ts`.
- **Enter is covered too:** the filter leaves out all whitespace keys, so once m53 adds Enter, a newline can't end up in a made-up word either.
- **Not committed:** it's with your other uncommitted m53 changes. When you rebase `feat/m53` onto `main`, these two files should match the release commit. Only the `package.json` and `src/core/releases.ts` conflicts should remain.
