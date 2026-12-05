import { useMemo } from "react";
import { Stack, ThemeProvider, DarkTheme, DefaultTheme, Theme } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import useCachedResources from "@/hooks/useCachedResources";
import { AppThemeProvider, useAppTheme } from "@/context/ThemeContext";

// The app ignores the system color scheme: the user picks dark or light mode
// and an app color in Settings. Screens draw the gradient themselves; this
// navigation theme covers the chrome (headers, tab bar) and what shows during
// transitions.
function ThemedStack() {
  const { colors } = useAppTheme();

  const navigationTheme = useMemo<Theme>(() => {
    const base = colors.isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: colors.isDark,
      colors: {
        ...base.colors,
        primary: colors.text,
        background: colors.chrome,
        card: colors.chrome,
        text: colors.text,
        border: colors.chrome,
      },
    };
  }, [colors]);

  return (
    <ThemeProvider value={navigationTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="games" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style={colors.statusBar} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [ isLoadingDone ] = useCachedResources();

  if (!isLoadingDone) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppThemeProvider>
        <ThemedStack />
      </AppThemeProvider>
    </GestureHandlerRootView>
  );
}
