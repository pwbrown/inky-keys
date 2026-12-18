import { describe, expect, it } from 'vitest';
import { BUILT_LOOKS, CALENDAR, activeLook, easterDate, isLookId, lookLayer, thanksgivingDate, type CalendarLook, holidayMonth, nextWindow } from './seasons';

const day = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h);
/** Every look, planned ones too, as docs/HOLIDAYS.md has them. */
const full = (y: number, m: number, d: number, include?: (look: CalendarLook) => boolean) => activeLook(day(y, m, d), { looks: CALENDAR, ...(include ? { include } : {}) });

describe('thanksgivingDate', () => {
  it('is the fourth Thursday of November', () => {
    expect(thanksgivingDate(2026).getDate()).toBe(26);
    expect(thanksgivingDate(2027).getDate()).toBe(25);
    expect(thanksgivingDate(2028).getDate()).toBe(23);
    expect(thanksgivingDate(2029).getDate()).toBe(22);
    expect(thanksgivingDate(2030).getDate()).toBe(28);
    for (let y = 2026; y <= 2040; y++) {
      const d = thanksgivingDate(y);
      expect(d.getDay()).toBe(4);
      expect(d.getMonth()).toBe(10);
      expect(d.getDate()).toBeGreaterThanOrEqual(22);
      expect(d.getDate()).toBeLessThanOrEqual(28);
    }
  });
});

describe('easterDate', () => {
  it('matches known Easter Sundays', () => {
    const known: [number, number, number][] = [
      [2024, 3, 31],
      [2025, 4, 20],
      [2026, 4, 5],
      [2027, 3, 28],
      [2028, 4, 16],
      [2029, 4, 1],
      [2030, 4, 21],
      [2038, 4, 25],
      [2285, 3, 22],
    ];
    for (const [y, m, d] of known) {
      const easter = easterDate(y);
      expect([easter.getMonth() + 1, easter.getDate()], String(y)).toEqual([m, d]);
      expect(easter.getDay()).toBe(0);
    }
  });
});

describe('activeLook: the built looks', () => {
  it('always has a season to fall back on', () => {
    for (let t = day(2027, 1, 1).getTime(); t < day(2029, 1, 1).getTime(); t += 86_400_000) {
      expect(activeLook(new Date(t))).not.toBeNull();
    }
  });

  it('turns the seasons on fixed dates', () => {
    expect(activeLook(day(2027, 3, 19))).toBe('winter');
    expect(activeLook(day(2027, 3, 21))).toBe('spring');
    expect(activeLook(day(2027, 6, 20, 23))).toBe('spring');
    expect(activeLook(day(2027, 6, 22, 0))).toBe('summer');
    expect(activeLook(day(2027, 9, 21))).toBe('summer');
    expect(activeLook(day(2027, 9, 23))).toBe('autumn');
    expect(activeLook(day(2027, 1, 5))).toBe('winter');
    expect(activeLook(day(2028, 2, 29))).toBe('winter');
  });

  it('marks each first day of a season', () => {
    expect(activeLook(day(2027, 3, 20))).toBe('firstSpring');
    expect(activeLook(day(2027, 6, 21))).toBe('firstSummer');
    expect(activeLook(day(2027, 9, 22))).toBe('firstAutumn');
    // Inside Christmas: Christmas wins.
    expect(activeLook(day(2027, 12, 21))).toBe('christmas');
  });

  it('covers two weeks before Thanksgiving through the Sunday after', () => {
    expect(activeLook(day(2026, 11, 11, 23))).toBe('autumn');
    expect(activeLook(day(2026, 11, 12, 0))).toBe('thanksgiving');
    expect(activeLook(day(2026, 11, 26))).toBe('thanksgiving');
    expect(activeLook(day(2026, 11, 29, 23))).toBe('thanksgiving');
    expect(activeLook(day(2026, 11, 30))).toBe('autumn');
    // A late Thanksgiving (Nov 28, 2030) runs into December 1, which stays Thanksgiving.
    expect(activeLook(day(2030, 12, 1))).toBe('thanksgiving');
    expect(activeLook(day(2030, 12, 2))).toBe('christmas');
  });

  it('covers December 1 to 30 for Christmas', () => {
    expect(activeLook(day(2026, 12, 1, 0))).toBe('christmas');
    expect(activeLook(day(2026, 12, 25))).toBe('christmas');
    expect(activeLook(day(2026, 12, 30, 23))).toBe('christmas');
    expect(activeLook(day(2026, 12, 31))).toBe('newYear');
  });

  it('wraps New Year from December 31 to January 4, in every language', () => {
    expect(activeLook(day(2026, 12, 31, 0))).toBe('newYear');
    expect(activeLook(day(2027, 1, 1))).toBe('newYear');
    expect(activeLook(day(2027, 1, 4, 23))).toBe('newYear');
    expect(activeLook(day(2027, 1, 5, 0))).toBe('winter');
    expect(activeLook(day(2027, 1, 1), { include: (look: CalendarLook) => !look.englishOnly })).toBe('newYear');
  });

  it('shows the season under an English-only holiday for other languages', () => {
    const notEnglish = (look: CalendarLook) => !look.englishOnly;
    expect(activeLook(day(2026, 11, 26), { include: notEnglish })).toBe('autumn');
    expect(activeLook(day(2026, 12, 25), { include: notEnglish })).toBe('christmas');
  });

  it('checks ids, and knows each layer', () => {
    expect(isLookId('christmas')).toBe(true);
    expect(isLookId('summer')).toBe(true);
    expect(isLookId('firstWinter')).toBe(true);
    expect(isLookId('easter')).toBe(false); // planned, not built
    expect(isLookId('nope')).toBe(false);
    expect(lookLayer('spring')).toBe('season');
    expect(lookLayer('christmas')).toBe('holiday');
    expect(lookLayer('firstSpring')).toBe('day');
    expect(BUILT_LOOKS.every((look) => !look.planned)).toBe(true);
  });
});

describe('activeLook: the whole calendar (docs/HOLIDAYS.md)', () => {
  it('wraps New Year across the year', () => {
    expect(full(2026, 12, 30)).toBe('christmas');
    expect(full(2026, 12, 31)).toBe('newYear');
    expect(full(2027, 1, 1)).toBe('newYear');
    expect(full(2027, 1, 4)).toBe('newYear');
    expect(full(2027, 1, 5)).toBe('winter');
  });

  it('gives one-day days their date, covering seasons and holidays', () => {
    expect(full(2027, 1, 23)).toBe('handwriting');
    expect(full(2027, 2, 1)).toBe('valentines');
    expect(full(2027, 2, 2)).toBe('groundhog'); // inside Valentine's: the day wins
    expect(full(2027, 2, 14)).toBe('valentines');
    expect(full(2027, 2, 15)).toBe('winter');
    expect(full(2028, 2, 29)).toBe('leapDay');
    expect(full(2027, 3, 1)).toBe('winter'); // no Leap Day spilling into March
    expect(full(2027, 3, 4)).toBe('grammar');
    expect(full(2027, 5, 4)).toBe('spaceDay');
    expect(full(2027, 10, 16)).toBe('dictionary'); // inside Halloween: the day wins
    expect(full(2027, 10, 31)).toBe('halloween');
    expect(full(2027, 11, 1)).toBe('halloween');
    expect(full(2027, 11, 2)).toBe('autumn');
  });

  it('runs Easter from 14 days before to Easter Monday, after St. Patrick\'s Day', () => {
    // 2027: Easter Mar 28 would start Mar 14; St. Patrick's Day holds it to Mar 18.
    expect(full(2027, 3, 10)).toBe('stPatricks');
    expect(full(2027, 3, 17)).toBe('stPatricks');
    expect(full(2027, 3, 18)).toBe('easter');
    expect(full(2027, 3, 20)).toBe('easter'); // first day of spring gives way
    expect(full(2027, 3, 29)).toBe('easter');
    expect(full(2027, 3, 30)).toBe('spring');
    // 2028: Apr 2 – Apr 17.
    expect(full(2028, 4, 1)).toBe('aprilFools');
    expect(full(2028, 4, 2)).toBe('easter');
    expect(full(2028, 4, 17)).toBe('easter');
    expect(full(2028, 4, 18)).toBe('spring');
    // 2029: Easter Sunday is April Fools' Day, and Easter wins its own date.
    expect(full(2029, 4, 1)).toBe('easter');
    expect(full(2029, 3, 18)).toBe('easter');
    expect(full(2029, 4, 2)).toBe('easter');
    expect(full(2029, 4, 3)).toBe('spring');
    // 2030: Apr 7 – Apr 22.
    expect(full(2030, 4, 6)).toBe('spring');
    expect(full(2030, 4, 22)).toBe('easter');
    // 2038: Easter Apr 25 puts World Book Day in its window, and the day wins.
    expect(full(2038, 4, 23)).toBe('worldBook');
  });

  it('keeps the summer holidays', () => {
    expect(full(2027, 6, 21)).toBe('firstSummer');
    expect(full(2027, 6, 23)).toBe('typewriter');
    expect(full(2027, 6, 26)).toBe('summer');
    expect(full(2027, 6, 27)).toBe('fourthOfJuly');
    expect(full(2027, 7, 5)).toBe('fourthOfJuly');
    expect(full(2027, 7, 6)).toBe('summer');
    expect(full(2027, 7, 17)).toBe('emoji');
  });

  it('matches the Thanksgiving windows in the plan', () => {
    const windows: [number, number, number, number, number][] = [
      [2027, 11, 11, 11, 28],
      [2028, 11, 9, 11, 26],
      [2029, 11, 8, 11, 25],
      [2030, 11, 14, 12, 1],
    ];
    for (const [y, fm, fd, tm, td] of windows) {
      expect(full(y, fm, fd - 1)).not.toBe('thanksgiving');
      expect(full(y, fm, fd)).toBe('thanksgiving');
      expect(full(y, tm, td)).toBe('thanksgiving');
      expect(full(y, tm, td + 1)).not.toBe('thanksgiving');
    }
  });

  it('lets holiday windows meet only where the plan says who wins', () => {
    const holidays = CALENDAR.filter((look) => look.layer === 'holiday');
    for (let y = 2026; y <= 2060; y++) {
      for (let t = day(y, 1, 1).getTime(); t < day(y + 1, 1, 1).getTime(); t += 86_400_000) {
        const date = new Date(t);
        const on = holidays.filter((h) => activeLook(date, { looks: [h] }) === h.id);
        // Thanksgiving can run into December 1 (2030), and keeps it.
        if (on.length > 1) expect(on.map((h) => h.id), date.toDateString()).toEqual(['thanksgiving', 'christmas']);
      }
    }
  });
});

describe('next windows and months (milestone 60)', () => {
  it('finds the window a look is in, or the next one', () => {
    expect(nextWindow('christmas', new Date(2026, 11, 18))).toEqual({ start: new Date(2026, 11, 1), end: new Date(2026, 11, 30) });
    expect(nextWindow('christmas', new Date(2026, 11, 31))).toEqual({ start: new Date(2027, 11, 1), end: new Date(2027, 11, 30) });
    expect(nextWindow('thanksgiving', new Date(2027, 0, 5))).toEqual({ start: new Date(2027, 10, 11), end: new Date(2027, 10, 28) });
    expect(nextWindow('newYear', new Date(2027, 0, 2))).toEqual({ start: new Date(2026, 11, 31), end: new Date(2027, 0, 4) });
  });

  it('puts each holiday under its month, Easter in April', () => {
    expect(holidayMonth('newYear')).toBe(1);
    expect(holidayMonth('easter')).toBe(4);
    expect(holidayMonth('thanksgiving')).toBe(11);
    expect(holidayMonth('christmas')).toBe(12);
  });
});
