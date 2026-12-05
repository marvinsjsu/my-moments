# Thoughts

The Thoughts tab is a daily ritual: read a quote, write three things you're grateful for, write a journal entry, then browse past entries on a calendar. You move between the steps by swiping up (next) and down (back). It resumes wherever you left off today.

## Files

| Role | File |
| --- | --- |
| Route | `app/(tabs)/index.tsx` (re-exports the screen) |
| Screen | `screens/JournalScreen.tsx`. Still named "Journal" in code; the tab label is "Thoughts". |
| State | `context/ThoughtsContext.tsx` |
| Storage | `storage/thoughts.ts` (entries), `storage/journal.ts` (daily quote) |
| Steps | `components/styled/DailyQuote.tsx`, `components/forms/journal/GratitudeForm.tsx`, `components/forms/journal/JournalForm.tsx`, `components/styled/ThoughtsCalendar.tsx` |
| Step order and value cleanup | `utils/thoughts.ts` (`STEP_ORDER`, `getInitialStep`, `getAdjacentStep`, `normalizeGratitude`, `normalizeJournal`) |
| Calendar grid | `utils/calendar.ts` (`getMonthGrid`) |
| Tests | `__tests__/context/ThoughtsContext.test.tsx`, `__tests__/utils/thoughts.test.ts`, `__tests__/utils/calendar.test.ts` |

`JournalScreen` wraps `ThoughtsFlow` in a `ThoughtsProvider`. The provider belongs to this screen, not the whole app. `ThoughtsFlow` renders only the background until entries have loaded, then mounts `StepFlow`, which reads today's entry once to choose the starting step and prefill the forms.

## Step flow

The steps come from `STEP_ORDER` in `utils/thoughts.ts`: `Start → Gratitude → Journal → Calendar` (the `JournalSteps` enum in `constants/index.ts`).

1. **Choosing where to start.** `getInitialStep` looks at today's entry:
   - journal saved → Calendar
   - gratitude saved → Journal
   - nothing saved → Start
2. **Start:** `<DailyQuote />` (quote 30pt, author 20pt).
3. **Gratitude:** three multiline inputs. Any of them may be left blank.
4. **Journal:** one multiline input. It may be left blank.
5. **Calendar:** a month grid with previous/next arrows.
   - Today has a border, and days with content have a dot.
   - Tapping a day shows its gratitudes and journal text below the grid.

Each step shows a hint at the bottom: "Swipe up to continue", or on the Calendar "Swipe down to edit today". There are no Continue or Submit buttons.

**Drafts:** `StepFlow` holds the form values (`gratitudeDraft`, `journalDraft`), prefilled from today's saved entry. Going back with a swipe down keeps what was typed but doesn't save it. Only a swipe up past a step saves it.

## Swiping and transitions

A `react-native-gesture-handler` pan gesture wraps the step. Reanimated drives the animation.

- **Dragging:** the step follows the finger vertically and fades as it moves; it is fully transparent at `FADE_DISTANCE` (160px). At either end of the flow (up on the Calendar, down on Start) the drag is damped to a quarter of the distance and springs back.
- **Committing:** releasing past `SWIPE_DISTANCE` (80px), or flicking faster than `SWIPE_VELOCITY` (600px/s), moves on. The step slides out and fades (180ms), `commitStep` runs on the JS thread, and the next step slides in from the opposite side and fades in (240ms). Swiping up sends the step up and brings the next one in from below.
- **On commit:** `commitStep` dismisses the keyboard. On a swipe up it saves the step being left (`saveGratitude` or `saveJournal`).
- **Double swipes:** an `isTransitioning` shared value ignores gestures until the new step has finished entering.
- **Scrolling:** the steps sit in a `ScrollView`, and the pan runs alongside its native gesture. When a step is taller than the screen (e.g. the calendar with a long journal), a swipe only changes step once the content is scrolled to the matching edge: the bottom for up, the top for down. Bouncing is off so the two don't fight.

## Data model and saving

- **Storage key:** `thoughts-data`.
- **Shape:** `ThoughtEntries = Record<"YYYY-MM-DD", { date, gratitude?, journal? }>` (`types/data.ts`). The day key comes from `utils/time.getDate()`.
- **Updates:** `saveGratitude` and `saveJournal` both go through `updateToday`, which merges a patch into today's entry. It ignores calls made before the load finishes, so empty initial state can't overwrite stored data.
- **Blank values:** values are trimmed. A journal that is blank, or three gratitudes that are all blank, removes that field from today's entry. So a skipped step doesn't put a dot on the calendar, and emptying a step you went back to clears it.
- **Writing:** any change to `entries` schedules a single write of the whole object, 300ms later. The write is also blocked until loading is done.

## Daily quote

- **At launch:** `hooks/useCachedResources.ts` runs `migrateDateKeys()` (`storage/migrations.ts`), which converts old locale-formatted date keys to `YYYY-MM-DD`. It then calls `startJournalInit()` without waiting for it.
- **Fetching:** `startJournalInit` fetches from forismatic (`constants/api.ts`) with an 8-second timeout. It caches the result in `journal-data` under `daily-quote-<date>`, and only one request runs at a time.
- **Showing it:** each time the tab gains focus, `DailyQuote` waits for that request and reads the cached quote. If there isn't one, it shows one of `FALLBACK_QUOTES` (`constants/fallbackQuotes.ts`), picked by day number.

## Known issues and ideas

- [x] **No way back or to edit:** fixed by swipe-down navigation; going back prefills today's saved values.
- [ ] **Midnight doesn't reset the flow:** the starting step and drafts are read once, when `StepFlow` mounts. If the app stays open past midnight, it keeps yesterday's step and typed values, but saves go to the new day.
- [x] **The journal input is small:** now multiline (120–240px tall). The forms no longer use react-hook-form; they are controlled by `StepFlow`.
- [ ] **Swipe-only navigation:** there is no VoiceOver action or button to change step, so screen-reader users can't move through the flow.
- [ ] **Swiping on a focused multiline input** may scroll the text inside it instead of changing step; swiping on the label or empty space always works.
- [ ] **Gratitude inputs don't capitalize:** they set `autoCapitalize="none"`.
- [ ] **Raw date in the calendar detail:** the selected day is shown as `YYYY-MM-DD`.
- [ ] **Future dates are selectable:** you can move to future months and tap future days.
- [ ] **Quotes pile up:** `journal-data` keeps every day's quote and is never pruned.
- [ ] **Dead code:** `JournalSteps.Save`, `JournalDataKeys.JournalEntries`, the `Screens` enum, `clearJournalEntries`, and commented-out code in `storage/journal.ts`.
- [ ] **Inconsistent imports:** the screen and forms use relative imports, while newer code uses the `@/` alias.

## Changelog

- 2026-12-05: Doc created.
- 2026-12-05: Swipe up/down replaces the Continue and Submit buttons, with drag-to-fade transitions. Steps save on swipe up and may be left blank. Calendar → Journal goes back with prefilled values. Daily quote is 1.25× larger (Trello EJ874KMC).
