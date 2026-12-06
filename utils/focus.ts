// Pomodoro rules for the Focus tab.

// Focus duration presets in minutes. The first is the default.
export const PRESET_MINUTES = [25, 20, 15];
export const SHORT_BREAK_MINUTES = 5;
export const LONG_BREAK_MINUTES = 30;
// Every this many finished timers, the break is the long one; the count then
// starts over.
export const LONG_BREAK_EVERY = 3;

export type FocusQueueItem = {
  id: string,
  activity: string,
};

// Break length in seconds after `completedCount` timers have finished this
// session (counting the one that just ended).
export const getBreakSeconds = (completedCount: number): number => {
  const isLong = completedCount > 0 && completedCount % LONG_BREAK_EVERY === 0;
  return (isLong ? LONG_BREAK_MINUTES : SHORT_BREAK_MINUTES) * 60;
};

// Trims the typed activity; returns null when nothing is left to add.
export const normalizeActivity = (text: string): string | null => {
  const activity = text.trim();
  return activity === "" ? null : activity;
};

// The Focus tab's swipe flow: the queue, then (swipe up) the timer.
export const FOCUS_STEPS = ["queue", "timer"] as const;
export type FocusStep = typeof FOCUS_STEPS[number];
