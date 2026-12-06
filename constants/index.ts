
export enum DataKeys {
  JournalData = "journal-data",
  FocusData = "focus-data",
  TaskData = "task-data",
  MatchHistory = "match-history",
  // Daily entries for the Gratitude and Journal tabs. The value predates the
  // rename from "Thoughts" and is kept so existing data still loads.
  DailyEntriesData = "thoughts-data",
  // Set once the first-day confetti on Gratitude's Done step has played.
  SeenFirstDayConfetti = "seen-first-day-confetti",
  // Light/dark mode and app color, chosen on the Settings tab.
  ThemeSettings = "theme-settings",
};

export enum JournalDataKeys {
  DailyQuote = "daily-quote",
  JournalEntries = "journal-entries",
  FocusEntries = "focus-entries",
};

export enum Screens {
  JournalScreen = "journal",
};

// Steps of the swipe flows on the Gratitude and Journal tabs.
export enum FlowSteps {
  Start = "start",
  Gratitude = "gratitude",
  Great = "great",
  Affirmation = "affirmation",
  // Gratitude's celebration, reached by swiping up past the affirmation.
  Done = "done",
  // Journal's first step: today's date and last night's sleep times.
  Sleep = "sleep",
  Journal = "journal",
  Calendar = "calendar",
};

// Route param TabSwipe sets, to a new value on each horizontal swipe, on the
// tab it opens. Gratitude and Journal restart their flow at the first step
// when it changes; tapping the tab bar leaves it as it was.
export const FLOW_RESET_PARAM = "flowReset";
