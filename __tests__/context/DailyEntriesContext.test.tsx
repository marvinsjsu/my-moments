import { act, create } from "react-test-renderer";
import { createElement } from "react";

import { DailyEntriesProvider, useDailyEntries } from "@/context/DailyEntriesContext";
import { getDailyEntries, saveDailyEntries } from "@/storage/dailyEntries";
import { getDate } from "@/utils/time";
import { DailyEntries } from "@/types/data";

jest.mock("@/storage/dailyEntries", () => ({
  getDailyEntries: jest.fn(),
  saveDailyEntries: jest.fn(),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mockGet = getDailyEntries as jest.Mock;
const mockSave = saveDailyEntries as jest.Mock;

const past: DailyEntries = {
  "2020-01-02": { date: "2020-01-02", journal: "old day" },
};

const gratitude = { gratitude1: "a", gratitude2: "b", gratitude3: "c" };
const great = { great1: "x", great2: "", great3: "z" };

type Ctx = ReturnType<typeof useDailyEntries>;

function mount() {
  const result: { current: Ctx | null } = { current: null };

  function Probe() {
    result.current = useDailyEntries();
    return null;
  }

  act(() => {
    create(createElement(DailyEntriesProvider, null, createElement(Probe)));
  });

  return () => result.current!;
}

const flush = () => act(async () => { await Promise.resolve(); });

describe("DailyEntriesContext", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockGet.mockReset();
    mockSave.mockReset().mockResolvedValue(undefined);
  });
  afterEach(() => jest.useRealTimers());

  it("never saves before the stored entries have loaded", async () => {
    let resolveLoad: (value: DailyEntries) => void = () => {};
    mockGet.mockReturnValue(new Promise<DailyEntries>((resolve) => { resolveLoad = resolve; }));

    const ctx = mount();
    act(() => { jest.advanceTimersByTime(1000); });

    expect(ctx().isLoaded).toBe(false);
    expect(mockSave).not.toHaveBeenCalled();

    // Edits before loading are ignored rather than clobbered later.
    act(() => ctx().saveJournal("too early"));
    expect(ctx().entries).toEqual({});

    resolveLoad(past);
    await flush();
    act(() => { jest.advanceTimersByTime(1000); });

    expect(ctx().isLoaded).toBe(true);
    expect(mockSave).toHaveBeenCalledWith(past);
    expect(mockSave).not.toHaveBeenCalledWith({});
  });

  it("becomes loaded when loading fails", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    mockGet.mockRejectedValue(new Error("boom"));

    const ctx = mount();
    await flush();

    expect(ctx().isLoaded).toBe(true);
    warn.mockRestore();
  });

  it("stores every step of today in one entry, keeping past days", async () => {
    mockGet.mockResolvedValue(past);
    const ctx = mount();
    await flush();

    act(() => ctx().saveGratitude(gratitude));
    act(() => ctx().saveTodayGreat(great));
    act(() => ctx().saveAffirmation(" I am calm "));
    act(() => ctx().saveJournal("today"));
    act(() => { jest.advanceTimersByTime(1000); });

    const today = getDate();
    expect(mockSave).toHaveBeenCalledTimes(1);
    expect(mockSave).toHaveBeenCalledWith({
      ...past,
      [today]: { date: today, gratitude, great, affirmation: "I am calm", journal: "today" },
    });
  });

  it("clears a step when it is saved blank, so going back and emptying it removes it", async () => {
    mockGet.mockResolvedValue({});
    const ctx = mount();
    await flush();

    act(() => ctx().saveGratitude(gratitude));
    act(() => ctx().saveTodayGreat(great));
    act(() => ctx().saveAffirmation("I am"));
    act(() => ctx().saveJournal("today"));
    act(() => ctx().saveGratitude({ gratitude1: " ", gratitude2: "", gratitude3: "" }));
    act(() => ctx().saveTodayGreat({ great1: "", great2: "", great3: " " }));
    act(() => ctx().saveAffirmation(""));
    act(() => ctx().saveJournal("   "));

    const today = getDate();
    expect(ctx().entries[today]).toEqual({ date: today });
  });
});
