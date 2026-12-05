

export type FormDataItem = {
  name: string,
  value: string,
};

export type GratitudeFormData = {
  gratitude1: string,
  gratitude2: string,
  gratitude3: string,
};

// Answers to "What would make today great?".
export type TodayGreatFormData = {
  great1: string,
  great2: string,
  great3: string,
};

export type JournalFormData = {
  journal: string,
};

export type DailyQuoteItem = {
  quoteText: string,
  quoteAuthor: string,
  senderName?: string,
  senderLink?: string,
  quoteLink?: string,
  // Set on quotes fetched from ZenQuotes, which then show its credit. Older
  // cached quotes (from forismatic) and the fallback quotes have none.
  source?: "zenquotes",
};

// One entry per day, stored in an object keyed by the day key (YYYY-MM-DD).
// Filled in from the Gratitude tab (gratitude, great, affirmation) and the
// Journal tab (journal).
// Last night's bedtime and this morning's wake time, each "HH:MM" (24-hour,
// local). Either may be missing if the user only set one.
export type SleepTimes = {
  bedtime?: string,
  wakeTime?: string,
};

export type DailyEntry = {
  date: string,
  gratitude?: GratitudeFormData,
  great?: TodayGreatFormData,
  affirmation?: string,
  journal?: string,
  sleep?: SleepTimes,
};

export type DailyEntries = Record<string, DailyEntry>;

export type FocusItem = {
  activity: string,
  duration: number,
};

export type TaskItem = {
  id: string,
  title: string,
  completed: boolean,
};


export type GameType = "tic-tac-toe" | "connect-four";

// `winner` is the winning mark/color ("x", "o", "red", "yellow"), or null for a draw.
export type Match = {
  id: number,
  game: GameType,
  winner: string | null,
  date: string,
};

// Appearance chosen on the Settings tab. "dark" is the original look: a colored
// gradient with white text. "light" flips it: a pale background with text in
// the app color.
export type ThemeMode = "dark" | "light";

// The app color that tints the background, chrome and (in light mode) text.
export type AppColor = "purple" | "teal";

export type ThemeSettings = {
  mode: ThemeMode,
  appColor: AppColor,
};
