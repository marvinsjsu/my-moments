import { Stack } from "expo-router";

import { GamesProvider } from "@/context/GamesContext";
import { PRIMARY_GRAY, PRIMARY_YELLOW } from "@/constants/styles";

// One provider for every game, so they share a single match history.
export default function GamesLayout() {
  return (
    <GamesProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: PRIMARY_GRAY },
          headerTintColor: PRIMARY_YELLOW,
          headerTitleStyle: { color: PRIMARY_YELLOW, fontSize: 18 },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: "minimal",
        }}
      />
    </GamesProvider>
  );
}
