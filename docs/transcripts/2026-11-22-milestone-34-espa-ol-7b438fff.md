# Milestone 34: Español

Claude Code session started 2026-11-22. 1 prompt, 2 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

*This session’s log is gone, so it was condensed from its earlier full export.*

---

<details><summary><strong>📨 Task handed over by the session that started this one</strong></summary>

Background (from the session that started this one):
Inky Keys is an offline-first browser typing game for kids (TypeScript, Vite, PixiJS), live at inkykeys.com. Languages follow David Bailly's advice: separate menu and words languages, accents counted by key presses, accents kept (Forgiving accents is an opt-in accessibility setting). M32 added AZERTY and Spanish (Spain) ISO layouts with dead keys and AltGr. M33 (just shipped as 2.29.0 from main at 80b6dbc, tag v2.29.0) added the language system, French UI and words (Lexique 3.83, CC BY-SA), accent teaching (accent chapters as GameMode 'accents', key-step cards, help card, creature hints, Type Case strip), language-aware Daily/challenges/Fair Copy/word lists, and French web pages. The user's decisions: Claude drafts translations and a native speaker reviews them through a shared review page; CC BY-SA word lists are fine; tips cover Spanish ISO and US keyboards on Mac and Windows/Chromebook; Fair Copy passages are checked against Wikisource rather than reviewed. M34 Español is the next milestone in the approved plan.

Task:
Build milestone 34, **Español**, for Inky Keys, mirroring how milestone 33 (Français, shipped as 2.29.0) was built and reusing what it added. Follow `CLAUDE.md` throughout: a `feat/m34-espanol` branch; `npm run check` and `npm run build` must pass; check it in a browser; release notes (English and Spanish) and a version bump (2.30.0); `npm run snapshots -- m34` and `-- latest`; an M34 section in `docs/progression/README.md`. Commit only when the user asks.

**Read first**
- The approved plan at `/Users/[removed]/.claude/plans/can-you-look-at-cryptic-oasis.md`, section "M34: Español", and the M34 row plus "Typing accents" and "Languages" in `docs/REQUIREMENTS.md` §13d, and the §14 open questions (the Spanish word list and Spain vs Latin American layout are still open there).
- The hand-over note `m33-handover-for-spanish.md` in the shared notes folder. It lists every M33 module to extend, the traps hit, how the Fair Copy passages were verified, and exactly how the native-review page was built.
- The M33 commits on `main`: `4b972d2`, `24d1f44` and `80b6dbc`.

**Scope (from the plan)**
- `es` everywhere the language list matters (`src/core/languages.ts` first), `src/i18n/es.ts` typed like `fr.ts`, with Spanish shortcut letters and keycap names. Address players with **tú**.
- An `es` content pack: alphabet a–z plus `á é í ó ú ü ñ`; the `naughty-words` `es` list with a family-friendly Spanish filter and a hand-reviewed ALLOW list; a CC BY-SA (or more permissive) frequency source. **Find candidates, confirm the license and show it to the user before adding any data.**
- Navidad holiday words, `es.wikipedia.org` for downloaded words (CSP `connect-src`, `PRIVACY.md`, `README`, `CREDITS.md`, `CLAUDE.md`).
- Spanish accent chapters: ñ · á é · í ó ú · ü · ¿ ¡, with ¿ ¡ also used on punctuation pages and in Fair Copy. Reuse `howToType`, the accent intro and help cards, the Type Case strip, the Letters + accents preset and Forgiving accents.
- About 20 Spanish public-domain Fair Copy passages that keep ¿ ¡ (e.g. Cervantes, Bécquer, Galdós, Darío, Samaniego/Iriarte fables). **Verify every passage word for word against es.wikisource.org with web-fetch subagents before anyone sees them**, as the hand-over note describes; then they don't need native review.
- `site/es/` (How to play, For parents and teachers, Privacy, and an accents page generalised from the French one), with `hreflang` and sitemap entries.
- Daily Page (decide which accent chapters a Spanish Daily includes), challenge links and Fair Copy bests already follow the words language: add `es` and test.

**Native review, same process as French**
Publish a review page like M33's (https://claude.ai/artifact/4qnmn9YKBkikSbFFGNJA5M; the hand-over note describes how it was built): every Spanish UI string and web-page block beside its English, with OK / Suggest a change, notes, filters and "Copy all feedback", saved in the page's `db` (`capabilities: {db:{}, user:{}}`). Passages are not included. Tell the user to share it with the reviewer as Contributor. The user may ship before the review comes back.

**Working style**
- This milestone is large: propose a short ordered plan first and check it with the user.
- Prototype anything visibly new and show screenshots before polishing.
- Done means: everything above works with Spanish words on the Spanish ISO keyboard and on a US keyboard; checks and build pass; it's checked in the browser; release 2.30.0 notes are in; snapshots and the progression section are done; and the review page is published.

Shared notes folder for this group of sessions (outside the repo; read siblings' notes there, leave hand-over notes or large findings there instead of pasting them into messages): /Users/[removed]/Library/Application Support/Claude/side-session-notes/local_a24f31ca-f52f-4d1f-9b2f-f71c2d2a7f59

</details>

*Claude ran 6 commands, made 4 other tool calls.*

### 🤖 Claude

I haven't built anything for M34 yet. Below are the plan and the word source I'd use, for you to check first. There's no branch and no data so far.

## Spanish word list: what I found

| Source | License | Verdict |
|---|---|---|
| **hermitdave/FrequencyWords**, `es` 2018 (OpenSubtitles 2018 word counts) | README: "CC-by-sa-4.0 for content" (the code is MIT). OpenSubtitles asks to be credited. | **Recommended** for word frequencies |
| **RLA-ES Hunspell dictionary** (the one LibreOffice uses), via `wooorm/dictionaries` | Your pick of GPL-3.0+, LGPL-3.0+ or MPL-1.1+ | **Recommended**, but only as a build-time filter. It would not be bundled. |
| wordfreq (`es`) | Code is Apache. The data mixes CC BY-SA with other sources' terms (Google Ngrams, OpenSubtitles, Twitter/Reddit). The project is frozen. | Muddier license; skip |
| SUBTLEX-ESP, EsPal | No license stated anywhere I could read, and the SUBTLEX site is offline | Not usable |

**How I'd combine them:** rank words by subtitle frequency, and keep a word only if the dictionary accepts it in lowercase. That drops names, English words and typos, which subtitle lists are full of. After that come the Spanish blocklist, a family-friendly filter and a hand-checked ALLOW list, as for French. I'd credit it in `CREDITS.md` and add the CC BY-SA license text under `licenses/`.

## Plan, in order
1. **Language wiring:** add `es` to `languages.ts`, then write `src/i18n/es.ts` (addressing players with tú, Spanish shortcut letters and keycap names) and the i18n tests.
2. **Word pack:** build the word pack as above. You'll see the list of words the blocklist removed before I add anything. Then the Navidad words, and `es.wikipedia.org` in the CSP, `PRIVACY.md`, `README`, `CREDITS.md` and `CLAUDE.md`.
3. **Accent chapters and the Daily:** chapters ñ · á é · í ó ú · ü · ¿ ¡, reusing `howToType`, the intro and help cards, the Type Case strip, the Letters + accents preset and Forgiving accents. I'll show you screenshots of anything that looks new.
   - **Spanish Daily:** I'd use the first four chapters (ñ, á é, í ó ú, ü) and leave out ¿ ¡, since the Daily asks for words, not punctuation. ¿ ¡ would go on the punctuation pages and in Fair Copy.
   - Challenge links and Fair Copy bests already follow the words language; I'll add `es` and test them.
4. **Fair Copy:** about 20 public-domain passages (Cervantes, Bécquer, Galdós, Darío, Samaniego and Iriarte) that keep ¿ ¡. Each is checked word for word against es.wikisource.org by parallel subagents before you see any. No accented capitals.
5. **Web pages:** `site/es/` (How to play, For parents and teachers, Privacy, and the accents page made to work for any language), plus `hreflang` and sitemap entries.
6. **Finishing:** check it in the browser on the Spanish ISO and US keyboards, then the 2.30.0 notes in English and Spanish, the version bump, `snapshots -- m34` and `-- latest`, and the progression section.
7. **Review page:** publish it the same way as the French one, for your reviewer to open as a Contributor.

**Layout:** I'd keep Spain ISO, which M32 already built. A Latin American layout would be a later layout file, and §14 would note that.

*Quick reply: “Yes, go ahead”*

## 🧑 Prompt

> keep going and finish the passages

*Claude ran 15 commands, made 16 other tool calls.*

### 🤖 Claude

The production build precaches all three word packs and the `/es/` pages. I'll finish once the `latest` snapshots complete.

*Quick reply: “commit this”*
