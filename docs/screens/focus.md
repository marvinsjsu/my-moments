# Focus

The Focus tab is a Pomodoro-style timer. You name what you're focusing on, pick 25, 20 or 15 minutes, and run the timer. Finished sessions are logged for the day. A tasks list slides in from the right, and the oldest open task is shown above the timer.

## Files

| Role | File |
| --- | --- |
| Route | `app/(tabs)/focus/index.tsx` (re-exports the screen) |
| Screen | `screens/FocusScreen.tsx`: `FocusScreen` (drawer + provider) and `FocusTimer` (main view) |
| Timer modal | `components/modals/FocusModal.tsx` → `components/styled/FocusCountdown.tsx` → `components/styled/TimerRing.tsx` |
| Countdown logic | `hooks/useCountdown.ts` |
| History modal | `components/modals/FocusListModal.tsx` |
| Pomodoro info | `components/modals/PomodoroModal.tsx` (static text) |
| Tasks | `context/TasksContext.tsx`, `components/styled/TasksPanel.tsx`, `components/styled/FocusTask.tsx`, `utils/tasks.ts`, `storage/tasks.ts` |
| Focus log storage | `storage/focus.ts` |
| Shared modal shell | `components/styled/Modal.tsx`: a full-screen RN `Modal` on the gradient, with custom open/close buttons |
| Tests | `__tests__/hooks/useCountdown.test.ts`, `__tests__/utils/tasks.test.ts` |

## Layout

`FocusScreen` wraps everything in a `TasksProvider` and a `react-native-drawer-layout` `Drawer`: right side, `front` type, with `TasksPanel` as its content.

`FocusTimer` shows:
- **The center:** "I am focusing on ..." with a text input, and the next-arrow button that opens `FocusModal`. The button is disabled while the input is empty.
- **The footer:** Pomodoro info, a checkbox icon that opens the tasks drawer, and a list icon that opens today's focus history.

## Timer flow

1. **Opening:** tapping the next arrow opens `FocusModal`, which renders `FocusCountdown` with the activity text. The current task (`FocusTask`) appears under the activity.
2. **Waiting:** `useCountdown()` is created with no initial value, so the timer waits for the play button.
   - Presets are 25, 20 and 15 minutes; 25 is the default.
   - Presets lock once the timer starts.
3. **Running:** play, pause and resume all use the same button.
   - The screen is kept awake (`expo-keep-awake`) only while the timer is running.
   - `TimerRing` drains clockwise from 12 o'clock.
4. **Finishing:** when `countDown` reaches `-1` (`isComplete`), the session is saved with `addFocusItem` and the phone vibrates. The ring then pulses 3 times, and `onDone` swaps in `SuccessImage`.
5. **Closing:** the close button hides the modal and calls `reset` on the form, which clears the activity input.

**How `useCountdown` keeps time:** it works from an end timestamp, not by counting ticks. It recomputes every 250ms and again when the app returns to the foreground, so it stays accurate when iOS suspends JS timers in the background. It always reports `0` before `-1`.

## Data

- **Focus log:** stored under `focus-data` as `Record<"focus-entries-YYYY-MM-DD", FocusItem[]>`, where `FocusItem = { activity, duration }` and `duration` is in seconds. Newest entries come first. Every day's entries are kept.
- **History modal:** `FocusListModal` reloads `getFocusEntries()` (today's only) each time it opens. It forces the reload by setting a timestamp in state.
- **Tasks:** stored under `task-data` as `TaskItem[]` (`{ id, title, completed }`). `TasksContext` loads them once, saves 300ms after a change (never before the load finishes), and re-sorts 850ms after a change: open tasks first, then completed, each oldest first.
  - Ids are `"<timestamp>-<counter>"` and are compared numerically.
  - `getCurrentTask` returns the oldest open task, which `FocusTask` shows and lets you check off.

## Known issues and ideas

- [ ] **No alert when the timer ends in the background:** completion only vibrates, and only while the app is open. With the screen locked or another app in front, nothing happens. A local notification scheduled at the end time would fix it.
- [ ] **Stopping early logs nothing:** closing the modal before the end saves no record, not even a partial one.
- [ ] **No break timer:** the Pomodoro info describes 5- and 15-minute breaks, but the app has no break mode and doesn't count Pomodoros.
- [ ] **History shows only today:** earlier days are stored but can't be viewed. A calendar like the one on Thoughts could cover this.
- [ ] **The activity input isn't validated:**
  - A whitespace-only activity enables the button.
  - The text isn't trimmed before it's saved.
  - The form's `required` rule never runs, because `handleSubmit` is never called.
  - The value is kept twice: in react-hook-form and in local `activity` state.
- [ ] **No other durations:** only the three presets exist.
- [ ] **Dead code:**
  - `initFocus` (`storage/focus.ts`) is never called.
  - `FocusModal` has a commented-out `clearFocusEntries` call and an unused `nextButtonCallback` prop.
  - These components aren't used anywhere: `components/styled/Countdown.tsx` (a "3, 2, 1, Go!" countdown), `components/styled/PressableIcon.tsx`, `components/styled/Weather.tsx` (a stub).
- [ ] **Inconsistent imports:** `FocusScreen` and the modals use relative imports, while newer code uses the `@/` alias.

## Changelog

- 2026-12-05: Doc created.
