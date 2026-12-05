# Journal

The Journal tab holds last night's sleep times, a free-form journal entry for today and a calendar of past days. Like [Gratitude](gratitude.md), you move between its three steps by swiping up (next) and down (back).

## Files

| Role | File |
| --- | --- |
| Route | `app/(tabs)/journal.tsx` (re-exports the screen) |
| Screen | `screens/JournalScreen.tsx` |
| Swipe flow | `components/styled/SwipeFlow.tsx` (shared with Gratitude; transitions are described in [gratitude.md](gratitude.md#swiping-and-transitions)) |
| State | `context/DailyEntriesContext.tsx`, shared with Gratitude via `app/(tabs)/_layout.tsx` |
| Steps | `components/forms/journal/SleepForm.tsx`, `components/forms/journal/JournalForm.tsx`, `components/styled/JournalCalendar.tsx` |
| Step order | `utils/dailyEntries.ts` (`JOURNAL_STEPS`, `getInitialJournalStep`, `normalizeSleep`, `hasContent`) |
| Date and time formatting | `utils/time.ts` (`formatWeekdayDate`, `formatClockTime`, `clockTimeToDate`, `formatClockTime12`) |
| Calendar grid | `utils/calendar.ts` (`getMonthGrid`) |
| Tests | `__tests__/utils/dailyEntries.test.ts`, `__tests__/utils/calendar.test.ts`, `__tests__/utils/time.test.ts` |

## Step flow

`Sleep → Journal → Calendar`. `JournalScreen` waits for entries to load, then mounts `JournalFlow`, which resumes after the last step saved today: the Calendar if today's journal is saved, the Journal if only the sleep times are, and Sleep otherwise.

1. **Sleep:** today's date (e.g. "Saturday, Dec 5, 2026") over two fields, "Went to sleep last night" and "Woke up this morning". Each shows "Set time" until tapped.
   - iOS: tapping sets a typical time (10:30 PM or 7:00 AM) and swaps in the compact `@react-native-community/datetimepicker`, whose wheel opens in a native popover (an inline spinner would fight the flow's vertical swipe).
   - Android: tapping opens the clock dialog (`DateTimePickerAndroid.open`); only a confirmed pick is kept.
   - Either or both may be left unset. The times save when you swipe up to the journal.
2. **Journal:** one borderless multiline input with an example entry as its placeholder. Text is 1.5x the default size (21px) with the Gratitude fields' line height (`INPUT_LINE_HEIGHT`). The input is at least half the window tall, which keeps the swipe icon well below the text. It may be left blank. It saves when you swipe up to the calendar; swiping back down prefills it.
3. **Calendar:** a month grid with previous/next arrows.
   - Today has a border, and days with anything written (gratitudes, "today great" answers, affirmation, sleep times or journal) have a dot.
   - Tapping a day shows everything written that day below the grid: gratitudes, "Today would be great if", the affirmation, sleep times and the journal text.

Below each step is a swipe icon at 50% opacity: `gesture-swipe-up` on Sleep and Journal, `gesture-swipe-down` on the Calendar.

Data is stored in the same daily entry as the Gratitude steps; see [gratitude.md](gratitude.md#data-model-and-saving). Sleep times are `sleep: { bedtime?, wakeTime? }`, each a 24-hour local `"HH:MM"` string; the bedtime is stored on the day you wake up, not the night before.

## Known issues and ideas

- [ ] **Midnight doesn't reset the flow:** same as Gratitude: the starting step and draft are read once, on mount.
- [ ] **Raw date in the calendar detail:** the selected day is shown as `YYYY-MM-DD`.
- [ ] **Future dates are selectable:** you can move to future months and tap future days.
- [ ] **Swipe-only navigation:** no VoiceOver action or button to change step.
- [ ] **Sleep times can't be cleared:** once set, a time can be changed but not unset.
- [ ] **Date header is read at render:** like the flow itself, it doesn't update past midnight while the step is open.

## Changelog

- 2026-12-05: Added the Sleep step (date, bedtime and wake time, saved and shown in the calendar). The journal input lost its border and "Journal:" label, gained an example placeholder and larger text, and is taller so the swipe icon sits lower (Trello FS56R3hw).
- 2026-12-05: Tab created from the Journal and Calendar steps of the former Thoughts tab. The calendar detail also shows "today great" answers and the affirmation (Trello lgSBQK7P).
