import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { getDailyEntries, saveDailyEntries } from "@/storage/dailyEntries";
import { normalizeList, normalizeSleep, normalizeText } from "@/utils/dailyEntries";
import { getDate } from "@/utils/time";

import {
  DailyEntries,
  DailyEntry,
  GratitudeFormData,
  SleepTimes,
  TodayGreatFormData,
} from "@/types/data";

// Shared by the Gratitude and Journal tabs (provided by the tabs layout), so
// the Journal calendar shows what was just written on Gratitude.
type DailyEntriesContextValue = {
  entries: DailyEntries,
  isLoaded: boolean,
  saveGratitude: (data: GratitudeFormData) => void,
  saveTodayGreat: (data: TodayGreatFormData) => void,
  saveAffirmation: (text: string) => void,
  saveJournal: (text: string) => void,
  saveSleep: (times: SleepTimes) => void,
};

type EntryField = Exclude<keyof DailyEntry, "date">;

const DailyEntriesContext = createContext<DailyEntriesContextValue | null>(null);

// Coalesces rapid changes into a single AsyncStorage write.
const SAVE_DELAY_MS = 300;

export function DailyEntriesProvider({ children }: { children: React.ReactNode }) {
  const [ entries, setEntries ] = useState<DailyEntries>({});
  const [ isLoaded, setIsLoaded ] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getDailyEntries()
      .then((stored) => {
        if (!cancelled) setEntries(stored);
      })
      .catch((error) => console.warn("Failed to load daily entries - ", error?.message))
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
      saveDailyEntries(entries).catch((error) =>
        console.warn("Failed to save daily entries - ", error?.message)
      );
    }, SAVE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [entries, isLoaded]);

  // Sets one field of today's entry. Edits made before the load finishes would
  // be lost when the stored data replaces the state, so they are ignored (the
  // UI waits for isLoaded). A blank value (undefined once normalized) removes
  // the field, so emptying a step clears it.
  const saveField = useCallback(<K extends EntryField>(field: K, value: DailyEntry[K]) => {
    if (!isLoaded) return;
    const key = getDate();
    setEntries((prev) => {
      const next: DailyEntry = { ...(prev[key] ?? { date: key }), [field]: value };
      if (value === undefined) delete next[field];
      return { ...prev, [key]: next };
    });
  }, [isLoaded]);

  const value = useMemo(
    () => ({
      entries,
      isLoaded,
      saveGratitude: (data: GratitudeFormData) => saveField("gratitude", normalizeList(data)),
      saveTodayGreat: (data: TodayGreatFormData) => saveField("great", normalizeList(data)),
      saveAffirmation: (text: string) => saveField("affirmation", normalizeText(text)),
      saveJournal: (text: string) => saveField("journal", normalizeText(text)),
      saveSleep: (times: SleepTimes) => saveField("sleep", normalizeSleep(times)),
    }),
    [entries, isLoaded, saveField]
  );

  return <DailyEntriesContext.Provider value={value}>{children}</DailyEntriesContext.Provider>;
}

export function useDailyEntries(): DailyEntriesContextValue {
  const context = useContext(DailyEntriesContext);
  if (!context) throw new Error("useDailyEntries must be used inside a DailyEntriesProvider");
  return context;
}
