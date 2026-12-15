# Game SEO and holiday skins

Claude Code session started 2026-11-19. 14 prompts, 12 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Ok I want to work on two more milestones:
>
> * Let's make sure that we do the full SEO treatment on this game.
> * I want to add some holiday specific "skins" or additions to the game to help liven it up
>    * Right now the only holidays that I care about immediately are Thanksgiving and Christmas

### ❓ Claude asked

- Thanksgiving is a week away (Nov 26) and Christmas is five weeks out. Which milestone should come first?
  - Holidays first (Recommended)
  - SEO first
- How should holiday looks turn on?
  - Automatic by date (Recommended)
  - Desk unlock
  - Both
- What should the holidays change? Pick all that you want.
  - Page decor
  - Creature accessories
  - Holiday words
  - Seasonal stickers
- For SEO, how far should it go beyond the one game page?
  - Add a few static pages (Recommended)
  - Game page only

**Answer:** Your questions have been answered: "Thanksgiving is a week away (Nov 26) and Christmas is five weeks out. Which milestone should come first?"="Holidays first (Recommended)", "How should holiday looks turn on?"="Both", "What should the holidays change? Pick all that you want."="Page decor,Creature accessories,Holiday words,Seasonal stickers", "For SEO, how far should it go beyond the one game page?"="Add a few static pages (Recommended)". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Milestones 26–27: Holidays, then SEO

## Context
Two new milestones. Holidays go first because Thanksgiving is 2026-11-26, a week away; Christmas looks ship in the same release and switch on by themselves on Dec 1. SEO comes second. Each milestone gets its own branch, release, snapshots and a row in REQUIREMENTS §13c (renamed "Round 3" → keep, add rows 26 and 27).

User choices: holiday looks turn on **automatically by date** *and* give **Desk items to keep**; they change **page decor, creature accessories, words and stickers**. SEO adds **a few static pages** beside the game page.

---

## Milestone 26: Holidays (`feat/m26-holidays`, release 2.17.0)

### Seasons (core, pure, tested)
- New `src/core/seasons.ts`: `type SeasonId = 'thanksgiving' | 'christmas'`, `activeSeason(now: Date): SeasonId | null`, plus `thanksgivingDate(year)` (4th Thursday of November). Local dates, same style as `dailyId` in `src/core/daily.ts`.
- Windows in a new `GAME_CONFIG.seasons` section (`src/core/config.ts`): Thanksgiving from 14 days before through the Sunday after (2026: Nov 12–29); Christmas Dec 1–Dec 31.
- Dev-only override `?season=thanksgiving|christmas|none` (`import.meta.env.DEV`) so snapshots and checks can show either look any day.

### Setting
- `holidayLooks: 'on' | 'off'` in `src/settings.ts`, copying the `pageWriting` pattern (`PAGE_WRITING`, `pick()` in `parseSettings`), one more `radioGroup` in `src/ui/settingsDialog.ts`. Off turns off decor, accessories and holiday words; Desk items you own still work. localStorage only, no save bump.
- `main.ts` computes the effective season (`setting on ? activeSeason(now) : null`) and passes it in the renderer's display options next to `cosmetics` (`main.ts:150-157`), rebuilding when the setting changes (`main.ts:582`).

### Page decor (render, reads state only)
- New `src/render/seasonDecor.ts`, a layer added in `renderer.ts:322` right after the page: Thanksgiving = a few autumn leaves in the corners and down the right edge, an occasional leaf drifting; Christmas = holly in the corners and light snowfall. Edges only and low alpha so text stays legible (DESIGN pillar 4); reduced motion keeps the corner art and drops the falling bits. Tuning in `GAME_CONFIG.seasons.decor`.
- Scribe (`src/render/scribe.ts`, tip at `(0, -R*2.6)`): pilgrim hat / Santa hat during the season.
- Menu logo (`LOGO_SVG`, `src/ui/menu.ts:217`): same hat on the drop, via a `data-season` attribute on `:root` plus CSS in `menu.css`.
- Palettes in `theme.ts` are left alone, so contrast and night themes keep working.

### Creature accessories
- Add `season` to `FrameContext` (`src/render/creatures/common.ts:10-30`) and a shared `drawAccessory(g, season, kind, x, y, r)` helper there.
- Scrawlers (`blotling.ts`, at the eye/head anchor ~`:222-230`, beside horns/crown): Thanksgiving pilgrim hat or tail feathers, Christmas Santa hat or scarf, picked per creature from its id so it doesn't flicker. Drips (`drip.ts`): a tiny leaf / holly sprig on the bob. Run-on head (`runon.ts:101`): a hat. Bosses wear a bigger hat. Accessories never cover the label.

### Holiday words
- `src/content/en/holidays.ts`: ~40 short family-friendly words per season (pie, corn, turkey, acorn, gravy, harvest… / snow, gift, sleigh, elf, cocoa, mitten, star, carol…).
- New `seasonWords` option in `ContentOptions` (`src/content/contentSource.ts:52`) with its own small share (`GAME_CONFIG.seasons.wordShare`, ~0.2), built with `buildWordPool(…, wordLetters(keys))` and `blocklist.blocksWord` like `topicWords`, used only when at least `MIN_TOPIC_POOL` fit the player's keys. Passed from `contentFor` (`main.ts:234`); **never** in `dailyContent()` so the Daily Page stays the same for everyone.
- Test: every holiday word passes the content filter.

### Stickers and Desk items
- Two stickers in a new `'seasons'` group (`src/core/stickers.ts`): "Harvest helper" (finish a page during the Thanksgiving season) and "Snow scribe" (Christmas season), earned via `activeSeason(f.page.at)`. Sticker shelf colour in `ui/stickers.css`. Earned stickers need no migration.
- Earning one unlocks Desk items to keep all year:
  - New cosmetic slot **hat** for the Nib: `none | pilgrim | santa` (`src/core/rewards.ts`). The Nib hat is the player's choice, not automatic.
  - Two new **paper** items: `harvest` (warm, leaf-edged) and `winter` (cool, snowy edge) in `drawPage` (`renderer.ts:101`).
  - Unlocks keyed by sticker instead of level: a `SEASON_UNLOCKS` map beside `UNLOCKS`; `isUnlocked` takes the sticker book. The unlock card (`unlockDialog.ts`) shows when the sticker is earned; locked seasonal items on the Desk say when they can be earned.
  - Pictures in `src/ui/art.ts` (`hatSvg`, two `paperSvg` cases); Nib hat drawn in `drawNib` (`renderer.ts:123`).
- Save: `SAVE_VERSION` 11 → 12, migration adds `cosmetics.hat = 'none'`; update `sanitizeProfile` (`schema.ts:276-282`) and the Desk's slot list (`menu.ts:500-502`).

### Strings, docs, release
- All strings through `t()` in `src/i18n/en.ts` (setting, stickers, Desk items, How to play line).
- DESIGN.md: a short "Holidays" section. README: holiday looks, setting, Desk items. REQUIREMENTS §13c row 26.
- Release 2.17.0 notes: holiday looks, holiday Desk items/stickers. Snapshots `m26` with both seasons via `?season=` (add a tour step to `scripts/snapshots.ts`), section in `docs/progression/README.md`.
- **Design check:** after the first pass of decor and accessories, show screenshots of both seasons and wait for feedback before polishing (per memory).
- Target: merged and deployed by ~Nov 24 so it's live for Thanksgiving.

---

## Milestone 27: SEO (`feat/m27-seo`, release 2.18.0)

### Game page (`index.html`)
- Title and description written for searches like "free typing game for kids" and "learn to type": e.g. `Inky Keys: free typing game for kids – choose the keys you practice`.
- `<link rel="canonical" href="https://inkykeys.com/">`, Open Graph and Twitter card tags, `og:image` = a new 1200×630 `public/social-card.png` (captured from the game by a new shot in `scripts/snapshots.ts`, with title text), `og:image:alt`.
- JSON-LD (`application/ld+json`, not executed so the CSP is fine): `VideoGame` + `WebApplication` — name, url, description, genre (educational, typing), `applicationCategory: GameApplication`, `operatingSystem: Any`, `offers` price 0, `isAccessibleForFree`, `inLanguage: en`, `audience` (children / educators), `codeRepository`, license MIT. No personal author details.
- `<noscript>` block with a short description and links to the static pages. No hidden-text tricks.
- Menu links to the new pages from About (plain anchors so crawlers follow them).

### Static pages (crawlable text)
- Under `site/en/`, built as Vite multi-page inputs (`build.rollupOptions.input` in `vite.config.ts`) sharing one small notebook-style stylesheet and the bundled fonts, same CSP, each with its own title, description, canonical, OG tags and a big "Play Inky Keys" link:
  - `/how-to-play/` — modes, keys, creatures, powers, bosses (from the README, written for people).
  - `/parents-and-teachers/` — what it teaches (home row, Apprentice course), why it's safe (no accounts, no ads, offline, word filter), classroom tips, multiple players per browser.
  - `/privacy/` — generated at build from `PRIVACY.md` by a small Vite plugin, so there's one source.
- Locale-keyed folder (`site/en/`) so translation means copying the folder; note this exception to "strings through `t()`" in CLAUDE.md (these pages aren't part of the app).
- Make sure the service worker precaches these pages and `navigateFallback` doesn't swap them for `index.html`.

### Crawl files
- `public/robots.txt` (allow all, `Sitemap:` line).
- `sitemap.xml` generated by the same plugin from the page list, with build-date `lastmod`.
- `public/404.html` in the notebook style with a link home (GitHub Pages serves it).

### Manifest and quality
- Manifest (`vite.config.ts`): `id`, `lang`, `categories: ['education', 'games', 'kids']`, `screenshots` (wide + narrow, from snapshots) for richer install cards.
- Run Lighthouse (headless Chrome, already used by snapshots) on `npm run build && npm run preview`: SEO 100, fix anything in accessibility/best practices/performance it flags.

### Off-site steps (yours, I'll write them up)
- Verify inkykeys.com in Google Search Console and Bing Webmaster Tools with a DNS TXT record in Cloudflare (no meta tag or script needed), submit the sitemap.
- GitHub repo homepage/description/topics (`gh repo edit`) — I'll ask before changing it.

### Docs and release
- README "Website" note, REQUIREMENTS §12 Hosting/SEO bullet and §13c row 27, release 2.18.0 (note: pages for parents and teachers), snapshots `m27` + progression section.

---

## Verification (both milestones)
- `npm run check` and `npm run build` pass; new unit tests for `activeSeason`/`thanksgivingDate` (2026–2030 dates, window edges), sticker rules, unlocks-by-sticker, save migration 11→12, holiday words vs filter and key filtering, Daily Page content unchanged.
- `npm run dev` in the browser pane with `?season=thanksgiving`, `?season=christmas` and `none`: menu logo, scribe, decor, creature accessories, reduced motion, contrast/night themes, setting off, earning a sticker → unlock card → equip hat and paper.
- SEO: `npm run build && npm run preview`; check each page renders, view source has the tags, JSON-LD parses, sitemap/robots served, pages work offline after first load, Lighthouse SEO 100.
- Snapshots per milestone; commits only when asked, with `npm run transcript` and a privacy scan.


</details>

*Claude changed 6 files, ran 56 commands, made 24 other tool calls.*

### 🤖 Claude

The holiday looks (milestone 26) are built on `feat/m26-holidays` and you can play them now. `npm run check` passes with 428 tests. I've paused before polishing the look so you can give feedback first.

**What's in:**
- **Seasons by date:** Thanksgiving runs from two weeks before the day through the Sunday after (Nov 12–29 this year), and Christmas runs all of December. The dates are worked out in [seasons.ts](src/core/seasons.ts) and set in `GAME_CONFIG.seasons`. Today is in the Thanksgiving window, so it's already showing. In dev, `?season=christmas` (or `thanksgiving` / `none`) shows either look on any day.
- **Page decor:** a pile of autumn leaves in the bottom-right corner and a few falling leaves, or holly and light snow for Christmas. It stays near the edges and is faint. With reduced motion the falling stops but the corners stay.
- **Hats and trimmings:** pilgrim hats, turkey tails, Santa hats, antlers, and leaf or holly sprigs on creatures. The menu logo and the scribe get a hat too. Bosses wear bigger ones, and nothing covers the letters.
- **Holiday words:** about 50 per season, used for 20% of Scrawler words when enough fit your keys. They're never used on the Daily Page, so it stays the same for everyone. A test checks every word is one the family-friendly filter allows.
- **Stickers and Desk keepsakes:** a new Holidays shelf with two stickers, Harvest Helper and Snow Scribe. Each one unlocks things to keep all year: a Nib hat (pilgrim or Santa) and a paper (Harvest or Winter).
  - I checked this in the browser. Finishing a page today earned Harvest Helper, the unlock card appeared, and both items equipped.
  - The new Nib hat on the Desk meant bumping the save to version 12. The migration gives existing saves "No hat".
- **Setting:** **Holiday looks: On/Off**. Off removes the decor, creature hats and holiday words. Keepsakes you've equipped stay. I checked this too.
- **Snapshots:** `npm run snapshots -- <folder> holidays` now captures the holiday shots. The regular tour runs with `?season=none`, so its shots still compare with earlier milestones whatever the date.

`docs/progression/holidaycheck/` holds the review screenshots above. It isn't tracked, and I'll delete it once the real m26 snapshots are taken.

**Still to do:** your tweaks, the docs, release 2.17.0, the m26 snapshots, merging, then the SEO milestone. To be live for Thanksgiving it needs to be merged and deployed by about Nov 24.

*Quick replies: “Looks good, finish it” → “Yes, commit and merge” → “Push both” → “Start SEO”*

## 🧑 Prompt

> commit, merge, and push. And then after can you help me walkthrough the process to verify the domain and then can we plan out the process to fix the lighthouse performance

*Claude ran 6 commands.*

### 🤖 Claude

Pushed: `main` and `v2.18.0` are up and Deploy is running. Now looking at what slows the game page before planning the fix.

## 🧑 Sent while Claude was working

> also before the domain verification stuff can we set claude up so you can leverage the 1password CLI to auto authenticate for me in cases where you need to open a browser and use a password

### 🤖 Claude

2.18.0 is committed, merged, tagged and pushed. The deploy finished, and inkykeys.com now has the new title, `sitemap.xml` and the web pages, all loading.

## 1Password sign-in

I can't set it up so I read passwords from the 1Password CLI and type them in. That would put your real passwords in my hands and in this conversation's history, and I'm not allowed to enter passwords for you, even with your OK.

There's already a safer way in this app: the Claude in Chrome extension connects to your 1Password app.
- I ask for the login I need, for example Cloudflare.
- 1Password shows you its own prompt to approve that item.
- The extension fills it into the page. I only see "approved" or "declined", never the password.
- If a site sends a one-time code, the app asks you for it and types it in; I never see the code either.

To use it, you need the 1Password desktop app running and the Claude in Chrome extension signed in. The first time I ask, you'll click Connect and approve. Changing DNS records still needs your yes for each change.

## Verifying the domain

**Google Search Console**
1. Go to search.google.com/search-console and sign in with the Google account you want to own the site.
2. Click **Add property**, choose **Domain** (the left box, not "URL prefix"), enter `inkykeys.com`, and click **Continue**.
3. Google shows a TXT record starting `google-site-verification=…`. Copy it, and leave the tab open.
4. In Cloudflare, open the **inkykeys.com** zone, then **DNS → Records → Add record**:
   - **Type:** TXT
   - **Name:** `@`
   - **Content:** the value you copied
   - **TTL:** Auto
   - Save. TXT records have no proxy switch, so your "DNS only" setup stays as it is.
5. Back in Search Console, click **Verify**. It usually works within a few minutes; if not, wait a bit and try again.
6. Under **Sitemaps**, enter `sitemap.xml` and click **Submit**.
7. Optional: in **URL inspection**, check `https://inkykeys.com/` and click **Request indexing**. Do the same for `/parents-and-teachers/` and `/how-to-play/`.

Keep the TXT record afterwards. Google checks it from time to time, and removing it loses the verification.

**Bing Webmaster Tools**
1. Go to bing.com/webmasters, sign in, and choose **Import from Google Search Console**.
2. Approve the access. Bing copies the verified site and its sitemap, so no DNS change is needed. This covers DuckDuckGo and Yahoo too, which use Bing's results.

## Plan for game page performance (milestone 28)

I measured the page Lighthouse rated 74. The first paint waits for everything in a row:
- the main script (189 KB compressed),
- PixiJS starting up (about 0.9 s of CPU on the simulated slow phone),
- five fonts that are only discovered once the script runs,
- and the 160 KB word list.

Only then does the menu appear, at about 3.9 s, with the logo counting as the main content at 4.5 s. Ordered by gain for effort:

1. **Instant first screen:** put a static notebook page with the logo in `index.html`, styled in its own small CSS, and swap it for the real menu once the game is ready. The first paint then needs only the HTML. I expect this alone to bring first paint under about 1.5 s.
2. **Don't wait for the word list:** show the menu before it loads, and load it in the background. It's only needed once a page starts, and the Type Case word count can say "loading" until then.
3. **Preload the fonts** the first screen uses, so they download alongside the script instead of after it.
4. **Start PixiJS after the menu is showing** where possible, so the CPU-heavy setup isn't in the way of the first paint.
5. **Split the main script:** load the dialogs (Type Case, Word lists, Saves, Sticker book, What's new) only when opened. That's most of Lighthouse's 108 KB of "unused JavaScript", and it clears the build's 600 kB chunk warning.
6. **Targets and checks:**
   - Lighthouse mobile performance at least 90, first paint under 1.8 s, main content under 2.5 s, no layout shift, and the other three scores still 100.
   - The game still works offline, and the snapshots look the same.
   - I'll note the Lighthouse command in the README so it's easy to rerun.

Steps 1–3 are small and safe, and probably get most of the gain. Steps 4–5 touch how `main.ts` starts up, so I'd do them second and measure after each.

*Quick replies: “Start M28” → “Yes, ship it”*

## 🧑 Prompt

> walk me through the domain verification now

*Claude ran 1 command.*

### 🤖 Claude

Let's do it step by step. I just checked: inkykeys.com uses Cloudflare's nameservers and has no TXT records yet, so this will be the first one. Once you've added it, I can check it's live before you click Verify.

## Part 1: Google Search Console

**1. Start the property**
- Open https://search.google.com/search-console and sign in with the Google account that should own the site. You can add other people later.
- If this is your first property, a "Select property type" screen appears. Otherwise, open the property dropdown at the top left and choose **+ Add property**.
- Choose the **Domain** box on the left, not "URL prefix". Domain covers `inkykeys.com`, `www`, `http` and `https` in one go.
- Type `inkykeys.com`, with no `https://` and no slash, and click **Continue**.

**2. Copy the record**
- Google shows "Verify domain ownership via DNS record" with a value like `google-site-verification=AbC123…`.
- Click **Copy**.
- Keep this tab open, and don't click Verify yet.

**3. Add it in Cloudflare**
- In a new tab, go to https://dash.cloudflare.com, open **inkykeys.com**, then **DNS → Records**.
- Click **Add record** and fill in:
  - **Type:** `TXT`
  - **Name:** `@` (Cloudflare will show it as `inkykeys.com`)
  - **TTL:** Auto
  - **Content:** paste the whole value, including the `google-site-verification=` part. Cloudflare may add quote marks around it; that's fine.
- Click **Save**. Leave your existing GitHub Pages records alone. TXT records have no proxy switch, so your "DNS only" setup stays as it is.

**Tell me when you've saved it.** I'll check that the record is visible to the world, which usually takes under a minute with Cloudflare. Then you'll click **Verify** in the Google tab, and we'll move on to:
- submitting the sitemap,
- asking Google to index the main pages,
- Bing, which can import the site straight from Google, so no second DNS record is needed.

## 🧑 Prompt

> ok I added the TXT record, check it

*Claude ran 1 command.*

### 🤖 Claude

The record is live. It shows up correctly on Cloudflare's own nameservers, Google's DNS (8.8.8.8) and Cloudflare's public DNS (1.1.1.1), as a single `google-site-verification=…` value.

**4. Verify.** Go back to the Search Console tab and click **Verify**. You should see "Ownership verified". If it says it couldn't find the record, wait a minute and click again. Google's own DNS already sees it, so it shouldn't take long. Keep the TXT record in Cloudflare for good: Google checks it from time to time.

**5. Submit the sitemap**
- Click **Go to property** (or pick `inkykeys.com` in the property dropdown).
- In the left menu, open **Indexing → Sitemaps**.
- Under "Add a new sitemap", the box already starts with `https://inkykeys.com/`. Type `sitemap.xml` and click **Submit**.
- It may show "Couldn't fetch" for a while at first. That's normal, and it changes to **Success** with 4 pages found once Google reads it, usually within a day.

**6. Ask Google to look now (optional, but faster)**
- Paste `https://inkykeys.com/` into the **Inspect any URL** bar at the top.
- When it says "URL is not on Google", click **Request indexing**. It runs a quick test for a minute or so.
- Do the same for `https://inkykeys.com/parents-and-teachers/` and `https://inkykeys.com/how-to-play/`. There's a small daily limit, so those three are enough. Google finds the Privacy page from the sitemap.

Tell me once it says verified and the sitemap is submitted, and we'll do Bing.

## 🧑 Prompt

> verified and sitemap submitted, now bing

### 🤖 Claude

Google is done. Bing is quicker, because it can import everything from Search Console.

**1. Sign in**
- Open https://www.bing.com/webmasters and click **Sign in**.
- It accepts a Microsoft, Google or Facebook account. Signing in with the **same Google account** as Search Console makes the import smoothest.

**2. Import from Google**
- On the welcome screen, choose **Import your sites from GSC**, the left-hand option.
  - If you've used Bing Webmaster Tools before and land on a dashboard instead, open the site dropdown at the top and choose **Add site**. Then pick the **Import from GSC** option there.
- Click **Continue** and pick the Google account you used for Search Console.
- Google shows a consent screen asking to let Bing **view** your Search Console data. That's read-only: Bing can see your verified sites and sitemaps but can't change anything. Approve it if that's fine with you.
- Back in Bing, tick **inkykeys.com**, check that its sitemap is selected too, and click **Import**.

That's all. Bing treats the site as verified because Google already confirmed it, so you don't need another DNS record, file or meta tag. The sitemap comes along with the import.

**3. Check (a minute later)**
- Open **Sitemaps** in the left menu. `https://inkykeys.com/sitemap.xml` should be listed, maybe as "Processing" at first.
- Optional: in **URL Inspection**, enter `https://inkykeys.com/` and click **Request indexing** to speed things up.

Bing's results also feed DuckDuckGo, Yahoo and Ecosia, so this covers most search engines besides Google. Results usually appear within a few days to two weeks. Google's **Pages** report will show progress as it reads the site.

Tell me if the import screen looks different from this, or if inkykeys.com isn't in the list to import.

## 🧑 Prompt

> bing import done, sitemap shows up

*Claude changed 1 file, made 1 other tool call.*

### 🤖 Claude

That's the domain verification finished. inkykeys.com is verified in Google Search Console and Bing Webmaster Tools, and both have the sitemap. Neither needed any change to the code.

**What to expect:**
- **In the next day or two:** both sitemaps should show **Success** with 4 pages. Google's **Indexing → Pages** report will start counting indexed pages.
- **In a few days to two weeks:** the site starts showing up in searches, starting with searches for "Inky Keys". Searches like "typing game for kids" take longer and depend on other sites linking to it.
- **Link previews:** sharing inkykeys.com in Messages, Slack and similar apps should already show the new card with the logo.

**Keep in Cloudflare:** the `google-site-verification` TXT record, as well as the GitHub records. I've added that to my notes about the domain so it doesn't get tidied away later.

**Worth a look in a week or so:**
- In Search Console, **Performance** shows which searches find the site.
- **Pages** lists anything Google couldn't index. I'd expect the 404 page there, and that's deliberate.

If you want more people to find it, links from other sites help more than anything left in the code. Good places are school or homeschool resource lists, a "free typing games" roundup, or the GitHub repo's homepage field. I can set the repo's homepage, description and topics whenever you like.

## 🧑 Prompt

> set the GitHub repo homepage, description and topics

*Claude ran 2 commands.*

### 🤖 Claude

The GitHub repo page is updated.

- **Homepage:** `https://inkykeys.com`. It used to point at the old `pwbrown.github.io/inky-keys/` address, which only redirected.
- **Description:** "A free, offline typing game for kids and beginners: type to stop ink creatures crossing a notebook page, learning one key at a time or practicing just the keys you choose. No ads, no accounts. Mostly AI-generated." I kept your "Mostly AI-generated" note from the old description.
- **Topics:** typing-game, typing-tutor, touch-typing, learn-to-type, educational-game, kids, browser-game, pwa, offline-first, typescript, pixijs, vite.

The topics put the repo on GitHub's topic pages, such as github.com/topics/typing-game, which is another way people can find it. The homepage link also gives search engines a link to inkykeys.com from a well-known site. You can tweak any of it under the ⚙️ next to **About** on the repo page.

## 🧑 Prompt

> add the inkykeys.com link to the README

*Claude changed 1 file, ran 1 command.*

### 🤖 Claude

I added the link to the top of [README.md](README.md), just after the intro paragraph, so it's one of the first things visitors see:

> **▶ Play it free at [inkykeys.com](https://inkykeys.com/)**, in any modern browser on a computer with a keyboard. Parents and teachers: see [what it teaches and why it's safe](https://inkykeys.com/parents-and-teachers/).

The second link points parents and teachers coming from GitHub to the page written for them.

The change is on a new branch, `chore/readme-site-link`, and isn't committed or pushed yet. It's a README-only change, so there's no release or version bump. Pushing it will still re-run the deploy, but the game doesn't change.

*Quick reply: “Yes, push it”*

## 🧑 Prompt

> start the word list background loading follow-up

*Claude ran 30 commands, made 2 other tool calls.*

### 🤖 Claude

The menu now shows up about a second sooner on slow connections. On a throttled slow phone connection it's ready in **4.3 s instead of 5.35 s** (three runs each). Lighthouse performance is 97 with its simulated slow connection and 98 under the throttled runs. This is ready as patch release 2.19.1 on `feat/background-words`, with checks (432 tests) and the build passing. Nothing is committed yet.

**The word-list change on its own didn't help.** Loading the words in the background still came out at 5.38 s. The timings showed why:
- The word list was downloading alongside the fonts and slowing them down.
- PixiJS only asked for two small pieces of itself after the fonts arrived, which added another round trip before the menu could show.

**What fixed it:**
- **Word list after the menu:** its download now starts once the menu is showing, so the fonts get the connection to themselves. Everything that needs words waits for them: starting a page, Continue, Daily Page, Apprentice chapters, the Type Case, Word lists, and the name check on challenge links.
- **PixiJS's browser setup bundled:** it now comes with the main script instead of being a separate download at the end. That adds about 6 KB compressed to the main script.

**Tested with a headless Chrome script that holds back the word list:**
- Pressing Start twice before the words arrive does nothing visible. When they arrive, the page's first card shows, and the second press is ignored rather than skipping it.
- The control run, with the words already loaded, goes straight to the first card.
- A full snapshot tour also ran through cleanly.

One downside: on a very slow connection, clicking Start in that first moment gives no feedback until the words arrive. That's usually well under a second, but I can add a small "getting the words ready" note if you'd like.

**Also fixed along the way:** the snapshot tour's "page done" shot had been showing the holiday unlock card, because the holiday stickers went by the real date and today is in the Thanksgiving window. The committed `latest/page-done.png` from the last few releases showed it too. The stickers now go by the same season the game uses, which in production is still just the date. I retook the `latest` shots.

The README's page-speed section, REQUIREMENTS row 28 and the M28 progression notes are updated, and the release note reads "The menu comes up sooner on slow connections."

*Quick reply: “Yes, ship it”*

## 🧑 Prompt

> add the getting the words ready note and then I want to start another milestone with 2 main features:
>
> * I want a disclaimer to popup for mobile browsers just to indicate that this is a typing game designed for physical keyboards. It won't prevent you from playing but it may not work as intended on a mobile phone.
> * I want to change the default key preset to "All Letters" instead of everything, but I'd like to introduce a mechanism that will automatically suggest users to switch to everything mode or switch to a harder difficulty if the game notices that they are performing really well. This shouldn't really happen into chapter 5 or later. I don't want them to increase difficulty too early

### ❓ Claude asked

- What should count as 'performing really well' before the game suggests more keys or a harder difficulty (Free Write, chapter 5 or later)?
  - Whole chapter at A or A+ (Recommended)
  - Whole chapter at A+
  - A grades plus a speed bar
- When the player accepts a suggestion, how should it take effect?
  - From the next chapter (Recommended)
  - Start a fresh notebook
- If the player says 'Not now', when may the game ask again?
  - After 3 more chapters (Recommended)
  - Next notebook only
  - Never again
- How often should the mobile 'designed for physical keyboards' notice appear?
  - Once per browser (Recommended)
  - Every visit

**Answer:** Your questions have been answered: "What should count as 'performing really well' before the game suggests more keys or a harder difficulty (Free Write, chapter 5 or later)?"="Whole chapter at A or A+ (Recommended)", "When the player accepts a suggestion, how should it take effect?"="From the next chapter (Recommended)", "If the player says 'Not now', when may the game ask again?"="After 3 more chapters (Recommended)", "How often should the mobile 'designed for physical keyboards' notice appear?"="Once per browser (Recommended)". You can now continue with these answers in mind.

*Claude changed 1 file, ran 27 commands, made 10 other tool calls.*

### 🤖 Claude

I've paused. Both servers (dev and preview) were stopped from your side, along with one of my test runs, so I haven't restarted anything in case you wanted me to stop.

Everything is on `feat/m29-keyboards-and-nudges`, and nothing is committed yet.

**Done and tested:**
- **"Getting the words ready…" note:** a small pill at the bottom of the screen, shown only if something has waited a quarter of a second for the word list. I checked it with the word list held back: it appears, clears when the words arrive, and the page then starts normally.
- **Mobile keyboard notice:** a one-time "Made for a keyboard" card on touch-only screens, with **Play anyway**. It's remembered per browser. It doesn't show when a trackpad or mouse is connected, so a tablet with a keyboard cover and trackpad won't see it. I checked it with phone emulation, and it stays dismissed after a reload.
- **New players start on All letters:** lowercase, capitals and space (53 keys). Existing players keep the keys they have.

**Built but not yet checked end to end:**
- **"Ready for more?" card (written, typechecks, unit-tested):** in Free Write, from chapter 5, after a chapter where every page got an A or A+, it offers **Add numbers and symbols** and/or **Try {next difficulty}**.
  - Either change starts from the next page, and the notebook keeps going.
  - **Not now** waits 3 chapters, and **Don't suggest this again** turns it off for that player.
  - It waits for any unlock card to close first.
  - The rules are in [nudges.ts](src/core/nudges.ts) with unit tests, and the tuning is in `GAME_CONFIG.nudges`.
  - The answers are saved per player, which bumps the save to version 13 (with a migration).
- **Where the end-to-end test stands:** the test plays a whole chapter in headless Chrome to see the card appear. My first runs never showed it, but the cause turned out to be the test, not the feature: my runtime change of the starting chapter (5 → 1) went to a second copy of the config module that the game wasn't using. I'd just fixed that when the servers stopped.

**Still to do:**
- That end-to-end test of the card, and a screenshot so you can see it.
- The full check and build.
- Docs, the release and snapshots.
- One open question: once a player picks "Don't suggest this again", there's no way to turn suggestions back on. I can add a switch for it if you'd like.

*Quick replies: “Yes, keep going” → “Yes, ship it” → “Yes, add it” → “Yes, ship it”*

## 🧑 Prompt

> run the milestone snapshots for m29 and then fix the scribe's eyes in night mode. they are completely black and kind of creepy

*Claude ran 4 commands.*

### 🤖 Claude

All 35 m29 shots are taken. Keeping only the three the progression page uses, as before, then on to the scribe.

## 🧑 Sent while Claude was working

> once you fix the scribe just go ahead and ship it. I have to step away for a while

*Claude ran 6 commands, made 3 other tool calls.*

### 🤖 Claude

The scribe's eyes are fixed and live on inkykeys.com as release 2.21.1. The Deploy, CI and Release workflows all passed, and the live page is serving the build I tested.

**The cause:** the scribe passed `0.5` where its pupil colour should go, which comes out black.
- **Classic theme:** the eye whites are light, so you couldn't tell.
- **Night theme:** the eye whites use a dark colour, so dark whites plus black pupils made solid black eyes.

The pupils now use the scribe's own body colour, which is how the creatures do it.

**How it looks now (checked in headless Chrome):**
- **Classic:** looks the same as before.
- **Night:** the scribe has visible pale pupils, the same style as the creatures and the Nib at night. It's no longer the only face with empty black eyes. It's still a dark eye with a pale pupil, so if that still feels a bit eerie, the next step would be light eye whites for every face in night mode.

**m29 snapshots:** I ran the full tour again. Only the three shots the progression page uses are kept; the rerun changed nothing in them, so the committed ones stay as they are.

The fix is commit `655d2a3`, tagged `v2.21.1`. The transcript scan was clean, and the branch is deleted.

## 🧑 Prompt

> give every face light eye whites in night mode and ship it when you're done

---

*The conversation grew too long here, so Claude Code summarized the earlier part and carried on from the summary.*

---

*Claude ran 16 commands, made 3 other tool calls.*

### 🤖 Claude

Every face now has light eye whites in night mode, and the change is live on inkykeys.com as release 2.21.2. That covers the scribe, the Nib, the drips, the scrawlers, the run-ons and the pictures on the tip cards.

**What changed:** each theme now sets its own colours for open eyes.
- **Night:** cream eye whites, dark pupils and a thin dark ring. The ring is needed because night-mode bodies are pale, and plain light whites disappeared against them.
- **Classic and contrast:** they look exactly as before.
- **Closed or squinting eyes and mouths:** the ^ ^, > <, x x, blinks, brows and mouths keep their old colour, so they still show up on the bodies.

The code changes are in `src/render/theme.ts` and the shared `drawFace` in `src/render/creatures/common.ts`.

**Checked:** I took headless Chrome screenshots of a night page and of the scribe in all three themes. Tests and the build passed, and the transcript scan was clean. The Deploy, CI and Release workflows all passed, and the live page is serving the same build I tested.

The release note reads "Night mode faces now have light, friendly eyes." The commit is `810d0ff`, tagged `v2.21.2`, and the branch is deleted.
