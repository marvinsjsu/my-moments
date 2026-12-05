import { useColorScheme } from "react-native";

import { COLORS } from "../constants/styles";

export default function useFontColor() {
  const colorScheme = useColorScheme();

  return colorScheme === "light" ? COLORS.lightThemeFont : COLORS.darkThemeFont;
}
