# Milestone 33: Français

Claude Code session started 2026-11-21. 7 prompts, 3 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

*This session’s log is gone, so it was condensed from its earlier full export.*

---

<details><summary><strong>📨 Task handed over by the session that started this one</strong></summary>

Background (from the session that started this one):
Inky Keys is an offline-first browser typing game for kids (TypeScript, Vite, PixiJS). It's adding French and then Spanish over three milestones, following David Bailly's article on localizing typing games: separate menu and typing languages, accents counted by key presses, accents kept rather than letting e stand for é (except as an accessibility option).

Milestone 32 shipped yesterday as 2.28.0 (commit 1575872 on main, tagged and pushed). It added:
- French AZERTY and Spanish (Spain) ISO layouts (`src/content/layouts/fr-azerty.ts`, `es-iso.ts`, `iso.ts`), with `altGr`, `altGrShift`, `dead` levels per key, a per-layout `compose` table, and a `mac` override applied by `forPlatform` / `layoutById`.
- A hidden typing field in `src/input/keyboard.ts` that receives dead-key and composed text (NFC), with `onDeadKey`. `world.pendingAccent` is drawn beside the Nib.
- A device setting `keyboardKind` ('mac' | 'pc', detected the first time).
- Power keys and difficulty keys matched by `event.code`.
- Key regions in `src/core/keySelection.ts`, now including an `accents` region (`regionsFor` hides it when it's empty). Everything selects every key.

Two things the plan called for were not done in M32:
- Targets are still matched by UTF-16 index; NFC normalization makes French and Spanish letters single characters instead.
- AltGr characters aren't selectable in the Type Case.

The user also asked when `ê` would ever appear as a target. They were told it comes in M33: French words, accent chapters, and an Accents strip in the Type Case for letters made from two keys (built from the layout's `compose` table).

The user's decisions: Claude drafts the translations and a native speaker reviews them before release; CC BY-SA word lists are fine; tips cover AZERTY, Spanish ISO and US keyboards on Mac and Windows/Chromebook.

Spanish is milestone 34, later, in its own session.

Task:
Build milestone 33, **Français**, for Inky Keys. Follow `CLAUDE.md` throughout: a `feat/` branch, `npm run check` and `npm run build` must pass, check it in a browser, release notes and a version bump, snapshots, the progression page. Commit only when the user asks.

**Read first**
- `docs/REQUIREMENTS.md` §13d (the milestone 33 row, plus the sections "Typing accents" and "Languages") and the §14 open questions.
- The approved plan at `/Users/[removed]/.claude/plans/can-you-look-at-cryptic-oasis.md`, section "M33: Français". It lists the files and functions to change.

**What milestone 33 covers**
1. **Two language settings.**
   - A device-wide **Menu language** in `src/settings.ts`. It replaces `setLocale(navigator.language)` in `src/main.ts`.
   - A per-player **Words language** in `SaveData`, next to `layout`.
   - Save version 16 adds `wordsLanguage`, `accents: { forgiving, seen }` and `apprentice.accentStars`, with a migration in `src/storage/schema.ts`.
2. **i18n plumbing.**
   - A `fr.ts`, typed so that a missing key (other than `release.*`) fails the typecheck.
   - A `tCount` helper using `Intl.PluralRules`. Move the three `=== 1` call sites to it.
   - Translatable menu shortcut letters and keycap labels.
   - Check that menus fit at phone width.
3. **Content packs per language.**
   - A registry, `src/content/packs.ts`.
   - `scripts/build-words.ts` takes a language.
   - A French word list (CC BY-SA is acceptable; Lexique is the first candidate). **Confirm the license and show it to the user before adding any data.**
   - The `naughty-words` `fr` blocklist, with accent folding added to `normalizeForCheck`.
   - Drop words with `œ æ ÿ`.
   - Difficulty counts key presses.
   - December words.
   - `fr.wikipedia.org` for downloaded words: update the CSP `connect-src`, `PRIVACY.md` and the line in `CLAUDE.md`.
4. **`src/core/accents.ts`: `howToType(char, layout, platform)`.** It returns the key steps for AZERTY, Spanish ISO, a US keyboard on a Mac (Option keys) and a US keyboard on Windows or a Chromebook (US-International).
5. **Accent teaching.**
   - An "Accents" part of the Contents page, with chapters: é · è à ù · ç · â ê î ô û · ë ï ü. Each opens with a numbered, animated key-sequence card (still steps with reduced motion).
   - Just-in-time briefings for an untaught accent, using the `mechanics.ts` / `briefingDialog.ts` flow, and key-step tags on a creature after a miss on an accented letter.
   - An accent help card: a dialog plus a static page `site/fr/accents/`.
   - A "Letters + accents" preset.
   - A **Forgiving accents** option, per player and off by default.
6. **Language-aware modes.**
   - The Daily Page seed adds the language for languages other than English. English seeds must not change.
   - Challenge links get an optional `w` field.
   - Fair Copy gets French public-domain passages with plain punctuation; bests are kept per language, and Bookworm counts every passage in any one language.
7. **Web pages:** `site/fr/` with `hreflang` and sitemap entries.

**Done means**
- Everything above works with French words on AZERTY and on a US keyboard.
- `npm run check` and `npm run build` pass, and it has been checked in the browser.
- Version 2.29.0 is in `src/core/releases.ts` with French release notes as well.
- `npm run snapshots -- m33` is run, and there's an M33 section in `docs/progression/README.md`.
- No release tag until a native speaker has reviewed `fr.ts`, the pages and the passages. Tell the user that this review is the gate.

**Working style**
- Prototype visuals (the key-sequence card, the help card, the Contents "Accents" part) and show screenshots, then wait for feedback before polishing.
- This milestone is large: propose a short ordered plan first and check it with the user.

Shared notes folder for this group of sessions (outside the repo; read siblings' notes there, leave hand-over notes or large findings there instead of pasting them into messages): /Users/[removed]/Library/Application Support/Claude/side-session-notes/local_f4a607d4-eb34-4ef3-809e-413e7d1b3caa

</details>

*Claude ran 5 commands, made 1 other tool call.*

### 🤖 Claude

I haven't written any code or made a branch yet. Before I start, two things need your OK: the word-list license and the order of work.

## Word list: Lexique 3.83
- **License:** CC BY-SA 4.0. This comes from the Lexique383 README in the openlexicon repository ([README-Lexique.md](https://github.com/chrplr/openlexicon/blob/master/datasets-info/Lexique383/README-Lexique.md)), and the repository's own README says the same.
- **Credit we have to give:** New, Pallier, Brysbaert & Ferrand (2004), *Lexique 2: A New French Lexical Database*, Behavior Research Methods 36(3). The repository asks that every derivative work cites the paper. I'd add this to `CREDITS.md` with a note that `src/content/fr/words.json` is CC BY-SA, while the code stays MIT.
- **Frequencies:** it has a book corpus (`freqlivres`) and a film-subtitle corpus (`freqfilms2`). I'd use the subtitle one, because it's closer to everyday speech.
- **Download:** `lexique.org/databases/Lexique383/Lexique383.zip`. I'd run the build script on it locally and commit only the filtered `words.json`.

## Order of work (branch `feat/m33-francais`)
1. **Groundwork from M32:**
   - Match targets by code point instead of UTF-16 index.
   - Add save version 16 with its migration.
   - Add the Menu language and Words language settings.
2. **i18n:**
   - `fr.ts`, typed so a missing key fails the typecheck.
   - `tCount` using `Intl.PluralRules`.
   - Translatable shortcut letters and keycap labels.
3. **`howToType` in `src/core/accents.ts`:** unit tested for every accented letter on AZERTY, Spanish ISO, US Mac and US-International.
4. **Content packs:**
   - The `packs.ts` registry and `build-words.ts` taking a language.
   - The French words from Lexique, plus the `naughty-words` `fr` blocklist with accent folding.
   - Difficulty by key presses, and the December words.
5. **Visual prototypes, then a stop:**
   - the key-sequence card
   - the Contents "Accents" part
   - the accent help card
   - the Type Case Accents strip

   I'll send screenshots and wait for your feedback before polishing.
6. **The rest of the teaching:**
   - accent chapters and stars
   - just-in-time briefings and key-step tags
   - the "Letters + accents" preset
   - the Forgiving accents option
7. **Modes that follow the words language:**
   - Daily seed, with English seeds unchanged
   - the challenge link `w` field
   - French Fair Copy passages, bests per language, and Bookworm
   - French Wikipedia, with the CSP, `PRIVACY.md` and `CLAUDE.md` updated
8. **Web pages:** `site/fr/` with `hreflang`, sitemap entries and `site/fr/accents/`.
9. **Finish:**
   - Check menus at 320 px width.
   - Play it in the browser on AZERTY and on a US keyboard.
   - Release 2.29.0 with English and French notes.
   - Run snapshots for m33 and add the M33 section to the progression page.

**Gate:** no release tag until a native speaker has reviewed `fr.ts`, the French pages and the Fair Copy passages. Windows testing (AltGr and US-International) also needs a Windows machine or a tester.

## 🧑 Prompt

> Yes, start

*Claude changed 7 files, ran 136 commands, made 32 other tool calls.*

### 🤖 Claude

The foundations of milestone 33 are built, and the accent visuals are prototyped and waiting for your feedback before I polish them. `npm run check` passes (555 tests). Everything is on `feat/m33-francais`, with nothing committed.

**What works now (checked in the browser with French menus and an AZERTY keyboard):**
- **Two language settings.**
  - A Menu language for the device replaces the old `setLocale(navigator.language)`.
  - A Words language for each player is saved with the player.
  - Save version 16 adds `wordsLanguage`, `accents { forgiving, seen }` and `apprentice.accentStars`, with a migration.
  - Targets are now matched letter by letter, so `é` counts as one letter.
- **French text.**
  - `fr.ts` is a full draft that addresses players as *tu*. It's typed so a missing key fails the typecheck; release notes may fall back to English.
  - `tCount` uses `Intl.PluralRules`, so French treats 0 as singular.
  - Menu shortcut letters are translatable. French has no clashes, for example Recommencer is R and Réglages is G in the pause menu.
- **French words.**
  - 56,651 words from Lexique 3.83 (CC BY-SA 4.0), credited in `CREDITS.md` with the license file added.
  - Lexique writes œ words as "oe" (*soeur*, *coeur*), so I drop those along with words containing `œ æ ÿ`.
  - The blocklist ignores accents, so accented spellings of bad words are caught. I reviewed the words it removed and let back about 180 harmless ones, such as *professeur*, *répéter*, *électrique* and *salopette*.
  - French December words are in. Thanksgiving decorations only show with English menus.
- **Accents.**
  - `howToType` gives the key steps for AZERTY, Spanish ISO, a US keyboard on a Mac (Option keys) and on Windows or a Chromebook (US-International).
  - Word difficulty and creature speed count the extra key presses an accent needs.
  - Forgiving accents (`e` counts for `é`) works in play; its switch in Settings isn't built yet.

**Prototypes in the screenshots:**
1. **Contents "Accents" part:** five chapters that open once the letter course is finished, plus a "How to type accents" link.
2. **Chapter opening card:** the first letter large, with numbered keycaps that press themselves in turn (they stay still with reduced motion). The chapter's other letters are listed compactly below. You can see it with the AZERTY `^` and with the Mac Option keys.
3. **Help card:** every French accent for your keyboard and computer. On a US keyboard with Windows it adds steps for switching on US-International.

To try them yourself, add `?accents=open` to the dev URL to unlock the chapters.

**Still to do after your feedback:**
- Accent chapter gameplay and stars.
- Just-in-time briefings, and key-step tags on a creature after a miss.
- The Accents strip in the Type Case, the "Letters + accents" preset, and the Forgiving accents switch.
- The Daily Page seed, challenge links and Fair Copy following the words language.
- French Wikipedia for downloaded words.
- `site/fr/`.
- Release 2.29.0, snapshots and the progression page.

**Needs a native speaker:** the Windows and Chromebook menu paths for US-International are my best guess and should be checked. Their review of `fr.ts`, the French pages and the passages is also the gate before any release tag.

*Quick replies: “Looks good, continue” → “Yes, commit”*

## 🧑 Prompt

> could you prepare a document for the french speaker that puts the phrases side by side (english vs french) for easier comparison and then a place for them to provide feedback?

*Claude changed 1 file, ran 8 commands, made 6 other tool calls.*

### 🤖 Claude

I've built the review document as a page: https://claude.ai/artifact/4qnmn9YKBkikSbFFGNJA5M

**It's private for now.** Your French speaker can't open it until you share it with them from the page's Share menu. Give them **Contributor** access, so their notes save to the page, where you and I can both read them.

**What's in it (898 rows):**
- **Game text:** every message in the game, English on the left and French on the right, grouped by screen (menus, settings, tips, Type Case, accents, Daily Page, Fair Copy, stickers, saves, word lists). It includes the menu shortcut letters and the 2.29.0 release notes.
- **Web pages:** How to play, For parents and teachers and Privacy, lined up paragraph by paragraph, plus the French-only accents page. While lining them up I found the French parents page was missing the "moving to another device" point, and the English one lacked the "two languages" point. I've added both to the site files; that change isn't committed yet.
- **The ten French Fair Copy passages,** with a request to check them against the published editions.
- **The December word list.**
- **Questions for the reviewer** are highlighted on about 70 rows where I was unsure, such as the rank names, boss and creature names, the "Accents indulgents" name, keycap names, and the Windows and Chromebook menu paths for US-International.

**How the reviewer uses it:**
- They mark each row **OK** or **Suggest a change**; a change opens a box to type better French, and they can add a note to any row.
- Parts of the game text that the game fills in, like `{name}`, are highlighted so they keep them unchanged.
- There are filters (Not reviewed, Needs a change, Has a question), a search box, a progress bar, and a general comments box at the end.
- If they can't sign in to claude.ai, their notes are kept in their own browser. **Copy all feedback** then turns them into plain text they can email you.

I checked that the page's script parses and that the shared feedback store answers (it's empty so far). I haven't clicked through the page in a browser myself. When they're done, ask me and I'll read their feedback and apply the changes.

## 🧑 Prompt

> commit the site page fixes

*Claude ran 4 commands.*

### 🤖 Claude

I committed the parents page fixes as `24d1f44` on `feat/m33-francais`, along with the updated session transcript.

- **French page:** now has the point about moving a player to another device with a transfer link.
- **English page:** now has the point about the two languages (menu language set per device, words language per player).

The site page tests pass, and the transcript has no email addresses, usernames or keys in it. The branch isn't merged or pushed. The review page you'll share with the French speaker still shows the old version of these two pages; I can update it if you'd like those rows checked too.

## 🧑 Prompt

> ok while I wait on the review of that text, could you go ahead and translate the free copy passages from french to english. I want to double check their content for family friendliness

### 🤖 Claude

Here are the ten French Fair Copy passages in English. I translated them fairly literally, so you can judge what a child actually reads.

**1. Jules Verne, *Le Tour du monde en quatre-vingts jours* (Around the World in Eighty Days)**
> In the year 1872, the house numbered 7 on Saville Row, Burlington Gardens, was occupied by Phileas Fogg, one of the most peculiar and most noticed members of the Reform Club of London, although he seemed to make a point of doing nothing that might attract attention.

**2. Jules Verne, *Vingt mille lieues sous les mers* (Twenty Thousand Leagues Under the Seas)**
> The year 1866 was marked by a strange event, an unexplained and inexplicable phenomenon that no one has doubtless forgotten. Not to mention the rumours that stirred up the people of the ports and excited the public mind far inland, seafarers were particularly shaken.

**3. Victor Hugo, *Les Misérables***
> In 1815, Monsieur Charles-François-Bienvenu Myriel was Bishop of Digne. He was an old man of about seventy-five; he had held the see of Digne since 1806. Although this detail has nothing to do with the substance of what we have to tell, it is perhaps not useless, if only to be accurate in everything, to mention here the rumours and talk that had gone around about him when he arrived in the diocese.

**4. Alexandre Dumas, *Les Trois Mousquetaires* (The Three Musketeers)**
> On the first Monday of April 1625, the town of Meung, where the author of the *Romance of the Rose* was born, seemed to be in as complete an uproar as if the Huguenots had come to make a second La Rochelle of it.

**5. Charles Perrault, *Le Petit Chaperon rouge* (Little Red Riding Hood)**
> Once upon a time there was a little village girl, the prettiest anyone had ever seen; her mother was crazy about her, and her grandmother even more so. This good woman had a little red hood made for her, which suited her so well that everywhere she was called Little Red Riding Hood.

**6. Charles Perrault, *Cendrillon* (Cinderella)**
> Once upon a time there was a gentleman who took as his second wife the haughtiest and proudest woman ever seen. She had two daughters of the same temper, who were like her in every way.

**7. Jean de La Fontaine, *La Cigale et la Fourmi* (The Grasshopper and the Ant)**
> The Grasshopper, having sung all summer, found herself very badly off when the north wind came: not a single little scrap of fly or worm. She went crying famine to her neighbour the Ant, begging her to lend some grain to live on until the new season.

**8. Jean de La Fontaine, *Le Corbeau et le Renard* (The Crow and the Fox)**
> Master Crow, perched in a tree, held a cheese in his beak. Master Fox, lured by the smell, spoke to him more or less like this: "Hey! Good day, Mister Crow. How handsome you are! How fine you look to me!"

**9. Hector Malot, *Sans famille* (Nobody's Boy)**
> I am a foundling. But until I was eight, I believed that, like all other children, I had a mother, because when I cried there was a woman who held me so gently in her arms, rocking me, that my tears stopped flowing.

**10. Jules Verne, *L'Île mystérieuse* (The Mysterious Island)**
> "Are we going up?" "No! Quite the opposite! We're going down!" "Worse than that, Mr. Cyrus! We're falling!" "For God's sake! Throw out the ballast!" "There goes the last sack!" "Is the balloon rising?" "No!" "I can hear something like waves lapping!" "The sea is under the basket!"

**Family friendliness:** nothing is violent, frightening or rude, but four passages are worth a look:
- **Little Red Riding Hood (5):** *folle* literally means "crazy". Here it means "crazy about her", which is affectionate. The game's French word filter blocks *folle* as a typing target, but passages aren't filtered, and this is the classic text.
- **The Mysterious Island (10):** *Pour Dieu !* ("For God's sake!") is a mild exclamation, and the scene is a balloon falling toward the sea, which is tense but not scary. If you'd rather avoid the exclamation, I can cut it, or swap in a different passage.
- **The Three Musketeers (4):** the reference to the Huguenots and La Rochelle points to a 17th-century religious siege. It's harmless as written, but abstract for children.
- **Les Misérables (3):** long sentences and adult vocabulary (bishop, see, diocese). It's fine content-wise, but harder for children than the others.

The rest are gentle and well known in French schools, especially the Perrault and La Fontaine ones. These translations come from the passages as they're written in the game; the reviewer still needs to check the French against the published editions.

## 🧑 Prompt

> how many passages are included in the game compared to english?

### 🤖 Claude

The game has **27 English passages and 10 French ones**.

French players are only dealt French passages, so they'll see repeats sooner: each passage comes round again after about 10 tests, instead of 27 in English. Fair Copy's 30- and 60-second tests also run through French passages faster, so short French tests will feel more repetitive.

Bookworm (copy out every passage in one language) is also easier in French: 10 passages instead of 27.

If you'd like more variety, I can draft about 10 more French passages for the reviewer to check, for example more La Fontaine fables, Perrault tales, Verne, *Le Petit Prince* (not public domain in France, so I'd skip it), Daudet's *Lettres de mon moulin* and Pergaud's *La Guerre des boutons*.

## 🧑 Prompt

> yes, draft 10 more French passages

*Claude ran 1 command.*

### 🤖 Claude

I'll add ten more passages. Every author died long enough ago (1695–1914) that the texts are public domain in France and the US. I left out anything with `œ`, with an accented capital like `É` (Windows AZERTY can't type one), or with dark themes; that ruled out Bluebeard, Hugo's poem about his daughter and *La Guerre des boutons*.

## 🧑 Sent while Claude was working

> and also remove the french passages from the review document. If they are coming from the published source there is no need for them to be reviewed

*Claude ran 10 commands, made 6 other tool calls.*

### 🤖 Claude

The game now has **20 French passages**, and they're off the review page. I had written all 20 from memory, so instead of asking the reviewer to check them, I compared each one word for word with its text on French Wikisource (scanned public-domain editions). Checks pass (569 tests); none of this is committed yet.

**The ten new passages:** La Fontaine's *Le Lièvre et la Tortue*, *Le Rat de ville et le Rat des champs* and *Le Loup et l'Agneau*; Perrault's *Le Chat botté*, *Les Fées* and *Le Petit Poucet*; Daudet's *La Chèvre de monsieur Seguin* and the opening of *Lettres de mon moulin*; Hugo's *Notre-Dame de Paris*; and Alain-Fournier's *Le Grand Meaulnes*.

**What the check found and I fixed:**
- **Wrong words:** Perrault wrote *la plus éveillée* (the liveliest), not *la plus jolie*. Verne wrote *clapotement*, not *clapotis*. La Fontaine wrote *survint*, not *survient*. Daudet has *M. Seguin*, not *Monsieur Seguin*.
- **Missing words:** the Verne opening had lost "maison dans laquelle Shéridan mourut en 1814" and "esq.". The Daudet mill passage now ends where Daudet's sentence ends.
- **Wrong date:** the Wikisource edition of *Les Trois Mousquetaires* has April 1626; I had 1625. I used 1626.
- **Capitals and punctuation:** the fable animals are lowercase as in the 1874 edition, plus a few colons, semicolons and commas.
- **Matched as written:** *Vingt mille lieues*, *Cendrillon*, *Notre-Dame de Paris* and *Le Grand Meaulnes*.

**Choices I made where the check left one open:**
- **Modern spelling:** where Wikisource only has the 1697 Perrault originals (*estoit*, *avoit*), I kept modern spelling. The words and punctuation match.
- **Hugo:** I kept the modern *siège*; the edition prints *siége*.
- **Perrault's *Le Chat botté*:** I kept *pour tous biens*, which is how most modern editions print it; the 1697 edition has *pour tout biens*.

**Family friendliness:** two of the new passages mention a wolf eating, as these stories begin. *Le Loup et l'Agneau* opens with a hungry wolf, and *La Chèvre de monsieur Seguin* says the wolf ate the goats up in the mountain. They're classic children's texts in France, but tell me if you'd rather swap either one out.

**Review page:** https://claude.ai/artifact/4qnmn9YKBkikSbFFGNJA5M now has 888 rows. The parents page rows include the two new points from earlier. Nothing the reviewer had saved was lost: only three rows had entries, and they were empty.

The progression page, the requirements and a code comment now say the passages were checked against Wikisource, and the native-speaker review covers only `fr.ts` and the French pages.

*Quick reply: “Yes, commit”*
