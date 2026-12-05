import { Stack, ThemeProvider, DarkTheme, Theme } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import useCachedResources from "@/hooks/useCachedResources";
import { CHROME_COLOR, PRIMARY_YELLOW, TEXT_COLOR } from "@/constants/styles";

// The app is always dark and does not follow the system color scheme.
// Screens draw the purple gradient themselves; these colors cover the
// navigation chrome (headers, tab bar) and what shows during transitions.
const THEME: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: PRIMARY_YELLOW,
    background: CHROME_COLOR,
    card: CHROME_COLOR,
    text: TEXT_COLOR,
    border: CHROME_COLOR,
  },
};

export default function RootLayout() {
  const [ isLoadingDone ] = useCachedResources();

  if (!isLoadingDone) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={THEME}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="games" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="light" />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
