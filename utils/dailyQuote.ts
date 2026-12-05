import { DailyQuoteItem } from "@/types/data";

// ZenQuotes answers with this author, and a "Too many requests" text, in place
// of a quote when it rate-limits a client.
const ZENQUOTES_ERROR_AUTHOR = "zenquotes.io";

// Turns a ZenQuotes response (`[{ q, a }]`) into a quote. Throws when the
// response holds no usable quote, so the caller falls back to a local quote.
export const parseZenQuote = (data: unknown): DailyQuoteItem => {
  const first: unknown = Array.isArray(data) ? data[0] : undefined;
  const { q, a } = (first ?? {}) as { q?: unknown, a?: unknown };
  const quoteText = typeof q === "string" ? q.trim() : "";
  const quoteAuthor = typeof a === "string" ? a.trim() : "";

  if (!quoteText || !quoteAuthor) {
    throw new Error("Quote response has no quote");
  }
  if (quoteAuthor.toLowerCase() === ZENQUOTES_ERROR_AUTHOR) {
    throw new Error(`Quote request was refused: ${quoteText}`);
  }

  return { quoteText, quoteAuthor, source: "zenquotes" };
};
