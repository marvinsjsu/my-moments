import { Stack, ThemeProvider, DarkTheme, DefaultTheme } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import useCachedResources from "@/hooks/useCachedResources";

export default function RootLayout() {
  const [ isLoadingDone ] = useCachedResources();
  const colorScheme = useColorScheme();

  // Same rule as before the router move: only an explicit "light" scheme gets the light theme.
  const theme = colorScheme === "light" ? DefaultTheme : DarkTheme;

  if (!isLoadingDone) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={theme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="games" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
