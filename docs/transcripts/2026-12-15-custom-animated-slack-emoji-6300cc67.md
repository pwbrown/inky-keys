# Custom animated Slack emoji

Claude Code session started 2026-12-15. 5 prompts.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> I want to create a custom animated slack emoji for my work account. Can you generate one for inky keys

*Claude changed 1 file, ran 6 commands, made 4 other tool calls.*

### 🤖 Claude

I made an animated emoji from the game's app icon: the ink-drop keycap on ruled notebook paper. The key presses down and the drop squashes. Then it hops out of the key with a happy face while red and blue-black ink drips flick out, and it lands with a small squish. It also blinks while it waits. The loop is about 1.4 seconds.

- **File:** `<temp file>`. That folder can be cleared, so save the file somewhere else (like Downloads) if you want to keep it.
- **Fits Slack:** it's 128×128 and 94 KB, under Slack's 128 KB limit for custom emoji, and the corners are transparent.
- **To add it:** in Slack, go to your workspace's emoji settings (Add emoji), upload the GIF and give it a name like `:inky-keys:`.

I checked every frame in a contact sheet before sending it. I haven't uploaded it to Slack myself. The script that draws it is `<temp file>`, so I can change the speed, size or motion if you want. Nothing in the repo changed.

## 🧑 Prompt

> save it to my Downloads folder

*Claude ran 1 command.*

### 🤖 Claude

I saved it as `~/Downloads/inky-keys.gif` (94 KB), so it's ready to upload to Slack.

## 🧑 Prompt

> make a version where it types on the keyboard

*Claude changed 1 file, ran 3 commands, made 3 other tool calls.*

### 🤖 Claude

I made the typing version and saved it as `~/Downloads/inky-keys-typing.gif`. The ink drop sits behind a small typewriter keyboard from the game: black enamel, a gold pinstripe and round keys in chrome rims. It types eight keys, switching hands each time. Every key it hits sinks, flicks out a drip of ink, and makes the drop bob a little. Its eyes look down at the keys, and it blinks once per loop. One loop takes about 1.6 seconds.

- **Fits Slack:** 128×128 and 114 KB, under the 128 KB limit, with transparent corners and an endless loop.
- **One redraw:** my first version was 148 KB, too big for Slack, and the arms and face disappeared at emoji size. I made the drop, keys and arms bigger and cut the keyboard to 7 keys. I checked every frame of the final GIF.

The first emoji is still at `~/Downloads/inky-keys.gif` if you want both.

## 🧑 Prompt

> it's good can you put both in my downloads

*Claude ran 1 command.*

### 🤖 Claude

Both are already in your Downloads folder, so you can upload them to Slack:

- `~/Downloads/inky-keys.gif` (94 KB): the drop hops out of the key
- `~/Downloads/inky-keys-typing.gif` (114 KB): the drop typing on the keyboard

## 🧑 Prompt

> make a version where it celebrates

*Claude changed 1 file, ran 2 commands, made 2 other tool calls.*

### 🤖 Claude

I made the celebration version and saved it as `~/Downloads/inky-keys-celebrate.gif`. The ink drop bounces twice per loop with its arms up, waving one hand, then the other. It has happy ^ ^ eyes, an open grin and rosy cheeks, and squashes a little each time it lands. Its shadow shrinks as it rises, gold sparkles pop by its hands at the top of each jump, and red, gold, blue and ink-colored confetti falls and spins behind it. One loop takes about 1.6 seconds.

It's 128×128 and 109 KB, under Slack's 128 KB limit, with transparent corners and an endless loop. I checked every frame.

All three emoji are now in your Downloads folder:
- `inky-keys.gif`: the drop hops out of the key
- `inky-keys-typing.gif`: the drop typing on the keyboard
- `inky-keys-celebrate.gif`: the drop celebrating
