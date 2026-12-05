# Journal

The Journal tab holds a free-form journal entry for today and a calendar of past days. Like [Gratitude](gratitude.md), you move between its two steps by swiping up (next) and down (back).

## Files

| Role | File |
| --- | --- |
| Route | `app/(tabs)/journal.tsx` (re-exports the screen) |
| Screen | `screens/JournalScreen.tsx` |
| Swipe flow | `components/styled/SwipeFlow.tsx` (shared with Gratitude; transitions are described in [gratitude.md](gratitude.md#swiping-and-transitions)) |
| State | `context/DailyEntriesContext.tsx`, shared with Gratitude via `app/(tabs)/_layout.tsx` |
| Steps | `components/forms/journal/JournalForm.tsx`, `components/styled/JournalCalendar.tsx` |
| Step order | `utils/dailyEntries.ts` (`JOURNAL_STEPS`, `getInitialJournalStep`, `hasContent`) |
| Calendar grid | `utils/calendar.ts` (`getMonthGrid`) |
| Tests | `__tests__/utils/dailyEntries.test.ts`, `__tests__/utils/calendar.test.ts` |

## Step flow

`Journal → Calendar`. `JournalScreen` waits for entries to load, then mounts `JournalFlow`, which starts on the Calendar if today's journal is saved and on Journal otherwise.

1. **Journal:** one multiline input (120–240px tall). It may be left blank. It saves when you swipe up to the calendar; swiping back down prefills it.
2. **Calendar:** a month grid with previous/next arrows.
   - Today has a border, and days with anything written (gratitudes, "today great" answers, affirmation or journal) have a dot.
   - Tapping a day shows everything written that day below the grid: gratitudes, "Today would be great if", the affirmation and the journal text.

Below each step is a swipe icon at 50% opacity: `gesture-swipe-up` on Journal, `gesture-swipe-down` on the Calendar.

Data is stored in the same daily entry as the Gratitude steps; see [gratitude.md](gratitude.md#data-model-and-saving).

## Known issues and ideas

- [ ] **Midnight doesn't reset the flow:** same as Gratitude: the starting step and draft are read once, on mount.
- [ ] **Raw date in the calendar detail:** the selected day is shown as `YYYY-MM-DD`.
- [ ] **Future dates are selectable:** you can move to future months and tap future days.
- [ ] **Swipe-only navigation:** no VoiceOver action or button to change step.

## Changelog

- 2026-12-05: Tab created from the Journal and Calendar steps of the former Thoughts tab. The calendar detail also shows "today great" answers and the affirmation (Trello lgSBQK7P).
