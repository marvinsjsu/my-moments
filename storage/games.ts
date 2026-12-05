import { getData, storeData } from "@/storage";
import { DataKeys } from "@/constants";

import { Match } from "@/types/data";

export const getMatchHistory = async (): Promise<Match[]> => {
  const history = await getData(DataKeys.MatchHistory);
  return Array.isArray(history) ? history : [];
};

export const saveMatchHistory = async (history: Match[]) => {
  await storeData(DataKeys.MatchHistory, history);
};
