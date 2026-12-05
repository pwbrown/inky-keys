/**
 * Headless Chrome over the Chrome DevTools Protocol, for the scripts that
 * drive the game in a real browser (snapshots.ts, beginner/career.ts).
 * Needs Google Chrome or Chromium (set CHROME_PATH if it isn't found) and
 * Node 22+ (for the built-in WebSocket). Nothing here touches the network
 * beyond localhost.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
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
}

const SPECIAL_KEYS: Record<string, number> = { Enter: 13, Escape: 27, Tab: 9, Backspace: 8 };

export async function launchChrome(options: LaunchOptions): Promise<Browser> {
  const temporary = !options.profile;
  const profile = options.profile ?? mkdtempSync(join(tmpdir(), `${options.name ?? 'inkling-cdp'}-`));
  const debugPort = 9400 + Math.floor(Math.random() * 400);
  const chrome = spawn(findChrome(), [
    '--headless=new', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`,
    `--window-size=${options.width},${options.height}`, '--hide-scrollbars', '--mute-audio',
    // Keep the game's clock running at full rate while headless.
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    'about:blank',
  ], { stdio: 'ignore' });

  let pageSocketUrl = '';
  for (let i = 0; i < 50 && !pageSocketUrl; i++) {
    try {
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
  const pending = new Map<number, (result: Record<string, unknown>) => void>();
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(String(event.data)) as { id?: number; result?: Record<string, unknown> };
    if (message.id !== undefined) {
      pending.get(message.id)?.(message.result ?? {});
      pending.delete(message.id);
    }
  });

  function send(method: string, params: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
    const id = ++nextId;
    return new Promise((resolve) => {
      pending.set(id, resolve);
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
