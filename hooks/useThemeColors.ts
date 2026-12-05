import { useColorScheme } from "react-native";

import { THEME_COLORS } from "../constants/styles";

// Same rule as useFontColor: only an explicit "light" scheme gets the light palette.
export default function useThemeColors() {
  const colorScheme = useColorScheme();
  return colorScheme === "light" ? THEME_COLORS.light : THEME_COLORS.dark;
}
