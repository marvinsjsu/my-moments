import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getThoughts, saveThoughts } from "@/storage/thoughts";
import { normalizeGratitude, normalizeJournal } from "@/utils/thoughts";
import { getDate } from "@/utils/time";

import { GratitudeFormData, ThoughtEntries, ThoughtEntry } from "@/types/data";

type ThoughtsContextValue = {
  entries: ThoughtEntries,
  isLoaded: boolean,
  saveGratitude: (data: GratitudeFormData) => void,
  saveJournal: (journal: string) => void,
};

const ThoughtsContext = createContext<ThoughtsContextValue | null>(null);

// Coalesces rapid changes into a single AsyncStorage write.
const SAVE_DELAY_MS = 300;

export function ThoughtsProvider({ children }: { children: React.ReactNode }) {
  const [ entries, setEntries ] = useState<ThoughtEntries>({});
  const [ isLoaded, setIsLoaded ] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getThoughts()
      .then((stored) => {
        if (!cancelled) setEntries(stored);
      })
      .catch((error) => console.warn("Failed to load thoughts - ", error?.message))
      .finally(() => {
        if (!cancelled) setIsLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Guard: never write before the stored entries have loaded, or the empty
  // initial state would overwrite them. Throttled by a short timer.
  useEffect(() => {
    if (!isLoaded) return;

    const timer = setTimeout(() => {
      saveThoughts(entries).catch((error) =>
        console.warn("Failed to save thoughts - ", error?.message)
      );
    }, SAVE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [entries, isLoaded]);

  // Edits made before the load finishes would be lost when the stored data
  // replaces the state, so they are ignored (the UI waits for isLoaded).
  const updateToday = useCallback((patch: (day: ThoughtEntry) => ThoughtEntry) => {
    if (!isLoaded) return;
    const key = getDate();
    setEntries((prev) => ({ ...prev, [key]: patch(prev[key] ?? { date: key }) }));
  }, [isLoaded]);

  // Blank values clear the field, so emptying a step removes it from the entry.
  const saveGratitude = useCallback(
    (data: GratitudeFormData) => updateToday((day) => {
      const next = { ...day, gratitude: normalizeGratitude(data) };
      if (!next.gratitude) delete next.gratitude;
      return next;
    }),
    [updateToday]
  );

  const saveJournal = useCallback(
    (text: string) => updateToday((day) => {
      const next = { ...day, journal: normalizeJournal(text) };
      if (!next.journal) delete next.journal;
      return next;
    }),
    [updateToday]
  );

  const value = useMemo(
    () => ({ entries, isLoaded, saveGratitude, saveJournal }),
    [entries, isLoaded, saveGratitude, saveJournal]
  );

  return <ThoughtsContext.Provider value={value}>{children}</ThoughtsContext.Provider>;
}

export function useThoughts(): ThoughtsContextValue {
  const context = useContext(ThoughtsContext);
  if (!context) throw new Error("useThoughts must be used inside a ThoughtsProvider");
  return context;
}
