import { getData, storeData } from "@/storage";
import { DataKeys } from "@/constants";

import { ThoughtEntries } from "@/types/data";

export const getThoughts = async (): Promise<ThoughtEntries> => {
  const entries = await getData(DataKeys.ThoughtsData);
  return entries && typeof entries === "object" && !Array.isArray(entries) ? entries : {};
};

export const saveThoughts = async (entries: ThoughtEntries) => {
  await storeData(DataKeys.ThoughtsData, entries);
};
