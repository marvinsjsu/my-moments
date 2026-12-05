import { act, create } from "react-test-renderer";
import { createElement } from "react";

import { ThoughtsProvider, useThoughts } from "@/context/ThoughtsContext";
import { getThoughts, saveThoughts } from "@/storage/thoughts";
import { getDate } from "@/utils/time";
import { ThoughtEntries } from "@/types/data";

jest.mock("@/storage/thoughts", () => ({
  getThoughts: jest.fn(),
  saveThoughts: jest.fn(),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mockGet = getThoughts as jest.Mock;
const mockSave = saveThoughts as jest.Mock;

const past: ThoughtEntries = {
  "2020-01-02": { date: "2020-01-02", journal: "old day" },
};

const gratitude = { gratitude1: "a", gratitude2: "b", gratitude3: "c" };

type Ctx = ReturnType<typeof useThoughts>;

function mount() {
  const result: { current: Ctx | null } = { current: null };

  function Probe() {
    result.current = useThoughts();
    return null;
  }

  act(() => {
    create(createElement(ThoughtsProvider, null, createElement(Probe)));
  });

  return () => result.current!;
}

const flush = () => act(async () => { await Promise.resolve(); });

describe("ThoughtsContext", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockGet.mockReset();
    mockSave.mockReset().mockResolvedValue(undefined);
  });
  afterEach(() => jest.useRealTimers());

  it("never saves before the stored entries have loaded", async () => {
    let resolveLoad: (value: ThoughtEntries) => void = () => {};
    mockGet.mockReturnValue(new Promise<ThoughtEntries>((resolve) => { resolveLoad = resolve; }));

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

  it("stores today's gratitude and journal in one entry, keeping past days", async () => {
    mockGet.mockResolvedValue(past);
    const ctx = mount();
    await flush();

    act(() => ctx().saveGratitude(gratitude));
    act(() => ctx().saveJournal("today"));
    act(() => { jest.advanceTimersByTime(1000); });

    const today = getDate();
    expect(mockSave).toHaveBeenCalledTimes(1);
    expect(mockSave).toHaveBeenCalledWith({
      ...past,
      [today]: { date: today, gratitude, journal: "today" },
    });
  });

  it("clears a step when it is saved blank, so going back and emptying it removes it", async () => {
    mockGet.mockResolvedValue({});
    const ctx = mount();
    await flush();

    act(() => ctx().saveGratitude(gratitude));
    act(() => ctx().saveJournal("today"));
    act(() => ctx().saveGratitude({ gratitude1: " ", gratitude2: "", gratitude3: "" }));
    act(() => ctx().saveJournal("   "));

    const today = getDate();
    expect(ctx().entries[today]).toEqual({ date: today });
  });
});
