# Thoughts

The Thoughts tab is a daily ritual: read a quote, write three things you're grateful for, write a journal entry, then browse past entries on a calendar. It resumes wherever you left off today.

## Files

| Role | File |
| --- | --- |
| Route | `app/(tabs)/index.tsx` (re-exports the screen) |
| Screen | `screens/JournalScreen.tsx`. Still named "Journal" in code; the tab label is "Thoughts". |
| State | `context/ThoughtsContext.tsx` |
| Storage | `storage/thoughts.ts` (entries), `storage/journal.ts` (daily quote) |
| Steps | `components/styled/DailyQuote.tsx`, `components/forms/journal/GratitudeForm.tsx`, `components/forms/journal/JournalForm.tsx`, `components/styled/ThoughtsCalendar.tsx` |
| Calendar grid | `utils/calendar.ts` (`getMonthGrid`) |
| Tests | `__tests__/context/ThoughtsContext.test.tsx`, `__tests__/utils/calendar.test.ts` |

`JournalScreen` wraps `ThoughtsFlow` in a `ThoughtsProvider`. The provider belongs to this screen, not the whole app.

## Step flow

The steps come from the `JournalSteps` enum in `constants/index.ts`: `Start → Gratitude → Journal → Calendar`.

1. **Choosing where to start.** `getInitialStep` waits until entries have loaded, then looks at today's entry:
   - journal saved → Calendar
   - gratitude saved → Journal
   - nothing saved → Start

   `step` starts as `null`, so nothing renders until this decision is made.
2. **Start:** `<DailyQuote />` and a "Continue" button.
3. **Gratitude:** three multiline inputs, all required (react-hook-form). Submitting calls `saveGratitude`, then moves to Journal.
4. **Journal:** one required text input. Submitting calls `saveJournal`, then moves to Calendar.
5. **Calendar:** a month grid with previous/next arrows.
   - Today has a border, and days with content have a dot.
   - Tapping a day shows its gratitudes and journal text below the grid.

**Transitions:** `goTo()` dismisses the keyboard, fades and slides the current step out, swaps the step, then slides the new one in. Each half takes 200ms. An `isTransitioning` ref blocks double taps.

## Data model and saving

- **Storage key:** `thoughts-data`.
- **Shape:** `ThoughtEntries = Record<"YYYY-MM-DD", { date, gratitude?, journal? }>` (`types/data.ts`). The day key comes from `utils/time.getDate()`.
- **Updates:** `saveGratitude` and `saveJournal` both go through `updateToday`, which merges a patch into today's entry. It ignores calls made before the load finishes, so empty initial state can't overwrite stored data.
- **Writing:** any change to `entries` schedules a single write of the whole object, 300ms later. The write is also blocked until loading is done.

## Daily quote

- **At launch:** `hooks/useCachedResources.ts` runs `migrateDateKeys()` (`storage/migrations.ts`), which converts old locale-formatted date keys to `YYYY-MM-DD`. It then calls `startJournalInit()` without waiting for it.
- **Fetching:** `startJournalInit` fetches from forismatic (`constants/api.ts`) with an 8-second timeout. It caches the result in `journal-data` under `daily-quote-<date>`, and only one request runs at a time.
- **Showing it:** each time the tab gains focus, `DailyQuote` waits for that request and reads the cached quote. If there isn't one, it shows one of `FALLBACK_QUOTES` (`constants/fallbackQuotes.ts`), picked by day number.

## Known issues and ideas

- [ ] **No way back or to edit:** once today's journal is saved, the screen always opens on the Calendar. You can't reach the quote again or change today's entry.
- [ ] **Midnight doesn't reset the flow:** the starting step is chosen only once (while `step === null`). If the app stays open past midnight, it stays on yesterday's step, but saves go to the new day.
- [ ] **The journal input is small:** it's a single-line 40px input, while the gratitude inputs are multiline. Its `useForm()` also has no type, hence the `data as JournalFormData` cast.
- [ ] **Gratitude inputs don't capitalize:** they set `autoCapitalize="none"`.
- [ ] **Raw date in the calendar detail:** the selected day is shown as `YYYY-MM-DD`.
- [ ] **Future dates are selectable:** you can move to future months and tap future days.
- [ ] **Quotes pile up:** `journal-data` keeps every day's quote and is never pruned.
- [ ] **Dead code:** `JournalSteps.Save`, `JournalDataKeys.JournalEntries`, the `Screens` enum, `clearJournalEntries`, and commented-out code in `storage/journal.ts`.
- [ ] **Inconsistent imports:** the screen and forms use relative imports, while newer code uses the `@/` alias.

## Changelog

- 2026-12-05: Doc created.
