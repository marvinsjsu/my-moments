import { AppColor, ThemeMode, ThemeSettings } from "@/types/data";

export const DEFAULT_THEME_SETTINGS: ThemeSettings = { mode: "dark", appColor: "purple" };

export const THEME_MODES: readonly ThemeMode[] = [ "dark", "light" ];
export const APP_COLORS: readonly AppColor[] = [ "purple", "teal" ];

// Keeps whichever stored fields are valid and fills the rest with defaults,
// so a missing or corrupted value never breaks startup.
export const parseThemeSettings = (value: unknown): ThemeSettings => {
  const stored = (value && typeof value === "object" ? value : {}) as Partial<Record<keyof ThemeSettings, unknown>>;

  return {
    mode: THEME_MODES.includes(stored.mode as ThemeMode)
      ? stored.mode as ThemeMode
      : DEFAULT_THEME_SETTINGS.mode,
    appColor: APP_COLORS.includes(stored.appColor as AppColor)
      ? stored.appColor as AppColor
      : DEFAULT_THEME_SETTINGS.appColor,
  };
};
