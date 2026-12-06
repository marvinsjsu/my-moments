# Gratitude

The Gratitude tab (formerly "Thoughts") is a daily ritual: read a quote, write three things you're grateful for, three things that would make today great, then a daily affirmation. You move between the steps by swiping up (next) and down (back). It resumes wherever you left off today. Journal writing and the calendar of past days moved to the [Journal tab](journal.md).

## Files

| Role | File |
| --- | --- |
| Route | `app/(tabs)/index.tsx` (re-exports the screen; it stays `index` so Gratitude is the first tab) |
| Screen | `screens/GratitudeScreen.tsx` |
| Swipe flow | `components/styled/SwipeFlow.tsx` (shared with Journal) |
| State | `context/DailyEntriesContext.tsx`, provided by `app/(tabs)/_layout.tsx` |
| Storage | `storage/dailyEntries.ts` (entries), `storage/journal.ts` (daily quote) |
| Steps | `components/styled/DailyQuote.tsx` (with `PlantLoader.tsx`), `components/forms/gratitude/` (`GratitudeForm`, `TodayGreatForm`, `AffirmationForm`, shared `ListForm`), `components/styled/GratitudeCelebration.tsx` (Done) |
| Celebration | `components/styled/Confetti.tsx`; animated meme `assets/memes/future-strengths.gif` (400px, 15fps, looping; converted from the source MP4); "confetti seen" flag in `storage/celebration.ts`; past memories and `getCelebrationKind` in `utils/dailyEntries.ts` (`getPastMemories`, `pickRandom`, `formatPastMemory`) |
| Quote parsing | `utils/dailyQuote.ts` (`parseZenQuote`), tested in `__tests__/utils/dailyQuote.test.ts` |
| Step order and value cleanup | `utils/dailyEntries.ts` (`GRATITUDE_STEPS`, `getInitialGratitudeStep`, `getAdjacentStep`, `normalizeList`, `normalizeText`) |
| Tests | `__tests__/context/DailyEntriesContext.test.tsx`, `__tests__/utils/dailyEntries.test.ts` |

`GratitudeScreen` renders only the background until entries have loaded, then mounts `GratitudeFlow`, which reads today's entry once to choose the starting step and prefill the forms, and renders a `SwipeFlow`.

The `DailyEntriesProvider` wraps the whole tab layout, so Gratitude and Journal share one copy of the entries: the Journal calendar shows what was just written here without reloading.

## Step flow

The steps come from `GRATITUDE_STEPS` in `utils/dailyEntries.ts`: `Start → Gratitude → Great → Affirmation → Done` (the `FlowSteps` enum in `constants/index.ts`).

1. **Choosing where to start.** `getInitialGratitudeStep` looks at today's entry:
   - "today great" or affirmation saved → Affirmation
   - gratitude saved → Great
   - nothing saved → Start

   That applies when the app opens and when you tap the tab bar. Swiping left or right into the tab (`TabSwipe`) always starts on Start instead: it navigates with a new `flowReset` route param (`FLOW_RESET_PARAM` in `constants/index.ts`, values from `nextFlowResetKey` in `utils/tabs.ts`), and `GratitudeFlow` uses that value as `SwipeFlow`'s `key`, so the flow remounts on its first step. The drafts live in `GratitudeFlow`, so they stay filled in.
2. **Start:** `<DailyQuote />`. The quote (45pt bold italic, 71pt line height, no quotation marks) and author (20pt, upright, no leading dash, 14px below the quote) are centered, with a small underlined "Inspirational quotes provided by ZenQuotes API" link under quotes that came from ZenQuotes. The gap from the quote to the swipe-up icon is 96px (1.5× the 64px the other steps get), via `DailyQuote`'s bottom margin. While the quote loads, `PlantLoader` shows a seedling growing out of a pot on a loop.
3. **Gratitude:** "I am grateful for ..." (italic, 1.5× the base 14pt size) and three multiline inputs. Any may be left blank. Each input is numbered ("1.", "2.", "3."); the numbers are labels drawn where a placeholder would sit, so they stay visible while typing, and the text starts after them. Typed text is 1.75× the base size (24.5pt) with a 37pt line height (1.5× the font size); `INPUT_FONT_SIZE` and `INPUT_LINE_HEIGHT` in `ListForm.tsx`.
4. **Great:** "What would make today great?" in the same style, with three inputs.
5. **Affirmation:** "Daily Affirmation" in the same style, with one input (same text size, "I am ..." placeholder).
6. **Done:** `GratitudeCelebration`, reached only by swiping up past the affirmation. The swipe decides what it shows from the days *before* today (`getPastMemories`: every non-blank gratitude answer and affirmation):
   - **No earlier day has any (the user's first day), confetti never seen:** "Your first day of gratitude!" while `Confetti` falls over the whole screen. The confetti is rendered by `GratitudeFlow` outside `SwipeFlow`, so the scroll view doesn't clip it; it ignores touches and is hidden from VoiceOver. Playing it sets the `seen-first-day-confetti` flag (`DataKeys.SeenFirstDayConfetti`), so it plays only once ever.
   - **First day, confetti already seen:** the "I don't have weak points / I only have future strengths" meme, an animated GIF that loops, with an accessibility label carrying its caption.
   - **Otherwise:** `PlantLoader once` grows the plant a single time and leaves it grown, above one random past memory: "On December 3, 2026, I was grateful for {answer}" or "On December 3, 2026, {affirmation}". Users who already had past entries never see the confetti or the meme.
   `getCelebrationKind` makes this choice. `GratitudeScreen` loads the flag before mounting the flow, so it is known by the first swipe. Each swipe up past the affirmation picks again. Swiping down returns to the affirmation. Reopening the tab still resumes on Affirmation, so the celebration only plays on a swipe.

Below each step is a 54px `gesture-swipe-up` icon at 20% opacity. Done has no icon: `GratitudeFlow` passes `showLastStepHint={false}` to `SwipeFlow` (Journal keeps its swipe-down icon on the Calendar). There are no Continue or Submit buttons.

**Drafts and saving:** `GratitudeFlow` holds the form values, prefilled from today's saved entry. Each step saves when you swipe up past it; going back with a swipe down keeps what was typed but doesn't save it. The affirmation also saves as you type (the context batches writes), so it isn't lost if you leave without swiping.

## Swiping and transitions

`SwipeFlow` wraps the step in a `react-native-gesture-handler` pan gesture. Reanimated drives the animation.

- **Dragging:** the step follows the finger vertically and fades as it moves; it is fully transparent at `FADE_DISTANCE` (160px). At either end of the flow the drag is damped to a quarter of the distance and springs back.
- **Committing:** releasing past `SWIPE_DISTANCE` (80px), or flicking faster than `SWIPE_VELOCITY` (600px/s), moves on. The step slides out and fades (180ms), `commitStep` runs on the JS thread, and the next step slides in from the opposite side and fades in (240ms).
- **On commit:** `commitStep` dismisses the keyboard. On a swipe up it calls the screen's `onLeaveForward(step)`, which saves that step.
- **Double swipes:** an `isTransitioning` shared value ignores gestures until the new step has finished entering.
- **Horizontal swipes:** the pan fails after 25px of sideways movement, which leaves the touch to `TabSwipe` (see [README.md](README.md#switching-tabs-by-swiping)) to change tab.
- **Scrolling:** the steps sit in a `ScrollView`, and the pan runs alongside its native gesture. When a step is taller than the screen, a swipe only changes step once the content is scrolled to the matching edge. Bouncing is off so the two don't fight.

## Data model and saving

- **Storage key:** `DataKeys.DailyEntriesData`, whose value is still `thoughts-data` so data saved before the rename keeps loading.
- **Shape:** `DailyEntries = Record<"YYYY-MM-DD", DailyEntry>`, where `DailyEntry` is `{ date, gratitude?, great?, affirmation?, journal?, sleep? }` (`types/data.ts`; `sleep` comes from the Journal tab, see [journal.md](journal.md)). The day key comes from `utils/time.getDate()`.
- **Updates:** `saveGratitude`, `saveTodayGreat`, `saveAffirmation` and `saveJournal` all go through `saveField`, which sets one field of today's entry. It ignores calls made before the load finishes, so empty initial state can't overwrite stored data.
- **Blank values:** values are trimmed. Blank text, or a list whose answers are all blank, removes that field from today's entry, so a skipped step doesn't put a dot on the calendar.
- **Writing:** any change to `entries` schedules a single write of the whole object, 300ms later. The write is also blocked until loading is done.

## Daily quote

- **At launch:** `hooks/useCachedResources.ts` runs `migrateDateKeys()` (`storage/migrations.ts`), then calls `startJournalInit()` without waiting for it.
- **Fetching:** `startJournalInit` fetches ZenQuotes' quote of the day (`https://zenquotes.io/api/today`, in `constants/api.ts`) with an 8-second timeout. `parseZenQuote` turns the `[{ q, a }]` response into a `DailyQuoteItem` with `source: "zenquotes"`, and rejects a response with no quote or ZenQuotes' rate-limit reply (author `zenquotes.io`). It caches the result in `journal-data` under `daily-quote-<date>`, and only one request runs at a time. A quote already cached from forismatic for the day is kept (shown without the credit).
- **Fetching once a day:** `initJournal` only fetches when today's quote isn't cached. Once read or fetched, the quote is also kept in memory (`peekDailyQuote`), keyed by day, so later reads skip storage. After a failed fetch (offline, timeout, rate limit) it waits `QUOTE_RETRY_MS` (5 minutes) before trying again, instead of retrying each time the tab gains focus. Tested in `__tests__/storage/journal.test.ts`.
- **Showing it:** `DailyQuote` starts from the in-memory quote, so a cached quote shows at once. Each time the tab gains focus it also waits for that request and reads the cached quote, which picks up a new day's quote; the plant shows only while there is nothing to show yet. If there's no quote, it shows one of `FALLBACK_QUOTES` (`constants/fallbackQuotes.ts`), picked by day number.

## Known issues and ideas

- [x] **No way back or to edit:** fixed by swipe-down navigation; going back prefills today's saved values.
- [ ] **Midnight doesn't reset the flow:** the starting step and drafts are read once, when the flow mounts. If the app stays open past midnight, it keeps yesterday's step and typed values, but saves go to the new day.
- [ ] **Swipe-only navigation:** there is no VoiceOver action or button to change step, so screen-reader users can't move through the flow. The swipe icons have accessibility labels but aren't actions.
- [ ] **Swiping on a focused multiline input** may scroll the text inside it instead of changing step; swiping on the label or empty space always works.
- [ ] **List inputs don't capitalize:** they set `autoCapitalize="none"`.
- [x] **Brief plant flash:** fixed; a quote already in memory shows straight away. The plant can still flash once per app launch, on the first read from storage.
- [x] **The quote isn't italic:** fixed; it uses `SansProItalicText`.
- [ ] **Quotes pile up:** `journal-data` keeps every day's quote and is never pruned.
- [x] **Dead code:** `JournalSteps.Save` went with the rename to `FlowSteps`. Still left: `JournalDataKeys.JournalEntries`, the `Screens` enum, `clearJournalEntries`, and commented-out code in `storage/journal.ts`.
- [ ] **Inconsistent imports:** `DailyQuote` and `storage/journal.ts` still use relative imports, while newer code uses the `@/` alias.

## Changelog

- 2026-12-05: Doc created.
- 2026-12-05: Swiping left/right into the tab always starts on the quote. The daily quote is kept in memory (no plant flash once loaded), and a failed fetch isn't retried for 5 minutes (Trello epJL2gZO).
- 2026-12-05: First-day confetti plays only once ever (stored flag); later first-day celebrations show a meme instead (Trello lh62zQXp).
- 2026-12-05: The meme is now the animated GIF; it had shipped as a single still frame (Trello lh62zQXp).
- 2026-12-05: Quote italic without quotation marks, line height 1.25×; author upright with 1.75× the gap above it. Numbers on the list inputs stay visible as labels. Input text 1.75× larger with 1.5× line spacing. No swipe icon on Done (Trello rTYAYgxd).
- 2026-12-05: Swipe up/down replaces the Continue and Submit buttons, with drag-to-fade transitions. Steps save on swipe up and may be left blank. Calendar → Journal goes back with prefilled values. Daily quote is 1.25× larger (Trello EJ874KMC).
- 2026-12-05: Daily quote from ZenQuotes (with its credit), 1.5× larger, with 1.5× the gap to the swipe icon. New Done step after the affirmation: confetti on the user's first day, otherwise the plant grows above a random past gratitude or affirmation (Trello 4ZscQFQV).
- 2026-12-05: Renamed from Thoughts to Gratitude, with a hand-heart tab icon. Centered quote with an italic author, plant animation while loading, swipe icons instead of text hints, italic 1.5× prompts, and new "What would make today great?" and Daily Affirmation steps. Journal and Calendar moved to the new Journal tab (Trello lgSBQK7P).
