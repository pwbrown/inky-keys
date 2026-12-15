/**
 * Turns Claude Code session logs into readable Markdown in docs/transcripts/,
 * so anyone can see how Inky Keys was built (see the README's AI note).
 *
 *   npm run transcript                 # every session for this project
 *   npm run transcript -- <file.jsonl> # specific session logs
 *
 * By default it reads the logs Claude Code keeps for this folder in
 * ~/.claude/projects/<folder>/. Re-running it rewrites each session's file, so
 * a session that kept going is brought up to date.
 *
 * What's kept is the conversation that shaped the game: every prompt the
 * developer typed, word for word; Claude's plans, questions (with the
 * answers) and the last message of each turn. Quick replies (a button click
 * or a short approval such as "Yes, push both") are grouped into one line,
 * and Claude's answer to them is left out. Tool calls are only counted.
 * Messages the app wrote (session events, subagent messages), Claude's
 * in-between narration, hidden reasoning and system prompts are left out. A
 * forked session shows only what came after the fork. Before writing, it
 * removes email addresses, one-time codes, device and tracking IDs, and any
 * words listed in `.private-words`, replaces the home folder with `~` and any
 * other `/Users/<name>` with `/Users/[removed]`. A home folder in the logs that
 * looks like the developer's name (a mistyped path, say) is removed everywhere,
 * so re-exporting never needs redacting by hand. Run from a git worktree, it
 * still reads the main checkout's logs and `.private-words`.
 *
 * Always read the result before committing it: the redaction is a safety net,
 * not a guarantee.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs/transcripts');
/**
 * The main checkout. In a git worktree (`.claude/worktrees/<name>/`) this is
 * still the main folder, so the session logs, `.private-words` and the paths
 * shortened in the output are the same wherever the export runs.
 */
const projectRoot = mainCheckout();

function mainCheckout(): string {
  try {
    const common = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], {
      cwd: root,
      encoding: 'utf8',
    }).trim();
    return dirname(common);
  } catch {
    return root;
  }
}
const home = homedir();
/** The home folder as Claude Code encodes it in log folder names (`-Users-name-`). */
const encodedHome = home.replace(/[^A-Za-z0-9]/g, '-');

/** The local part of the git email, which can turn up on its own (e.g. in a search). */
function emailUser(): string {
  try {
    const email = execFileSync('git', ['config', 'user.email'], { cwd: root, encoding: 'utf8' }).trim();
    return email.split('@')[0] ?? '';
  } catch {
    return '';
  }
}
/**
 * Extra words to remove, one per line, from `.private-words` at the project
 * root (git-ignored, so the list itself is never published). Use it for
 * account IDs and other details that turn up in commands or URLs. Lines
 * starting with `#` are comments.
 */
function localPrivateWords(): string[] {
  const file = join(projectRoot, '.private-words');
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
}
/** The git author name with spaces removed, lower case. */
function gitUserName(): string {
  try {
    return execFileSync('git', ['config', 'user.name'], { cwd: root, encoding: 'utf8' }).replace(/\s+/g, '').toLowerCase();
  } catch {
    return '';
  }
}

/** Whether two strings share a run of at least `min` letters (case ignored). */
function sharesRun(a: string, b: string, min = 4): boolean {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  for (let i = 0; i + min <= x.length; i++) if (y.includes(x.slice(i, i + min))) return true;
  return false;
}

/**
 * Home folder names in the logs that aren't the real one but look like the
 * developer's name: a mistyped or shortened home path such as `/Users/<typo>`.
 * They are removed everywhere, not only in paths, so a later command quoting
 * one (say, a search for it) doesn't publish it.
 */
export function nameLikeHomes(texts: string[]): string[] {
  const refs = [basename(home), emailUser(), gitUserName()].filter((r) => r.length >= 4);
  const found = new Set<string>();
  for (const text of texts) {
    for (const [, name] of text.matchAll(/\/Users\/([A-Za-z0-9][A-Za-z0-9._-]*)/g)) {
      if (name && name.length >= 4 && name !== basename(home) && refs.some((r) => sharesRun(name, r))) found.add(name);
    }
  }
  return [...found];
}

let privateWords: string[] = [];
/** Sets the words `redact` removes, plus any found in the logs (see `nameLikeHomes`). */
function setPrivateWords(extra: string[]) {
  // Longest first, so a full ID is replaced before a fragment of it.
  privateWords = [...new Set([emailUser(), basename(home), ...localPrivateWords(), ...extra])]
    .filter((w) => w.length >= 4)
    .sort((a, b) => b.length - a.length);
}
setPrivateWords([]);

/** Tool calls that only drive the app's own UI and say nothing about the build. */
const HIDDEN_TOOLS = new Set(['mcp__ccd_turn__update_plan', 'mcp__ccd_turn__wrap_up', 'ToolSearch']);

/** The text the app sends when its Commit button is clicked. */
const APP_COMMIT = 'Commit the working tree changes with a sensible message.';

/**
 * Words a quick reply is made of ("Yes, commit and push", "Looks good"). A
 * short prompt using only these approves the next step rather than steering
 * the game, so it's grouped instead of shown in full.
 */
const QUICK_WORDS = new Set(
  `yes yeah yep yup ok okay sure please go ahead do it that this them those both all and then now too also
   commit merge push tag tags ship release deploy pr continue carry on proceed keep going approve approved
   looks look feels good great fine perfect nice thanks thank you lgtm sounds into to the main branch
   just not yet hold off no nope later changes signed in done`
    .split(/\s+/)
    .filter(Boolean),
);

interface Block {
  type: string;
  text?: string;
  name?: string;
  id?: string;
  input?: Record<string, unknown>;
  tool_use_id?: string;
  content?: unknown;
}

interface Entry {
  type: string;
  uuid?: string;
  timestamp?: string;
  isSidechain?: boolean;
  isMeta?: boolean;
  isCompactSummary?: boolean;
  message?: { content: string | Block[] };
  attachment?: { type: string; prompt?: string };
}

/** Removes private details. Run on every string that reaches the output. */
export function redact(text: string): string {
  let out = text;
  for (const word of privateWords) out = out.replaceAll(word, '[removed]');
  return out
    .replaceAll(encodedHome, '-~')
    .replace(/[A-Za-z0-9._%+-]+@(?!anthropic\.com)[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email removed]')
    .replaceAll(home, '~')
    // Any other home folder, such as a mistyped or shortened one (`/Users/me`), which can still be close to a name.
    .replace(/\/Users\/(?!Shared\b)[A-Za-z0-9][A-Za-z0-9._-]*/g, '/Users/[removed]')
    .replace(/~\/Library\/Application Support\/Claude\/scratch-workspaces\/[^\s"'`)]*/g, '<scratch folder>')
    .replace(/\/private\/tmp\/claude-\d+\/[^\s"'`)]*/g, '<temp file>')
    // Upper-case UUIDs are device, ad or tracking IDs (e.g. from a browser's cookies), never session IDs.
    .replace(/\b[0-9A-F]{8}(?:-[0-9A-F]{4}){3}-[0-9A-F]{12}\b/g, '[id]')
    // One-time sign-in codes (e.g. GitHub's device codes). Long expired, but no need to publish them.
    .replace(/\b(?=[A-Z0-9]{0,3}\d)(?=[A-Z0-9]{0,3}[A-Z])[A-Z0-9]{4}-[A-Z0-9]{4}\b/g, '[code removed]')
    // L-Ink handshake codes (version byte 1, so they start "AQ"): one-time, but they hold this device's local address.
    .replace(/\bAQ[A-Za-z0-9_-]{60,}/g, '[handshake code removed]');
}

/** Strips the app's injected context, leaving only what the person typed. */
function userText(raw: string): string {
  return raw
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '')
    .replace(/<task-notification>[\s\S]*?<\/task-notification>/g, '')
    .replace(/<preview-annotation-context>[\s\S]*?<\/preview-annotation-context>/g, '')
    .replace(/\[Image: source: [^\]]*\]/g, '')
    .replace(/<command-[a-z]+>[\s\S]*?<\/command-[a-z]+>/g, '')
    .replace(/<local-command-[a-z]+>[\s\S]*?<\/local-command-[a-z]+>/g, '')
    // Shell commands typed with `!`, and their output.
    .replace(/<bash-(?:input|stdout|stderr)>[\s\S]*?<\/bash-(?:input|stdout|stderr)>/g, '')
    .replace(/<\/?pasted_content[^>]*>/g, '')
    .trim();
}

/**
 * What a user message is:
 * - `typed`: the developer's own words, kept as they are.
 * - `quick`: a button click or short approval ("Push both"), grouped.
 * - `brief`: the task another session handed this one (written by Claude), folded.
 * - `app`: written by the app, not the developer (session events, subagent
 *   messages, interruptions), left out.
 */
export type PromptKind = 'typed' | 'quick' | 'brief' | 'app';

export function promptKind(text: string, buttons: ReadonlySet<string> = new Set()): PromptKind {
  if (/^<(?:side-sessions-event|agent-message|task-notification)\b/.test(text)) return 'app';
  if (/^\[Request interrupted/.test(text)) return 'app';
  if (/^(?:Task|Background) \(from the session that started this one\):/.test(text)) return 'brief';
  if (text === APP_COMMIT || buttons.has(text.toLowerCase())) return 'quick';
  const words = text
    .toLowerCase()
    .replace(/[^a-z\s]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  return words.length > 0 && words.length <= 8 && words.every((w) => QUICK_WORDS.has(w)) ? 'quick' : 'typed';
}

function quote(text: string): string {
  return text
    .split('\n')
    .map((line) => (line ? `> ${line}` : '>'))
    .join('\n');
}

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

interface Turn {
  prompt?: { text: string; note: string; kind: PromptKind };
  /** Plans, questions and notes, in order. */
  items: string[];
  /** Claude's last message in the turn: its answer. */
  answer: string;
  files: Set<string>;
  commands: number;
  otherTools: number;
}

function newTurn(prompt?: Turn['prompt']): Turn {
  return { prompt, items: [], answer: '', files: new Set(), commands: 0, otherTools: 0 };
}

function toolSummary(turn: Turn): string {
  const parts: string[] = [];
  if (turn.files.size) parts.push(`changed ${plural(turn.files.size, 'file')}`);
  if (turn.commands) parts.push(`ran ${plural(turn.commands, 'command')}`);
  if (turn.otherTools) parts.push(`made ${plural(turn.otherTools, 'other tool call')}`);
  if (!parts.length) return '';
  const text = parts.join(', ');
  return `*Claude ${text}.*\n`;
}

function parseEntries(lines: string[]): Entry[] {
  const entries: Entry[] = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      entries.push(JSON.parse(line) as Entry);
    } catch {
      // Skip a half-written last line.
    }
  }
  return entries;
}

/** When a session log starts, and every entry id in it (to spot forks). */
export function sessionInfo(lines: string[]): { first: string; ids: Set<string> } {
  let first = '';
  const ids = new Set<string>();
  for (const e of parseEntries(lines)) {
    if (e.uuid) ids.add(e.uuid);
    if (!first && !e.isSidechain && e.timestamp && (e.type === 'user' || e.type === 'assistant')) first = e.timestamp;
  }
  return { first, ids };
}

export interface RenderOptions {
  /** Entry ids already shown in the session this one was forked from. */
  skip?: ReadonlySet<string>;
  /** That session's file name, linked at the top. */
  parent?: string;
}

/**
 * Renders one session log as Markdown, keeping the conversation: the
 * developer's own words in full, Claude's plans, questions and the last
 * message of each turn. Quick replies are grouped into one line, and tool
 * calls become a count.
 */
export function renderSession(
  lines: string[],
  title: string,
  options: RenderOptions = {},
): { markdown: string; date: string } {
  const entries = parseEntries(lines);
  const skip = options.skip ?? new Set<string>();

  // Answers to AskUserQuestion live in the tool result that follows the call.
  const results = new Map<string, string>();
  for (const e of entries) {
    if (e.type !== 'user' || !Array.isArray(e.message?.content)) continue;
    for (const b of e.message.content) {
      if (b.type === 'tool_result' && b.tool_use_id) results.set(b.tool_use_id, resultText(b.content));
    }
  }

  const out: string[] = [];
  /** Button labels Claude has offered so far, lower case. */
  const buttons = new Set<string>();
  let quick: string[] = [];
  let first = '';
  let typed = 0;
  let quickCount = 0;
  let turn = newTurn();

  const flushQuick = () => {
    if (!quick.length) return;
    out.push(`*${quick.length === 1 ? 'Quick reply' : 'Quick replies'}: ${quick.join(' → ')}*\n`);
    quick = [];
  };

  const closeTurn = () => {
    const { prompt } = turn;
    if (prompt?.kind === 'quick') {
      quick.push(`“${prompt.text === APP_COMMIT ? 'Commit' : prompt.text}”`);
      if (turn.items.length) {
        flushQuick();
        out.push(...turn.items);
      }
      return;
    }
    if (!prompt && !turn.items.length && !turn.answer) return;
    flushQuick();
    if (prompt?.kind === 'brief') {
      out.push(
        `<details><summary><strong>📨 Task handed over by the session that started this one</strong></summary>\n\n${prompt.text}\n\n</details>\n`,
      );
    } else if (prompt) {
      out.push(`## 🧑 ${prompt.note || 'Prompt'}\n\n${quote(prompt.text)}\n`);
    }
    out.push(...turn.items);
    const tools = toolSummary(turn);
    if (tools) out.push(tools);
    if (turn.answer) out.push(`### 🤖 Claude\n\n${turn.answer}\n`);
  };

  const startTurn = (text: string, note = '') => {
    const kind = promptKind(text, buttons);
    if (kind === 'app') return;
    closeTurn();
    if (kind === 'typed') typed++;
    if (kind === 'quick') quickCount++;
    turn = newTurn({ text, note, kind });
  };

  for (const e of entries) {
    if (e.isSidechain) continue;
    if (!first && e.timestamp && (e.type === 'user' || e.type === 'assistant')) first = e.timestamp;
    if (e.uuid && skip.has(e.uuid)) continue;

    if (e.type === 'attachment' && e.attachment?.type === 'queued_command' && e.attachment.prompt) {
      const text = userText(e.attachment.prompt);
      if (text) startTurn(text, 'Sent while Claude was working');
      continue;
    }

    if (e.type === 'user' && !e.isMeta && e.message) {
      if (e.isCompactSummary) {
        turn.items.push(
          '---\n\n*The conversation grew too long here, so Claude Code summarized the earlier part and carried on from the summary.*\n\n---\n',
        );
        continue;
      }
      const content = e.message.content;
      if (typeof content === 'string') {
        const text = userText(content);
        if (text) startTurn(text);
        continue;
      }
      const hasImage = content.some((b) => b.type === 'image');
      const text = userText(
        content
          .filter((b) => b.type === 'text')
          .map((b) => b.text ?? '')
          .join('\n'),
      );
      if (text || hasImage) {
        startTurn(text || '(no text)', hasImage ? 'Prompt, with an annotated screenshot of the game' : '');
      }
      continue;
    }

    if (e.type === 'assistant' && Array.isArray(e.message?.content)) {
      for (const b of e.message.content) {
        if (b.type === 'text' && b.text?.trim()) {
          turn.answer = b.text.trim();
        } else if (b.type === 'tool_use') {
          const input = b.input ?? {};
          if (b.name === 'mcp__ccd_turn__wrap_up' && Array.isArray(input.actions)) {
            for (const a of input.actions as { label?: string }[]) if (a.label) buttons.add(a.label.toLowerCase());
          }
          if (HIDDEN_TOOLS.has(b.name ?? '')) continue;
          if (b.name === 'ExitPlanMode' && input.plan) {
            turn.items.push(
              `<details><summary><strong>📋 Plan for approval</strong></summary>\n\n${String(input.plan)}\n\n</details>\n`,
            );
          } else if (b.name === 'AskUserQuestion' && Array.isArray(input.questions)) {
            const qs = (input.questions as { question: string; options: { label: string }[] }[])
              .map((q) => `- ${q.question}\n${q.options.map((o) => `  - ${o.label}`).join('\n')}`)
              .join('\n');
            const answer = b.id ? results.get(b.id) : '';
            turn.items.push(`### ❓ Claude asked\n\n${qs}\n\n**Answer:** ${quote(answer || '(none)').slice(2)}\n`);
          } else if (b.name === 'Edit' || b.name === 'Write' || b.name === 'NotebookEdit') {
            turn.files.add(String(input.file_path ?? input.notebook_path ?? ''));
          } else if (b.name === 'Bash') {
            turn.commands++;
          } else {
            turn.otherTools++;
          }
        }
      }
    }
  }
  closeTurn();
  flushQuick();

  const date = (first || new Date().toISOString()).slice(0, 10);
  const header = [
    `# ${title}`,
    '',
    `Claude Code session started ${date}. ${plural(typed, 'prompt')}${quickCount ? `, ${plural(quickCount, 'quick reply', 'quick replies')}` : ''}.`,
    '',
    ...(options.parent
      ? [`Forked from [${options.parent.replace(/\.md$/, '')}](${options.parent}), which has the conversation before this point.`, '']
      : []),
    'Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.',
    '',
    '---',
    '',
  ];
  return { markdown: redact([...header, ...out].join('\n')), date };
}

function resultText(content: unknown): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map((c: Block) => (c.type === 'text' ? (c.text ?? '') : '')).join('\n');
  }
  return '';
}

function slug(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 50) || 'session'
  );
}

function sessionTitle(file: string): string {
  const meta = join(file.replace(/\.jsonl$/, ''), 'custom-title.json');
  if (existsSync(meta)) {
    try {
      const t = (JSON.parse(readFileSync(meta, 'utf8')) as { customTitle?: string }).customTitle;
      if (t) return t;
    } catch {
      // Fall through to the default.
    }
  }
  return `Session ${basename(file, '.jsonl').slice(0, 8)}`;
}

function defaultLogs(): string[] {
  const dir = join(home, '.claude/projects', projectRoot.replace(/[^A-Za-z0-9]/g, '-'));
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.jsonl'))
    .map((f) => join(dir, f));
}

function main() {
  const files = process.argv.slice(2).length ? process.argv.slice(2) : defaultLogs();
  if (!files.length) {
    console.error('No session logs found. Pass .jsonl paths as arguments.');
    process.exit(1);
  }
  mkdirSync(outDir, { recursive: true });
  // Look for name-like home folders in every log, not only the ones exported,
  // so a session that quotes one found elsewhere is covered too.
  const logs = new Map([...new Set([...defaultLogs(), ...files])].map((f) => [f, readFileSync(f, 'utf8')]));
  setPrivateWords(nameLikeHomes([...logs.values()]));

  // A forked session's log starts with a copy of its parent's. Show only
  // what's new, and link the parent.
  const info = new Map([...logs].map(([f, text]) => [f, sessionInfo(text.split('\n'))]));
  const outName = (file: string) =>
    `${(info.get(file)?.first || new Date().toISOString()).slice(0, 10)}-${slug(sessionTitle(file))}-${basename(file, '.jsonl').slice(0, 8)}.md`;

  for (const file of files) {
    const title = sessionTitle(file);
    const own = info.get(file) ?? { first: '', ids: new Set<string>() };
    const skip = new Set<string>();
    let parent = '';
    let most = 0;
    for (const [other, o] of info) {
      if (other === file || !o.first || !own.first) continue;
      // A fork copies its parent's timestamps too, so on a tie the shorter log came first.
      if (o.first > own.first || (o.first === own.first && o.ids.size >= own.ids.size)) continue;
      let shared = 0;
      for (const id of own.ids) {
        if (o.ids.has(id)) {
          skip.add(id);
          shared++;
        }
      }
      if (shared > most) {
        most = shared;
        parent = outName(other);
      }
    }
    const { markdown, date } = renderSession((logs.get(file) ?? '').split('\n'), title, { skip, parent });
    const name = `${date}-${slug(title)}-${basename(file, '.jsonl').slice(0, 8)}.md`;
    writeFileSync(join(outDir, name), markdown);
    console.log(`Wrote docs/transcripts/${name} (${Math.round(markdown.length / 1024)} KB)`);
  }

  const sessions = readdirSync(outDir)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .sort();
  const index = [
    '# How Inky Keys was built',
    '',
    'Inky Keys was written almost entirely by Claude (an AI coding assistant) in Claude Code, from my direction. These are the conversations, in order, so you can see what I asked for, what Claude planned and did, and how the game changed after playtesting.',
    '',
    'Each file is exported from the session log with `npm run transcript` (see `scripts/export-transcript.ts`). Every prompt I typed is kept word for word, with Claude’s plans, questions and the answer it gave each time. Quick replies (buttons like “Push both”) are grouped into one line, tool calls are only counted, and private details are removed.',
    '',
    ...sessions.map((f) => `- [${f.replace(/\.md$/, '')}](${f})`),
    '',
  ];
  writeFileSync(join(outDir, 'README.md'), index.join('\n'));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
