# Teaching tip wheel persistence bug

Claude Code session started 2026-12-02. 2 prompts.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> When the tip for teaching you enter pops up for the first time and you hold enter and let go without using an ability the wheel will not dissapear. I'd like for it to go away. Can you fix that and ship it

*Claude ran 42 commands, made 12 other tool calls.*

### 🤖 Claude

I haven't been able to reproduce this yet, so I'm not going to guess at a fix.

I followed the first-time path: the power's card ("Hold Enter, press 3, let go"), then the red "Hold Enter for your powers" note. In each run I held Enter, let go without pressing a number, and the wheel closed and the game went back to full speed. I tried this three ways:
- with simulated key events in the in-app browser;
- with one real Enter press there;
- with real held-key events (key repeat included) in headless Chrome.

I also tried holding Enter on the card itself, both before and after it closes, and it still worked. Reading the code turned up nothing that could leave it open. Letting go of Enter always closes the wheel, and so does the window losing focus or the page ending. So something about your setup or the order of keys must differ. I've made a `fix/wheel-tip-release` branch but haven't changed any code.

Three details would let me pin it down:
1. **Browser:** Chrome, Safari or Firefox, and is it the site or the installed app?
2. **Which popup:** the card before the page ("New on this page… Hold Enter, press 3, let go"), or the red note under the power icons?
3. **Exact keys:** did you press anything else while holding Enter (a number, Esc), or click anywhere? Were you still holding Enter from closing the card?

Once I know the exact steps, can you send them so I can reproduce it, fix it and ship it?

## 🧑 Prompt

> When the red tip pops up under the abilities during gameplay, I hold enter and then let go and the popup does not dissapear

*Claude changed 1 file, ran 8 commands, made 10 other tool calls.*

### 🤖 Claude

I fixed it and shipped it as 2.47.1. The red "Hold Enter for your powers" note now goes away once you hold Enter and let go, even if you don't use a power. Before, only using a power got rid of it.

I checked it in the game. With the note showing, I held Enter and let go without picking anything. The note disappeared, no charges were spent, and the game went back to full speed. It stays gone after a reload too. `npm run check` and `npm run build` both pass.

- **The fix:** a few lines in `releaseEnter` in [main.ts](src/main.ts).
- **Release:** 2.47.1, listed in-game as "Bug fixes and small improvements", with the version bumped and the transcripts included.
- **Shipped:** the branch was merged into `main` and deleted. `main` and the `v2.47.1` tag are pushed, so the Release workflow will make the GitHub Release.
