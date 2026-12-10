# Ghost icons overflow in passage selection

Claude Code session started 2026-12-10. 2 prompts.

Exported with `npm run transcript`. Tool output, hidden reasoning and system prompts are left out; commands are cut short when long. Private details (email, home folder) are removed.

---

## 🧑 Prompt

> When multiple ghosts icons are visible on the passage selection list, they go beyond the width of the popup.

<details><summary>5 tool calls</summary>

- **Shell:** Ran a command

  ```bash
  grep -rniE "ghost" src/ui --include=*.ts -l; grep -rniE "ghost" src --include=*.css -n | head -40
  ```
- **Shell:** Ran a command

  ```bash
  sed -n 300,440p src/ui/menu.css; grep -n "pl-ghost\|pl-row\|pl-item\|passage-list\|class=\"pl-\|'pl-" src/ui/menu.ts | head -40
  ```
- **Shell:** Ran a command

  ```bash
  sed -n 1240,1300p src/ui/menu.ts; cat .claude/launch.json; grep -n "\.menu-panel\b\|\.menu-panel {" -A12 src/ui/menu.css | head -60
  ```
- **preview_start** `{"name":"inky-keys-dev"}`
- **Shell:** Ran a command

  ```bash
  grep -n "passages()\|passages:" src/*.ts src/**/*.ts | head; grep -rn "localStorage.getItem\|STORAGE_KEY\s*=" src/storage | head
  ```

</details>

### 🤖 Claude

Still reproducing it: I'm opening the passage list in the browser with some saved bests so the ghost buttons show.

<details><summary>6 tool calls</summary>

- **Shell:** Ran a command

  ```bash
  sed -n 1935,1960p src/main.ts; grep -n "fairCopy" src/storage/schema.ts | head; grep -rn "localStorage" src/storage/*.ts | head -5
  ```
- **Shell:** Ran a command

  ```bash
  grep -rn "localStorage\.\|const KEY\|_KEY =" src/storage/ | head; sed -n 147,165p src/storage/schema.ts
  ```
- **computer** `{"action":"screenshot","scale":0.5}`
- **Shell:** Ran a command

  ```bash
  grep -rn "window as\|(window\|__inky\|globalThis\." src/main.ts | head; ls scripts | head -30
  ```
- **Shell:** Ran a command

  ```bash
  grep -n "passages\|fairCopy" scripts/snapshots.ts | head -20; grep -n "  show(\|public show\|^  show" src/ui/menu.ts
  ```
- **javascript_tool** `{"action":"javascript_exec","text":"const {store, menu} = window.inkling; const ids = Object.keys(store.data.fairCopy.passages); typeof menu.show + ' ' + Object.keys(store).join(',')"}`

</details>

### 🤖 Claude

Seeding a few passage bests in the dev build so the ghost buttons appear, then opening the list.

<details><summary>7 tool calls</summary>

- **javascript_tool** `{"action":"javascript_exec","text":"const {store, menu} = window.inkling; document.querySelector('.welcome, dialog')?.remove?.(); menu.show('passages'); const plays=[...document.querySelectorAll('.pl-play')]; const ids = plays.map(b=>b.dataset.id.replace('passage-','')); ids.forEach(id=>store.data.f
… (546 more characters)`
- **javascript_tool** `{"action":"javascript_exec","text":"const r=e=>{const b=document.querySelector(e).getBoundingClientRect();const cs=getComputedStyle(document.querySelector(e));return [e,Math.round(b.left),Math.round(b.right),cs.width,cs.boxSizing,cs.paddingLeft,cs.paddingRight,cs.overflowX]}; JSON.stringify(['.menu-
… (71 more characters)`
- **Shell:** Ran a command

  ```bash
  python3 - <<'EOF'
  p='src/ui/menu.css'
  s=open(p).read()
  s=s.replace(""".pl-body {
    position: relative;
    min-height: 0;
  }""",""".pl-body {
    position: relative;
    min-height: 0;
    /* Never wider than the panel, however long the rows' text (a best, a ghost). */
    min-width: 0;
  }""",1)
  s=s.replace("""  display: grid;
    gap: 4px;
    height: auto;
    max-height: 50vh;""","""  display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
    height: auto;
    max-height: 50vh;""",1)
  open(p,'w').write(s)
  EOF
  git diff --stat
  ```
- **javascript_tool** `{"action":"javascript_exec","text":"await new Promise(r=>setTimeout(r,500)); window.inkling.menu.show('passages'); await new Promise(r=>setTimeout(r,200)); const q=e=>Math.round(document.querySelector(e).getBoundingClientRect().right); JSON.stringify({panel:q('.menu-panel'), body:q('.pl-body'), ghos
… (75 more characters)`
- **javascript_tool** `{"action":"javascript_exec","text":"const r=e=>{const el=document.querySelector(e);const b=el.getBoundingClientRect();const cs=getComputedStyle(el);return [e,Math.round(b.left),Math.round(b.right),cs.paddingLeft,cs.paddingRight,cs.display, cs.marginLeft, cs.marginRight]}; JSON.stringify([innerWidth,
… (77 more characters)`
- **resize_window** `{"width":1280,"height":800}`
- **javascript_tool** `{"action":"javascript_exec","text":"await new Promise(r=>setTimeout(r,300)); const q=e=>Math.round(document.querySelector(e).getBoundingClientRect().right); JSON.stringify({w:innerWidth, intro:q('.tc-intro'), body:q('.pl-body'), ghost:q('.pl-ghost')})"}`

</details>

### 🤖 Claude

The fix holds at both widths. Taking a screenshot, then running the checks.

<details><summary>3 tool calls</summary>

- **computer** `{"action":"screenshot","scale":0.6}`
- **resize_window** `{"preset":"desktop"}`
- **Shell:** Ran a command

  ```bash
  npm run check 2>&1 | tail -8 && npm run build 2>&1 | tail -3
  ```

</details>

### 🤖 Claude

The ghost buttons now stay inside the popup. `npm run check` and `npm run build` both pass.

**Cause:** the list grew to fit its longest row. The panel is 504px wide inside its padding, but once rows showed a best ("✓ 123 WPM") plus a ghost button, the list grew to 556px and pushed the ghosts past the right edge.

**Fix** ([menu.css](src/ui/menu.css), 3 lines):
- `.pl-body` gets `min-width: 0`, so the list can't make the panel wider than it is.
- `.pl-list` gets `grid-template-columns: minmax(0, 1fr)`, so long text in a row shortens to "…" instead of widening the list.

I checked it in the browser by giving all 27 passages a best, at a narrow window (600px) and at 1280px. In both, the ghosts sit inside the panel and line up with the intro text. Long author names are now cut short with "…".

The change isn't committed, and it's on `main`. Since players will see this fix, it needs a "bug fixes" entry in `src/core/releases.ts` and a version bump when it's committed.

Should I move it to a `fix/passage-ghost-overflow` branch and commit it with the release entry?

## 🧑 Prompt

> ship it

<details><summary>2 tool calls</summary>

- **Shell:** Ran a command

  ```bash
  cat docs/RELEASING.md; sed -n 1,40p src/core/releases.ts; grep '"version"' package.json; git tag --sort=-v:refname | head -3
  ```
- **Shell:** Ran a command

  ```bash
  git switch -c fix/passage-ghost-overflow && python3 - <<'EOF'
  p='src/core/releases.ts'
  s=open(p).read()
  s=s.replace("""export const RELEASES: readonly Release[] = [
  ""","""export const RELEASES: readonly Release[] = [
    {
      version: '2.57.1',
      date: '2026-12-10',
      notes: [],
      fixes: true,
    },
  """,1)
  open(p,'w').write(s)
  EOF
  grep -n "fixes: true" -B3 src/core/releases.ts | sed -n 1,12p; npm version 2.57.1 --no-git-tag-version
  ```

</details>

### 🤖 Claude

Precedent exists (2.50.1). Now checks, build and transcript.

<details><summary>1 tool call</summary>

- **Shell:** Ran a command

  ```bash
  npm run check 2>&1 | grep -E "Tests|error|fail" | head; npm run build 2>&1 | tail -1; npm run transcript 2>&1 | tail -3; git status --short
  ```

</details>
