# Hand SVG reshaping tool

Claude Code session started 2026-12-10. 2 prompts.

Exported with `npm run transcript`. Tool output, hidden reasoning and system prompts are left out; commands are cut short when long. Private details (email, home folder) are removed.

---

## 🧑 Prompt

> Is there a free website or tool that would allow me to take the hand svg that we use for the keyboard diagram and drag the paths to reshape the position. I really want to be able to move the fingers around to more accurately show their placement over the actual keys.

<details><summary>3 tool calls</summary>

- **Shell:** Find where the hand drawing lives

  ```bash
  grep -ril "hand" src/render src/ui --include=*.ts | head; ls public assets 2>/dev/null | head -30; find . -name "*.svg" -not -path "./node_modules/*" | grep -i hand
  ```
- **Shell:** Look at how the hand art is defined

  ```bash
  head -60 src/render/handsArt.ts; wc -l src/render/handsArt.ts src/render/handDrawing.ts; grep -n "export" src/render/handsArt.ts src/render/handDrawing.ts
  ```
- **Shell:** Read hand drawing header and anchor points

  ```bash
  sed -n 1,16p src/render/handDrawing.ts; sed -n 210,237p src/render/handDrawing.ts; sed -n 114,124p src/render/handsArt.ts
  ```

</details>

### 🤖 Claude

Yes. I'd use **Inkscape** (free, open source, Mac/Windows/Linux, [inkscape.org](https://inkscape.org)). The hand was drawn in Inkscape in the first place (it's "Hands 1" by Stipo from FreeSVG), so it will open cleanly. To bend a finger:

1. Press **N** for the Node tool and select the hand.
2. Drag a box around the nodes of one finger, from the knuckle to the tip.
3. Press **`[`** or **`]`** to rotate just those nodes, and drag or use the arrow keys to slide them. Hold **Alt** with either for finer steps.

If you'd rather stay in a browser, these also work:
- **SVG-Edit** ([svgedit.netlify.app](https://svgedit.netlify.app)): free and open source, with basic node editing. It's clunkier than Inkscape.
- **Figma** (free plan): double-click a path to edit its nodes. It's nice to use, but it may flatten the rotation into the path data. That's fine, I'd just re-measure afterwards.
- **Boxy SVG**: good, but the full editor isn't entirely free.

**Three things to know about how our hand is built** (in `src/render/handDrawing.ts`):
- **It's three paths, not one.** `SKIN`, `NAILS` and `OUTLINE` are separate. To move a finger you need to move its nodes in all three at once. In Inkscape you can node-edit all three together: select them all, press N, then box-select the finger.
- **There's only one hand.** It's a left hand, and the right hand is the same drawing mirrored. So adjusting the left index finger also moves the right index finger. If you want the two hands to differ, we'd need to add a separate right-hand drawing.
- **The code depends on a few measured points.** `TIPS` (the middle of each fingernail) is how `handsArt.ts` scales and turns the picture so the fingertips land on the home row. `FINGERS` (the webbing points at each finger's base) decides which area gets highlighted. If you move a fingertip, those numbers have to change too, or the picture will shift and the highlight will be wrong.

To make this easy, I can write you an editing file: the three hand paths over the actual keyboard as a locked background layer. You'd drag fingers onto the real keys, save, and send it back. I'd then copy the new path data into `handDrawing.ts`, re-measure `TIPS` and `FINGERS`, and check it in the game.

Should I make that editing file?

## 🧑 Prompt

> Yes, make it

<details><summary>5 tool calls</summary>

- **Shell:** Read the hand placement code and script setup

  ```bash
  sed -n 60,275p src/render/handsArt.ts; grep -n "handsArt(" -r src | grep -v test | head; ls scripts; grep -n '"scripts"' -A30 package.json | grep -E "tsx|vite-node" | head -3
  ```
- **Shell:** Check script runner, colors and layout exports

  ```bash
  grep -n '"[a-z:]*": "' package.json | head -30; sed -n 30,55p src/render/overlay.ts; grep -n "export" src/content/layouts/us-qwerty.ts src/content/layouts/index.ts | head; ls node_modules | grep -i -E "^(svgpath|tsx|vite-node)$"
  ```
- **Shell:** See how scripts import game source

  ```bash
  grep -n "import" scripts/course-coverage.ts | head; ls scripts/lib
  ```
- **Shell:** Look up default theme colors

  ```bash
  grep -n "HAND_WASH" -r src/render/overlay.ts src/core/config.ts | head -3; grep -n "ink:\|paper:\|highlighter:\|inkFaded:\|margin:" src/render/theme.ts | head -6
  ```
- **Wrote** `<temp file>`

</details>

### 🤖 Claude

I've written the export script. Now I'm running it and checking the result.

<details><summary>5 tool calls</summary>

- **Shell:** Generate the editing SVG and check for Inkscape

  ```bash
  cd <temp file> && node hands-edit.ts /Users/[removed]/projects/inky-keys /Users/[removed]/projects/inky-keys/hands-edit.svg && head -c 600 /Users/[removed]/projects/inky-keys/hands-edit.svg; which inkscape rsvg-convert; ls /Applications | grep -i inkscape
  ```
- **Shell:** Build a side-by-side page of game render vs editing file

  ```bash
  cd <temp file> && cat > game.ts <<'EOF'
  import { writeFileSync } from 'node:fs';
  const root = '/Users/[removed]/projects/inky-keys';
  const { createServer } = await import(root + '/node_modules/vite/dist/node/index.js');
  const vite = await createServer({ root, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
  const { US_QWERTY } = await vite.ssrLoadModule('/src/content/layouts/us-qwerty.ts');
  const art = await vite.ssrLoadModule('/src/render/handsArt.ts');
  const c = { ink: '#2b2a33', paper: '#f7f1e3', hand: '#dcd6cb', highlight: '
  … (503 more characters)
  ```
- **browser_batch** `{"actions":[{"name":"navigate","input":{"url":"file://<temp file>"}},{"name":"computer","input":{"action":"screenshot"}}]}`
- **Shell:** Render the comparison page to a PNG with headless Chrome

  ```bash
  cd <temp file> && C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; ls "$C" && "$C" --headless=new --disable-gpu --screenshot=$PWD/compare.png --window-size=600,540 file://$PWD/compare.html 2>/dev/null; ls -la compare.png
  ```
- **Read** `<temp file>`

</details>

### 🤖 Claude

I've made the editing file: [hands-edit.svg](hands-edit.svg), in the project root. I rendered it next to the game's own picture and the hands, keys and finger positions match exactly.

![comparison](<temp file>)
*Top: what the game draws now. Bottom: the editing file, with red rings on the fingernails.*

Inkscape isn't installed on this Mac yet, so get it from [inkscape.org](https://inkscape.org) first. The file has three layers (open the Layers panel with **Ctrl+Shift+L**):

- **Keyboard (locked):** the real US QWERTY keys, at the size and positions the game uses.
- **Left hand (edit me):** the skin, nails and outline paths, plus a **Fingertip markers** sublayer with a red ring on each nail.
- **Right hand (live mirror, locked):** a linked copy of the left hand, flipped. It updates as you edit the left hand, so you can see both at once.

**To move a finger:**
1. Click the hand and **Shift-click** until all three paths (skin, nails, outline) are selected, then press **N**.
2. Drag a box around one finger's nodes, from just above the knuckle to the tip.
3. Press **`[`** or **`]`** to swing them around, drag them, or nudge them with the arrow keys (add **Alt** for finer steps).
4. After moving a finger, drag its red ring back onto the middle of the nail. That's how I'll measure the new fingertip positions.
5. Save as Inkscape SVG and tell me it's done.

When you send it back, I'll copy the new paths into `src/render/handDrawing.ts`, re-measure `TIPS` and `FINGERS` from your rings and the reshaped fingers, and check the in-game picture and the finger highlights.

One thing to expect: the game still scales and turns the whole hand so the fingertips land as close as they can to the home-row keys. So if you put each fingertip right over its key, it will show up almost exactly where you placed it. If you leave a fingertip away from its key, the game will shift the whole hand to compensate.

The file isn't tracked by git, so it won't end up in a commit unless we add it.
