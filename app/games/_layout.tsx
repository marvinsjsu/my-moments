import { Stack } from "expo-router";

import { GamesProvider } from "@/context/GamesContext";
import { useAppTheme } from "@/context/ThemeContext";

// One provider for every game, so they share a single match history.
export default function GamesLayout() {
  const { colors } = useAppTheme();

  return (
    <GamesProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.chrome },
          headerTintColor: colors.text,
          headerTitleStyle: { color: colors.text, fontSize: 18 },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
        }}
      >
        {/* Tic-Tac-Toe's drawer supplies its own header. */}
        <Stack.Screen name="tic-tac-toe" options={{ headerShown: false }} />
      </Stack>
    </GamesProvider>
  );
}
