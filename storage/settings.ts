import { getData, storeData } from "@/storage";
import { DataKeys } from "@/constants";
import { parseThemeSettings } from "@/utils/theme";

import { ThemeSettings } from "@/types/data";

// Falls back to the defaults (dark, purple) when nothing valid is stored.
export const getThemeSettings = async (): Promise<ThemeSettings> => {
  return parseThemeSettings(await getData(DataKeys.ThemeSettings));
};

export const saveThemeSettings = async (settings: ThemeSettings) => {
  await storeData(DataKeys.ThemeSettings, settings);
};
