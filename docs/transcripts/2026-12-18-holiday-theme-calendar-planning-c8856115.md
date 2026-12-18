# Holiday theme calendar planning

Claude Code session started 2026-12-18. 5 prompts, 2 quick replies.

Exported with `npm run transcript`. Every prompt is kept word for word; quick replies (buttons and short approvals) are grouped into one line. Claude’s side keeps its plans, questions and the last message of each turn, and tool calls are only counted. Private details are removed.

---

## 🧑 Prompt

> I want to run another round of holiday theme additions, but first I want to come up with a plan to map all of the holidays that we'll want to add theming for during the year along with the date ranges that they will be active during. Once we've established that, we can start to add the next couple of holidays. Please do some research on common U.S. holidays and their generally agreed upon active date ranges.

*Claude changed 1 file, ran 5 commands, made 5 other tool calls.*

### 🤖 Claude

I've written the full-year holiday plan to [docs/HOLIDAYS.md](docs/HOLIDAYS.md). It isn't committed. The windows follow when people decorate at home, not when stores put stock out, since shops run months ahead (Valentine's goods can appear the day after Christmas).

| Holiday | Active window (local date, inclusive) |
| --- | --- |
| New Year | Dec 31 – Jan 4 (runs across the year boundary) |
| Valentine's Day | Feb 1 – 14 |
| St. Patrick's Day | Mar 10 – 17 |
| Easter (date moves each year) | 14 days before through Easter Monday, never before Mar 18 |
| Fourth of July | Jun 27 – Jul 5 (Jul 5 is the day off when the 4th falls on a Sunday) |
| Halloween | Oct 1 – Nov 1 |
| Thanksgiving | 14 days before through the Sunday after (as it works now) |
| Christmas | Dec 1 – 30 (one day shorter than now, so New Year can start Dec 31) |

**What the research showed:**
- **Halloween:** about 62% of people decorate before Oct 9, and 60% take it down within a week.
- **Christmas:** about half take decorations down in the first week of January. That's why New Year runs to Jan 4.
- **Valentine's, St. Patrick's and Easter:** I found no survey data on when people decorate at home. Those windows are my judgment calls.

**Date clashes to know about:**
- **Easter and St. Patrick's:** in 2027 Easter is Mar 28, so its window would start Mar 14 and run into St. Patrick's week. The plan gives St. Patrick's Day priority, so Easter starts Mar 18. The doc has a table of upcoming dates to check this against.
- **Thanksgiving and Christmas:** in 2030 the Thanksgiving window ends Dec 1. The current code already gives that day to Thanksgiving.

**Left out for now, with reasons in the doc:**
- **Mother's Day, Father's Day, Groundhog Day:** better as a single-day touch than a full season.
- **Memorial Day, Veterans Day and similar:** they're days of remembrance, so hats on creatures would be wrong.
- **Lunar New Year, Hanukkah, Diwali, Kwanzaa:** each needs a table of dates rather than a rule. Hanukkah and Kwanzaa also share late December with Christmas.

**Building it:** the code only handles Thanksgiving and Christmas, each checked on its own. It would need to become a table where each holiday has a reference date, days before and after, and a priority for clashes. Easter also needs a date calculation.

**Suggested order:**
1. New Year and the shorter Christmas. It starts Dec 31, 13 days from now, so it's the only urgent one if you want it live this year.
2. Valentine's Day.
3. St. Patrick's Day and Easter together, since they share the clash rule.
4. Fourth of July.
5. Halloween.

Sources:
- [Angi Halloween survey](https://angi.com/articles/halloween-decoration-trends-2022-state-by-state-survey.htm)
- [YouGov via Scripps News](https://www.scrippsnews.com/life/holidays-and-celebrations/when-should-you-take-down-those-christmas-decorations)
- [Neighbor.com](https://www.neighbor.com/storage-blog/half-americans-say-ok-keep-holiday-decorations-past-jan-1/)
- [This Old House](https://www.thisoldhouse.com/studies/holiday-lights-survey)
- [NRF holiday trends](https://nrf.com/research-insights/retail-holiday-and-seasonal-trends)
- [Pew Research 2026](https://www.pewresearch.org/religion/2026/12/03/how-americans-feel-about-the-holidays.md)
- [YouGov holiday rankings](https://yougov.com/en-us/articles/48626-which-holidays-do-americans-enjoy-most-and-least)
- [Christmas creep (Wikipedia)](https://en.wikipedia.org/wiki/Christmas_creep)

Should I start on New Year and the shorter Christmas next, so it's ready before Dec 31?

## 🧑 Prompt

> Those sound good, but I want also add some additional lesser known ones like May 4th that are important to me. Could you come up with a list of other quirky holidays that might fit that description?

### 🤖 Claude

Here are some quirky days that suit a typing game about ink and writing. I wrote this from what I already know rather than new research, so I'd double-check the less famous dates before we build any.

**About May 4th:** we can do a "space day" with stars, rockets, planets and robot creatures. The words and art need to stay generic sci-fi. Star Wars names, lightsabers, look-alike characters and the "May the Force / Fourth be with you" lines belong to Lucasfilm, so we can't use them.

**About writing, typing and words** (the strongest fit)

| Day | Date | Idea |
| --- | --- | --- |
| National Handwriting Day | Jan 23 (John Hancock's birthday) | Quills, fancy signature flourishes |
| National Grammar Day | Mar 4 ("march forth") | Red-pen corrections, small grammar jokes |
| Typewriter Day | Jun 23 (anniversary of the 1868 typewriter patent) | Keys that clack, a ribbon, a carriage-return "ding" |
| National Punctuation Day | Sep 24 | Creatures shaped like ! ? ; and so on |
| National Dictionary Day | Oct 16 (Noah Webster's birthday) | Long, odd words; definitions on the page |
| World Book Day | Apr 23 (also Shakespeare's birthday) | Bookish page, "thee" and "thou" words |
| International Literacy Day | Sep 8 | A gentle "keep reading" theme |
| World Emoji Day | Jul 17 | Creatures with emoji faces |

**Math and computing**

| Day | Date | Idea |
| --- | --- | --- |
| Pi Day | Mar 14 | Pie, number pages, π |
| Ada Lovelace Day | 2nd Tuesday of October | Punch cards, gears |
| Day of the Programmer | 256th day of the year (Sep 13, or Sep 12 in leap years) | Code-ish words, brackets |

**Silly and playful**

| Day | Date | Idea |
| --- | --- | --- |
| Talk Like a Pirate Day | Sep 19 | Pirate hats, eye patches, "arr" words |
| April Fools' Day | Apr 1 | Harmless pranks, like a creature that types back to front |
| Friday the 13th | Any year it happens | Black cats, spilled ink, spooky-light |
| Leap Day | Feb 29 | Leaping frogs, a rare sticker |
| Groundhog Day | Feb 2 | A groundhog peeking out of the margin |
| Penguin Awareness Day | Jan 20 | Penguin creatures (fits the January gap) |
| Squirrel Appreciation Day | Jan 21 | Acorn-hoarding creatures |
| Pancake Day (Shrove Tuesday) | 47 days before Easter | Stacks and syrup |
| Doughnut Day | 1st Friday of June | Sprinkles |

**Changes of season** (good for filling the quiet stretches): the first day of spring (around Mar 20), summer (around Jun 21), autumn (around Sep 22) and winter (around Dec 21).

**How these would fit the calendar:** I'd make them a lighter second tier called "days" rather than full seasons. A day would get one date and a small touch: a hat, a corner decoration and a few themed words, with no new keepsakes or sticker. A day could appear on top of a running season for that one date. That matters because Pi Day falls inside St. Patrick's week and April Fools' Day often falls inside Easter. That one rule lets us add as many as you like without moving the main calendar.

Which of these do you want in the plan alongside May 4th? Tell me your picks (or more of your own) and I'll add a "Days" section to [docs/HOLIDAYS.md](docs/HOLIDAYS.md).

## 🧑 Prompt

> Can you generate a checklist with all those suggestions so I can just choose specific ones

*Claude made 2 other tool calls.*

### 🤖 Claude

Here's the checklist, with May 4th already ticked. Pick what you like, add your own at the bottom, and I'll add your choices to the "Days" section of the plan.

## 🧑 Prompt

> Holiday details — Writing days: "Handwriting Day (Jan 23), Grammar Day (Mar 4), World Book Day (Apr 23), Typewriter Day (Jun 23), World Emoji Day (Jul 17), Literacy Day (Sep 8), Punctuation Day (Sep 24), Dictionary Day (Oct 16)" · Space math computing days: Space day (May 4) · Playful days: Groundhog Day (Feb 2), Leap Day (Feb 29), April Fools (Apr 1) · Season changes: "First day of spring, First day of summer, First day of autumn, First day of winter"
>
> I don't want to have personalized days yet (birthday, anniversary) because I don't want to ask the user about personal details yet.
> I like the idea of season specific themes, and they should be the fallback when another specific theme doesn't apply.
> I also wonder if we could plan for a time-traveling feature that would allow the user to travel to another day in the year to experience that theme. This might be like a hidden easter egg feature in the game.

*Claude changed 2 files, ran 2 commands, made 1 other tool call.*

### 🤖 Claude

I've updated [docs/HOLIDAYS.md](docs/HOLIDAYS.md) with your choices. It's still uncommitted.

**Three layers.** Every date gets exactly one look:
1. **Seasons** are the fallback, so a page is never left plain (while the Holiday looks setting is on). Spring starts Mar 20, summer Jun 21, autumn Sep 22 and winter Dec 21. These are fixed dates near the solstices and equinoxes. Season looks are the lightest of the three, so holidays still stand out.
2. **Holidays** cover the season they fall in. These are the eight from before.
3. **Days** cover both, with two exceptions. A holiday wins on its own date: April Fools' Day lands on Easter Sunday in 2029. The first-day-of-season days give way to any holiday: winter's first day falls inside Christmas.

Each day you picked has its own row in the doc, with look ideas and any clashes. Groundhog Day and Dictionary Day fall inside Valentine's and Halloween, and the day wins on its date. Space Day stays rockets, planets and robots, with no film names, props or catchphrases. Birthdays and other personal days are listed as left out on purpose, with your reason.

**Time travel (hidden):**
- **What it does:** a pocket-watch keepsake on the Desk lists every look in calendar order, plus "Back to today". A line on the menu shows where you are ("Visiting Oct 31").
- **What changes:** only the look and the holiday words.
- **What stays on the real date:** the Daily Page, streaks and holiday stickers. Sticker checks already use the real calendar, so nobody can earn the snowman sticker in July.
- **Save data:** the trip itself isn't saved, so it needs no save-format change. The new keepsake does need one.
- **When to build it:** sixth in the build order, once there are enough looks worth visiting.

Seasons follow the northern hemisphere, so a player in Australia would see snow in July. A setting could flip that later without asking where anyone lives.

The build order now puts winter second, right after New Year, because the stretch from Jan 5 onward would otherwise be plain.

I also saved these decisions to memory so later sessions keep them.

The doc offers three ways to discover the watch:
- **A secret sticker (my recommendation):** finish pages under three different holiday looks on the real calendar, and the sticker brings the watch. It fits the game's existing secret stickers, and the watch only shows up once there's something to visit.
- **A secret word:** typing a word like `timewarp` on the menu opens the watch.
- **Leap Day:** the watch appears for anyone who plays on Feb 29. That's probably too rare on its own, since the next one is 2028.

Which way should players discover the time-travel watch: the secret sticker, a secret word, or something else?

## 🧑 Prompt

> Secret sticker and secret word. I also think that as part of this, we may want to refactor the desk a little bit to condense some of the holiday specific stickers because it's going to get a bit cluttered. I also wonder if we should restructure the desk into different sections (maybe with tabs like in settings) where each tab controls a different layer of customization. Like costumes for the knibs, or backgrounds. Let's brainstorm that and that might need to be its own milestone. In fact let's breakdown all of these ideas into milestones that make sense. Each holiday does not need its own milestone though. I think the seasons could be one milestone that could be tackled earlier, the time easter egg could be another, the desk restructure could be another, and then for each more specific holiday it will remain in the plan, but as we draw closer to each holiday (maybe a month before) could you notify me that we need to work on the next holiday. This way we don't completely exhaust all my tokens, but I do like the idea of tackling more when I have time so the time warping feature will work. And also because the time warping is an easter egg, I would say that earning stickers from the time warp could be allowed, but feel free to dispute that.

*Claude changed 3 files, ran 6 commands, made 1 other tool call.*

### 🤖 Claude

I've split the plan into milestones, written the Desk ideas into [docs/HOLIDAYS.md](docs/HOLIDAYS.md), and added a short summary section to [REQUIREMENTS.md](docs/REQUIREMENTS.md). I also set up a monthly reminder. Nothing is committed yet.

**Milestones**

| # | Milestone | What it covers |
| --- | --- | --- |
| 59 | Seasons all year | The new calendar logic (the three layers and Easter's date), the four season looks and their first days, and Christmas trimmed to Dec 30 |
| 60 | The Desk in tabs | Tabs for Pen, Costume, Paper and Holidays. It comes before more holiday keepsakes pile up. |
| 61 | Time travel | The pocket watch, found through its secret sticker or the secret word |

After those, each holiday or day is its own release, built about a month before it starts.

**Desk ideas**

Today the Desk is one page with Pen, Splatter ink, Paper and Hat. With eight holidays, Paper would grow to 11 tiles and Hat to 9, most of them locked. The plan:
- **Tabs like Settings:** Pen (nib and splatter ink), Costume (everyday hats, later outfits like glasses or capes), Paper (later page corners and borders), and Holidays. The rank and level bar stays above the tabs.
- **Holidays tab:**
  - One row per holiday in calendar order, showing its hat and paper.
  - Locked rows fold into one line, such as "5 more sets come with the year".
  - A "Wear the calendar" switch dresses the Nib in the current holiday's set automatically.
  - The pocket watch sits at the top once found.
- **Sticker book:** the holiday shelf becomes a twelve-month strip. Seasons and days get no stickers.

**Earning stickers while time travelling:** I mostly agree. My one concern is the secret word: it gives the watch right away, so someone who knows it could collect every holiday sticker in an afternoon. That would weaken the reason to come back in October. Rather than blocking it, the plan gives stickers earned on a trip a small watch stamp in the sticker book. The watch's own sticker counts real dates only, otherwise it could earn itself.

**The reminder**
- It runs at 9:00 on the 1st of each month. It reads the status table in the plan and names anything starting the following month that isn't built yet. When a holiday ships, mark its row "built" so the reminder stops naming it.
- It runs only while the app is open. If the app is closed, it runs the next time you open it. It was saved in Auto mode, which you can change by editing the task under Scheduled in the sidebar.

**Timing**
- **New Year:** it isn't in place for Dec 31. That's fine, because Christmas as built still covers Dec 31 this year.
- **January:** the first reminder on Jan 1 will name Valentine's and Groundhog Day, and flag Handwriting Day (Jan 23) as overdue. All three need milestone 59's calendar logic first, so 59 is best done in early January.

Want me to commit the plan docs on a branch?

*Quick replies: “Commit” → “Merge into main”*
