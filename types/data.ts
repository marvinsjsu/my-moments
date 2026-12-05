

export type FormDataItem = {
  name: string,
  value: string,
};

export type GratitudeFormData = {
  gratitude1: string,
  gratitude2: string,
  gratitude3: string,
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
};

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
