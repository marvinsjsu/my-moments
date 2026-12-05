import { getData, storeData } from "@/storage";
import { DataKeys } from "@/constants";

import { DailyEntries } from "@/types/data";

export const getDailyEntries = async (): Promise<DailyEntries> => {
  const entries = await getData(DataKeys.DailyEntriesData);
  return entries && typeof entries === "object" && !Array.isArray(entries) ? entries : {};
};

export const saveDailyEntries = async (entries: DailyEntries) => {
  await storeData(DataKeys.DailyEntriesData, entries);
};
