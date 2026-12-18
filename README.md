# Inky Keys

> [!NOTE]
> **This project is almost entirely AI-generated ("vibe coded").** Unlike my other repositories, which I wrote by hand, nearly all of Inky Keys' code and documentation was written by an AI coding assistant (Claude) from my direction, with me setting the goals, reviewing and steering. I built it this way to quickly create a typing-practice game for my kids, something that would otherwise have taken me months on my own. Please read the code with that in mind. The full conversations are in [docs/transcripts](docs/transcripts/README.md), so you can see how it was built.

A browser-based, offline-first typing game inspired by *Typer Shark*. Ink-blot creatures crawl across a notebook page carrying words, characters, digits or symbols, and you type them before they reach the margin. What makes it different is that **you choose exactly which keys to practice**, and the game builds all of its content from only those keys, so it grows with you as you learn.

**▶ Play it free at [inkykeys.com](https://inkykeys.com/)**, in any modern browser on a computer with a keyboard. Parents and teachers: see [what it teaches and why it's safe](https://inkykeys.com/parents-and-teachers/).

No servers and no analytics. Everything stays on your device (see [PRIVACY.md](PRIVACY.md)), and the game works offline after the first visit.

- Requirements: [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)
- Design: [docs/DESIGN.md](docs/DESIGN.md)
- How it grew, in screenshots from every milestone: [docs/progression](docs/progression/README.md)

## How to play

Inky Keys is made for a physical keyboard. On a phone or tablet with no mouse or trackpad, it says so once (**Made for a keyboard**), but you can still play.

Type the character on each ink drip before it crosses the red margin: a creature only counts once all of it is past the line. Each one that gets through drains your ink well, and the game ends when it runs dry. Every correct key holds the creature it lands on still for a moment (longer on easier difficulties, shorter for bosses, `GAME_CONFIG.pushBack`), so fast typing keeps it in place. Correct keys in a row build a score multiplier, up to ×4. Ghosts (invisible ink) hide their word until they're partway across, unless nothing else is left to type at the end of a page: then they show at once.

| Key | Action |
|---|---|
| Characters | Hit the matching target closest to the margin |
| Backspace | Erase mistakes in a Run-on |
| Tab | Switch to the next target (nearest the margin first) |
| Esc, ⌘. or Ctrl+. | Pause: **Resume**, **Restart page**, **Settings** or **Quit to menu** (the game also pauses when the window loses focus). ⌘. / Ctrl+. works as Escape everywhere, for keyboards without one (M44), and a **Pause** button sits in the corner while playing (**Menu** in the Speed Test, **Leave** in a race) |
| Enter | While playing: fire the **Blotter** (when charged). On a card: begin, turn the page, or retry the chapter after running out of ink |
| R / M | After running out of ink: **Retry chapter** or go to the **Main menu** |

The **main menu** has buttons for everything: **Continue** (C), then the modes in three groups: **Play** with **Free Play** (F, then pick a difficulty with 1–4 and change keys) and the **Daily Challenge** (D), **Learn** with **Learn to Type** (L), and **Test** with the **Speed Test** (T). Then **Word lists** (W), **Desk** (E), **Settings** (S), **Manage saves** (B), **How to play** (H), **About** (I, with links to the source code and a form for ideas and bug reports), **Switch player** (U) and **L-Ink** (P, beside the player and language at the top). Use the arrow keys or Tab and Enter, or the mouse.

A notebook is a series of **chapters**, each made of a few **pages**. Each page is all **drips** (single characters) or all **Scrawlers** (words). In Free Play, Scrawlers are the main wave, with one letter-drip page per chapter; if your keys include at least three digits or symbols, those get a drip page of their own, so they never mix with letters. New creatures rush in from the right until their whole word is on the page, then slow to their own pace. From chapter 4, Scrawler pages now and then slip in a **Run-on** (at most one on screen and three per page). Pages speed up slightly within a chapter, each chapter is a bit harder than the last, and finishing a chapter tops up your ink. Pick Relaxed, Normal, Hard or Expert when you start a notebook. Drip and Scrawler pages never show more targets at once than you have keys to tell them apart. All of these numbers live in `src/core/config.ts`. 

### Choosing keys

The **Type Case** shows a keyboard where every key has two halves: its plain character below and its Shift character on top. Click a half, or press that key on your real keyboard, to add or remove it. You can also start from a preset (Home row, All letters, Numbers, Code symbols…), toggle whole groups (digits, top row, left hand…), or save your own presets. New players start on all letters, capitals and space (the **All letters** preset).

The game builds everything from your keys: drips use them directly, and word pages use real words that only need those letters. Selected capitals and punctuation show up in words too. If too few words fit, made-up strings are mixed in, and the Type Case warns you when that will happen.

### Free Play, Learn to Type and Speed Test

- **Learn to Type** is a typing course for beginners, 25 chapters long: the letters in 15, then part two, in six short units (home row, first reaches, the rest of the letters, capitals and Enter, numbers, punctuation). Contents lists the units, and finishing one earns its sticker.
  - Chapter 1 teaches just `f` and `j`, the keys with bumps, and chapter 2 space. Each later chapter adds **two** keys, the same finger on each hand: the rest of the home row (`d k`, `s l`, `a ;`, `g h`), then the other letters, with comma and period among them, in an order picked for each keyboard layout and words language (on US QWERTY with English: `e i`, `r u`, `c ,`, `x .`, `t y`, `b n`, `w o`, `v m`, `q p z`).
  - **Part two** (chapters 16–25): capitals with each hand's Shift, the numbers in pairs (`4 7`, `3 8`, `2 9`, `1 0`, `5 6`), `? !`, `' " : -`, and a review chapter ending in a second Finale. A few lines teaches Enter at the end of each line and brings numbers, capitals and `? !` into its phrases. Once numbers are keys, powers use Hold Enter.
  - **Pacing:** difficulty climbs about half as fast as in Free Play. The first 4 chapters are extra gentle, with slower, sparser creatures and shorter pages, easing off as you go.
  - **What appears when:** every chapter, even the first (just `f` and `j`), has a Scrawler page. Until there are enough keys for real words, Scrawlers carry short made-up strings of the keys learned so far, like `fjf`. From chapter 6, an occasional phrase (Run-on) joins the word pages. From chapter 9, each chapter is one drip page for the new keys and then four Scrawler pages. Crimson creatures arrive from chapter 5, ghosts from chapter 7, violet ones from chapter 11, and a boss on the last page of each chapter from chapter 3. On Hard and Expert, the first 5 chapters start nearer Normal and ease up to full strength.
  - **Introductions:** every chapter opens with a card showing its new keys and which fingers type them. The new keys come up three times as often as the others.
  - **Stars and progress:** each page earns 1–3 stars from its grade. Clearing a chapter opens the next one on the **Contents** page, where you can replay any open chapter. Finishing the last chapter completes the notebook.
- **Free Play** (formerly Free Write, and before that Practice) is the main mode. It uses exactly the keys you choose in the Type Case, with endless chapters. New players start with all letters, capitals and space.
- **Ready for more?** From chapter 5 of Free Play, a chapter where every page gets an A or A+ brings a card offering **Add numbers and symbols** (if you're not on Everything) and/or the next difficulty. Either change starts on the next page, and the notebook keeps going. **Not now** waits three chapters; **Don't suggest this again** stops it for that player, and **Ready for more?** in Settings turns it back on. The numbers are in `GAME_CONFIG.nudges`.
- **Speed Test** (T on the main menu) is a typing-speed test with no creatures. Copy out a public-domain passage from a classic book, or type for 30 or 60 seconds (Enter at the ↵ mark goes on to the next passage). Passages are dealt shuffled, every one before any repeats. The clock starts on your first key, and the result card shows WPM, raw WPM, accuracy, mistakes left in (each costs speed; Backspace fixes them), your best run and slowest keys. Bests are kept per player for each passage and each timed test, and Speed Test has its own sticker shelf. **Choose a passage** lists every passage with your best, and can sort them by best speed, fastest or slowest first. There are 50 English passages, 20 French and 21 Spanish. The passages live in `src/core/fairCopy.ts` and the numbers in `GAME_CONFIG.fairCopy`.
- **Pacing ghost (M40):** after a test, the result card offers **Race your ghost** (G): the same text again, with a pale cursor gliding along at your quickest pace so far on it, like the record line in a swimming race. Only the time is kept, not the keystrokes, so the ghost moves smoothly. The HUD says how far ahead or behind it is, and the card whether you beat it. A new passage starts without one; nothing is saved.
- **Run log (M43):** each player's save keeps where their last 50 runs ended (mode, difficulty, chapter and page, out of ink / left / finished, WPM, accuracy, keys in play, game version), so the difficulty pass can use real play. **Copy my runs** in Manage saves copies it as plain text for a tester to send; nothing is sent automatically, and transfer links leave it out. `src/core/runLog.ts`, save version 17.
- **L-Ink parties (M41, beta):** race friends on the same network. The top-bar **L-Ink** button gets a small badge counting the other players while you're in a party (1–3). The host adds up to 3 guests one at a time: the guest scans the host's QR code (a `#join=` link, so a phone's camera app opens it), then the host scans the guest's answer with **Scan QR code** (jsQR); copying the link or code is the backup. Everyone sees the party list, guests can leave and the host can remove them. The party lives in the tab, not the dialog: closing L-Ink keeps it, and reloading leaves it. Guests stay in the party while they play on their own, and everyone's party list shows what each player is doing (*In the menu*, *Free Play · page 3*, *Racing*). If someone's busy, the host's Start becomes **Start when everyone's free** (which waits, then starts by itself) or **Start anyway** (busy guests sit that race out). A busy guest gets a quiet *Race starting. Join?* when their page ends; joining just goes to the menu (M42). WebRTC with no ICE servers (`src/net/`), messages checked in `src/core/net/protocol.ts`.
- **From Learn to Type to Free Play:** pause a chapter and pick **Free Play with these keys** (F) to keep practicing that chapter's keys at the same difficulty. The Free Play screen and the Type Case also offer **My Learn to Type keys**, which always matches the furthest chapter you've reached.

### Players

Several people can share one browser. Each player has their own notebook, stars, ink, desk and key stats; display and sound settings are shared. Press **U** on the main menu (or click **Writing as…**) to switch, add, rename or delete players. With more than one player, the game asks **Who's writing?** when it opens.

Every player gets the same family-friendly word filter: swear words, slurs and words that don't suit young children are always left out. The word groups live in `src/content/contentFilter.ts`.

### Ink, ranks and your desk

- **Ink:** every page you finish earns ink (XP): a tenth of its score, plus 15 per star. Completing Learn to Type adds 500. Each level needs more ink than the last, and new things unlock only every few levels (the gold nib at level 14), so they're worth working toward.
- **Ranks:** ink raises your level, and you rise from Scribbler through Doodler, Scribe, Penman, Calligrapher and Illuminator to Master of Keys.
- **Unlocks:** levels unlock things for your **Desk** (D on the main menu): pens (fountain nib, quill, brush, gold nib), splatter ink colors and paper (ruled, graph, parchment). When you unlock something, a card shows a picture of it with a **Use it now** button, and the Desk shows a picture of every item.
- **Holiday keepsakes:** finishing a page around Thanksgiving earns the **Harvest Helper** sticker, one around Christmas (December 1 to 30) earns **Snow Scribe**, and one around New Year (December 31 to January 4) earns **Countdown**. Each brings a hat for your pen (pilgrim, Santa or party hat) and a paper (Harvest, Winter or Confetti) to keep all year.

### Holidays

The page dresses for the season all year: blossoms and drifting petals in spring, the sun and fireflies in summer, falling leaves in autumn and light snow in winter, with a few creatures in sunglasses, knit hats or a flower. On the first day of each season everyone dresses up. Around Thanksgiving (from two weeks before through the Sunday after), Christmas (December 1 to 30) and New Year (December 31 to January 4) it goes further: autumn leaves, holly and snow, or streamers and confetti in the page's corners, hats, turkey tails, antlers and streamers on the creatures and the scribe, and holiday words (*pie*, *harvest*, *sleigh*, *cocoa*, *midnight*…) on some word pages when your keys can type them. The Daily Challenge keeps its usual words so it stays the same for everyone. Turn it off with **Holiday looks** in Settings.

### Powers and bosses

- **Charges:** a run of correct keys in a row earns a charge (up to 3), shown as drops by the ink bar. The run starts at 25 keys and grows with the chapter, and harder difficulties need longer runs (×1.15 on Normal, ×1.35 on Hard, ×1.6 on Expert).
- **The Blotter:** press **Enter** while playing to spend 2 charges (3 on Hard and Expert) and blot every creature on the page for half points.
- **The Eraser** forgives a wrong key, and for a second afterwards any more slips are quietly ignored, since fast typists often hit one or two before they notice.
- **Bosses:** the last page of each chapter is a boss, alone (its counter counts the boss's words), from chapter 2 in Free Play and chapter 3 in Learn to Type. They take turns, one per chapter, and the Blotter can't touch any of them.
  - **The Spill:** a big, slow word that needs three words in a row, and costs double ink if it reaches the margin. It drips as it goes, in its own ink: violet drips while it's violet, crimson while it's crimson, plain once it's plain. Its drips are the one time drips share a page with Scrawlers.
  - **Vanishing Ink:** a three-stage word that vanishes once you type its first letter, so you read it whole first. Letters seep back so nobody is stuck: one each time you pause, the next on a slip, and the rest on a second slip. The Highlighter shows it all.
  - **The Inkwell Squid:** a body word guarded by three tentacle words in nearby lines, which must be typed first. A tentacle left alone squirts ink that hides a line of words for a few seconds.
  - **Carbon Copy:** two words, each stamped five times. Each copy comes on a lane of its own, a little faster than the last, on a timer or at once when none is left. The last two copies of each word are blank (a dash for each letter, shown as you type), so they're typed from memory; a blank copy waits until no copy with its letters showing is left, and a slip on one shows its word again. Ten words in all.
  - **The Doubler:** a violet word with a fold down its middle. Each word typed on it steps it down a stage (violet, crimson, plain) and slides it back like any crimson or violet creature, and two copies in its new ink appear either side of it, a little faster. One violet word makes three crimson creatures; one word on each of those makes nine plain ones: thirteen words in all.
  - **The Night Writer:** an angler fish that darkens the page. Only the lure on its stalk lights it up, swinging round it as it swims slowly across, with a glow round the Nib. It brings Scrawlers in its own ink (violet, then crimson, then plain), quicker as it weakens. Its three words beat it, and the dark lifts.
  - **The Finale:** the Spill, the Squid and the Doubler back to back on one page, with one counter for all 21 words. It takes the boss page of the last Learn to Type chapter and of every tenth Free Play chapter.
  - **Order:** bosses are ranked by difficulty (`BOSS_RANK`: the Spill, Vanishing Ink, the Squid, Carbon Copy, the Doubler, then the Night Writer) and take turns in that order, so a notebook meets them easiest first.
  - The Bookworm, the Shuffler and the Rival Quill retired in 2.48.0.

### Ink shots

Every correct key flicks a drop of ink from your pen at the letter you typed. The pen aims ahead of the moving creature so the drop meets the letter, and a creature you finish stays on the page until the last drop lands, already showing it's beaten (x x eyes and a squash) so you know the word is done even with the sound off. A wrong key still fires, but the drop misses and splats on the page. The locked creature is always drawn in front of any it overlaps.

### Target types

- **Drips:** a single character.
- **Scrawlers:** a word.
- **Run-ons** (sprinkled in from chapter 4): a phrase. Mistakes stay, struck through in red, until you erase them with Backspace. They need the space key, so without it they don't appear.
- **Tougher ink:** some drips and Scrawlers come in **crimson**, which need two words (or characters), or **violet**, which need three. Each word finished before the last slides the creature back towards the right. Their words are shorter to make up for it, and each has its own look: crimson ones are spiky with horns, violet ones are lumpy with a crown and a third eye. Dots above them show how many are left. You can switch to other creatures between words, and they never repeat a word back to back. **Ghosts** in invisible ink hide their text until they're a quarter to half of the way in from the right edge. In Practice crimson starts in chapter 2, ghosts in 3 and violet in 5; in Learn to Type they start later.

### Word lists

Press **W** to download words about a topic (e.g. *ocean*). Inky Keys fetches the topic's [Wikipedia](https://en.wikipedia.org/) article (from [French Wikipedia](https://fr.wikipedia.org/) for French words, [Spanish Wikipedia](https://es.wikipedia.org/) for Spanish), sending only your topic, and picks the words that stand out in it. It keeps the clean single words, saves them on your device, and favours the ones your keys can type on word pages. Lists can be switched off or deleted. This is the only feature that uses the network, and only when you ask.

### After each page

Each page is graded in red pen (A+ to F) from your accuracy, dropping a letter if ink reached the margin. The page also circles the keys you missed most, adds a teacher's note, and lists any keys you newly mastered.

### Mastery

In the Type Case, a bar under each key fills as you practice it, and mastered keys get a gold edge. A key is mastered after 50 correct presses at 94% accuracy or better. Once most of your keys are mastered, the Type Case suggests the next two to learn, in the order typing courses usually teach them.

### Settings

- **Text size:** Normal, Large or Larger. The larger sizes use every other line on the page.
- **Colors:** Classic paper, High contrast or Night.
- **Motion:** match your system, reduced, or full.
- **Holiday looks:** on or off (see **Holidays**).
- **Sound effects:** volume and mute. The sounds are synthesized in the browser, so there are no audio files.

Settings are stored in your browser's localStorage.

### Saving

Your keys, presets, difficulty, best scores, per-key typing stats and notebook progress are saved in your browser (IndexedDB). Progress is saved at the start of each page, so **C** resumes from the page you reached. Drips show the keys you miss most a little more often.

## Development

Requires Node 20+ (CI uses Node 24).

```bash
npm install
npm run dev        # start the dev server
npm run check      # typecheck + lint + tests
npm run build      # production build into dist/
npm run words:build  # regenerate the bundled word pack and blocklist
npm run preview    # serve the production build locally
```

To serve the game from a sub-path, set the base path when building, e.g. `INKY_KEYS_BASE=/inky-keys/ npm run build`.

### Deploying

The game is published to **https://inkykeys.com/** by `.github/workflows/deploy.yml`, which builds and deploys to GitHub Pages on every push to `main`. You can also run it by hand from **Actions → Deploy → Run workflow**. One-time setup: **Settings → Pages → Source: GitHub Actions**, and **Custom domain: inkykeys.com** with **Enforce HTTPS**. The domain is registered with Cloudflare, whose DNS (set to DNS only, not proxied) points it at GitHub Pages. Besides the game, the build has a few plain pages for people and search engines: **How to play** (`/how-to-play/`), **For parents and teachers** (`/parents-and-teachers/`), **Privacy** (`/privacy/`, made from `PRIVACY.md`), a 404 page and `sitemap.xml`. Their text lives in `site/en/`, and `scripts/site-pages.ts` wraps it in one layout for the dev server and the build. `index.html` carries the title, description, link-preview tags and structured data; the preview picture `public/social-card.png` and the install screenshot come from `npm run snapshots -- public social`. The build is a static site, so any static host works too: serve the `dist/` folder from `npm run build` over HTTPS, with `INKY_KEYS_BASE` set to the path it's served from.

The service worker is only registered in production builds. Use `npm run build && npm run preview` to try offline mode locally.

`npm run icons` (or `python3 scripts/make-icons.py`) redraws the app icons.

`npm run transcript` exports this project's Claude Code sessions to [docs/transcripts](docs/transcripts/README.md) as Markdown. It removes email addresses, one-time codes and the home folder path, but read the result before committing it.

### Search engines

Once per site, outside the code: verify **inkykeys.com** in [Google Search Console](https://search.google.com/search-console) and [Bing Webmaster Tools](https://www.bing.com/webmasters) with a **Domain** property, which asks for a DNS TXT record (add it in Cloudflare's DNS, DNS only). Then submit `https://inkykeys.com/sitemap.xml` in both. No verification file or meta tag is needed in the repo, and nothing is added to the game.

### Checking page speed

[Lighthouse](https://developer.chrome.com/docs/lighthouse) measures the built site the way search engines do (a slow phone on a slow connection). Build and preview, then run it in another terminal:

```bash
npm run build && npm run preview
```

```bash
npx lighthouse http://localhost:4173/ --view
```

As of 2.19.0 the game page scores about 96 for performance and 100 for accessibility, best practices and SEO, and the web pages score 100 for all four. What keeps it fast: `index.html` paints a splash screen from its own inline styles before any script runs, and the game's small stylesheet is inlined into the page (`vite.config.ts`), so nothing blocks that first paint. Font preloads were tried and made it slower, because on a slow connection they compete with the script the menu needs.

Since 2.19.1 the menu also doesn't wait for the word pack: its download starts once the menu is showing, and anything that needs words (starting a page, the Type Case's word count, Word lists, a challenge name) waits for it through `withWords` in `src/main.ts`. PixiJS's browser setup is bundled with the game (`import 'pixi.js/browser'` in `src/render/renderer.ts`) instead of being fetched during start-up. On a throttled slow phone connection (`npx lighthouse … --throttling-method=devtools`), the `inky-keys:menu-ready` timing went from about 5.35 s to 4.3 s.

### Project layout

| Path | What lives there |
|---|---|
| `src/core/` | Pure game logic (loop, world, typing/targeting, stats, tuning config). No DOM or Pixi, so it's unit tested with Vitest. |
| `src/content/` | Word pool, fallback string generator, profanity guard, and per-locale content packs (`en/`). |
| `scripts/` | Build-time tools: the word pack, the app icons and the transcript export. |
| `docs/transcripts/` | The Claude Code conversations that built the game. |
| `src/storage/` | Save format and migrations, IndexedDB storage, and progress tracking. |
| `site/` | The website's plain pages (text in `site/en/`, styles in `site/site.css`), built by `scripts/site-pages.ts`. |
| `src/ui/` | DOM screens: the main and pause menus, How to play, and the Type Case, Word lists, Manage saves and Settings dialogs. |
| `src/audio/` | Synthesized sound effects (Web Audio API). |
| `src/input/` | DOM keyboard listener that turns key presses into game actions. |
| `src/i18n/` | UI strings and the `t()` lookup (English only for now). |
| `src/render/` | PixiJS rendering: page, targets, Nib, effects, HUD and overlays. Reads game state, never changes it. |
| `src/main.ts` | Wires the fixed-timestep loop to the renderer. |

## License

Code is [MIT](LICENSE). Bundled third-party content (word list, blocklist) and its licenses are listed in [CREDITS.md](CREDITS.md).
