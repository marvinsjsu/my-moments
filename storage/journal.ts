import { containsKey, getData, removeItem, storeData } from "../storage";
import { DataKeys, JournalDataKeys } from '../constants';
import { QuoteApiURL } from "../constants/api";
import { FALLBACK_QUOTES } from "../constants/fallbackQuotes";
import { getDate } from "../utils/time";
import { parseZenQuote } from "../utils/dailyQuote";

import { DailyQuoteItem } from "../types/data";

export const getDailyQuoteKey = () => {
  return `${JournalDataKeys.DailyQuote}-${getDate()}`;
};

export const getDailyQuote = async (): Promise<DailyQuoteItem | undefined> => {
  const journalData = await getData(DataKeys.JournalData);
  return journalData?.[getDailyQuoteKey()];
};

// Same fallback quote all day, a different one each day.
export const getFallbackQuote = (): DailyQuoteItem => {
  const dayNumber = Math.floor(Date.now() / (24 * 60 * 60 * 1000));
  return FALLBACK_QUOTES[dayNumber % FALLBACK_QUOTES.length];
};

export const initJournal = async (): Promise<Boolean> => {
  const hasJournalEntries = await containsKey(DataKeys.JournalData);

  if (!hasJournalEntries) {
    try {
      const dailyQuote = await fetchDailyQuote();
      const dailyQuoteKey = getDailyQuoteKey();
      // const journalEntries = await getJournalEntries();

      await storeData(DataKeys.JournalData, {
        [dailyQuoteKey]: dailyQuote, 
      });
      return true;
    } catch (error) {
      console.warn('Fetching journal data error: ', error);
      return false;
    }
  } else {
    let dailyQuote = await getDailyQuote();
    if (!dailyQuote) {
      await loadDailyQuote();
    }
  }

  return false;
};

export const loadDailyQuote = async (): Promise<Boolean> => {
  try {
    const dailyQuote = await fetchDailyQuote();
    const dailyQuoteKey = getDailyQuoteKey();

    const journalData = (await getData(DataKeys.JournalData)) ?? {};
    journalData[dailyQuoteKey] = dailyQuote;
    await storeData(DataKeys.JournalData, journalData);
    return true;
  } catch (error) {
    console.warn('Error loading daily quote: ', error);
  }

  return false;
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

let pendingJournalInit: Promise<Boolean> | null = null;

/**
 * Runs initJournal at most once at a time and never rejects, so callers can
 * start it without blocking startup and later await the same request.
 */
export const startJournalInit = (): Promise<Boolean> => {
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


