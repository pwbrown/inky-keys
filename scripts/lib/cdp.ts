/**
 * Headless Chrome over the Chrome DevTools Protocol, for the scripts that
 * drive the game in a real browser (snapshots.ts, beginner/career.ts).
 * Needs Google Chrome or Chromium (set CHROME_PATH if it isn't found) and
 * Node 22+ (for the built-in WebSocket). Nothing here touches the network
 * beyond localhost: the browser can't resolve any other host name, and it
 * takes a debugging port the OS picks, so nothing else can guess it.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function findChrome(): string {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  const found = candidates.find((path) => path && existsSync(path));
  if (!found) throw new Error('Chrome not found: set CHROME_PATH');
  return found;
}

export interface Browser {
  send(method: string, params?: Record<string, unknown>): Promise<Record<string, unknown>>;
  evaluate(expression: string): Promise<unknown>;
  /** Press and release one key (a character, or Enter, Escape, Tab, Backspace). */
  press(key: string): Promise<void>;
  /**
   * Clicks the first visible, enabled button (else list item or label) whose
   * text contains `label`. `label` may list alternatives as "A|B" (first match
   * wins); "[data-id=…]" picks an element by selector. Returns whether it found one.
   */
  click(label: string): Promise<boolean>;
  /** A PNG screenshot of the page. */
  screenshot(): Promise<Buffer>;
  close(): Promise<void>;
}

export interface LaunchOptions {
  width: number;
  height: number;
  /** A profile folder to keep (a new, empty one is made and removed when left out). */
  profile?: string;
  /** Profile folder prefix for the temporary profile. */
  name?: string;
  /** How long one DevTools call may take before it fails (default 60 s). */
  timeoutMs?: number;
}

const SPECIAL_KEYS: Record<string, number> = { Enter: 13, Escape: 27, Tab: 9, Backspace: 8 };

export async function launchChrome(options: LaunchOptions): Promise<Browser> {
  const temporary = !options.profile;
  const profile = options.profile ?? mkdtempSync(join(tmpdir(), `${options.name ?? 'inkling-cdp'}-`));
  const timeoutMs = options.timeoutMs ?? 60000;
  const portFile = join(profile, 'DevToolsActivePort');
  rmSync(portFile, { force: true });
  const chrome = spawn(findChrome(), [
    // Port 0: Chrome picks a free port and writes it to DevToolsActivePort in the profile.
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    // Only localhost resolves, so a stray click or another program can't take the tab onto the web.
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1',
    `--window-size=${options.width},${options.height}`, '--hide-scrollbars', '--mute-audio',
    // Keep the game's clock running at full rate while headless.
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    'about:blank',
  ], { stdio: 'ignore' });

  let pageSocketUrl = '';
  for (let i = 0; i < 50 && !pageSocketUrl; i++) {
    try {
      const debugPort = Number(readFileSync(portFile, 'utf8').split('\n')[0]);
      if (!debugPort) throw new Error('no port yet');
      const targets = (await (await fetch(`http://127.0.0.1:${debugPort}/json`)).json()) as { type: string; webSocketDebuggerUrl: string }[];
      pageSocketUrl = targets.find((t) => t.type === 'page')?.webSocketDebuggerUrl ?? '';
    } catch {
      await sleep(200);
    }
  }
  if (!pageSocketUrl) {
    chrome.kill();
    throw new Error('Could not connect to Chrome');
  }

  const socket = new WebSocket(pageSocketUrl);
  await new Promise((resolve) => socket.addEventListener('open', resolve));
  let nextId = 0;
  let closed = false;
  const pending = new Map<number, { resolve: (result: Record<string, unknown>) => void; reject: (error: Error) => void }>();
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(String(event.data)) as { id?: number; result?: Record<string, unknown> };
    if (message.id !== undefined) {
      pending.get(message.id)?.resolve(message.result ?? {});
      pending.delete(message.id);
    }
  });
  // The tab went away (closed, crashed, or replaced): fail every waiting call instead of hanging.
  socket.addEventListener('close', () => {
    closed = true;
    for (const { reject } of pending.values()) reject(new Error('Chrome tab connection closed'));
    pending.clear();
  });

  function send(method: string, params: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
    if (closed) return Promise.reject(new Error('Chrome tab connection closed'));
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`${method} timed out after ${timeoutMs / 1000} s`));
      }, timeoutMs);
      pending.set(id, {
        resolve: (result) => (clearTimeout(timer), resolve(result)),
        reject: (error) => (clearTimeout(timer), reject(error)),
      });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evaluate(expression: string): Promise<unknown> {
    const reply = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    return (reply.result as { value?: unknown } | undefined)?.value;
  }

  async function press(key: string): Promise<void> {
    const special = key in SPECIAL_KEYS;
    const code = special ? key : key === ' ' ? 'Space' : `Key${key.toUpperCase()}`;
    const base = { key, code, windowsVirtualKeyCode: SPECIAL_KEYS[key] ?? key.toUpperCase().charCodeAt(0) };
    const text = key === 'Enter' ? { text: '\r' } : special ? {} : { text: key };
    await send('Input.dispatchKeyEvent', { type: special ? 'rawKeyDown' : 'keyDown', ...base, ...text });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
  }

  async function click(label: string): Promise<boolean> {
    return (await evaluate(`(() => {
      const options = ${JSON.stringify(label.toLowerCase().split('|'))};
      const find = (sel, q) => [...document.querySelectorAll(sel)].find((e) =>
        e.offsetParent !== null && !e.disabled && e.textContent.trim().toLowerCase().includes(q));
      for (const q of options) {
        const el = q.startsWith('[')
          ? [...document.querySelectorAll(q)].find((e) => e.offsetParent !== null)
          : find('button, a, [role=button]', q) || find('li, label', q);
        if (el) {
          el.click();
          return true;
        }
      }
      return false;
    })()`)) === true;
  }

  async function screenshot(): Promise<Buffer> {
    const { data } = (await send('Page.captureScreenshot', { format: 'png' })) as { data: string };
    return Buffer.from(data, 'base64');
  }

  await send('Emulation.setDeviceMetricsOverride', { width: options.width, height: options.height, deviceScaleFactor: 1, mobile: false });

  return {
    send,
    evaluate,
    press,
    click,
    screenshot,
    async close() {
      socket.close();
      chrome.kill();
      await sleep(500);
      if (temporary) rmSync(profile, { recursive: true, force: true });
    },
  };
}
