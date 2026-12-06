import { getData, removeItem, storeData } from "../storage";
import { DataKeys, JournalDataKeys } from '../constants';
import { QuoteApiURL } from "../constants/api";
import { FALLBACK_QUOTES } from "../constants/fallbackQuotes";
import { getDate } from "../utils/time";
import { parseZenQuote } from "../utils/dailyQuote";

import { DailyQuoteItem } from "../types/data";

export const getDailyQuoteKey = () => {
  return `${JournalDataKeys.DailyQuote}-${getDate()}`;
};

// Today's quote, kept in memory once read or fetched, so the Gratitude tab can
// show it straight away instead of waiting on a storage read. Keyed by day, so
// it goes stale at midnight.
let memoryQuote: { key: string, quote: DailyQuoteItem } | null = null;

// After a failed fetch (offline, timeout, rate limit), the quote isn't fetched
// again for this long; the fallback quote shows meanwhile.
export const QUOTE_RETRY_MS = 5 * 60 * 1000;
let lastFailedFetchAt: number | null = null;

// Today's quote if it is already in memory; never reads storage.
export const peekDailyQuote = (): DailyQuoteItem | undefined => {
  return memoryQuote?.key === getDailyQuoteKey() ? memoryQuote.quote : undefined;
};

export const getDailyQuote = async (): Promise<DailyQuoteItem | undefined> => {
  const key = getDailyQuoteKey();
  if (memoryQuote?.key === key) return memoryQuote.quote;

  const journalData = await getData(DataKeys.JournalData);
  const quote: DailyQuoteItem | undefined = journalData?.[key];
  if (quote) memoryQuote = { key, quote };
  return quote;
};

// Same fallback quote all day, a different one each day.
export const getFallbackQuote = (): DailyQuoteItem => {
  const dayNumber = Math.floor(Date.now() / (24 * 60 * 60 * 1000));
  return FALLBACK_QUOTES[dayNumber % FALLBACK_QUOTES.length];
};

// Fetches today's quote only if it isn't cached yet and no fetch failed in the
// last QUOTE_RETRY_MS. Resolves to whether a quote was fetched.
export const initJournal = async (): Promise<boolean> => {
  if (await getDailyQuote()) return false;
  if (lastFailedFetchAt !== null && Date.now() - lastFailedFetchAt < QUOTE_RETRY_MS) return false;
  return loadDailyQuote();
};

export const loadDailyQuote = async (): Promise<boolean> => {
  try {
    const dailyQuote = await fetchDailyQuote();
    const dailyQuoteKey = getDailyQuoteKey();

    const journalData = (await getData(DataKeys.JournalData)) ?? {};
    journalData[dailyQuoteKey] = dailyQuote;
    await storeData(DataKeys.JournalData, journalData);
    memoryQuote = { key: dailyQuoteKey, quote: dailyQuote };
    lastFailedFetchAt = null;
    return true;
  } catch (error) {
    lastFailedFetchAt = Date.now();
    console.warn('Error loading daily quote: ', error);
  }

  return false;
};

// Forgets the in-memory quote and the last failed fetch. For tests.
export const resetDailyQuoteCache = () => {
  memoryQuote = null;
  lastFailedFetchAt = null;
};

const QUOTE_FETCH_TIMEOUT_MS = 8000;

export const fetchDailyQuote = async (): Promise<DailyQuoteItem> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), QUOTE_FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(QuoteApiURL, { signal: controller.signal });

    if (!response.ok) {
      throw new Error(`Quote request failed with status ${response.status}`);
    }

    return parseZenQuote(await response.json());
  } finally {
    clearTimeout(timeoutId);
  }
};

let pendingJournalInit: Promise<boolean> | null = null;

/**
 * Runs initJournal at most once at a time and never rejects, so callers can
 * start it without blocking startup and later await the same request.
 */
export const startJournalInit = (): Promise<boolean> => {
  if (!pendingJournalInit) {
    pendingJournalInit = initJournal()
      .catch((error) => {
        console.warn('Journal init failed: ', error);
        return false;
      })
      .finally(() => {
        pendingJournalInit = null;
      });
  }

  return pendingJournalInit;
};

// export const getJournalEntries = async (): Promise<JournalEntry[]> => {

// };

export const clearJournalEntries = async () => {
  await removeItem(DataKeys.JournalData);
};


