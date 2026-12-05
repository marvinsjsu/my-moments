import { Stack } from "expo-router";

import { GamesProvider } from "@/context/GamesContext";
import { CHROME_COLOR, PRIMARY_COLOR } from "@/constants/styles";

// One provider for every game, so they share a single match history.
export default function GamesLayout() {
  return (
    <GamesProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: CHROME_COLOR },
          headerTintColor: PRIMARY_COLOR,
          headerTitleStyle: { color: PRIMARY_COLOR, fontSize: 18 },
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
