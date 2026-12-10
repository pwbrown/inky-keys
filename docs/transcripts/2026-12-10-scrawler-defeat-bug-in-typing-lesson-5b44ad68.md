# Scrawler defeat bug in typing lesson

Claude Code session started 2026-12-10. 1 prompts.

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

<details><summary>1 tool call</summary>

- **Shell:** Export transcripts in the fix worktree

  ```bash
  cd /Users/[removed]/projects/inky-keys-fix && npm run transcript 2>&1 | tail -5; git status --short
  ```

</details>
