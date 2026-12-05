/**
 * A simulated beginner's hands (see docs/beginner-study/README.md): who
 * presses which key, and how long they take to find it. Pure, so it runs in
 * Node for tests and in the page for the career driver (bot.ts).
 *
 * Each key has a skill that grows with practice by the power law of
 * practice: s = 1 − (1 − s0)·(1 + n/N)^(−α), where n is how often the key has
 * been pressed. Overall familiarity with the keyboard grows the same way from
 * all presses. Skill sets how long a key takes to find and how often a wrong
 * key (usually a physical neighbour) gets pressed instead.
 */
import type { KeyboardLayout } from '../../src/content/layouts/types.ts';
import { mulberry32 } from '../../src/core/rng.ts';

export interface Persona {
  id: string;
  label: string;
  /** Skill on a key never pressed before (0..1). */
  s0: number;
  /** Presses for a key to be about a third of the way to fluent (the N above). */
  practiceScale: number;
  /** How fast practice pays off (the α above). */
  alpha: number;
  /** Time to find a key with no skill, and with full skill (ms). */
  slowestMs: number;
  fastestMs: number;
  /** Chance of a wrong key with no skill, and the floor that never goes away. */
  errorRate: number;
  errorFloor: number;
  /** Extra hunting time the first few times a key comes up (ms). */
  newKeyMs: number;
  /** Reading speed on screens and cards (words per minute). */
  readWpm: number;
  /** Game overs in a row before they'd call a grown-up over. */
  patience: number;
  /** Minutes of play in one sitting, then a break (the page is reloaded). */
  sessionMinutes: number;
  /** How much more error-prone they get by the end of a sitting (0.3 = 30%). */
  fatigue: number;
  /** Whether they say yes when the game suggests something new. */
  acceptsSuggestions: boolean;
}

/** "Easily prone to mistakes in the beginning, learns at an average rate." */
const AVERAGE: Persona = {
  id: 'average',
  label: 'Average learner, never typed before',
  s0: 0.02,
  practiceScale: 150,
  alpha: 0.5,
  slowestMs: 1600,
  fastestMs: 180,
  errorRate: 0.35,
  errorFloor: 0.02,
  newKeyMs: 1500,
  readWpm: 120,
  patience: 4,
  sessionMinutes: 25,
  fatigue: 0.3,
  acceptsSuggestions: false,
};

export const PERSONAS: Readonly<Record<string, Persona>> = {
  average: AVERAGE,
  slow: { ...AVERAGE, id: 'slow', label: 'Slow learner', practiceScale: 300, alpha: 0.4, slowestMs: 2000, errorRate: 0.45, newKeyMs: 2200, patience: 3 },
  quick: { ...AVERAGE, id: 'quick', label: 'Quick learner', practiceScale: 80, alpha: 0.6, slowestMs: 1400, errorRate: 0.25, newKeyMs: 1000, patience: 6, acceptsSuggestions: true },
  kid: { ...AVERAGE, id: 'kid', label: 'Seven-year-old, never typed before', slowestMs: 2200, newKeyMs: 2000, readWpm: 60, sessionMinutes: 15, fatigue: 0.5, patience: 3 },
};

export interface Press {
  /** The character actually typed (the wanted one, or a slip). */
  char: string;
  /** Time spent finding the key before pressing it (ms). */
  delayMs: number;
  /** Whether it was a slip. */
  wrong: boolean;
}

/** What survives a break between sittings. */
export interface TypistState {
  presses: Record<string, number>;
  total: number;
  draws: number;
}

/** Physical neighbours of each key's base character, from the layout's rows. */
export function neighbours(layout: KeyboardLayout): Map<string, string[]> {
  const placed: { char: string; row: number; x: number }[] = [];
  layout.rows.forEach((row, r) => {
    let x = r * 0.25;
    for (const key of row) {
      const width = key.width ?? 1;
      if (key.base.length === 1 && key.base !== ' ') placed.push({ char: key.base, row: r, x: x + width / 2 });
      x += width;
    }
  });
  const map = new Map<string, string[]>();
  for (const a of placed) {
    const near = placed.filter((b) => b !== a && Math.abs(b.row - a.row) <= 1 && Math.abs(b.x - a.x) <= (b.row === a.row ? 1.01 : 0.9));
    map.set(a.char, near.map((b) => b.char));
  }
  return map;
}

export class Typist {
  private readonly random: () => number;
  private readonly near: Map<string, string[]>;
  private presses: Record<string, number>;
  private total: number;
  private draws: number;
  /** Minutes into the current sitting, set by the driver. */
  sittingMinutes = 0;

  readonly persona: Persona;
  readonly seed: number;

  constructor(persona: Persona, layout: KeyboardLayout, seed: number, state?: TypistState) {
    this.persona = persona;
    this.seed = seed;
    this.near = neighbours(layout);
    this.presses = { ...(state?.presses ?? {}) };
    this.total = state?.total ?? 0;
    this.draws = 0;
    this.random = mulberry32(seed);
    // Pick up the same random sequence where the last sitting left off.
    for (let i = 0; i < (state?.draws ?? 0); i++) this.rand();
  }

  private rand(): number {
    this.draws++;
    return this.random();
  }

  /** Skill on one key, 0..1, from practice alone. */
  keySkill(char: string): number {
    return this.curve(this.presses[keyOf(char)] ?? 0);
  }

  /** Familiarity with the keyboard as a whole, 0..1. */
  familiarity(): number {
    return this.curve(this.total / 8);
  }

  private curve(n: number): number {
    const { s0, practiceScale, alpha } = this.persona;
    return 1 - (1 - s0) * Math.pow(1 + n / practiceScale, -alpha);
  }

  /** How well they type `char` right now: mostly that key's practice, partly the keyboard as a whole. */
  skill(char: string): number {
    return 0.75 * this.keySkill(char) + 0.25 * this.familiarity();
  }

  /** Decide the next press when `wanted` is the character the game is waiting for. */
  press(wanted: string, startOfWord = false): Press {
    const p = this.persona;
    const skill = this.skill(wanted);
    const practised = this.presses[keyOf(wanted)] ?? 0;
    const noise = Math.exp((this.rand() + this.rand() + this.rand() - 1.5) * 0.4);
    let delayMs = (p.fastestMs + (p.slowestMs - p.fastestMs) * Math.pow(1 - skill, 1.3)) * noise;
    if (practised < 3) delayMs += p.newKeyMs * (1 - practised / 3);
    if (startOfWord) delayMs += 300 * (1 - skill);
    if (wanted !== wanted.toLowerCase()) delayMs += 400 * (1 - this.familiarity());
    const tired = 1 + p.fatigue * Math.min(1, this.sittingMinutes / Math.max(1, p.sessionMinutes));
    const slip = Math.min(0.9, (p.errorRate * (1 - skill) + p.errorFloor) * tired);
    let char = wanted;
    let wrong = false;
    if (this.rand() < slip) {
      const options = this.near.get(keyOf(wanted)) ?? [];
      const pick = options.length && this.rand() < 0.85 ? options[Math.floor(this.rand() * options.length)] : undefined;
      char = pick ?? (wanted === ' ' ? 'n' : ' ');
      wrong = char !== wanted;
    }
    // Hunting for the key counts as practice either way.
    this.presses[keyOf(wanted)] = practised + 1;
    this.total++;
    return { char, delayMs, wrong };
  }

  /** Practice so far, for the log and for the next sitting. */
  state(): TypistState {
    return { presses: { ...this.presses }, total: this.total, draws: this.draws };
  }

  /** The keys pressed so far and their skill, rounded, for the log. */
  skills(): Record<string, number> {
    return Object.fromEntries(Object.keys(this.presses).sort().map((k) => [k, Math.round(this.keySkill(k) * 100) / 100]));
  }

  /** About how fast they'd type plain words now (words per minute, 5 characters a word). */
  wpm(keys: readonly string[]): number {
    const chars = keys.filter((k) => k.length === 1);
    if (!chars.length) return 0;
    const p = this.persona;
    const ms = chars.reduce((sum, k) => sum + p.fastestMs + (p.slowestMs - p.fastestMs) * Math.pow(1 - this.skill(k), 1.3), 0) / chars.length;
    return Math.round((60000 / ms / 5) * 10) / 10;
  }

  /** Reading time for a screen with this many words (ms). */
  readMs(words: number): number {
    return Math.max(1200, (words / this.persona.readWpm) * 60000);
  }
}

/** Practice is per physical key: capitals count toward their letter. */
function keyOf(char: string): string {
  return char.toLowerCase();
}
