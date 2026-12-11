# Privacy

Inky Keys collects **nothing** about you.

- **No analytics, tracking, ads, crash reporting or third-party scripts.** The game's code only talks to the site it was loaded from, plus the optional word download and, when you're in a L-Ink party, other devices on your own network (both described below).
- **Your data stays in your browser.** Your chosen keys, presets, progress, best scores and per-key typing stats are stored on your device (IndexedDB) and never sent anywhere. Display and sound settings are kept in the browser's local storage.
- **Players.** Several people can play on one browser, each with their own save. A player is just a name and an ink-drop color you choose, stored with the saves on your device. There are no accounts, and nothing moves between devices unless you send it yourself (see **Moving to another device** below).
- **You control it.** In the game, open **Manage saves** (press **B** on the main menu) to export a backup of the current player's save, import one, or erase it. **Switch player** (U) lets you rename or delete players. Clearing your browser's site data for Inky Keys erases everything.
- **Offline.** After the first visit, the game runs from your browser's cache and doesn't need a connection.

## The website host

When the game is served from a website (for example GitHub Pages), that host receives the normal information any web request includes, such as your IP address and browser type, and may keep server logs under its own privacy policy. Inky Keys has no access to those logs and adds nothing to them. For GitHub Pages, see [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

## Word lists (optional download)

Pressing **W** opens **Word lists**, where you can download words related to a topic. Only when you click **Download words**, Inky Keys sends the topic you typed, and nothing else, to [Wikipedia's public API](https://www.mediawiki.org/wiki/API:Main_page) in your words language (`en.wikipedia.org` for English words, `fr.wikipedia.org` for French, `es.wikipedia.org` for Spanish), which returns the best-matching article. The request carries no cookies, no referrer and no identifiers (just a header naming the game, as Wikimedia asks of apps). Wikipedia receives the request like any web server would (including your IP address) under the [Wikimedia privacy policy](https://foundation.wikimedia.org/wiki/Policy:Privacy_policy). Inky Keys picks the article's words on your device, keeps only those, and saves them on your device to work offline.

This is the only request the game makes to the internet beyond loading itself, and it never happens unless you ask.

## Moving to another device

In **Manage saves**, **Copy transfer link** puts the current player's name, badge and progress (everything in their save except downloaded word lists) into a link, after a `#`. Browsers never send that part to the website. You send the link to yourself however you like, and open it on the other device, where the game reads it, removes it from the address bar, and asks whether to add the player or replace the current one.

Anyone who has the link can load a copy of that progress, so send it only to yourself. The game checks a transfer link exactly as it checks an imported backup file.

## Sharing your Daily Challenge result

On the **Daily Challenge** screen you can copy your result. It's made on your device; the game sends nothing.

- **Copy result** puts a short text on your clipboard: your score, words per minute, accuracy, each page's grade, your streak and a **challenge link**.
- The challenge link holds the day's page number, your keyboard layout, your words language (when it isn't English), your score and page grades after a `#` in the address. Browsers never send that part to the website, so the host doesn't see it when a friend opens the link. Your player name is only added if you tick **Sign my challenge link**.
- When you open someone else's challenge link, the game reads it in your browser and removes it from the address bar. A name in a link is shortened to letters, numbers and spaces, and left out if the word filter wouldn't allow it.

## Playing together

**L-Ink** connects your device directly to your friends' devices on the same network (WebRTC). There's no game server: the game is set up with no STUN, TURN or relay servers, so the connection stays on your network and nothing about it goes to the internet.

- **Codes.** Because there's no server, players swap a short code each way: the host's invite, then the guest's answer. A code holds what two browsers need to find each other on your network: a one-time key fingerprint, a one-time password, and this device's local network address and port. Browsers usually hide the address behind a random name (`….local`); after you allow the camera, they may show the real local address (like `192.168.1.23`) instead. A code is only useful on your network, for this one party.
- **Sending codes.** A code travels as a **QR code** of a link, scanned by the other device's camera, or you can copy the link or the code itself (the code goes after a `#`, which browsers never send to the website). When you send a code through a messaging app or email, that service carries it like any other message.
- **QR codes and the camera.** **Scan QR code** turns the camera on to read a QR code shown by the other device, and **Stop scanning**, reading a code, or closing L-Ink turns it off. Pictures are read on your device and thrown away straight after; nothing is recorded or sent.
- **What players share.** Your player name and ink-drop color go to the host, who shows them to everyone in the party. The host checks names with the same word filter as challenge links. Nothing is saved on the other devices, and a party ends when its tab is closed or reloaded.

## Helping test the game

The game keeps a short list of where your recent runs ended (the last 50): the day, the game version, the mode, difficulty, chapter and page, whether you ran out of ink, left or finished, your words per minute and accuracy, and how many keys were in play. No names and no time of day. It stays in your save on this device and isn't included in transfer links. **Copy my runs** in **Manage saves** puts it on your clipboard as plain text, so if you're helping test the game you can paste it into a message yourself. Nothing is ever sent automatically.

## Telling us what you think

The **About** screen links to Inky Keys' source code on GitHub and has **Tell us what you think**, a card of places to send feedback. They're all ordinary links that open in your browser or mail app: the game sends nothing, and each place only hears from you if you use it, under its own privacy policy.

- **A short form** on [Tally](https://tally.so/privacy-policy). The link fills in the game's version, your keyboard layout, your words language and whether you're on a Mac or a PC, so we know what you're using. Nothing else: no name and no progress. You can change or clear those fields before you send it.
- **Email**, to an address on inkykeys.com. Your mail app opens with the same facts under your message; delete them if you like. We only use your email to reply.
- **A review** on [itch.io](https://itch.io/docs/legal/privacy-policy), where you can rate the game.
- **GitHub**, for reporting bugs and suggesting ideas if you have an account, under [GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). **My layout isn't here**, under the keyboard lists, opens GitHub's form with your layout filled in.

**Copy my runs**, on the same card, puts where your recent runs ended on your clipboard (see **Helping test the game**), for you to paste in yourself.
