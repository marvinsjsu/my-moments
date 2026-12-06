import { getData, storeData } from "@/storage";
import {
  QUOTE_RETRY_MS,
  getDailyQuote,
  getDailyQuoteKey,
  initJournal,
  peekDailyQuote,
  resetDailyQuoteCache,
} from "@/storage/journal";

jest.mock("@/storage", () => ({
  getData: jest.fn(),
  storeData: jest.fn(),
  removeItem: jest.fn(),
}));

const mockGetData = getData as jest.Mock;
const mockStoreData = storeData as jest.Mock;

const zenResponse = (q: string, a: string) => ({
  ok: true,
  status: 200,
  json: async () => [{ q, a, h: "" }],
});

describe("daily quote cache", () => {
  let fetchMock: jest.Mock;
  let warn: jest.SpyInstance;

  beforeEach(() => {
    resetDailyQuoteCache();
    mockGetData.mockReset().mockResolvedValue(undefined);
    mockStoreData.mockReset().mockResolvedValue(undefined);
    fetchMock = jest.fn();
    globalThis.fetch = fetchMock;
    warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    warn.mockRestore();
    jest.useRealTimers();
  });

  it("doesn't fetch when today's quote is stored, and keeps it in memory", async () => {
    const stored = { quoteText: "Stored", quoteAuthor: "Someone", source: "zenquotes" };
    mockGetData.mockResolvedValue({ [getDailyQuoteKey()]: stored });

    expect(peekDailyQuote()).toBeUndefined();
    await initJournal();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(peekDailyQuote()).toEqual(stored);

    // Later reads come from memory, not storage.
    mockGetData.mockClear();
    expect(await getDailyQuote()).toEqual(stored);
    expect(mockGetData).not.toHaveBeenCalled();
  });

  it("fetches once, stores the quote and serves it from memory afterwards", async () => {
    fetchMock.mockResolvedValue(zenResponse("Fetched", "Author"));

    expect(await initJournal()).toBe(true);
    await initJournal();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(mockStoreData).toHaveBeenCalledTimes(1);
    expect(peekDailyQuote()?.quoteText).toBe("Fetched");
  });

  it("waits QUOTE_RETRY_MS after a failed fetch before trying again", async () => {
    jest.useFakeTimers({ now: new Date(2026, 11, 5, 9, 0) });
    fetchMock.mockRejectedValueOnce(new Error("offline"));

    expect(await initJournal()).toBe(false);
    expect(await initJournal()).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    jest.setSystemTime(Date.now() + QUOTE_RETRY_MS);
    fetchMock.mockResolvedValue(zenResponse("Back online", "Author"));

    expect(await initJournal()).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(peekDailyQuote()?.quoteText).toBe("Back online");
  });

  it("forgets the in-memory quote when the day changes", async () => {
    jest.useFakeTimers({ now: new Date(2026, 11, 5, 23, 59) });
    fetchMock.mockResolvedValue(zenResponse("Today", "Author"));
    await initJournal();
    expect(peekDailyQuote()?.quoteText).toBe("Today");

    jest.setSystemTime(new Date(2026, 11, 6, 0, 1));
    expect(peekDailyQuote()).toBeUndefined();
  });
});
