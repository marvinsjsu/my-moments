import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { buildThemeColors, ThemeColors } from "@/constants/styles";
import { getThemeSettings, saveThemeSettings } from "@/storage/settings";
import { DEFAULT_THEME_SETTINGS } from "@/utils/theme";

import { AppColor, ThemeMode, ThemeSettings } from "@/types/data";

type ThemeContextValue = ThemeSettings & {
  colors: ThemeColors,
  setMode: (mode: ThemeMode) => void,
  setAppColor: (appColor: AppColor) => void,
};

const DEFAULT_VALUE: ThemeContextValue = {
  ...DEFAULT_THEME_SETTINGS,
  colors: buildThemeColors(DEFAULT_THEME_SETTINGS.mode, DEFAULT_THEME_SETTINGS.appColor),
  setMode: () => {},
  setAppColor: () => {},
};

// Without a provider (e.g. in tests) components get the default dark purple theme.
const ThemeContext = createContext<ThemeContextValue>(DEFAULT_VALUE);

// Loads the saved appearance and holds back rendering until it has, so the app
// never flashes the default theme before switching to the user's choice.
export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const [ settings, setSettings ] = useState<ThemeSettings | null>(null);

  useEffect(() => {
    let cancelled = false;

    getThemeSettings()
      .catch((error) => {
        console.warn("Failed to load theme settings - ", error?.message);
        return DEFAULT_THEME_SETTINGS;
      })
      .then((stored) => {
        if (!cancelled) setSettings(stored);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Each change is saved right away: it only happens on a tap in Settings.
  const update = useCallback((change: Partial<ThemeSettings>) => {
    setSettings((current) => ({ ...(current ?? DEFAULT_THEME_SETTINGS), ...change }));
  }, []);

  // Save after the state settles rather than inside the updater, which React
  // may call twice. Skipped until the stored value has loaded.
  useEffect(() => {
    if (!settings) return;
    saveThemeSettings(settings).catch((error) =>
      console.warn("Failed to save theme settings - ", error?.message)
    );
  }, [settings]);

  const setMode = useCallback((mode: ThemeMode) => update({ mode }), [update]);
  const setAppColor = useCallback((appColor: AppColor) => update({ appColor }), [update]);

  const value = useMemo<ThemeContextValue | null>(() => settings && {
    ...settings,
    colors: buildThemeColors(settings.mode, settings.appColor),
    setMode,
    setAppColor,
  }, [settings, setMode, setAppColor]);

  if (!value) return null;

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  return useContext(ThemeContext);
}

// Builds a component's styles from the current theme colors. Pass a factory
// defined at module scope (`const makeStyles = (colors: ThemeColors) => StyleSheet.create(...)`)
// so the styles are only rebuilt when the theme changes.
export function useThemedStyles<T>(factory: (colors: ThemeColors) => T): T {
  const { colors } = useAppTheme();
  return useMemo(() => factory(colors), [factory, colors]);
}
