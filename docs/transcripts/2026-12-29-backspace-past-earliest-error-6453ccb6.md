# Backspace past earliest error

Claude Code session started 2026-12-29. 2 prompts.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> Ok we recently made a change to prevent from backspacing over correct characters, but now you if you make a mistake and then type a correct key, you can't backspace back to the incorrect key. So really it shouldn't let you backspace past the earliest error if that makes sense, please fix this error really quickly and then ship it

*Claude ran 4 commands.*

### 🤖 Claude

So the bug is only in the solo Speed Test: Run-ons and party races already use the rule you describe.

## 🧑 Sent while Claude was working

> Don't worry about performing a beginner study, this is a critical bug

*Claude ran 7 commands, made 6 other tool calls.*

### 🤖 Claude

It works in the running game: Backspace goes back through the mistake, then stops. Next is the transcript, scan and commit.
