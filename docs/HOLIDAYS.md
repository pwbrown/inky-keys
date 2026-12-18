# Holiday calendar (draft)

Which looks the page wears, and when. Dates are the player's local date,
inclusive, like the Daily Page (`src/core/seasons.ts`, numbers in
`GAME_CONFIG.seasons.calendar`). Status: the resolver, the four seasons, their
first days, Thanksgiving and Christmas are built (milestone 59), New Year is built (2.67.0), and so is the
Desk in tabs (milestone 60); the other holidays and days are in the calendar as
`planned`.

## Three layers

Every date gets exactly one look, picked from three layers:

1. **Seasons**, the fallback: spring, summer, autumn and winter. One always
   applies, so no page is ever undressed (while Holiday looks is on).
2. **Holidays**, windows of a week or more: New Year, Valentine's Day,
   St. Patrick's Day, Easter, Fourth of July, Halloween, Thanksgiving, Christmas.
3. **Days**, one date each: quirky days like Space Day (May 4) and Typewriter
   Day.

A holiday covers its season. A day covers both, with two exceptions:

- On a holiday's own date (Easter Sunday, Christmas Day), the holiday wins.
- The first day of each season gives way to any holiday.

## Principles

- **Holidays stand out, seasons stay quiet.** Season looks are the lightest:
  a corner and some drifting petals, sun or snow, with fewer creature
  trimmings. Holidays are fuller. Days sit in between: one hat or prop, a corner
  and a few words, but no sticker or keepsake.
- **One look at a time.** Holiday windows never overlap. Where a movable holiday
  could run into another, the rule for who wins is written down here.
- **Match when people decorate at home,** not when stores stock aisles (shops
  run months early). Decorations usually go up a week or several before the day
  and come down within a few days after.
- **Fun, not solemn.** Memorial Day, Veterans Day and other days of remembrance
  get no hats on creatures.
- **Secular trimmings.** Easter is eggs, bunnies and spring flowers, as
  Christmas is snow and Santa.
- **Nothing personal.** No birthdays or anniversaries for now: the game doesn't
  ask players for personal details.
- **No borrowed characters.** Space Day is rockets, planets and robots, never
  any film's names, props or catchphrases.

## Seasons

Fixed dates near the equinoxes and solstices (they move by a day or so from
year to year; fixed dates are easier to explain and test).

| Season | Active | Look (built in milestone 59) |
| --- | --- | --- |
| **Spring** | Mar 20 – Jun 20 | A blossom branch and sprouts, drifting petals, a blossom beside a creature's eyes |
| **Summer** | Jun 21 – Sep 21 | The sun peeking in from the right edge, blinking fireflies, tinted sunglasses over the eyes |
| **Autumn** | Sep 22 – Dec 20 | A small leaf pile, a few falling leaves, a leaf on the head |
| **Winter** | Dec 21 – Mar 19 | Snowflakes in the corner, light snow, a bobble knit hat |

The corner sits above the Pause button. In a season one creature in three
dresses up; on the season's first day every creature does, with a touch of its
own (a big blossom, the sun rising in, one big leaf falling, more snow) and a
few words.

Seasons follow the northern hemisphere. A player in Australia would see snow in
July; a setting could flip them later without asking where anyone lives.

## Holidays

| Holiday | Date | Active window | Notes |
| --- | --- | --- | --- |
| **New Year** | Jan 1 | **Dec 31 – Jan 4** *(built, 2.67.0)* | Wraps the year. Most people take decorations down in the first week of January. Confetti, party hats, noisemakers. |
| **Valentine's Day** | Feb 14 | **Feb 1 – Feb 14** | Ends on the day. Hearts, cards, doilies. |
| **St. Patrick's Day** | Mar 17 | **Mar 10 – Mar 17** | One week. Shamrocks, green hats, gold coins. |
| **Easter** | Movable, Mar 22 – Apr 25 | **14 days before – Easter Monday**, but never before Mar 18 | Needs an Easter date calculation. St. Patrick's Day wins any overlap (it does in 2027). |
| **Fourth of July** | Jul 4 | **Jun 27 – Jul 5** | Includes Jul 5, the observed day off when the 4th is a Sunday. Fireworks, flags, stars. English words only. |
| **Halloween** | Oct 31 | **Oct 1 – Nov 1** | Most decorators are up by early October and down within a week. Pumpkins, bats, witch hats, friendly ghosts. |
| **Thanksgiving** | 4th Thu of Nov | **14 days before – Sunday after** *(built)* | Starts Nov 8 at the earliest, so it never meets Halloween. English only. |
| **Christmas** | Dec 25 | **Dec 1 – Dec 30** *(built)* | Shortened by a day to hand over to New Year. |

Upcoming dates, to check the rules against:

| Year | Easter | Easter window | Thanksgiving window |
| --- | --- | --- | --- |
| 2027 | Mar 28 | Mar 18 – Mar 29 (would start Mar 14; St. Patrick's Day holds it back) | Nov 11 – Nov 28 |
| 2028 | Apr 16 | Apr 2 – Apr 17 | Nov 9 – Nov 26 |
| 2029 | Apr 1 | Mar 18 – Apr 2 | Nov 8 – Nov 25 |
| 2030 | Apr 21 | Apr 7 – Apr 22 | Nov 14 – Dec 1 (Thanksgiving keeps Dec 1, as the code already does) |

## Days

| Day | Date | Look ideas | Meets |
| --- | --- | --- | --- |
| **Handwriting Day** | Jan 23 | Quills, signature flourishes | — |
| **Groundhog Day** | Feb 2 | A groundhog peeking out of the margin | Inside Valentine's: the day wins |
| **Leap Day** | Feb 29 | Leaping frogs; only every four years (2028 next) | — |
| **Grammar Day** | Mar 4 | Red-pen corrections, carets ^ | — |
| **First day of spring** | Mar 20 | Spring arriving: a first blossom | Inside the Easter window in some years (2027): Easter wins |
| **April Fools' Day** | Apr 1 | Harmless tricks, like a creature with its word back to front | On Easter Sunday in 2029: Easter wins |
| **World Book Day** | Apr 23 | Stacked books, bookmarks | Inside the Easter window only when Easter is Apr 22 or later (2038): the day wins |
| **Space Day** | May 4 | Rockets, planets, robot creatures, stars | — |
| **First day of summer** | Jun 21 | Summer arriving: the sun comes up | — |
| **Typewriter Day** | Jun 23 | Typewriter keys, a ribbon, a carriage-return ding | — |
| **World Emoji Day** | Jul 17 | Creatures with emoji faces | — |
| **Literacy Day** | Sep 8 | Open books, "keep reading" | — |
| **First day of autumn** | Sep 22 | Autumn arriving: the first leaf falls | — |
| **Punctuation Day** | Sep 24 | Creatures shaped like ! ? ; & | — |
| **Dictionary Day** | Oct 16 | Long, odd words; a definition in the corner | Inside Halloween: the day wins |
| **First day of winter** | Dec 21 | Winter arriving: first snow | Inside Christmas: Christmas wins |

## Time travel (a hidden feature)

A secret way to visit any day of the year and see its look: Halloween in July,
Space Day in December.

**How it works**

- A **pocket watch** on the Desk's Holidays tab (see "The Desk" below) opens a
  list of every look (seasons, holidays and days, in calendar order), plus
  "Back to today".
- The trip lasts until "Back to today" or a reload. A small line on the menu
  says where you are ("Visiting Oct 31"), so nobody gets stuck in October.
- Travel moves the look, the holiday words and the holiday stickers. The
  Daily Page (the same for everyone), streaks and the feedback ask stay on the
  real date.
- **Holiday stickers can be earned while visiting.** It's a reward for finding
  the secret. A sticker earned on a trip gets a small watch stamp in the
  sticker book, so it stays honest about how it was earned. One exception: the
  watch's own sticker counts real dates only, otherwise it would earn itself.
- Travel works even with Holiday looks turned off: choosing a trip is choosing
  to see one.
- In an L-Ink party, each device keeps its own look.

**How it's found: two ways**

- **A secret sticker:** finish pages under three different holiday looks, on
  the real calendar. The sticker brings the pocket watch.
- **A secret word:** typing it on the menu brings the watch at once. The word
  is chosen in the milestone; it should be something a curious player could
  guess, and never a film's catchphrase.
- The "Did you know?" line (milestone 57) leaves it out, like The Snob.

Building it: one `lookDate()` feeds the looks, the holiday words and holiday
stickers; every other date check keeps the real date. The trip isn't saved.
The watch is a keepsake and the stamp is a sticker detail, so both change
`SaveData` (a `SAVE_VERSION` bump and a migration).

## The Desk

Today the Desk is one page: the rank and level bar, then Pen, Splatter ink,
Paper and Hat. Each holiday sticker adds a paper and a hat, and every locked
one shows its own tile with how to earn it. With eight holidays, Paper would
reach 11 tiles and Hat 9, most of them locked.

**Tabs, like Settings** (the same `st-tabs` pattern and keys; built in milestone 60, with three everyday hats by level, a beret at 3, a bowler at 9 and a top hat at 18, so Costume isn't empty):

| Tab | Holds | Room to grow |
| --- | --- | --- |
| **Pen** | Nib, splatter ink | New nibs, ink colours |
| **Costume** | Everyday hats | Nib outfits: glasses, scarves, capes |
| **Paper** | Everyday papers | Page corners, margins, borders |
| **Holidays** | A calendar of holiday sets, and the pocket watch once found | One row per holiday |

The rank line and level bar stay above the tabs. The Desk remembers the last
tab.

**Holidays tab:**

- **One set per holiday**, in calendar order: its hat and its paper side by
  side (and later anything else it brings), each one to wear on its own or
  together. Holiday things live only here, so Costume and Paper stay short.
- **Locked sets fold into one line**, like "5 more sets come with the year",
  instead of a tile each. The next one says when it comes ("Halloween:
  October").
- **"Wear the calendar"**, a switch: while it's on, the Nib wears the current
  holiday's set by itself (if earned), and goes back to everyday things
  after. Nobody has to change hats every month.
- **The pocket watch** sits at the top once found.

**Sticker book:** the holidays shelf becomes a twelve-month strip, one sticker
per holiday. Seasons and days have no stickers. Months whose holiday isn't
built yet show an empty slot, without naming it.

"Wear the calendar" is on by default (save v32). It follows the calendar's
look, whatever the Holiday looks setting says, since it's the player's own
choice.

## Considered and left out, for now

- **Birthdays and other personal days:** they would mean asking players for
  personal details.
- **Mother's Day, Father's Day:** gift days more than decorating days.
- **Memorial Day, Veterans Day, MLK Day, Presidents' Day, Labor Day:** days of
  remembrance or civic days, with little home decorating.
- **Earth Day (Apr 22):** can fall inside the Easter window.
- **Pi Day, Day of the Programmer, Ada Lovelace Day, Penguin and Squirrel Days,
  Pancake Day, Doughnut Day, Talk Like a Pirate Day, Friday the 13th:** on the
  shortlist, not picked.
- **Lunar New Year, Hanukkah, Diwali, Kwanzaa:** worth doing well later. Each
  follows its own calendar (they need a table of dates, not a rule) and
  Hanukkah and Kwanzaa share late December with Christmas, so they would need
  a different approach from "one look at a time".
- **Día de Muertos (Nov 1 – 2):** could give the Spanish words language its own
  touch at the end of the Halloween window.

## Languages

Looks are for everyone. Holiday words: Thanksgiving and the Fourth of July are
US holidays, English only, as Thanksgiving does today. St. Patrick's Day is
English only to start. Everything else gets words in English, French and
Spanish.

## Building it

- Replace the two hard-coded checks in `activeSeason` with a table. Each look
  has a layer (season, holiday or day), an anchor (fixed date, nth weekday of a
  month, or Easter) and days before and after. The resolver picks one look per
  date by the layer rules above. Windows that cross the new year (New Year,
  winter) check both years.
- Easter date: the anonymous Gregorian algorithm, a pure function in
  `src/core/seasons.ts` with tests for known years.
- Each holiday follows the "New season" recipe in `docs/ARCHITECTURE.md`: words,
  page decor, creature trimmings, scribe and logo hats, a sticker and the
  `?season=` override. Seasons and days skip the sticker. New Desk keepsakes
  change `SaveData`, so they need a `SAVE_VERSION` bump and a migration.
- The Holiday looks setting turns all three layers off. Its help text names
  Thanksgiving and Christmas and will need to say "seasons and holidays".

## Milestones

Three milestones build the system. Holidays and days then come one release at
a time, about a month before each one starts.

| # | Milestone | Scope |
| --- | --- | --- |
| 59 | **Seasons all year** *(built, 2.65.0)* | The table-based resolver with all three layers, the Easter date, windows across the new year; the four season looks and the first-day-of-season days; Christmas trimmed to Dec 30; `?season=` for every look; Holiday looks help text. No stickers. |
| 60 | **The Desk in tabs** *(built, 2.66.0)* | Pen, Costume, Paper and Holidays tabs; holiday sets in calendar order with locked ones folded; "Wear the calendar"; the sticker book's twelve-month strip. Before more holiday keepsakes arrive. |
| 61 | **Time travel** | The pocket watch, its secret sticker and secret word, the list of looks, `lookDate()`, the watch stamp on stickers earned while visiting. |

### Holidays and days, as they come up

Each is a release of its own (a minor version), not a milestone. A scheduled
reminder runs on the 1st of each month and names what starts in the month
after, so there's about a month to build it.

| Status | Starts | Holiday or day |
| --- | --- | --- |
| built | Nov (14 days before) | Thanksgiving |
| built | Dec 1 | Christmas |
| built | Dec 31 | New Year |
| planned | Jan 23 | Handwriting Day |
| planned | Feb 1 | Valentine's Day |
| planned | Feb 2 | Groundhog Day |
| planned | Feb 29 (2028) | Leap Day |
| planned | Mar 4 | Grammar Day |
| planned | Mar 10 | St. Patrick's Day |
| planned | Mar 18 at the earliest | Easter |
| planned | Apr 1 | April Fools' Day |
| planned | Apr 23 | World Book Day |
| planned | May 4 | Space Day |
| planned | Jun 23 | Typewriter Day |
| planned | Jun 27 | Fourth of July |
| planned | Jul 17 | World Emoji Day |
| planned | Sep 8 | Literacy Day |
| planned | Sep 24 | Punctuation Day |
| planned | Oct 1 | Halloween |
| planned | Oct 16 | Dictionary Day |

Mark a row **built** when it ships, so the reminder stops naming it.

## Sources

- When people decorate for Halloween and take it down: [Angi survey](https://angi.com/articles/halloween-decoration-trends-2022-state-by-state-survey.htm)
- When Christmas decorations come down: [YouGov via Scripps News](https://www.scrippsnews.com/life/holidays-and-celebrations/when-should-you-take-down-those-christmas-decorations), [Neighbor.com](https://www.neighbor.com/storage-blog/half-americans-say-ok-keep-holiday-decorations-past-jan-1/), [This Old House](https://www.thisoldhouse.com/studies/holiday-lights-survey)
- How many people celebrate: [NRF holiday trends](https://nrf.com/research-insights/retail-holiday-and-seasonal-trends) (Halloween 74%, Easter 80%, Fourth of July 87%), [Pew Research, 2026](https://www.pewresearch.org/religion/2026/12/03/how-americans-feel-about-the-holidays.md) (Hanukkah 5%, Kwanzaa 3%), [YouGov](https://yougov.com/en-us/articles/48626-which-holidays-do-americans-enjoy-most-and-least)
- Store timing runs far ahead of home decorating: [Christmas creep (Wikipedia)](https://en.wikipedia.org/wiki/Christmas_creep)
