import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { getMatchHistory, saveMatchHistory } from "@/storage/games";

import { GameType, Match } from "@/types/data";

type GamesContextValue = {
  history: Match[],
  isLoaded: boolean,
  addMatch: (game: GameType, winner: string | null) => void,
  clearHistory: (game: GameType) => void,
};

const GamesContext = createContext<GamesContextValue | null>(null);

// Coalesces rapid changes into a single AsyncStorage write.
const SAVE_DELAY_MS = 300;

// Shared by every game: one match history, filtered per game by the screens.
export function GamesProvider({ children }: { children: React.ReactNode }) {
  const [ history, setHistory ] = useState<Match[]>([]);
  const [ isLoaded, setIsLoaded ] = useState(false);
  const idCounter = useRef(0);

  useEffect(() => {
    let cancelled = false;

    getMatchHistory()
      .then((stored) => {
        if (!cancelled) setHistory(stored);
      })
      .catch((error) => console.warn("Failed to load match history - ", error?.message))
      .finally(() => {
        if (!cancelled) setIsLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Guard: never write before the stored history has loaded, or the empty
  // initial state would overwrite it. Throttled by a short timer.
  useEffect(() => {
    if (!isLoaded) return;

    const timer = setTimeout(() => {
      saveMatchHistory(history).catch((error) =>
        console.warn("Failed to save match history - ", error?.message)
      );
    }, SAVE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [history, isLoaded]);

  const addMatch = useCallback((game: GameType, winner: string | null) => {
    idCounter.current += 1;
    const now = Date.now();
    const match: Match = {
      id: now * 1000 + idCounter.current,
      game,
      winner,
      date: new Date(now).toISOString(),
    };

    setHistory((prev) => [...prev, match]);
  }, []);

  const clearHistory = useCallback((game: GameType) => {
    setHistory((prev) => prev.filter((match) => match.game !== game));
  }, []);

  const value = useMemo(
    () => ({ history, isLoaded, addMatch, clearHistory }),
    [history, isLoaded, addMatch, clearHistory]
  );

  return <GamesContext.Provider value={value}>{children}</GamesContext.Provider>;
}

export function useGames(): GamesContextValue {
  const context = useContext(GamesContext);
  if (!context) throw new Error("useGames must be used inside a GamesProvider");
  return context;
}
