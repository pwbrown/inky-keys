# Multiplayer support planning

Claude Code session started 2026-11-25. 6 prompts, 1 quick reply.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> I want to start a new major milestone to add multiplayer support the game.
> This would be a series of large milestones each focused on different aspects of multiplayer.
>
> First I want to create something similar to how type racer works and this could probably piggy back off the Free Copy mode. Basically we would need to develop a system that would allow multiple players to connect to each other, and they would compete to see who could type the passage the quickest. The tricky part will be figuring out how to connect players on a local network without the use of a server in between because this still needs to be a privacy focused "serverless" game that can run in a browser. Is WebRTC a viable solution for this?
>
> The second game mode that I want to create would be completely new and this would be similar to the gameplay of "Lovers in a dangerous spacetime". In that game up to 4 players control a spaceship and move around a map to defend the spaceship from enemies coming from all sides. My thought was that the central "thing" to defend would fit the theme of the ink game and it wouldn't necessarily "move" around the screen, but instead the ship would be split into 4 sides: North, South, East, and West where each side essentially has a cone of area that it can defend. The game mode can support 1-4 players, and each player would move to a different area of the ship by typing the tab key. the enemies would be a mix of enemies that can come from any direction and it's up to the player to move to a side to defend the central "thing". I'd like to explore this idea more as a future milestone, but I want to get the idea out there now.

### ❓ Claude asked

- With no server, players connect by swapping a code twice: the host shows one, the joiner scans or pastes it, then shows one back. How should they swap it?
  - QR plus paste (Recommended)
  - Paste codes only
  - QR only
- Where will races mostly happen? School Wi-Fi often blocks devices from reaching each other, and WebRTC can't get around that without an outside relay server.
  - Home Wi-Fi first (Recommended)
  - Schools matter too
- How many racers, and who runs the race?
  - 2–4, host runs it (Recommended)
  - 2 players only
  - Up to 8
- On one computer, browsers can't tell which keyboard a key came from, so 4 players on one machine would have to share a single keyboard. How should the ship-defense mode work?
  - One device each (Recommended)
  - Shared keyboard too
  - Decide later

**Answer:** The user answered: "With no server, players connect by swapping a code twice: the host shows one, the joiner scans or pastes it, then shows one back. How should they swap it?"="Is there any way to discover other players on the same network?", "Where will races mostly happen? School Wi-Fi often blocks devices from reaching each other, and WebRTC can't get around that without an outside relay server."="Home Wi-Fi first (Recommended)", "How many racers, and who runs the race?"="2–4, host runs it (Recommended)", "On one computer, browsers can't tell which keyboard a key came from, so 4 players on one machine would have to share a single keyboard. How should the ship-defense mode work?"="One device each (Recommended)". Read the answers carefully — they may request clarification, changes, or that you not proceed — and follow what they actually say.

### ❓ Claude asked

- Browsers can't find other players on the network by themselves. Which way should players swap the connection code?
  - QR plus paste (Recommended)
  - Sound pairing
  - Tiny relay for room codes

**Answer:** The user answered: "Browsers can't find other players on the network by themselves. Which way should players swap the connection code?"="If each device in question is a laptop where using a webcam would be inconvenient, what is a viable option. How long is the code that needs to be copied and pasted?". Read the answers carefully — they may request clarification, changes, or that you not proceed — and follow what they actually say.

### ❓ Claude asked

- Each code is about 110–130 characters and has to go both ways. For laptops in the same room, which pairing should milestone 1 build?
  - Links + sound (Recommended)
  - Links + webcam QR
  - Links only for now
  - Small relay, room codes

**Answer:** Your questions have been answered: "Each code is about 110–130 characters and has to go both ways. For laptops in the same room, which pairing should milestone 1 build?"="Links + sound (Recommended)". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Multiplayer, round 5: connections, Ink Race, then ship defense

## Context
Inky Keys is going to get multiplayer in a series of milestones. First comes a TypeRacer-style race built on Fair Copy. Later comes a co-op defense mode for 1–4 players, inspired by *Lovers in a Dangerous Spacetime*. The game has to stay serverless and private (REQUIREMENTS §9), so players connect browser to browser with **WebRTC on the local network**: no STUN, TURN or signaling server, so nothing goes to the internet.

What we settled while planning:
- **Discovery isn't possible.** A web page can't find other devices on the network, so players swap a handshake code instead. After compaction it's about 80 bytes, or about 110–130 characters, and it goes both ways (offer, then answer).
- **Pairing:** paste the code or open it as a link (always works), plus **sound pairing**, where laptops chirp the code to each other over speaker and mic. No webcam.
- **Home Wi-Fi first.** On networks that keep devices apart (common at schools), show a clear "can't reach that player" message. No outside servers.
- **2–4 players, and the host runs the race:** picks the passage, runs the countdown, keeps the official times. Star topology.
- **Ship mode: one device each.** Browsers can't tell keyboards apart, so it's networked like the race. Solo play works offline.

## Roadmap (new REQUIREMENTS §13e)
| # | Milestone | Scope |
|---|---|---|
| 35 | **Connections** | WebRTC layer, compact handshake codes, join links, paste, sound pairing, a lobby for 2–4 players. Starts with a spike |
| 36 | **Ink Race** | A Fair Copy passage raced live: countdown, each player's nib moving down the page, finishing order, results |
| 37+ | **Inkwell Watch** (working name) | Co-op defense of a central inkwell with four sides (N/E/S/W), each covering a cone. Tab moves you to the next free side, and enemies come from every direction. 1–4 players over M35's connections, solo offline. To be explored as its own milestone; recorded now with the one-keyboard limit |

## Milestone 35: Connections (branch `feat/m35-connections`)

### 0. Spike (throwaway, before building)
- Two laptops on home Wi-Fi with Chrome, Safari and Firefox mixed: `RTCPeerConnection({ iceServers: [] })`, wait for gathering to finish (non-trickle), swap the compact code, open a data channel. Check that mDNS `.local` candidates resolve in each browser pair.
- A sound modem in plain TypeScript (FSK with a CRC/Reed-Solomon check, sent through WebAudio and decoded in an AudioWorklet). Measure seconds per code and the error rate on laptop speakers, in a quiet room and with talking nearby. Use our own modem rather than ggwave, because ggwave's WASM would need `'wasm-unsafe-eval'` in the CSP.
- Exit: write the results in REQUIREMENTS §14. If sound isn't reliable, it moves to a later milestone and M35 ships links and paste.

### 1. Core (pure, unit tested, `src/core/net/`)
- `handshake.ts`: turns the browser's SDP into compact bytes and back. It keeps the fingerprint, ufrag, pwd, setup role, and candidate host and port, then rebuilds a valid SDP. The text form uses `src/core/base64url.ts` and adds a version byte and a checksum.
- `protocol.ts`: versioned messages (`hello` with protocol and app version, `lobby`, `ping`/`pong` for clock offset, `leave`), plus strict decode and validation, the way `isPassageId` checks input. Player names go through the same word filter challenge links use. A version mismatch says "update to play together".
- `lobby.ts`: lobby state (players, ink colors, host, max 4), reducer style.
- Tuning numbers (max players, ping interval, timeouts, sound modem settings) go in `GAME_CONFIG.net` in `src/core/config.ts`.

### 2. Browser layer (`src/net/`)
- `peer.ts`: an RTCPeerConnection wrapper. No ICE servers, one ordered data channel, timeouts that map to friendly errors ("can't reach": ICE failed; "code is for a different version").
- `host.ts` / `guest.ts`: the host keeps one connection per guest and relays lobby updates.
- `sound/`: modem encode/play and listen/decode (mic via `getUserMedia`, only when the player presses **Listen**).
- Links: `#join=<code>` read the way transfer links are (main.ts hash handling, then cleared from the address bar). An answer link opened in another tab of the host's browser is passed to the host tab over `BroadcastChannel`. Otherwise the player pastes it.

### 3. UI (`src/ui/`, plain DOM)
- A **Play together** menu entry with **Host** and **Join**. Each screen has **Copy link**, **Copy code**, a paste field, **Play sound** and **Listen**, and step-by-step text ("Now send this back to the host").
- The lobby lists players with their ink drops. The host sees Start (it opens the race in M36; in M35 it's a connected lobby with a ping check).
- Every string goes through `t()` in `en.ts`, `fr.ts` and `es.ts`.

### 4. Docs and privacy
- `PRIVACY.md`, the `site/*/privacy` pages and REQUIREMENTS §9 get a new section. Play-together traffic goes directly between devices on your network; the game uses no internet servers for it. The microphone is used only while **Listen** is on, and audio never leaves the device.
- The CSP stays the same. WebRTC isn't covered by `connect-src`, so document that and the `iceServers: []` guarantee in code and in CLAUDE.md.
- Release entry in `src/core/releases.ts`, version bump. No `SaveData` change.

## Milestone 36: Ink Race (outline, detailed when M35 lands)
- `src/core/race.ts`: the host picks a passage id (from `PASSAGES` in the words language) and a start time, with clocks lined up by the ping offset. Each player types locally with the existing `createFairCopy`/`typeKey`/`fairCopyResult` from `src/core/fairCopy.ts` and sends their progress (cursor and error count, about 10 times a second). The host collects each `FairCopyResult` and announces placings.
- `src/raceSession.ts` is modeled on `src/fairCopySession.ts`. `src/render/raceView.ts` reuses `FairCopyView` and adds the other players' nibs and margin markers.
- If someone drops mid-race, the race goes on and that player shows as "left".

## Verification
- `npm run check` and `npm run build`. Unit tests: the handshake survives a round trip on real Chrome, Firefox and Safari SDP samples; protocol messages that are malformed or from another version are rejected; lobby reducer; the modem round-trips with added noise (offline signal test).
- Two tabs on one machine with `npm run dev`: host and join through a link, then paste, and check the lobby in the browser pane.
- Two real laptops on home Wi-Fi in a production build (`npm run build && npm run preview`, served on the LAN): links, paste and sound across a mix of browsers.
- Network panel: no requests to anything outside the LAN.
- End of milestone: `npm run snapshots -- m35` and `-- latest`, plus `docs/progression/README.md`.


</details>

*Claude changed 18 files, ran 52 commands, made 28 other tool calls.*

### 🤖 Claude

Yes, WebRTC works for this, with no server. I've built milestone 35 (the connections layer and a lobby) on `feat/m35-connections`. It works between two browser tabs on this Mac; it hasn't been tried between two real laptops yet. Nothing is committed and there's no release entry.

**How players connect.**
- **The code:** The host's invite and the joiner's reply are each a 132-character code. The browser's own handshake is 600–1,500 characters; the code keeps only the parts that change each time. Chrome accepted the rebuilt handshakes and messages went through, even when the host put the reply in 40 seconds later.
- **Links and pasting:** A code can travel as a link like your transfer links (`#join=…` / `#answer=…`) or be pasted. If the host opens the reply link in a new tab, that tab hands the code to the tab that's hosting.
- **Sound:** I wrote our own sound modem rather than using ggwave, which would need a looser security policy (CSP). It plays a code in about 4.2 seconds, and the game plays it 3 times. In tests on made-up audio it decoded through noise and a loud bang, and never "heard" a code in plain noise. Fed through the real browser audio pipeline, it decoded a live code. Speaker to microphone across a room is still untested.
- **Privacy:** The game uses no outside servers to connect, so nothing goes to the internet; every request in the test went to localhost. The microphone is only on while Listen is pressed.

**What you see in the game:**
- A **Play together** tile in the bottom row of the main menu (P in English, N in French and Spanish).
- **Host** and **Join** screens with numbered steps, Copy link, Copy code, Play as sound and Listen buttons.
- A lobby showing each player's ink drop and connection speed in milliseconds.
- Clear messages for: a damaged code, a code pasted into the wrong box, an older or newer version, a full game, a player leaving, the host ending the game, and a network that keeps devices apart (common at schools).

I checked each of those paths in two tabs, and the console showed no errors.

**Docs:**
- `docs/REQUIREMENTS.md` has a new §13e with the roadmap: Connections, then Ink Race, then Inkwell Watch, your four-sided defense mode. Inkwell Watch's notes record that browsers can't tell keyboards apart.
- `PRIVACY.md` and the French and Spanish privacy pages have a "Playing together" section.
- `CLAUDE.md` has a rule never to add relay servers.
- The French and Spanish text is my draft, for your usual reviewer.

**Still to do:**
1. **The two-laptop test.** I couldn't do this one myself. Run `npm run build && npm run preview -- --host` on one machine, open it from a second machine on the same Wi-Fi, and try links, pasting and sound across Chrome, Safari and Firefox. Record the results in REQUIREMENTS §14. If sound turns out unreliable, it waits for a later milestone.
2. **Release and snapshots.** For now the lobby just says races are coming in the next update, so I left out the release entry, version bump and end-of-milestone snapshots.
3. **Leftover screenshots.** The modified screenshots in `docs/progression/latest/` were already there before this work; I haven't touched them.

The main new files are [handshake.ts](src/core/net/handshake.ts), [modem.ts](src/core/net/modem.ts), [peer.ts](src/net/peer.ts), [host.ts](src/net/host.ts) and [playTogether.ts](src/ui/playTogether.ts).

## 🧑 Prompt

> Can you label the play together feature with a "beta" badge and then you can ship it so I can test in the wild first

*Claude ran 17 commands, made 4 other tool calls.*

### 🤖 Claude

I pushed Play together to `main` as release **2.32.0** with a "Beta" badge, and tagged it `v2.32.0`. The Deploy, CI and Release workflows had all started but none had finished when I stopped, so it should reach inkykeys.com once Deploy completes.

**The Beta badge:**
- **Menu tile:** a small yellow "BETA" sticker sits on the tile's top edge. The tile's label now wraps to two lines so it stays clear of the P shortcut; I gave all three bottom-row tiles a little more side padding to make room.
- **Dialog:** the title has the same badge, plus a line under it: "Play together is new and still being tested. If something goes wrong, please tell us (About, then Ideas and bugs)." It's in English, French and Spanish.
- **Release notes:** the What's new entry reads "Play together (beta): connect with friends on the same Wi-Fi by link, code or sound. Races come next!"

Checks, tests and the build passed before I merged.

**Housekeeping:**
- The branch was fast-forwarded into `main` and deleted.
- The transcript export was included after a scan: no emails or tokens, and the home path was already removed.
- The `docs/progression/latest/` screenshots that were already modified before this work are still uncommitted in your working tree. I set them aside only while tagging, then put them back exactly as they were.

**When you test it out there:**
1. Try two laptops on the same home Wi-Fi with different browsers (Chrome + Safari, Chrome + Firefox) and check that they connect.
2. Try sound pairing in a quiet room and with people talking nearby, and note how often it hears the code on the first play.
3. A school or office network may say it "Couldn't reach the other computer". That's expected on networks that keep devices apart.
4. Note the results in REQUIREMENTS §14; they decide whether sound stays for Ink Race.

## 🧑 Prompt

> start planning the Ink Race milestone

### ❓ Claude asked

- Fair Copy lets mistakes through and ends on the last character, so in a race, mashing keys would win. What rule should Ink Race use for mistakes?
  - Fix before moving on (Recommended)
  - Fair Copy rules, rank by net WPM
  - Mistakes slow you down
- How should players see each other while racing?
  - Race track strip (Recommended)
  - Ghost carets in the text
  - Both
- Players can have different words languages and keyboards. Which passage does a race use?
  - Host's language (Recommended)
  - English only for now
  - Only passages all can type
- Should race results be saved to each player's progress?
  - Not during beta (Recommended)
  - Save races and a sticker

**Answer:** Your questions have been answered: "Fair Copy lets mistakes through and ends on the last character, so in a race, mashing keys would win. What rule should Ink Race use for mistakes?"="Fix before moving on (Recommended)", "How should players see each other while racing?"="Race track strip (Recommended)" selected preview:
> ┌──────────────────────────────────────────┐
> │ ● Ada   ───────●───────────────────── │ 🏁
> │ ● Sam   ─────────────●─────────────── │
> │ ● You   ──────────●────────────────── │
> ├──────────────────────────────────────────┤
> │ It is a truth universally acknow|edged, │
> │ that a single man in possession of a    │
> │ good fortune, must be in want of a wife.│
> └──────────────────────────────────────────┘, "Players can have different words languages and keyboards. Which passage does a race use?"="Host's language (Recommended)", "Should race results be saved to each player's progress?"="Not during beta (Recommended)". You can now continue with these answers in mind.

<details><summary><strong>📋 Plan for approval</strong></summary>

# Milestone 36: Ink Race (branch `feat/m36-ink-race`)

## Context
Milestone 35 shipped Play together (beta) in 2.32.0: devices on the same Wi-Fi connect with WebRTC and no servers, and sit in a lobby with pings. Nothing can be played yet ("Races are coming in the next update"). Ink Race is the first game: a Fair Copy passage raced live by 2–4 players, in the style of TypeRacer. It stays in beta.

Decisions settled while planning:
- **Fix before moving on.** A wrong key shows in red and progress stops until it's backspaced, so the first to finish wins and mashing keys doesn't.
- **Race track strip** above the passage: one lane per player, each ink drop sliding toward a finish flag.
- **Host's words language.** The host's passage deck picks the passage. A guest whose keyboard setup can't type one of its accents gets Forgiving accents for that race.
- **Nothing saved during beta.** Results show on the race card only. No `SAVE_VERSION` change and no stickers.

## Rules (pure, `src/core/`)
- **`src/core/fairCopy.ts`**: add options to `createFairCopy(text, limitMs, { mustFix, forgiving })`. Fair Copy keeps its defaults, so it doesn't change.
  - `mustFix`: once a mistake is on the page, at most `GAME_CONFIG.race.maxWrong` more keys land (in red); after that, keys are `'blocked'` (a new event: a buzz, no error counted) until Backspace. The test only finishes when the buffer equals the text, never on a wrong last character.
  - `forgiving`: a plain letter counts for its accented letter (`plainLetter` in `src/core/accents.ts`). The expected character goes into the buffer, so `marks()`, the view and the results don't change.
- **`src/core/race.ts`** (new):
  - Race state: passage id, start time, and each player's progress, finish time, result, or left.
  - Reducers: `applyProgress`, `applyFinish`, `markLeft`.
  - `standings()`: finished players by time, then the rest by progress.
  - `isOver()`: everyone finished or left, or `race.maxMs` reached.
  - `needsForgiving(text, layout, platform)`: true if any character's `howToType` is null.
- **`src/core/net/protocol.ts`**: `PROTOCOL_VERSION` goes to 2, so 2.32.0 players are told to update. New messages:
  - host → guest: `race` (passage id, language, start time on that guest's clock, which is the host's start plus the measured offset), `standings` (everyone's progress, about 10 times a second), `raceOver` (final standings), `toLobby`.
  - guest → host: `progress` (correct characters so far), `finish` (time, net WPM, accuracy, errors).
  - Strict reading, as in milestone 35.
- **`GAME_CONFIG.race`**: countdown length (3 s), start lead time (how long after Start the countdown begins, to cover latency), `maxWrong` (5), `progressIntervalMs` (100), `maxMs` (3 min), and the track strip's sizes.

## Connections outlive the dialog
- Today `HostGame` and `GuestGame` live inside the Play together dialog. Move them into a small controller, **`src/net/together.ts`**, owned by `main.ts`. The dialog (`src/ui/playTogether.ts`) becomes a view of it.
- The dialog closes when a race starts and opens again on the lobby afterwards. Closing the dialog still ends the game, as before.
- `HostGame` gets `startRace()`, `onProgress`/`onFinish`, and broadcasts standings. `GuestGame` gets `onRace`, `onStandings` and `sendProgress`/`sendFinish`. Both keep their ping logic.

## Playing (`src/raceSession.ts`, `src/render/raceView.ts`)
- **`RaceSession`** is modeled on `src/fairCopySession.ts`: it owns the keyboard while it's open, as Fair Copy does via `bindKeyboard`.
  - It builds a `createFairCopy(text, null, { mustFix: true, forgiving })`. Keys before "Go" are ignored, not counted as mistakes.
  - It sends progress, sends the result on finishing, and shows standings.
  - Esc leaves the race; the player shows as "left" and goes back to the lobby.
  - `main.ts` runs it like `fairCopy` (the ticker calls `update`, and the game's own handler is suspended).
- **`RaceView`** reuses `FairCopyView` for the page and text (its mistake marks already draw the red letters) and adds:
  - the **track strip** in the band above the first ruled line: a lane per player with their ink-drop badge and name, a dot that eases forward, and a finish flag. If four lanes don't fit, the passage starts one ruled line lower (a `topRows` option in `FairCopySetup`).
  - a **3-2-1-Go countdown** over the page (a still number with reduced motion).
  - a **race card** in place of Fair Copy's card: places 1st–4th with badge, name, net WPM and accuracy, and "left" for anyone who dropped. The host gets **Race again** (next passage) and **Back to lobby**; guests see "Waiting for the host" and **Leave**.
- The host's Start button appears in the lobby once there are 2 or more players. The "Races are coming" line goes.

## Dev and snapshots
- A `?race=demo` dev link starts a race against two bot rivals that move at set speeds (no network), as `?fairCopy=` does. It's for visual checks and for `npm run snapshots -- m36`: countdown, mid-race, race card.

## Docs and release
- REQUIREMENTS §13e milestone 36 row: the rules above. §14: the two-laptop findings from 2.32.0, if you have them by then.
- DESIGN.md: the track strip and race card.
- PRIVACY.md is unchanged; races send only progress numbers and results to the host.
- Release **2.33.0** (Play together still Beta): "Ink Race: race your friends through a passage on the same Wi-Fi."
- en/fr/es strings.

## Verification
- `npm run check` and `npm run build`. Unit tests:
  - must-fix: blocking after `maxWrong` keys, no finish on a wrong last character, Backspace unblocks.
  - forgiving matching.
  - Fair Copy unchanged with the default options.
  - race reducers, standings and `isOver`, including players who leave.
  - protocol v2 messages accepted, and bad ones rejected.
- `?race=demo` in the browser pane: screenshots of the countdown, the strip mid-race and the card, at the normal width and at phone width.
- Two tabs in the browser pane (host and guest, as in milestone 35): start, race, and check both agree on the standings. Also check a guest leaving mid-race, the host closing mid-race, and Race again.
- Your test on two laptops after release, as in 2.32.0.
- End of milestone: `npm run snapshots -- m36` and `-- latest`, plus `docs/progression/README.md`.


</details>

*Claude changed 3 files, ran 46 commands, made 37 other tool calls.*

### 🤖 Claude

Ink Race is built on `feat/m36-ink-race`. A full race between two tabs over a real WebRTC connection worked from start to finish, and checks (635 tests) and the build pass. Nothing is committed yet, and it hasn't been tried on two laptops. I've sent screenshots of the lobby, a race in progress and both race cards; per your note, I'm waiting for your feedback on the look before finishing.

**How a race plays:**
- **Start:** once someone has joined, the host sees **Start a race**. The passage comes from the host's words language, and both screens count down 3-2-1 together.
- **Mistakes must be fixed:** after a wrong key, 5 more keys can land in red, then the keyboard stops until you Backspace. You only finish when every character is right, so mashing keys can't win.
- **Accents:** accents (and `¿ ¡`) that aren't on a player's own keyboard layout can be typed without them in a race, so a Mac or US-keyboard player isn't stuck on `é` with no key help.
- **Track strip:** above the passage, one lane per racer with their ink drop heading for a red flag. Your drop is ringed in red, and places appear in red pen as people finish.
- **Race card:** places, speed, accuracy and time. The host gets **Race again** (Enter) and **Back to the lobby** (Esc); guests can go back to the lobby.
- **Leaving:** a guest's Esc leaves the race and shows them as "left"; the host's Esc takes everyone back to the lobby. If the host's tab disappears, the guest sees "Lost touch with the host."
- **Fairness:** each player's time runs from "Go" on their own clock, so a small clock difference between devices can't change who won.
- **Saving:** nothing is saved during the beta.

**Tested in two tabs:**
- Joining and starting.
- Both finishing, with both cards agreeing on the order.
- Race again moving both tabs to a new passage.
- A guest leaving mid-race.
- The host's tab closing mid-race.

**Fixed along the way:**
- A joiner's used reply code was left in the host's paste box.
- The track strip was too cramped, so the lanes got more room.

**Still to do:**
1. **Your feedback on the look.**
2. **Snapshots:** `npm run snapshots -- m36` and `-- latest`, plus `docs/progression/README.md`. I've already added the Play together dialog, the countdown, a race in progress and the race card to the snapshot tour. The dev link `?race=demo` races two bots for these.
3. **Commit, merge and ship 2.33.0.** The version bump, release note, and the REQUIREMENTS and DESIGN updates are already in place.
4. **Your two-laptop test**, as with 2.32.0. Two tabs can't fully stand in for it: a background tab's screen doesn't redraw, so I checked the guest's side by reading its state and through finish messages.

The main new files are [race.ts](src/core/race.ts), [raceSession.ts](src/raceSession.ts) and [raceView.ts](src/render/raceView.ts).

*Quick reply: “Finish and ship”*

## 🧑 Prompt

> Can you add in the QR code feature and ship it

---

*The conversation grew too long here, so Claude Code summarized the earlier part and carried on from the summary.*

---

*Claude ran 3 commands.*

## 🧑 Prompt

> QR code was to link players into multiplayer

*Claude changed 2 files, ran 21 commands, made 26 other tool calls.*

### 🤖 Claude

I've added QR pairing to Play together and shipped it as **2.34.0**: commit `3a8b8fd` and tag `v2.34.0` are pushed to `main`, so it should reach inkykeys.com once the deploy finishes. Checks (643 tests) and the build passed. I haven't tried it with a real phone or webcam yet.

**What players get:**
- **Show QR code** appears next to Copy link and Copy code. The QR holds the whole join or reply link, so a phone or tablet camera opens it straight away. It stays shown when the host makes the next invite.
- **Scan QR code** appears next to Listen. It turns on the camera, reads the other screen's QR and connects. If it reads your own invite, it says so and keeps looking. If the camera is refused, it asks you to paste the code instead.
- The camera only runs while scanning. Scan and Listen turn each other off, and the camera also goes off once a code is read or the dialog closes.

**How it's built:**
- The QR codes are drawn by a small encoder of our own in `src/core/qr.ts`. The tests read its codes back with jsQR at every error-correction level, up to version 15.
- Scanning uses jsQR (Apache-2.0). It loads only when someone presses Scan, and the service worker caches it, so it works offline.
- I added the jsQR credit and license, a camera section on the privacy pages (en, fr and es), and the new strings in all three languages. I also updated REQUIREMENTS §13e, which had said there'd be no webcam pairing.

**What I tested:** in two browser tabs I gave each tab a fake camera showing the other's QR, tilted. The guest read the host's invite, the host read the guest's reply, and they connected. I also checked the wrong-code message and the refused-camera case. There were no console errors.

**Your test:**
1. Scan a host's QR with a phone's own camera app and check the link opens and joins.
2. Hold one laptop's screen up to the other's webcam. A small, dim or glossy screen is the likely problem.

I didn't take new snapshots, because this wasn't a milestone.

## 🧑 Prompt

> make the QR code much larger and ship it

*Claude ran 4 commands, made 3 other tool calls.*

### 🤖 Claude

I made the Play together QR code much larger and shipped it as **2.34.1**. The commit (`f2f3c21`) and tag (`v2.34.1`) are pushed to `main`, so it should reach inkykeys.com once the deploy finishes.

- **Size:** the QR is now up to 360 px across, nearly twice the old 196 px. That's about 6 px per square, so a webcam should be able to read it from further away. I checked the new size in the browser, but haven't tried it with a real webcam.
- **Small windows:** on a narrow or short window it shrinks to fit inside the dialog, so it never makes the dialog overflow.
- **Release:** it's a patch with no note of its own, so players see "Bug fixes and small improvements" in What's new.

Checks (643 tests) and the build passed.
