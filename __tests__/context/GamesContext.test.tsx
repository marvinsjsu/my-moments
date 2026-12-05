import { act, create } from "react-test-renderer";
import { createElement } from "react";

import { GamesProvider, useGames } from "@/context/GamesContext";
import { getMatchHistory, saveMatchHistory } from "@/storage/games";
import { Match } from "@/types/data";

jest.mock("@/storage/games", () => ({
  getMatchHistory: jest.fn(),
  saveMatchHistory: jest.fn(),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mockGet = getMatchHistory as jest.Mock;
const mockSave = saveMatchHistory as jest.Mock;

const stored: Match = {
  id: 1,
  game: "tic-tac-toe",
  winner: "X",
  date: "2026-06-09T10:00:00.000Z",
};

type Ctx = ReturnType<typeof useGames>;

function mount() {
  const result: { current: Ctx | null } = { current: null };

  function Probe() {
    result.current = useGames();
    return null;
  }

  act(() => {
    create(createElement(GamesProvider, null, createElement(Probe)));
  });

  return () => result.current!;
}

const flush = () => act(async () => { await Promise.resolve(); });

describe("GamesContext persistence guard", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockGet.mockReset();
    mockSave.mockReset().mockResolvedValue(undefined);
  });
  afterEach(() => jest.useRealTimers());

  it("never saves before the stored history has loaded", async () => {
    let resolveLoad: (value: Match[]) => void = () => {};
    mockGet.mockReturnValue(new Promise<Match[]>((resolve) => { resolveLoad = resolve; }));

    const ctx = mount();
    act(() => { jest.advanceTimersByTime(1000); });

    expect(ctx().isLoaded).toBe(false);
    expect(mockSave).not.toHaveBeenCalled();

    resolveLoad([stored]);
    await flush();
    act(() => { jest.advanceTimersByTime(1000); });

    expect(ctx().isLoaded).toBe(true);
    // The stored data is written back intact, not replaced by the empty initial state.
    expect(mockSave).toHaveBeenCalledWith([stored]);
    expect(mockSave).not.toHaveBeenCalledWith([]);
  });

  it("still becomes loaded (and writable) when loading fails", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    mockGet.mockRejectedValue(new Error("boom"));

    const ctx = mount();
    await flush();

    expect(ctx().isLoaded).toBe(true);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("coalesces rapid changes into one write", async () => {
    mockGet.mockResolvedValue([]);
    const ctx = mount();
    await flush();
    act(() => { jest.advanceTimersByTime(1000); });
    mockSave.mockClear();

    act(() => {
      ctx().addMatch("tic-tac-toe", "X");
      ctx().addMatch("connect-four", null);
    });
    act(() => { jest.advanceTimersByTime(1000); });

    expect(mockSave).toHaveBeenCalledTimes(1);
    expect(mockSave.mock.calls[0][0]).toHaveLength(2);
    expect(new Set(mockSave.mock.calls[0][0].map((m: Match) => m.id)).size).toBe(2);
  });

  it("clearHistory removes only the given game", async () => {
    mockGet.mockResolvedValue([stored, { ...stored, id: 2, game: "connect-four" }]);
    const ctx = mount();
    await flush();

    act(() => ctx().clearHistory("tic-tac-toe"));

    expect(ctx().history.map((m) => m.game)).toEqual(["connect-four"]);
  });
});
