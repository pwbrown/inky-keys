/**
 * Holiday looks (docs/HOLIDAYS.md): which look the page, the creatures and the
 * words wear on a date. By the player's local date, like the Daily Page.
 *
 * Every date gets one look from three layers in `GAME_CONFIG.seasons.calendar`:
 * a season always applies, a holiday covers it, and a one-day day covers both.
 * Two exceptions: on a holiday's own date the holiday wins, and a first day of
 * a season gives way to any holiday.
 */
import { GAME_CONFIG } from './config';

export type SeasonLookId = 'spring' | 'summer' | 'autumn' | 'winter';
export type HolidayLookId = 'newYear' | 'valentines' | 'stPatricks' | 'easter' | 'fourthOfJuly' | 'halloween' | 'thanksgiving' | 'christmas';
export type DayLookId =
  | 'handwriting'
  | 'groundhog'
  | 'leapDay'
  | 'grammar'
  | 'firstSpring'
  | 'aprilFools'
  | 'worldBook'
  | 'spaceDay'
  | 'firstSummer'
  | 'typewriter'
  | 'emoji'
  | 'literacy'
  | 'firstAutumn'
  | 'punctuation'
  | 'dictionary'
  | 'firstWinter';
/** Any look on the calendar, built or planned. */
export type LookId = SeasonLookId | HolidayLookId | DayLookId;
export type LookLayer = 'season' | 'holiday' | 'day';

/** A date in any year: month 1–12. */
export interface MonthDay {
  month: number;
  day: number;
}
/** The `nth` `weekday` (0 = Sunday) of `month`, like the fourth Thursday of November. */
export interface NthWeekday {
  month: number;
  weekday: number;
  nth: number;
}
export type LookDate = MonthDay | NthWeekday | 'easter';

export interface CalendarLook {
  id: LookId;
  layer: LookLayer;
  /** The look's own date (holidays and days). A day lasts this one date. */
  date?: LookDate;
  /** A fixed window, inclusive; `to` before `from` wraps the new year. */
  from?: MonthDay;
  to?: MonthDay;
  /** Or a window around `date`. */
  daysBefore?: number;
  daysAfter?: number;
  /** The window never starts before this date (Easter makes way for St. Patrick's Day). */
  notBefore?: MonthDay;
  /** A first day of a season: any holiday covers it. */
  yieldsToHolidays?: boolean;
  /** A US or English holiday: other menu languages see the look underneath. */
  englishOnly?: boolean;
  /** Not built yet: skipped unless asked for. */
  planned?: boolean;
}

export const CALENDAR: readonly CalendarLook[] = GAME_CONFIG.seasons.calendar;
/** The looks the game shows: everything on the calendar that is built. */
export const BUILT_LOOKS: readonly CalendarLook[] = CALENDAR.filter((look) => !look.planned);
export const LOOK_IDS: readonly LookId[] = BUILT_LOOKS.map((look) => look.id);

/** A built look's id (for the `?season=` override and saved values). */
export function isLookId(value: unknown): value is LookId {
  return LOOK_IDS.includes(value as LookId);
}

export function lookLayer(id: LookId): LookLayer {
  return CALENDAR.find((look) => look.id === id)?.layer ?? 'season';
}

/** US Thanksgiving: the fourth Thursday of November, as a local date at midnight. */
export function thanksgivingDate(year: number): Date {
  return nthWeekday(year, { month: 11, weekday: 4, nth: 4 });
}

function nthWeekday(year: number, { month, weekday, nth }: NthWeekday): Date {
  const first = new Date(year, month - 1, 1).getDay();
  return new Date(year, month - 1, 1 + ((weekday - first + 7) % 7) + (nth - 1) * 7);
}

/** Easter Sunday (Gregorian), by the anonymous Gregorian algorithm, as a local date at midnight. */
export function easterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** A fixed date in `year`, or null when that year has none (Feb 29). */
function monthDay(year: number, { month, day }: MonthDay): Date | null {
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 ? date : null;
}

/** A look's own date in `year`, or null. */
function lookDate(year: number, date: LookDate): Date | null {
  if (date === 'easter') return easterDate(year);
  if ('nth' in date) return nthWeekday(year, date);
  return monthDay(year, date);
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Local midnight of `now`'s date. */
function dayOf(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** The window a look starts in `year`, and its own date, or null. */
function windowFrom(look: CalendarLook, year: number): { start: Date; end: Date; own: Date | null } | null {
  const own = look.date ? lookDate(year, look.date) : null;
  if (look.from && look.to) {
    const start = monthDay(year, look.from)!;
    const wraps = look.to.month < look.from.month || (look.to.month === look.from.month && look.to.day < look.from.day);
    const end = monthDay(wraps ? year + 1 : year, look.to)!;
    // A wrapping holiday's own date may fall in the next year (New Year's Day).
    const ownIn = own && own >= start ? own : look.date ? lookDate(year + 1, look.date) : null;
    return { start, end, own: ownIn };
  }
  if (!own) return null;
  let start = addDays(own, -(look.daysBefore ?? 0));
  if (look.notBefore) {
    const floor = monthDay(year, look.notBefore)!;
    if (start < floor) start = floor;
  }
  return { start, end: addDays(own, look.daysAfter ?? 0), own };
}

/** Whether `look` is on at local midnight `today`, and its own date in that window. */
function activeWindow(look: CalendarLook, today: Date): { own: Date | null } | null {
  for (const year of [today.getFullYear() - 1, today.getFullYear()]) {
    const w = windowFrom(look, year);
    if (w && today >= w.start && today <= w.end) return { own: w.own };
  }
  return null;
}

export interface LookOptions {
  /** Which looks may show; English-only holidays are left out for other menu languages. */
  include?: (look: CalendarLook) => boolean;
  /** The calendar to pick from: the built looks unless a test asks for every one. */
  looks?: readonly CalendarLook[];
}

/** The one look `now` wears (with an empty calendar, null). */
export function activeLook(now: Date, { include = () => true, looks = BUILT_LOOKS }: LookOptions = {}): LookId | null {
  const today = dayOf(now);
  const allowed = looks.filter(include);
  let holiday: { look: CalendarLook; own: Date | null } | null = null;
  for (const look of allowed) {
    if (look.layer !== 'holiday') continue;
    const on = activeWindow(look, today);
    if (on) {
      holiday = { look, own: on.own };
      break;
    }
  }
  const day = allowed.find((look) => look.layer === 'day' && look.date && lookDate(today.getFullYear(), look.date)?.getTime() === today.getTime());
  if (day) {
    const holidayWins = holiday && (day.yieldsToHolidays || holiday.own?.getTime() === today.getTime());
    if (!holidayWins) return day.id;
  }
  if (holiday) return holiday.look.id;
  return allowed.find((look) => look.layer === 'season' && activeWindow(look, today))?.id ?? null;
}

/** Every holiday on the calendar, built or planned, in calendar order (January first). */
export const CALENDAR_HOLIDAYS: readonly (CalendarLook & { id: HolidayLookId })[] = CALENDAR.filter(
  (look): look is CalendarLook & { id: HolidayLookId } => look.layer === 'holiday',
);

/** The month (1–12) a holiday belongs to on the sticker book's strip: its own date's. Easter, which moves, sits in April. */
export function holidayMonth(id: HolidayLookId): number {
  const date = CALENDAR.find((look) => look.id === id)?.date;
  if (!date || date === 'easter') return 4;
  return date.month;
}

/** The window `id` is in on `now`'s date, or the next one to start (searching a year ahead), or null. */
export function nextWindow(id: LookId, now: Date): { start: Date; end: Date } | null {
  const look = CALENDAR.find((l) => l.id === id);
  if (!look) return null;
  const today = dayOf(now);
  for (const year of [today.getFullYear() - 1, today.getFullYear(), today.getFullYear() + 1, today.getFullYear() + 2]) {
    const w = windowFrom(look, year);
    if (w && w.end >= today) return { start: w.start, end: w.end };
  }
  return null;
}
