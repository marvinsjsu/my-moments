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
| Journal prompts | `constants/journalPrompts.ts` (`JOURNAL_PLACEHOLDERS`), picked by `getJournalPlaceholder` in `utils/dailyEntries.ts` |
| Date and time formatting | `utils/time.ts` (`formatWeekday`, `formatLongDate`, `formatDayHeading`, `formatClockTime`, `clockTimeToDate`, `formatClockTime12`) |
| Calendar grid | `utils/calendar.ts` (`getMonthGrid`) |
| Tests | `__tests__/utils/dailyEntries.test.ts`, `__tests__/utils/calendar.test.ts`, `__tests__/utils/time.test.ts` |

## Step flow

`Sleep → Journal → Calendar`. `JournalScreen` waits for entries to load, then mounts `JournalFlow`, which resumes after the last step saved today: the Calendar if today's journal is saved, the Journal if only the sleep times are, and Sleep otherwise. That applies when the app opens and when you tap the tab bar; swiping left or right into the tab always starts on Sleep, keeping the drafts (the `flowReset` param, described in [gratitude.md](gratitude.md#step-flow)).

1. **Sleep:** today's weekday ("Saturday", 2.1x the prompt size: 1.2x the 1.75x it used to share with the date) with the date below it ("December 5, 2026", 1.4x the prompt size), over two centered fields labeled "went to sleep last night at" and "and woke up at" (1.4x the prompt size). Until a time is picked, the fields show the dimmed placeholders "9:30pm" and "7am". Times are plain text with no border, 1.5x the Gratitude input size with 2.25x its line height, in fields at least 120px wide. Each time is pulled up 8px (`TIME_PULL_UP`), a quarter of the roughly 33px visible gap to its label, so that gap is 0.75x what it was. The gap between the date and the fields, and between the fields and the swipe icon, is twice the default. The whole section sits 12px lower than centered (`SECTION_OFFSET`, a `top` offset); the swipe icon doesn't move.
   - iOS: tapping opens a bottom sheet (a React Native `Modal`) holding the `@react-native-community/datetimepicker` spinner, which starts at the stored time or the placeholder's (9:30 PM or 7:00 AM). Done saves it; Cancel or tapping outside the sheet discards it. The sheet keeps the wheel apart from the flow's vertical swipe.
   - Android: tapping opens the clock dialog (`DateTimePickerAndroid.open`); only a confirmed pick is kept.
   - Either or both may be left unset. The times save when you swipe up to the journal.
2. **Journal:** one borderless multiline input whose placeholder is the day's writing prompt ("Slept in a little and …", "Made my daily walk and saw …", and six more). The prompts rotate one per calendar day, so the placeholder stays the same all day. Text is 1.5x the default size (21px) with the Gratitude fields' line height (`INPUT_LINE_HEIGHT`). The input is at least half the window tall, which keeps the swipe icon well below the text. It may be left blank. It saves when you swipe up to the calendar; swiping back down prefills it.
3. **Calendar:** a month grid with previous/next arrows, pinned at the top of the screen, 16px below the top safe-area inset so it clears the status bar and Dynamic Island (SwipeFlow's `pinnedSteps`). The grid and the selected date stay put; only the day's details below them scroll, in a `SwipeFlowScrollView` that reports its position to the flow, so swiping down to go back works once the details are scrolled to the top.
   - Today has a border, and days with anything written (gratitudes, "today great" answers, affirmation, sleep times or journal) have a dot.
   - Tapping a day shows everything written that day below the grid: gratitudes, "Today would be great if", the affirmation, sleep times and the journal text.
   - The day, e.g. "Saturday - December 5, 2026", sits 24px below the grid at about 20.7px (0.75x the section headings) and doesn't scroll. The details below it have 21px text (1.5x the 14px default) with a 31.5px line height, and section headings of about 27.6px (1.3125x the text). They scroll without a visible scroll bar.

Below Sleep and Journal is a 54px `gesture-swipe-up` icon at 20% opacity. The Calendar has no swipe icon (`showLastStepHint={false}`).

Data is stored in the same daily entry as the Gratitude steps; see [gratitude.md](gratitude.md#data-model-and-saving). Sleep times are `sleep: { bedtime?, wakeTime? }`, each a 24-hour local `"HH:MM"` string; the bedtime is stored on the day you wake up, not the night before.

## Known issues and ideas

- [ ] **Midnight doesn't reset the flow:** same as Gratitude: the starting step and draft are read once, on mount.
- [ ] **Future dates are selectable:** you can move to future months and tap future days.
- [ ] **Swipe-only navigation:** no VoiceOver action or button to change step.
- [ ] **Sleep times can't be cleared:** once set, a time can be changed but not unset.
- [ ] **Date header is read at render:** like the flow itself, it doesn't update past midnight while the step is open.

## Changelog

- 2026-12-05: Swiping left/right into the tab always starts on Sleep. On the Sleep step the weekday is 1.2x larger, each label-to-time gap is 0.75x, and the section sits 12px lower (Trello epJL2gZO).

- 2026-12-05: The Calendar's swipe-down icon is gone, the selected date is pinned with the grid (only the details scroll) and is 0.75x smaller, about 20.7px (Trello uh0MDy0Q).

- 2026-12-05: The Journal placeholder rotates daily through eight prompts. The calendar is pinned at the top, below the safe-area inset, and only the day's details scroll; its details are larger (21px text, 36.75px headings) and the date reads "Saturday - December 5, 2026" (Trello 1sQlwhYb). Later the same day, headings shrank 0.75x to about 27.6px and the details' scroll bar was hidden.

- 2026-12-05: Sleep time fields lost their underline; on iOS the compact picker is replaced by plain text that opens a time wheel in a bottom sheet (Trello JWSFxdVs).

- 2026-12-05: Sleep step restyled: full month name and 1.75x date, reworded labels with "9:30pm"/"7am" placeholders, 1.5x times, doubled spacing. The swipe icon (all flows) is 1.5x larger at 35% opacity (Trello JWSFxdVs).

- 2026-12-05: Added the Sleep step (date, bedtime and wake time, saved and shown in the calendar). The journal input lost its border and "Journal:" label, gained an example placeholder and larger text, and is taller so the swipe icon sits lower (Trello FS56R3hw).
- 2026-12-05: Tab created from the Journal and Calendar steps of the former Thoughts tab. The calendar detail also shows "today great" answers and the affirmation (Trello lgSBQK7P).
