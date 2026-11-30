# Multiplayer experience alternatives

Claude Code session started 2026-11-30. 2 prompts.

Exported with `npm run transcript`. Tool output, hidden reasoning and system prompts are left out; commands are cut short when long. Private details (email, home folder) are removed.

---

## 🧑 Prompt

> Ok before we continue on with any more improvements, I want to brainstorm one last time if there are any ways to provide a multiplayer experience that is free and doesn't involve a super long connection string. The big qr code works for now but is still not great

<details><summary>2 tool calls</summary>

- **Shell:** Look at the Play together networking code

  ```bash
  ls src/net && wc -l src/net/* && grep -rn "sdp\|compress\|encode" src/net/*.ts | head -40
  ```
- **Shell:** Read the handshake encoding and relay code

  ```bash
  cat src/core/net/handshake.ts | head -120 && cat src/net/answerRelay.ts src/net/sound.ts | head -80
  ```

</details>

### 🤖 Claude

I looked at where things stand: [handshake.ts](src/core/net/handshake.ts) already packs each side down to about 60–100 bytes. That's close to the minimum, because each side has to send three things the other can't guess:

- **Certificate fingerprint:** 32 bytes, the biggest piece.
- **ICE username and password:** about 20 bytes.
- **At least one address and port:** 6–18 bytes, and the port changes every time.

And it has to go both ways. So making the code a bit smaller won't get you to "type 4 letters". You need a different idea.

## 1. A tiny rendezvous server you run (best experience, still free)

This is the only way to get a code like `INK-4821`. A Cloudflare Worker with a Durable Object on `inkykeys.com` (your DNS is already on Cloudflare) would hold the two handshake blobs for about 2 minutes, then delete them. The free tier allows 100k requests a day, far more than you need.

To keep it close to your privacy promise:
- **Opt-in:** the player picks "Use a short code", which explains that it briefly contacts inkykeys.com. QR codes and sound pairing stay as the offline options.
- **Encrypted:** the code itself is the key. The server only sees `hash(code)` and blobs it can't read, so it can't learn the handshake.
- **Short-lived:** nothing is logged, entries expire fast, and requests are rate-limited, since a 6-character code can be brute-forced in theory.
- **What changes:** one more origin in `connect-src`, plus updates to PRIVACY.md and CLAUDE.md. It's a real policy change, but a small and honest one.

Bonus: if you ever wanted play over the internet, this is the base for it (you'd still need STUN, which is a separate decision).

## 2. Public relays someone else runs (I'd avoid this)

Trystero, PeerJS's cloud and Nostr/MQTT/torrent trackers cost nothing to run. But they send players' IPs and room IDs to strangers' servers. That's worse for privacy than option 1, and you'd have no control over uptime.

## 3. Remembered devices (offline, smaller codes from the second time on)

- Create one `RTCCertificate` per device and store it in IndexedDB. After the first QR pairing, both devices remember each other's fingerprint, which drops the biggest piece of every later code.
- The ICE username and password could come from a short shared code by editing the session description. Firefox allows that. I'm not sure Chrome and Safari still do, so it needs a spike.
- With both of those, a repeat code could be about 10–20 characters, mostly the address and port. Some of this rests on browser behaviour I can't confirm without testing, especially Safari keeping certificates.

## 4. Fewer steps with what you already have

- **One scan instead of two:** the joiner scans the host's QR code, then their phone plays the reply as sound for the host to hear. Both halves already exist in [sound.ts](src/net/sound.ts).
- **Share button:** `navigator.share` sends the join link through AirDrop or Messages, where its length doesn't matter.

## Dead ends I checked

- **Finding devices on the network:** browsers can't do mDNS lookups or UDP broadcast.
- **Web Bluetooth:** a browser can only connect to devices, not advertise itself, so two browsers can't find each other.
- **Web NFC:** works only in Android Chrome.

**My recommendation:** build option 1 as the main "short code" path, keep the QR and sound pairing as the fully offline fallback, and add option 4's one-scan flow because it's cheap. Option 3 is clever, but because of the browser uncertainty I'd only do it if staying fully offline matters more than the shortest code.

## 🧑 Prompt

> ok let's forget about this for now

### 🤖 Claude

Sounds good, we'll set it aside. Nothing was changed, so the QR and sound pairing work as before. When you want to come back to it, my recommendation still stands: an opt-in short code through a small Cloudflare Worker, with the offline pairing kept as the fallback.
