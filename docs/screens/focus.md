# Focus

The Focus tab is a Pomodoro-style timer. You queue up the items you want to focus on, swipe up, and the timer runs them one after another, with a break between items. Finished sessions are logged for the day. A tasks list slides in from the right, and the oldest open task is shown above the timer.

## Files

| Role | File |
| --- | --- |
| Route | `app/(tabs)/focus/index.tsx` (re-exports the screen) |
| Screen | `screens/FocusScreen.tsx`: `FocusScreen` (drawer + provider), `FocusFlow` (the swipe flow) and `FocusQueue` (step 1) |
| Session state | `hooks/useFocusSession.ts`: the queue, the phase (ready / focus / break) and the one countdown |
| Pomodoro rules | `utils/focus.ts`: presets, break lengths (`getBreakSeconds`), the flow's steps |
| Timer step | `components/styled/FocusCountdown.tsx` → `components/styled/TimerRing.tsx`; `components/styled/SuccessImage.tsx` (the GIF) |
| Swipe flow | `components/styled/SwipeFlow.tsx` (shared with Gratitude and Journal) |
| Countdown logic | `hooks/useCountdown.ts` |
| History modal | `components/modals/FocusListModal.tsx` |
| Pomodoro info | `components/modals/PomodoroModal.tsx` (static text) |
| Tasks | `context/TasksContext.tsx`, `components/styled/TasksPanel.tsx`, `components/styled/FocusTask.tsx`, `utils/tasks.ts`, `storage/tasks.ts` |
| Focus log storage | `storage/focus.ts` |
| Tests | `__tests__/utils/focus.test.ts`, `__tests__/hooks/useCountdown.test.ts`, `__tests__/utils/tasks.test.ts` |

## Layout

`FocusScreen` wraps everything in a `TasksProvider` and a `react-native-drawer-layout` `Drawer`: right side, `front` type, with `TasksPanel` as its content.

`FocusFlow` creates the session with `useFocusSession()` and renders a two-step `SwipeFlow`. The session lives above the flow, so the timer keeps running when you swipe back to step 1. Swipe up for the timer, down for the queue. The flow's swipe icons replace the old next-arrow button.

1. **Queue (`FocusQueue`):** centered "I am focusing on ..." with a centered input and an add button. Return also adds, and the keyboard stays up so you can add several items. Text is trimmed, and empty text isn't added. Directly under the input (12 units) is the icon row: Pomodoro info, the checkbox that opens the tasks drawer, and today's focus history. The queued items are listed below, numbered in run order, each with a remove button. The item whose timer is running shows a timer icon instead and can't be removed.
2. **Timer (`FocusCountdown`):** see below.

## Timer flow

The session has three phases (`FocusPhase`):

1. **Ready:** the timer shows the first queued item at the selected duration with a play button.
   - Presets are 25, 20 and 15 minutes (25 by default). They apply to every item and can only be changed while ready.
   - After a break this view is the prompt for the next item, labelled "Up next". The user taps play to start it.
   - With an empty queue, the step says there is nothing to focus on. If items were finished this session, it shows the GIF and "All done!".
2. **Focus:** play, pause and resume use the same button, and `TimerRing` drains clockwise from 12 o'clock. When the countdown reaches `-1`:
   - the item is saved with `addFocusItem`
   - the phone vibrates
   - the ring pulses for 1.8s
   - the item then leaves the queue and the session's finished count goes up.
3. **Break:** only if more items remain. The GIF shows above a break countdown with "Up next" and a Skip button. The break is 5 minutes, or 30 minutes after every 3rd finished timer (3rd, 6th, ...), after which the count starts over (`getBreakSeconds`). When it ends, the phone buzzes briefly and the phase is Ready again.

The screen is kept awake (`expo-keep-awake`) only while a focus or break timer is running.

The queue and the finished count live only for the session: they are not persisted, and are lost when the tab unmounts or the app restarts.

**How `useCountdown` keeps time:** it works from an end timestamp, not by counting ticks. It recomputes every 250ms and again when the app returns to the foreground, so it stays accurate when iOS suspends JS timers in the background. It always reports `0` before `-1`.

## Data

- **Focus log:** stored under `focus-data` as `Record<"focus-entries-YYYY-MM-DD", FocusItem[]>`, where `FocusItem = { activity, duration }` and `duration` is in seconds. Newest entries come first. Every day's entries are kept.
- **History modal:** `FocusListModal` reloads `getFocusEntries()` (today's only) each time it opens. It forces the reload by setting a timestamp in state.
- **Tasks:** stored under `task-data` as `TaskItem[]` (`{ id, title, completed }`). `TasksContext` loads them once, saves 300ms after a change (never before the load finishes), and re-sorts 850ms after a change: open tasks first, then completed, each oldest first.
  - Ids are `"<timestamp>-<counter>"` and are compared numerically.
  - `getCurrentTask` returns the oldest open task, which `FocusTask` shows and lets you check off.

## Known issues and ideas

- [ ] **No alert when a timer ends in the background:** a focus or break end only vibrates, and only while the app is open. With the screen locked or another app in front, nothing happens. A local notification scheduled at the end time would fix it.
- [ ] **Stopping early logs nothing:** there is no stop button. Removing the running item isn't allowed, and leaving the timer mid-run saves no partial record.
- [ ] **The queue isn't persisted:** it is lost on app restart.
- [ ] **One GIF only:** `SuccessImage` always shows the same GIF; it could pick from a set.
- [ ] **History shows only today:** earlier days are stored but can't be viewed. A calendar like the one on Journal could cover this.
- [ ] **No other durations:** only the three presets exist.
- [ ] **Dead code:**
  - `initFocus` (`storage/focus.ts`) is never called.
  - These components aren't used anywhere: `components/styled/Countdown.tsx` (a "3, 2, 1, Go!" countdown), `components/styled/PressableIcon.tsx`, `components/styled/Weather.tsx` (a stub).
- [ ] **Inconsistent imports:** the modals use relative imports, while newer code uses the `@/` alias.

## Changelog

- 2026-12-05: Doc created.
- 2026-12-05: Focus became a two-step swipe flow: a queue of focus items, then a timer that runs them in order with 5-minute breaks (30 minutes after every 3rd timer) and a GIF after each one. The next-arrow button and `FocusModal` were removed; the step-1 text is centered and the icon row sits 12 units under the input.
