import { DailyQuoteItem } from "../types/data";

// Shown when today's quote could not be downloaded (offline, API down).
export const FALLBACK_QUOTES: DailyQuoteItem[] = [
  {
    quoteText: "The unexamined life is not worth living.",
    quoteAuthor: "Socrates",
  },
  {
    quoteText: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
    quoteAuthor: "Will Durant",
  },
  {
    quoteText: "The only thing we have to fear is fear itself.",
    quoteAuthor: "Franklin D. Roosevelt",
  },
  {
    quoteText: "Nothing in life is to be feared, it is only to be understood.",
    quoteAuthor: "Marie Curie",
  },
  {
    quoteText: "I can't change the direction of the wind, but I can adjust my sails to always reach my destination.",
    quoteAuthor: "Jimmy Dean",
  },
  {
    quoteText: "Happiness is not something ready made. It comes from your own actions.",
    quoteAuthor: "Dalai Lama",
  },
  {
    quoteText: "The only way to do great work is to love what you do.",
    quoteAuthor: "Steve Jobs",
  },
];
