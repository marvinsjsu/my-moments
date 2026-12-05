import { Stack } from "expo-router";

import { useAppTheme } from "@/context/ThemeContext";

// Subpages pushed from the Settings tab (currently About). Like the games, they
// sit outside the tabs, so they get a back button and no tab swipes.
export default function SettingsLayout() {
  const { colors } = useAppTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.chrome },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text, fontSize: 18 },
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
      }}
    >
      <Stack.Screen name="about" options={{ title: "About" }} />
    </Stack>
  );
}
