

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

