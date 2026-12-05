# src/net: L-Ink parties over the local network

Browser WebRTC code. The pure parts (messages, handshake codes, lobby) live in `src/core/net/` and are tested there. Overview: `docs/ARCHITECTURE.md`. `src/contextMaps.test.ts` checks that this map lists every file.

## Files
- `peer.ts`: WebRTC with `iceServers: []` and one negotiated, ordered data channel (`'inky'`, id 0). It doesn't use trickle ICE. Exports `createInvite` (host), `answerInvite` (guest), `Peer`, `PeerError` and `peersSupported`.
- `host.ts`: `HostGame` keeps the lobby.
  - `invite()` creates an offer, and `admit(answer)` waits 5 s for `hello`, then checks `PROTOCOL_VERSION` and whether the party is full.
  - It also handles pings and clock offset.
  - Races: `startRace`, `hostProgress`, `hostFinish`, `toLobby`. Co-op: `startPlay`, `sendPlayState`, `onPlayKey`, `endPlay`.
- `guest.ts`: `GuestGame` sends `hello`, keeps its copy of the lobby, answers pings and runs a silence watchdog. It sends race progress, play keys and status.
- `scan.ts`: reads QR codes from the camera with jsQR, which is loaded lazily. Camera frames stay on the device.
- `answerRelay.ts`: when a guest's `#answer=` link opens in a new tab on the host device, a BroadcastChannel hands the code to the hosting tab (`relayAnswer`, `takeRelayedAnswers`).

## Flow
1. The host calls `invite()`, which encodes the offer as a short code (`src/core/net/handshake.ts`). The code is shared as a `#join=` link or a QR code (`src/ui/lInk.ts`).
2. The guest calls `answerInvite` and sends back an answer code by paste, QR scan or `#answer=` link.
3. The host calls `admit`, then sends `welcome` or `refuse`.
4. Messages are JSON, checked by `src/core/net/protocol.ts`. The host is authoritative and broadcasts the whole lobby on every change. Co-op state goes out as snapshots from `src/core/coopSync.ts`.

## Gotchas
- Never add ICE servers (no STUN, TURN or relay): the CSP's `connect-src` doesn't cover WebRTC, and the game makes no outside connections.
- If a message or snapshot changes shape, bump `PROTOCOL_VERSION`.
- A new message type needs a variant and a validator branch in `src/core/net/protocol.ts`, a handler in `HostGame.hear()` or `GuestGame.hear()`, and a protocol test.
